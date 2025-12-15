import { Timesheet } from "@/db/schema/timesheets";
import useAppDb from "@/hooks/db/useAppDb.hook";
import React, { useState } from "react";
import {
  Alert,
  Button,
  FlatList,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";

export default function TimesheetExample() {
  const [startTs, setStartTs] = useState<number | null>(null);
  const [endTs, setEndTs] = useState<number | null>(null);
  const [queryItem, setQueryItem] = useState<Partial<Timesheet>>();
  const [queryResult, setQueryResult] = useState<Timesheet>();

  const {
    clearAll,
    saveEntry,
    getEntry,
    updateEntry,
    timesheetRows,
    newestTimesheetRow,
  } = useAppDb();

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

  const updateEntryClick = () => {
    if (!queryItem || !startTs) return Alert.alert("data is required");
    updateEntry({
      id: queryItem.id!,
      start: startTs,
      end: endTs,
    }).catch(Alert.alert);
  };

  const queryEntryClick = () => {
    if (!queryItem) return Alert.alert("data is required");
    getEntry(queryItem)
      .then((item) => {
        setQueryResult(item);
        setStartTs(item.start);
        setEndTs(item.end);
      })
      .catch(Alert.alert);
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
        <Text style={{ fontWeight: "600" }}>Query entry</Text>
        <View style={{ flexDirection: "row", marginTop: 8, gap: 8 }}>
          <View
            style={{
              flexDirection: "column",
              marginTop: 8,
              gap: 8,
              justifyContent: "space-around",
              flexGrow: 1,
            }}
          >
            <Text>Id</Text>
            <TextInput
              keyboardType="numeric"
              style={{ backgroundColor: "#bedaffff" }}
              onChangeText={(val) => !isNaN(+val) && setQueryItem({ id: +val })}
            ></TextInput>
          </View>
          <View
            style={{
              display: "flex",
              flexDirection: "column",
              flexGrow: 0,
              flexShrink: 1,
            }}
          >
            <Button
              title="Search entry"
              onPress={queryEntryClick}
              disabled={!queryItem}
            />
            <Button
              title="Update entry"
              onPress={updateEntryClick}
              disabled={!queryResult}
            />
          </View>
        </View>
        {queryResult && (
          <View
            style={{
              paddingVertical: 8,
              borderBottomWidth: 1,
              borderColor: "#eee",
            }}
          >
            <Text>ID: {queryResult.id}</Text>
            <Text>Start: {new Date(queryResult.start).toLocaleString()}</Text>
            <Text>
              End:{" "}
              {queryResult.end
                ? new Date(queryResult.end).toLocaleString()
                : "—"}
            </Text>
          </View>
        )}
      </View>

      {newestTimesheetRow && (
        <View style={{ marginBottom: 12 }}>
          <Text style={{ fontWeight: "600" }}>Latest entry</Text>
          <View
            style={{
              paddingVertical: 8,
              borderBottomWidth: 1,
              borderColor: "#eee",
            }}
          >
            <Text>ID: {newestTimesheetRow.id}</Text>
            <Text>
              Start: {new Date(newestTimesheetRow.start).toLocaleString()}
            </Text>
            <Text>
              End:{" "}
              {newestTimesheetRow.end
                ? new Date(newestTimesheetRow.end).toLocaleString()
                : "—"}
            </Text>
          </View>
        </View>
      )}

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
