import { Timesheet } from "@/db/schema/timesheets";
import useAppDb from "@/hooks/db/useAppDb.hook";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useEffect, useState } from "react";
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ThemedText } from "../themed-text";
import { ThemedView } from "../themed-view";
import { IconSymbol } from "../ui/icon-symbol";

export default function ManualEntryModalScreen({
  visible,
  onClose,
  entry,
}: {
  visible: boolean;
  onClose: () => void;
  entry?: Timesheet;
}) {
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [startAt, setStartAt] = useState<Date | null>(null);
  const [endAt, setEndAt] = useState<Date | null>(null);
  const [estimated, setEstimated] = useState(false);
  const [datePickerItem, setDatePickerItem] = useState<"start" | "end" | null>(
    null,
  );
  const [timePickerItem, setTimePickerItem] = useState<"start" | "end" | null>(
    null,
  );
  const startTimestamp = startDate
    ? +new Date(
        startDate.getFullYear(),
        startDate.getMonth(),
        startDate.getDate(),
        startAt?.getHours() ?? 0,
        startAt?.getMinutes() ?? 0,
        startAt?.getSeconds() ?? 0,
      )
    : null;
  const endTimestamp = endDate
    ? +new Date(
        endDate.getFullYear(),
        endDate.getMonth(),
        endDate.getDate(),
        endAt?.getHours() ?? 0,
        endAt?.getMinutes() ?? 0,
        endAt?.getSeconds() ?? 0,
      )
    : null;
  const durationMs =
    startTimestamp !== null && endTimestamp !== null
      ? Math.max(0, endTimestamp - startTimestamp)
      : null;
  const durationLabel =
    durationMs === null
      ? "Set both times to preview duration"
      : `${Math.floor(durationMs / 3_600_000)}h ${Math.floor(
          (durationMs % 3_600_000) / 60_000,
        )}m`;
  const startIsSet = startDate !== null && startAt !== null;
  const endIsSet = endDate !== null && endAt !== null;
  const endIsPartial = (endDate === null) !== (endAt === null);
  const unchangedOpenEntry =
    entry !== undefined && !entry.end && endDate === null && endAt === null;
  const hasRequiredTimes =
    startIsSet && (endIsSet || unchangedOpenEntry) && !endIsPartial;
  const endPrecedesStart =
    startTimestamp !== null &&
    endTimestamp !== null &&
    endTimestamp < startTimestamp;
  const canSave = hasRequiredTimes && !endPrecedesStart;

  const { saveEntry, updateEntry, deleteEntry } = useAppDb();

  useEffect(() => {
    if (!visible) return;
    setStartDate(entry ? new Date(entry.start) : null);
    setEndDate(entry?.end ? new Date(entry.end) : null);
    setStartAt(entry ? new Date(entry.start) : null);
    setEndAt(entry?.end ? new Date(entry.end) : null);
    setEstimated(entry?.estimated ?? false);
    setDatePickerItem(null);
    setTimePickerItem(null);
  }, [entry, visible]);

  const handleSaveClick = () => {
    if (!canSave || startTimestamp === null) return;

    const operation = entry
      ? updateEntry({
          id: entry.id,
          start: startTimestamp,
          end: endTimestamp,
          estimated,
        })
      : saveEntry({
          start: startTimestamp,
          end: endTimestamp,
          estimated,
        });
    operation.then(onClose).catch(() => {
      Alert.alert("Save failed", "The timesheet entry could not be saved.");
    });
  };

  const handleDeleteClick = () => {
    if (!entry) return;
    Alert.alert(
      "Delete entry",
      "Are you sure you want to delete this timesheet entry?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            deleteEntry(entry.id)
              .then(onClose)
              .catch(() => {
                Alert.alert("Delete failed", "The entry could not be deleted.");
              });
          },
        },
      ],
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
        <ThemedView style={styles.container}>
          <View style={styles.header}>
            <View style={styles.headerText}>
              <ThemedText style={styles.eyebrow}>TIMESHEET ENTRY</ThemedText>
              <ThemedText type="title" style={styles.title}>
                {entry ? "Edit entry" : "Add entry"}
              </ThemedText>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close entry editor"
              onPress={onClose}
              style={styles.closeButton}
            >
              <IconSymbol name="xmark" size={22} color="#64747a" />
            </Pressable>
          </View>

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
          >
            <ThemedText style={styles.sectionLabel}>START</ThemedText>
            <View style={styles.controlRow}>
              <Pressable
                accessibilityRole="button"
                onPress={() => setDatePickerItem("start")}
                style={styles.dateTimeControl}
              >
                <IconSymbol name="calendar" size={19} color="#0a7ea4" />
                <View style={styles.controlText}>
                  <ThemedText style={styles.controlLabel}>Date</ThemedText>
                  <ThemedText style={styles.controlValue}>
                    {startDate?.toLocaleDateString() ?? "Choose date"}
                  </ThemedText>
                </View>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => setTimePickerItem("start")}
                style={styles.dateTimeControl}
              >
                <IconSymbol name="clock" size={19} color="#0a7ea4" />
                <View style={styles.controlText}>
                  <ThemedText style={styles.controlLabel}>Time</ThemedText>
                  <ThemedText style={styles.controlValue}>
                    {startAt?.toLocaleTimeString([], {
                      hour: "numeric",
                      minute: "2-digit",
                    }) ?? "Choose time"}
                  </ThemedText>
                </View>
              </Pressable>
            </View>

            <ThemedText style={styles.sectionLabel}>END</ThemedText>
            <View style={styles.controlRow}>
              <Pressable
                accessibilityRole="button"
                onPress={() => setDatePickerItem("end")}
                style={styles.dateTimeControl}
              >
                <IconSymbol name="calendar" size={19} color="#0a7ea4" />
                <View style={styles.controlText}>
                  <ThemedText style={styles.controlLabel}>Date</ThemedText>
                  <ThemedText style={styles.controlValue}>
                    {endDate?.toLocaleDateString() ?? "Choose date"}
                  </ThemedText>
                </View>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => setTimePickerItem("end")}
                style={styles.dateTimeControl}
              >
                <IconSymbol name="clock" size={19} color="#0a7ea4" />
                <View style={styles.controlText}>
                  <ThemedText style={styles.controlLabel}>Time</ThemedText>
                  <ThemedText style={styles.controlValue}>
                    {endAt?.toLocaleTimeString([], {
                      hour: "numeric",
                      minute: "2-digit",
                    }) ?? (entry && !entry.end ? "In progress" : "Choose time")}
                  </ThemedText>
                </View>
              </Pressable>
            </View>

            <View style={styles.durationPanel}>
              <ThemedText style={styles.sectionLabel}>DURATION</ThemedText>
              <ThemedText style={styles.durationValue}>
                {durationLabel}
              </ThemedText>
            </View>
            <View style={styles.estimateSetting}>
              <View style={styles.estimateText}>
                <ThemedText type="defaultSemiBold">Estimated log</ThemedText>
                <ThemedText style={styles.hint}>
                  Mark this entry when its times are approximate.
                </ThemedText>
              </View>
              <Switch value={estimated} onValueChange={setEstimated} />
            </View>
            {endPrecedesStart && (
              <ThemedText style={styles.validationMessage}>
                End must be after the start.
              </ThemedText>
            )}
            {!entry && endTimestamp === null && (
              <ThemedText style={styles.hint}>
                Set an end date and time to save a completed entry.
              </ThemedText>
            )}
            {entry && !entry.end && endTimestamp === null && (
              <ThemedText style={styles.hint}>
                Leave the end unset to keep this session in progress.
              </ThemedText>
            )}
          </ScrollView>

          <View style={styles.footer}>
            {entry && (
              <Pressable
                accessibilityRole="button"
                onPress={handleDeleteClick}
                style={styles.deleteButton}
              >
                <IconSymbol name="trash" size={19} color="#a84037" />
                <ThemedText style={styles.deleteText}>Delete</ThemedText>
              </Pressable>
            )}
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: !canSave }}
              disabled={!canSave}
              onPress={handleSaveClick}
              style={[styles.saveButton, !canSave && styles.saveButtonDisabled]}
            >
              <ThemedText style={styles.saveText}>
                {entry ? "Save changes" : "Save entry"}
              </ThemedText>
            </Pressable>
          </View>
        </ThemedView>
      </SafeAreaView>
      {datePickerItem && (
        <DateTimePicker
          value={
            datePickerItem === "start"
              ? (startDate ?? new Date())
              : (endDate ?? new Date())
          }
          display="calendar"
          mode="date"
          onChange={(e, d) => {
            if (e.type === "set")
              if (datePickerItem === "start") setStartDate(d!);
              else setEndDate(d!);
            setDatePickerItem(null);
          }}
        />
      )}
      {timePickerItem && (
        <DateTimePicker
          value={
            timePickerItem === "start"
              ? (startAt ?? new Date())
              : (endAt ?? new Date())
          }
          display="default"
          mode="time"
          onChange={(e, d) => {
            if (e.type === "set")
              if (timePickerItem === "start") setStartAt(d!);
              else setEndAt(d!);
            setTimePickerItem(null);
          }}
        />
      )}
    </Modal>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: 12,
    paddingBottom: 20,
  },
  headerText: {
    gap: 5,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: "700",
    color: "#718087",
  },
  title: {
    fontSize: 27,
    lineHeight: 32,
  },
  closeButton: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 21,
    backgroundColor: "#8b929622",
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    gap: 10,
    paddingBottom: 24,
  },
  sectionLabel: {
    marginTop: 6,
    fontSize: 11,
    fontWeight: "700",
    color: "#718087",
  },
  controlRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 6,
  },
  dateTimeControl: {
    flex: 1,
    minWidth: 0,
    minHeight: 68,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#8b929655",
    borderRadius: 6,
  },
  controlText: {
    flex: 1,
    gap: 2,
  },
  controlLabel: {
    fontSize: 11,
    color: "#718087",
  },
  controlValue: {
    fontSize: 14,
    fontWeight: "600",
  },
  durationPanel: {
    marginTop: 6,
    padding: 14,
    gap: 4,
    borderRadius: 6,
    backgroundColor: "#0a7ea411",
  },
  durationValue: {
    fontSize: 18,
    fontWeight: "600",
  },
  estimateSetting: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingVertical: 8,
  },
  estimateText: {
    flex: 1,
    gap: 3,
  },
  validationMessage: {
    color: "#a84037",
    fontSize: 14,
  },
  hint: {
    color: "#718087",
    fontSize: 13,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingTop: 12,
    paddingBottom: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#8b929633",
  },
  deleteButton: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 12,
  },
  deleteText: {
    color: "#a84037",
    fontWeight: "600",
  },
  saveButton: {
    flex: 1,
    minHeight: 52,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 6,
    backgroundColor: "#0a7ea4",
  },
  saveButtonDisabled: {
    opacity: 0.45,
  },
  saveText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
  },
});
