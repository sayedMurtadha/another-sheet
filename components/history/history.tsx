import { ThemedView } from "@/app-example/components/themed-view";
import { ThemedText } from "@/components/themed-text";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Timesheet } from "@/db/schema/timesheets";
import DateTimePicker from "@react-native-community/datetimepicker";
import React, { useState } from "react";
import { FlatList, Pressable, StyleSheet, View } from "react-native";
import ManualEntryModalScreen from "../settings/manualEntryModal";
import useHistory from "./useHistory.hook";

function formatLogTime(timestamp: number, startTimestamp?: number) {
  const date = new Date(timestamp);
  const time = date.toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
  });
  if (startTimestamp === undefined) return time;

  const start = new Date(startTimestamp);
  const dayOffset = Math.round(
    (Date.UTC(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
    ) -
      Date.UTC(
        start.getFullYear(),
        start.getMonth(),
        start.getDate(),
      )) /
      86_400_000,
  );
  return `${time}${dayOffset > 0 ? ` +${dayOffset}` : ""}`;
}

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

      <ThemedView style={styles.filters}>
        <ThemedText style={styles.sectionLabel}>DATE RANGE</ThemedText>
        <View style={styles.dateControls}>
          <Pressable
            accessibilityRole="button"
            onPress={() => setDatePickerOpened("start")}
            style={styles.dateControl}
          >
            <ThemedText style={styles.dateLabel}>FROM</ThemedText>
            <ThemedText style={styles.dateValue}>
              {startDate.toLocaleDateString()}
            </ThemedText>
          </Pressable>
          <ThemedText style={styles.dateSeparator}>to</ThemedText>
          <Pressable
            accessibilityRole="button"
            onPress={() => setDatePickerOpened("end")}
            style={styles.dateControl}
          >
            <ThemedText style={styles.dateLabel}>TO</ThemedText>
            <ThemedText style={styles.dateValue}>
              {endDate.toLocaleDateString()}
            </ThemedText>
          </Pressable>
        </View>
      </ThemedView>

      {datePickerOpened && (
        <DateTimePicker
          value={datePickerOpened === "start" ? startDate : endDate}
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
  const [entryToEdit, setEntryToEdit] = useState<Timesheet | undefined>();
  const dates = Object.keys(groupedRows ?? {});
  return (
    <>
      <ThemedText type="subtitle" style={styles.listTitle}>
        Entries
      </ThemedText>
      {groupedRows && (
        <FlatList
          data={dates}
          keyExtractor={(item) => item}
          contentContainerStyle={
            dates.length ? styles.listContent : styles.emptyList
          }
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <ThemedText style={styles.emptyTitle}>
                No entries in this range
              </ThemedText>
              <ThemedText style={styles.emptyDescription}>
                Choose another date range to see tracked time.
              </ThemedText>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.dateGroup}>
              <View style={styles.dateGroupHeader}>
                <ThemedText type="defaultSemiBold">{item}</ThemedText>
                <ThemedText style={styles.totalTime}>
                  {`Total time: ${new Date(
                    groupedRows[item].reduce(
                      (acc, cur) => acc + ((cur.end ?? cur.start) - cur.start),
                      0,
                    ),
                  )
                    .toISOString()
                    .substring(11, 19)}`}
                </ThemedText>
              </View>
              {groupedRows[item].map((entry) => (
                <View key={entry.id} style={styles.entryContainer}>
                  <View style={styles.entryDetails}>
                    <ThemedText style={styles.entryDuration}>
                      {`Time: ${new Date(
                        (entry.end ?? entry.start) - entry.start,
                      )
                        .toISOString()
                        .substring(11, 19)}`}
                    </ThemedText>
                    {entry.estimated && (
                      <ThemedText style={styles.estimatedLabel}>
                        Estimated
                      </ThemedText>
                    )}
                    <ThemedText style={styles.entryTimestamp}>
                      Start: {formatLogTime(entry.start)}
                    </ThemedText>
                    <ThemedText style={styles.entryTimestamp}>
                      End:{" "}
                      {entry.end
                        ? formatLogTime(entry.end, entry.start)
                        : "In progress"}
                    </ThemedText>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Edit timesheet entry"
                    onPress={() => setEntryToEdit(entry)}
                    style={styles.editButton}
                  >
                    <IconSymbol name="pencil" size={22} color="#0a7ea4" />
                  </Pressable>
                </View>
              ))}
            </View>
          )}
        />
      )}
      <ManualEntryModalScreen
        key={entryToEdit?.id ?? "closed"}
        visible={entryToEdit !== undefined}
        entry={entryToEdit}
        onClose={() => setEntryToEdit(undefined)}
      />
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
    gap: 10,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: "#718087",
  },
  dateControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  dateControl: {
    flex: 1,
    minHeight: 58,
    justifyContent: "center",
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "#8b929655",
    borderRadius: 6,
  },
  dateLabel: {
    fontSize: 10,
    fontWeight: "700",
    color: "#718087",
  },
  dateValue: {
    fontSize: 15,
    fontWeight: "600",
  },
  dateSeparator: {
    fontSize: 13,
    color: "#718087",
  },
  listTitle: {
    marginBottom: 4,
  },
  listContent: {
    paddingBottom: 24,
  },
  emptyList: {
    flexGrow: 1,
  },
  emptyState: {
    flex: 1,
    minHeight: 140,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
  emptyDescription: {
    color: "#718087",
    textAlign: "center",
  },
  content: {
    gap: 16,
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { marginTop: 8, marginBottom: 8 },
  dateGroup: {
    paddingTop: 10,
    borderBottomWidth: 1,
    borderColor: "#8b929633",
  },
  dateGroupHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
    paddingBottom: 4,
  },
  totalTime: {
    fontSize: 13,
    fontWeight: "600",
  },
  entryContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: "#8b929633",
  },
  entryDetails: {
    flex: 1,
  },
  editButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  entryDuration: {
    fontWeight: "600",
  },
  estimatedLabel: {
    color: "#a56800",
    fontSize: 12,
    fontWeight: "700",
  },
  entryTimestamp: {
    fontSize: 13,
    color: "#718087",
  },
});
