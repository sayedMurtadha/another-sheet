import { ThemedText } from "@/app-example/components/themed-text";
import { ThemedView } from "@/app-example/components/themed-view";
import useAppDb from "@/hooks/db/useAppDb.hook";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useState } from "react";
import { Button, Modal, StyleSheet, View } from "react-native";

export default function ManualEntryModalScreen({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [startAt, setStartAt] = useState<Date | null>(null);
  const [endAt, setEndAt] = useState<Date | null>(null);
  const [datePickerItem, setDatePickerItem] = useState<"start" | "end" | null>(
    null
  );
  const [timePickerItem, setTimePickerItem] = useState<"start" | "end" | null>(
    null
  );
  const startTimestamp = startDate
    ? +new Date(
        startDate.getFullYear(),
        startDate.getMonth(),
        startDate.getDate(),
        startAt?.getHours() ?? 0,
        startAt?.getMinutes() ?? 0,
        startAt?.getSeconds() ?? 0
      )
    : null;
  const endTimestamp = endDate
    ? +new Date(
        endDate.getFullYear(),
        endDate.getMonth(),
        endDate.getDate(),
        endAt?.getHours() ?? 0,
        endAt?.getMinutes() ?? 0,
        endAt?.getSeconds() ?? 0
      )
    : null;

  const { saveEntry } = useAppDb();

  const handleSaveClick = () => {
    if (!startTimestamp || !endTimestamp) return;

    saveEntry({
      start: startTimestamp,
      end: endTimestamp,
    });
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide">
      <ThemedView style={styles.container}>
        <ThemedView style={styles.content}>
          <ThemedText type="title" style={styles.title}>
            Add Manual Entry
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
        <Button title="Save" onPress={handleSaveClick} />
        <Button title="Close" onPress={onClose} />
      </ThemedView>
      {datePickerItem && (
        <DateTimePicker
          value={new Date()}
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
          value={new Date()}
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
