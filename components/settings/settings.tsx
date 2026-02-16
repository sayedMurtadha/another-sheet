import { ThemedView } from "@/app-example/components/themed-view";
import { ThemedText } from "@/components/themed-text";
import useAppDb from "@/hooks/db/useAppDb.hook";
import React, { useState } from "react";
import { Alert, Button, StyleSheet } from "react-native";
import ManualEntryModalScreen from "./manualEntryModal";

export default function Settings() {
  const { clearAll } = useAppDb();
  const [modalVisible, setModalVisible] = useState(false);

  const handleClearDbClick = () => {
    Alert.alert(
      "Clear DB",
      "Are you sure you want to clear the database? This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "OK", onPress: clearAll },
      ]
    );
  };

  const handleAddManualEntryClick = () => {
    setModalVisible(true);
  };
  const closeModal = () => {
    setModalVisible(false);
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title" style={styles.title}>
        Timesheet Settings
      </ThemedText>
      <ThemedView style={styles.content}>
        <Button title="Add Manual Entry" onPress={handleAddManualEntryClick} />
        <Button title="Import Entries" onPress={handleAddManualEntryClick} />
        <Button title="Export Entries" onPress={handleAddManualEntryClick} />
      </ThemedView>
      <ThemedText type="subtitle" style={styles.danger}>
        !!!DANGER!!!
      </ThemedText>
      <Button title="Clear DB" onPress={handleClearDbClick} />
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
    gap: 16,
    flexGrow: 1,
  },
  title: { marginTop: 8, marginBottom: 8 },
  danger: { color: "red", marginBottom: 8, textAlign: "center" },
});
