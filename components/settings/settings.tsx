import { ThemedView } from "@/app-example/components/themed-view";
import { ThemedText } from "@/components/themed-text";
import { Timesheet } from "@/db/schema/timesheets";
import useAppDb from "@/hooks/db/useAppDb.hook";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import React, { useState } from "react";
import { Alert, Button, Platform, StyleSheet, View } from "react-native";
import ManualEntryModalScreen from "./manualEntryModal";

export default function Settings() {
  const { clearAll, timesheetRows, saveEntry } = useAppDb();
  const [modalVisible, setModalVisible] = useState(false);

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
        timesheets: (timesheetRows ?? []).map(({ start, end }) => ({
          start,
          end,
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
            (typeof entry.end !== "number" || !Number.isFinite(entry.end)))
        ) {
          throw new Error("The backup contains an invalid timesheet entry.");
        }
        return { start: entry.start, end: entry.end } satisfies Omit<
          Timesheet,
          "id"
        >;
      });
      Alert.alert(
        "Import backup",
        `${entries.length} entries will be added to the entries already on this device. Continue?`,
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Import",
            onPress: async () => {
              try {
                await Promise.all(entries.map((entry) => saveEntry(entry)));
                Alert.alert(
                  "Import complete",
                  `${entries.length} entries added.`,
                );
              } catch {
                Alert.alert(
                  "Import failed",
                  "Could not save all backup entries.",
                );
              }
            },
          },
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
      <ManualEntryModalScreen visible={modalVisible} onClose={closeModal} />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 32,
    gap: 16,
    flexDirection: "column",
    height: "100%",
  },
  content: {
    gap: 28,
    flexGrow: 1,
  },
  title: { marginTop: 8, marginBottom: 8 },
  section: {
    gap: 8,
  },
  description: {
    color: "#718087",
    marginBottom: 4,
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
