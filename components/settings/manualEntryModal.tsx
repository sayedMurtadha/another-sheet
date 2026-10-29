import { Timesheet } from "@/db/schema/timesheets";
import useAppDb from "@/hooks/db/useAppDb.hook";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useEffect, useState } from "react";
import { Alert, Button, Modal, StyleSheet, View } from "react-native";
import { ThemedText } from "../themed-text";
import { ThemedView } from "../themed-view";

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

  const { saveEntry, updateEntry, deleteEntry } = useAppDb();

  useEffect(() => {
    if (!visible) return;
    setStartDate(entry ? new Date(entry.start) : null);
    setEndDate(entry?.end ? new Date(entry.end) : null);
    setStartAt(entry ? new Date(entry.start) : null);
    setEndAt(entry?.end ? new Date(entry.end) : null);
    setDatePickerItem(null);
    setTimePickerItem(null);
  }, [entry, visible]);

  const handleSaveClick = () => {
    if (startTimestamp === null || (!entry && endTimestamp === null)) {
      Alert.alert("Missing time", "Set a start and end time before saving.");
      return;
    }

    const operation = entry
      ? updateEntry({
          id: entry.id,
          start: startTimestamp,
          end: endTimestamp,
        })
      : saveEntry({
          start: startTimestamp,
          end: endTimestamp,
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
    <Modal visible={visible} animationType="slide">
      <ThemedView style={styles.container}>
        <ThemedView style={styles.content}>
          <ThemedText type="title" style={styles.title}>
            {entry ? "Edit Timesheet Entry" : "Add Manual Entry"}
          </ThemedText>
          <View style={styles.entryRow}>
            <View style={styles.entryCell}>
              <Button
                title="Set Start Date"
                onPress={setDatePickerItem.bind(null, "start")}
              />
            </View>
            <View style={styles.entryCell}>
              <Button
                title="Set Start Time"
                onPress={setTimePickerItem.bind(null, "start")}
              />
            </View>
          </View>
          <View style={styles.entryRow}>
            <View style={styles.entryCell}>
              <Button
                title="Set End Date"
                onPress={setDatePickerItem.bind(null, "end")}
              />
            </View>
            <View style={styles.entryCell}>
              <Button
                title="Set End Time"
                onPress={setTimePickerItem.bind(null, "end")}
              />
            </View>
          </View>
        </ThemedView>
        <ThemedText type="subtitle" style={{ marginTop: 16 }}>
          Start:{" "}
          {`${
            (
              (startDate?.toLocaleDateString() ?? "") +
              " " +
              (startAt?.toLocaleTimeString() ?? "")
            ).trim() || "Not set"
          }`}
        </ThemedText>
        <ThemedText type="subtitle">
          End:{" "}
          {`${
            (
              (endDate?.toLocaleDateString() ?? "") +
              " " +
              (endAt?.toLocaleTimeString() ?? "")
            ).trim() || "Not set"
          }`}
        </ThemedText>
        <Button
          title={entry ? "Save Changes" : "Save"}
          onPress={handleSaveClick}
        />
        {entry && (
          <Button
            title="Delete Entry"
            color="red"
            onPress={handleDeleteClick}
          />
        )}
        <Button title="Close" onPress={onClose} />
      </ThemedView>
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
  container: {
    flex: 1,
    padding: 40,
    gap: 10,
  },
  title: {
    marginBottom: 20,
  },
  content: {
    flexGrow: 1,
  },
  entryRow: {
    flexDirection: "row",
    marginTop: 8,
    gap: 8,
    justifyContent: "space-between",
  },
  entryCell: {
    flex: 1,
  },
});
