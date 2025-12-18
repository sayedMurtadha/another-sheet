import { ThemedView } from "@/app-example/components/themed-view";
import { ThemedText } from "@/components/themed-text";
import DateTimePicker from "@react-native-community/datetimepicker";
import React, { useState } from "react";
import { Button, FlatList, StyleSheet, View } from "react-native";
import useHistory from "./useHistory.hook";

export default function History() {
  const firstDayOfCurrentMonth = new Date();
  firstDayOfCurrentMonth.setDate(1);
  const [startDate, setStartDate] = useState<Date>(firstDayOfCurrentMonth);
  const [endDate, setEndDate] = useState<Date>(new Date());
  const [datePickerOpened, setDatePickerOpened] = useState<"start" | "end">();
  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title" style={styles.title}>
        Timesheet History
      </ThemedText>

      <ThemedText type="subtitle">Filter</ThemedText>

      <ThemedView style={styles.filters}>
        <ThemedView style={{ flexDirection: "row", gap: 8, marginBottom: 8 }}>
          <Button
            title="Set Start Date"
            onPress={() => setDatePickerOpened("start")}
          />
          <Button
            title="Set End Date"
            onPress={() => setDatePickerOpened("end")}
          />
        </ThemedView>
        {startDate && (
          <ThemedText type="defaultSemiBold">
            Start Date: {startDate.toLocaleDateString()}
          </ThemedText>
        )}
        {endDate && (
          <ThemedText type="defaultSemiBold">
            End Date: {endDate.toLocaleDateString()}
          </ThemedText>
        )}
      </ThemedView>

      {datePickerOpened && (
        <DateTimePicker
          value={new Date()}
          display="calendar"
          mode="date"
          onChange={(e, d) => {
            if (e.type === "set")
              if (datePickerOpened === "start") setStartDate(d!);
              else setEndDate(d!);
            setDatePickerOpened(undefined);
          }}
        />
      )}

      <LogsList
        startDate={startDate}
        endDate={endDate}
        key={`${startDate}-${endDate}`}
      />
    </ThemedView>
  );
}

function LogsList({
  startDate,
  endDate,
}: {
  startDate?: Date;
  endDate?: Date;
}) {
  const { groupedRows } = useHistory({
    startDate,
    endDate,
  });
  const dates = Object.keys(groupedRows ?? {});
  return (
    <>
      <ThemedText type="subtitle">Logs list</ThemedText>
      {groupedRows && (
        <FlatList
          data={dates}
          renderItem={({ item }) => (
            <View style={styles.dateGroup}>
              <ThemedText type="defaultSemiBold">{item}</ThemedText>
              <ThemedText>
                {`Total time: ${new Date(
                  groupedRows[item].reduce(
                    (acc, cur) => acc + (cur.end! - cur.start),
                    0
                  )
                )
                  .toISOString()
                  .substring(11, 19)}`}
              </ThemedText>
              <FlatList
                data={groupedRows[item]}
                keyExtractor={(item) => String(item.id)}
                renderItem={({ item }) => (
                  <View style={styles.entryContainer}>
                    <ThemedText>
                      {`Time: ${new Date(item.end! - item.start)
                        .toISOString()
                        .substring(11, 19)}`}
                    </ThemedText>
                    <ThemedText>
                      Start: {new Date(item.start).toLocaleString()}
                    </ThemedText>
                    <ThemedText>
                      End:{" "}
                      {item.end ? new Date(item.end).toLocaleString() : "—"}
                    </ThemedText>
                  </View>
                )}
              />
            </View>
          )}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 32,
  },
  filters: {
    marginBottom: 16,
  },
  content: {
    gap: 16,
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { marginTop: 8, marginBottom: 8 },
  dateGroup: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderColor: "#eee",
  },
  entryContainer: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderColor: "#eee",
  },
});
