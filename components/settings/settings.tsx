import { ThemedView } from "@/app-example/components/themed-view";
import { ThemedText } from "@/components/themed-text";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Timesheet } from "@/db/schema/timesheets";
import useAppDb from "@/hooks/db/useAppDb.hook";
import useWorkRequirements, {
  formatDateKey,
  toDateKey,
} from "@/hooks/useWorkRequirements.hook";
import { useThemeColor } from "@/hooks/use-theme-color";
import {
  getWorkSessionNotificationEnabled,
  setWorkSessionNotificationEnabled,
  startWorkSessionNotification,
} from "@/utils/workSessionNotification";
import DateTimePicker from "@react-native-community/datetimepicker";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Button,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  TextInput,
  View,
} from "react-native";
import ManualEntryModalScreen from "./manualEntryModal";

function entriesOverlap(
  first: Pick<Timesheet, "start" | "end">,
  second: Pick<Timesheet, "start" | "end">,
) {
  const firstEnd = first.end ?? Number.POSITIVE_INFINITY;
  const secondEnd = second.end ?? Number.POSITIVE_INFINITY;
  return first.start < secondEnd && second.start < firstEnd;
}

export default function Settings() {
  const inputTextColor = useThemeColor(
    { light: "#11181C", dark: "#ECEDEE" },
    "text",
  );
  const {
    clearAll,
    timesheetRows,
    newestTimesheetRow,
    saveEntry,
  } = useAppDb();
  const {
    settings,
    periods,
    saveSettings,
    addRamadanPeriod,
    deleteRamadanPeriod,
  } = useWorkRequirements();
  const [modalVisible, setModalVisible] = useState(false);
  const [normalHours, setNormalHours] = useState("8");
  const [ramadanHours, setRamadanHours] = useState("6");
  const [periodStart, setPeriodStart] = useState<Date>();
  const [periodEnd, setPeriodEnd] = useState<Date>();
  const [datePickerOpened, setDatePickerOpened] = useState<"start" | "end">();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [savingNotificationSetting, setSavingNotificationSetting] =
    useState(false);

  useEffect(() => {
    if (Platform.OS !== "android") return;
    getWorkSessionNotificationEnabled()
      .then(setNotificationsEnabled)
      .catch((error: unknown) => {
        Alert.alert(
          "Could not load notification setting",
          error instanceof Error ? error.message : "Please try again.",
        );
      });
  }, []);

  useEffect(() => {
    setNormalHours((settings.normalDailyMinutes / 60).toString());
    setRamadanHours((settings.ramadanDailyMinutes / 60).toString());
  }, [settings.normalDailyMinutes, settings.ramadanDailyMinutes]);

  const handleSaveWorkHours = async () => {
    const normal = Number(normalHours);
    const ramadan = Number(ramadanHours);
    if (
      !Number.isFinite(normal) ||
      normal <= 0 ||
      normal > 24 ||
      !Number.isFinite(ramadan) ||
      ramadan <= 0 ||
      ramadan > 24
    ) {
      Alert.alert(
        "Invalid hours",
        "Enter daily hours greater than 0 and no more than 24.",
      );
      return;
    }

    try {
      await saveSettings({
        normalDailyMinutes: Math.round(normal * 60),
        ramadanDailyMinutes: Math.round(ramadan * 60),
      });
      Alert.alert("Saved", "Daily work requirements have been updated.");
    } catch (error) {
      Alert.alert(
        "Save failed",
        error instanceof Error
          ? error.message
          : "Could not save work requirements.",
      );
    }
  };

  const handleNotificationSettingChange = async (enabled: boolean) => {
    setSavingNotificationSetting(true);
    try {
      await setWorkSessionNotificationEnabled(enabled);
      setNotificationsEnabled(enabled);

      if (enabled && newestTimesheetRow && !newestTimesheetRow.end) {
        const now = Date.now();
        const todayKey = toDateKey(new Date(now));
        const requiredMinutes = periods.some(
          (period) =>
            todayKey >= period.startDate && todayKey <= period.endDate,
        )
          ? settings.ramadanDailyMinutes
          : settings.normalDailyMinutes;
        const previouslyLoggedMinutes = (timesheetRows ?? []).reduce(
          (total, entry) => {
            if (
              !entry.end ||
              toDateKey(new Date(entry.start)) !== todayKey
            ) {
              return total;
            }
            return total + Math.max(0, entry.end - entry.start) / 60_000;
          },
          0,
        );
        const result = await startWorkSessionNotification(
          newestTimesheetRow.start,
          requiredMinutes,
          previouslyLoggedMinutes,
        );
        if (result === "permission-denied") {
          Alert.alert(
            "Notifications are off",
            "Allow notifications for Another Sheet in Android settings to show live work progress.",
          );
        }
      }
    } catch (error) {
      Alert.alert(
        "Notification setting failed",
        error instanceof Error
          ? error.message
          : "Could not update the notification setting.",
      );
    } finally {
      setSavingNotificationSetting(false);
    }
  };

  const handleAddRamadanPeriod = async () => {
    if (!periodStart || !periodEnd) {
      Alert.alert(
        "Choose dates",
        "Select both the first and last day of Ramadan.",
      );
      return;
    }

    const startDate = toDateKey(periodStart);
    const endDate = toDateKey(periodEnd);
    if (startDate > endDate) {
      Alert.alert(
        "Invalid dates",
        "The end date must be on or after the start date.",
      );
      return;
    }
    if (
      periods.some(
        (period) => startDate <= period.endDate && endDate >= period.startDate,
      )
    ) {
      Alert.alert(
        "Dates already added",
        "This range overlaps an existing Ramadan period.",
      );
      return;
    }

    try {
      await addRamadanPeriod(startDate, endDate);
      setPeriodStart(undefined);
      setPeriodEnd(undefined);
    } catch (error) {
      Alert.alert(
        "Save failed",
        error instanceof Error ? error.message : "Could not save the Ramadan dates.",
      );
    }
  };

  const handleDeleteRamadanPeriod = (id: number) => {
    Alert.alert("Remove Ramadan dates", "Remove this date range?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteRamadanPeriod(id);
          } catch (error) {
            Alert.alert(
              "Remove failed",
              error instanceof Error ? error.message : "Could not remove the dates.",
            );
          }
        },
      },
    ]);
  };

  const handleClearDbClick = () => {
    Alert.alert(
      "Clear DB",
      "Are you sure you want to clear the database? This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "OK", onPress: clearAll },
      ],
    );
  };

  const handleAddManualEntryClick = () => {
    setModalVisible(true);
  };
  const handleExportEntriesClick = async () => {
    try {
      if (!FileSystem.cacheDirectory) {
        throw new Error("Temporary file storage is unavailable.");
      }
      const backup = {
        format: "another-sheet-backup",
        version: 1,
        exportedAt: new Date().toISOString(),
        timesheets: (timesheetRows ?? []).map(({ start, end, estimated }) => ({
          start,
          end,
          estimated,
        })),
      };
      const fileName = `timesheets-${new Date()
        .toISOString()
        .replace(/[:.]/g, "-")}`;
      const contents = JSON.stringify(backup, null, 2);
      if (Platform.OS === "android") {
        const permission =
          await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();
        if (!permission.granted) return;
        const uri = await FileSystem.StorageAccessFramework.createFileAsync(
          permission.directoryUri,
          fileName,
          "application/json",
        );
        await FileSystem.StorageAccessFramework.writeAsStringAsync(uri, contents);
        Alert.alert("Export complete", `Saved ${fileName}.json to the selected folder.`);
        return;
      }

      const uri = `${FileSystem.cacheDirectory}${fileName}.json`;
      await FileSystem.writeAsStringAsync(uri, contents);
      if (!(await Sharing.isAvailableAsync())) {
        throw new Error("File sharing is not available on this device.");
      }
      await Sharing.shareAsync(uri, {
        mimeType: "application/json",
        dialogTitle: "Save timesheet backup",
        UTI: "public.json",
      });
    } catch (error) {
      Alert.alert(
        "Export failed",
        error instanceof Error
          ? error.message
          : "Could not create the backup file.",
      );
    }
  };
  const handleImportEntriesClick = async () => {
    try {
      if (!timesheetRows) {
        Alert.alert(
          "Import unavailable",
          "Wait for existing entries to load, then try importing again.",
        );
        return;
      }

      const result = await DocumentPicker.getDocumentAsync({
        type: ["application/json", "text/json", "public.json"],
        copyToCacheDirectory: true,
      });
      if (result.canceled) return;

      const text = await FileSystem.readAsStringAsync(result.assets[0].uri);
      const data: unknown = JSON.parse(text);
      if (
        !data ||
        typeof data !== "object" ||
        !("timesheets" in data) ||
        !Array.isArray(data.timesheets)
      ) {
        throw new Error("This file is not a valid timesheet backup.");
      }
      const entries = data.timesheets.map((entry: unknown) => {
        if (
          !entry ||
          typeof entry !== "object" ||
          !("start" in entry) ||
          typeof entry.start !== "number" ||
          !Number.isFinite(entry.start) ||
          !("end" in entry) ||
          (entry.end !== null &&
            (typeof entry.end !== "number" || !Number.isFinite(entry.end))) ||
          ("estimated" in entry && typeof entry.estimated !== "boolean")
        ) {
          throw new Error("The backup contains an invalid timesheet entry.");
        }
        if (entry.end !== null && entry.end < entry.start) {
          throw new Error("The backup contains an entry ending before it starts.");
        }
        const estimated =
          "estimated" in entry && typeof entry.estimated === "boolean"
            ? entry.estimated
            : false;
        return {
          start: entry.start,
          end: entry.end,
          estimated,
        } satisfies Omit<Timesheet, "id">;
      });
      const currentEntries = timesheetRows ?? [];
      const conflicts = entries.map((entry, index) => ({
        entry,
        overlapsExisting:
          currentEntries.some((existing) => entriesOverlap(entry, existing)) ||
          entries.some(
            (other, otherIndex) =>
              otherIndex !== index && entriesOverlap(entry, other),
          ),
      }));
      const conflictingCount = conflicts.filter(
        ({ overlapsExisting }) => overlapsExisting,
      ).length;

      const importEntries = async (keepConflicts: boolean) => {
        const selected = keepConflicts
          ? entries
          : conflicts
              .filter(({ overlapsExisting }) => !overlapsExisting)
              .map(({ entry }) => entry);
        if (selected.length === 0) {
          Alert.alert("Import complete", "No entries were imported.");
          return;
        }
        try {
          await Promise.all(selected.map((entry) => saveEntry(entry)));
          Alert.alert(
            "Import complete",
            `${selected.length} entries added${
              conflictingCount
                ? `; ${keepConflicts ? "kept" : "skipped"} ${conflictingCount} overlapping entries`
                : ""
            }.`,
          );
        } catch (error) {
          Alert.alert(
            "Import failed",
            error instanceof Error
              ? error.message
              : "Could not save all backup entries.",
          );
        }
      };

      if (conflictingCount > 0) {
        Alert.alert(
          "Overlapping entries",
          `${conflictingCount} of ${entries.length} imported entries overlap existing or imported entries. Keeping both may double-count time.`,
          [
            { text: "Cancel", style: "cancel" },
            { text: "Keep both", onPress: () => importEntries(true) },
            {
              text: "Skip conflicts",
              style: "default",
              onPress: () => importEntries(false),
            },
          ],
        );
        return;
      }

      Alert.alert(
        "Import backup",
        `${entries.length} entries will be added. Continue?`,
        [
          { text: "Cancel", style: "cancel" },
          { text: "Import", onPress: () => importEntries(true) },
        ],
      );
    } catch (error) {
      Alert.alert(
        "Import failed",
        error instanceof Error
          ? error.message
          : "Could not read the selected backup file.",
      );
    }
  };
  const closeModal = () => {
    setModalVisible(false);
  };

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <ThemedText type="title" style={styles.title}>
          Settings
        </ThemedText>
        <ThemedView style={styles.content}>
          <ThemedView style={styles.section}>
            <ThemedText type="subtitle">Entries</ThemedText>
            <ThemedText style={styles.description}>
              Add a completed shift manually.
            </ThemedText>
            <Button
              title="Add Manual Entry"
              onPress={handleAddManualEntryClick}
            />
          </ThemedView>
          {Platform.OS === "android" && (
            <ThemedView style={styles.section}>
              <ThemedText type="subtitle">Live notification</ThemedText>
              <View style={styles.notificationSetting}>
                <View style={styles.notificationDescription}>
                  <ThemedText type="defaultSemiBold">
                    Show work progress
                  </ThemedText>
                  <ThemedText style={styles.description}>
                    Keep an ongoing timer and today&apos;s required-hours
                    progress in the Android notification panel while clocked in.
                  </ThemedText>
                </View>
                <Switch
                  accessibilityLabel="Show live work notification"
                  value={notificationsEnabled}
                  disabled={savingNotificationSetting}
                  onValueChange={handleNotificationSettingChange}
                  trackColor={{ false: "#8b929655", true: "#2e9b6988" }}
                  thumbColor={notificationsEnabled ? "#2e9b69" : undefined}
                />
              </View>
            </ThemedView>
          )}
          <ThemedView style={styles.section}>
            <ThemedText type="subtitle">Daily work requirement</ThemedText>
            <ThemedText style={styles.description}>
              Only days with a logged shift count as working days. Set the
              required hours for normal days and Ramadan.
            </ThemedText>
            <View style={styles.hoursRow}>
              <View style={styles.hoursField}>
                <ThemedText style={styles.fieldLabel}>
                  NORMAL DAY (HOURS)
                </ThemedText>
                <TextInput
                  accessibilityLabel="Normal daily work hours"
                  keyboardType="decimal-pad"
                  value={normalHours}
                  onChangeText={setNormalHours}
                  style={[styles.input, { color: inputTextColor }]}
                />
              </View>
              <View style={styles.hoursField}>
                <ThemedText style={styles.fieldLabel}>RAMADAN (HOURS)</ThemedText>
                <TextInput
                  accessibilityLabel="Ramadan daily work hours"
                  keyboardType="decimal-pad"
                  value={ramadanHours}
                  onChangeText={setRamadanHours}
                  style={[styles.input, { color: inputTextColor }]}
                />
              </View>
            </View>
            <Button title="Save work hours" onPress={handleSaveWorkHours} />

            <ThemedText type="defaultSemiBold" style={styles.subsectionTitle}>
              Ramadan dates
            </ThemedText>
            <ThemedText style={styles.description}>
              Add the date range once each year. These dates determine which
              daily requirement applies; no calendar service is used.
            </ThemedText>
            <View style={styles.dateControls}>
              <Pressable
                accessibilityRole="button"
                onPress={() => setDatePickerOpened("start")}
                style={styles.dateControl}
              >
                <ThemedText style={styles.fieldLabel}>START</ThemedText>
                <ThemedText>
                  {periodStart
                    ? periodStart.toLocaleDateString()
                    : "Choose date"}
                </ThemedText>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => setDatePickerOpened("end")}
                style={styles.dateControl}
              >
                <ThemedText style={styles.fieldLabel}>END</ThemedText>
                <ThemedText>
                  {periodEnd ? periodEnd.toLocaleDateString() : "Choose date"}
                </ThemedText>
              </Pressable>
            </View>
            {datePickerOpened && (
              <DateTimePicker
                value={
                  (datePickerOpened === "start" ? periodStart : periodEnd) ??
                  new Date()
                }
                display="calendar"
                mode="date"
                onChange={(event, date) => {
                  if (event.type === "set" && date) {
                    if (datePickerOpened === "start") setPeriodStart(date);
                    else setPeriodEnd(date);
                  }
                  setDatePickerOpened(undefined);
                }}
              />
            )}
            <Button
              title="Add Ramadan date range"
              onPress={handleAddRamadanPeriod}
            />
            {periods.map((period) => (
              <View key={period.id} style={styles.periodRow}>
                <ThemedText style={styles.periodText}>
                  {formatDateKey(period.startDate)} to{" "}
                  {formatDateKey(period.endDate)}
                </ThemedText>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Remove Ramadan date range"
                  onPress={() => handleDeleteRamadanPeriod(period.id)}
                  style={styles.removeButton}
                >
                  <IconSymbol name="trash" size={20} color="#a84037" />
                </Pressable>
              </View>
            ))}
          </ThemedView>
          <ThemedView style={styles.section}>
            <ThemedText type="subtitle">Backup and restore</ThemedText>
            <ThemedText style={styles.description}>
              Save a JSON backup to a folder or restore entries from a backup file.
            </ThemedText>
            <View style={styles.actionRow}>
              <View style={styles.actionCell}>
                <Button title="Import File" onPress={handleImportEntriesClick} />
              </View>
              <View style={styles.actionCell}>
                <Button title="Export File" onPress={handleExportEntriesClick} />
              </View>
            </View>
          </ThemedView>
        </ThemedView>
        <ThemedView style={styles.dangerSection}>
          <ThemedText type="subtitle" style={styles.dangerTitle}>
            Clear data
          </ThemedText>
          <ThemedText style={styles.description}>
            Permanently delete all timesheet entries from this device.
          </ThemedText>
          <Button
            title="Clear All Entries"
            color="#a84037"
            onPress={handleClearDbClick}
          />
        </ThemedView>
      </ScrollView>
      <ManualEntryModalScreen visible={modalVisible} onClose={closeModal} />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 32,
    paddingBottom: 40,
    gap: 16,
  },
  content: {
    gap: 28,
    flexGrow: 1,
  },
  title: { marginTop: 8, marginBottom: 8 },
  section: {
    gap: 8,
  },
  subsectionTitle: {
    marginTop: 10,
  },
  notificationSetting: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  notificationDescription: {
    flex: 1,
  },
  description: {
    color: "#718087",
    marginBottom: 4,
  },
  hoursRow: {
    flexDirection: "row",
    gap: 12,
  },
  hoursField: {
    flex: 1,
    gap: 5,
  },
  fieldLabel: {
    fontSize: 10,
    fontWeight: "700",
    color: "#718087",
  },
  input: {
    minHeight: 44,
    borderWidth: 1,
    borderColor: "#8b929655",
    borderRadius: 6,
    paddingHorizontal: 10,
    color: "#11181C",
  },
  dateControls: {
    flexDirection: "row",
    gap: 10,
  },
  dateControl: {
    flex: 1,
    minHeight: 54,
    justifyContent: "center",
    gap: 4,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: "#8b929655",
    borderRadius: 6,
  },
  periodRow: {
    minHeight: 40,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: "#8b929633",
  },
  periodText: {
    flex: 1,
    fontSize: 13,
  },
  removeButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  actionRow: {
    flexDirection: "row",
    gap: 10,
  },
  actionCell: {
    flex: 1,
  },
  dangerSection: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#a8403744",
    paddingTop: 18,
    gap: 8,
  },
  dangerTitle: {
    color: "#a84037",
  },
});
