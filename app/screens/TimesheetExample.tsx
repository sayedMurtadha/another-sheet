import useAppDb from "@/hooks/useAppDb.hook";
import React, { useState } from "react";
import { Alert, Button, FlatList, ScrollView, Text, View } from "react-native";

export default function TimesheetExample() {
  const [startTs, setStartTs] = useState<number | null>(null);
  const [endTs, setEndTs] = useState<number | null>(null);

  const { clearAll, saveEntry, timesheetRows } = useAppDb();

  const addSample = () => {
    const now = Date.now();
    saveEntry({
      start: now,
      end: now + 1000 * 60 * 60,
    });
  };

  const setStartNow = () => setStartTs(Date.now());
  const setEndNow = () => setEndTs(Date.now());
  const clearForm = () => {
    setStartTs(null);
    setEndTs(null);
  };

  const saveEntryClick = () => {
    if (!startTs)
      return Alert.alert(
        "Start time required",
        'Tap "Set Start Now" before saving or use Add sample.'
      );

    saveEntry({
      start: startTs,
      end: endTs,
    });
  };

  return (
    <ScrollView
      style={{ flex: 1, padding: 16 }}
      contentContainerStyle={{ paddingBottom: 40 }}
    >
      <Text style={{ fontSize: 18, marginBottom: 8 }}>
        Timesheet DB Example
      </Text>

      <View style={{ marginBottom: 12 }}>
        <Text style={{ fontWeight: "600" }}>Manual entry</Text>

        <View style={{ flexDirection: "row", marginTop: 8, gap: 8 }}>
          <Button title="Set Start Now" onPress={setStartNow} />
          <Button title="Set End Now" onPress={setEndNow} />
          <Button title="Clear" onPress={clearForm} />
        </View>

        <View style={{ marginTop: 8 }}>
          <Text>
            Start: {startTs ? new Date(startTs).toLocaleString() : "—"}
          </Text>
          <Text>End: {endTs ? new Date(endTs).toLocaleString() : "—"}</Text>
        </View>

        <View style={{ marginTop: 10 }}>
          <Button title="Save Entry" onPress={saveEntryClick} />
        </View>
      </View>

      <View style={{ marginBottom: 12 }}>
        <Text style={{ fontWeight: "600" }}>Quick actions</Text>
        <View style={{ flexDirection: "row", marginTop: 8, gap: 8 }}>
          <Button title="Add sample" onPress={addSample} />
          <Button title="Clear DB" onPress={clearAll} />
        </View>
      </View>

      <FlatList
        data={timesheetRows}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <View
            style={{
              paddingVertical: 8,
              borderBottomWidth: 1,
              borderColor: "#eee",
            }}
          >
            <Text>ID: {item.id}</Text>
            <Text>Start: {new Date(item.start).toLocaleString()}</Text>
            <Text>
              End: {item.end ? new Date(item.end).toLocaleString() : "—"}
            </Text>
          </View>
        )}
      />
    </ScrollView>
  );
}
