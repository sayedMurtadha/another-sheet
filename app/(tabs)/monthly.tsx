import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol } from "@/components/ui/icon-symbol";
import useAppDb from "@/hooks/db/useAppDb.hook";
import { useColorScheme } from "@/hooks/use-color-scheme";
import useWorkRequirements from "@/hooks/useWorkRequirements.hook";
import { calculateYearBalances, formatWorkDuration } from "@/utils/workBalance";
import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";

export default function MonthlyScreen() {
  const { timesheetRows = [] } = useAppDb();
  const { settings, periods } = useWorkRequirements();
  const [year, setYear] = useState(new Date().getFullYear());
  const [now, setNow] = useState(Date.now());
  const colorScheme = useColorScheme();
  const accent = colorScheme === "dark" ? "#25a58a" : "#0a7ea4";
  const balances = calculateYearBalances(
    timesheetRows,
    year,
    now,
    settings.normalDailyMinutes,
    settings.ramadanDailyMinutes,
    periods,
  );
  const maximumDifference = Math.max(
    1,
    ...balances.map((month) =>
      Math.abs(month.loggedMinutes - month.requiredMinutes),
    ),
  );

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(interval);
  }, []);

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <ThemedText type="title" style={styles.title}>
          Monthly balance
        </ThemedText>
        <ThemedText style={styles.description}>
          Each day with a logged shift counts as a working day. Weekends and
          public holidays are not excluded.
        </ThemedText>

        <View style={styles.yearSelector}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Previous year"
            onPress={() => setYear((value) => value - 1)}
            style={styles.yearButton}
          >
            <IconSymbol
              name="chevron.right"
              size={22}
              color={accent}
              style={styles.previousIcon}
            />
          </Pressable>
          <ThemedText style={styles.year}>{year}</ThemedText>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Next year"
            onPress={() => setYear((value) => value + 1)}
            style={styles.yearButton}
          >
            <IconSymbol name="chevron.right" size={22} color={accent} />
          </Pressable>
        </View>

        <View style={styles.legend}>
          <View style={[styles.legendDot, { backgroundColor: "#2e9b69" }]} />
          <ThemedText style={styles.legendText}>Excess</ThemedText>
          <View style={[styles.legendDot, styles.shortageDot]} />
          <ThemedText style={styles.legendText}>Shortage</ThemedText>
        </View>

        {balances.map((balance) => {
          const difference = balance.loggedMinutes - balance.requiredMinutes;
          const barWidth = `${Math.min(
            48,
            (Math.abs(difference) / maximumDifference) * 48,
          )}%` as `${number}%`;
          const monthName = new Date(year, balance.month, 1).toLocaleDateString(
            undefined,
            { month: "long" },
          );
          return (
            <View key={balance.month} style={styles.monthCard}>
              <View style={styles.monthHeading}>
                <ThemedText type="defaultSemiBold">{monthName}</ThemedText>
                <ThemedText style={styles.dayCount}>
                  {balance.loggedDays}{" "}
                  {balance.loggedDays === 1 ? "working day" : "working days"}
                </ThemedText>
              </View>
              <View style={styles.totals}>
                <ThemedText style={styles.totalText}>
                  Logged {formatWorkDuration(balance.loggedMinutes)}
                </ThemedText>
                <ThemedText style={styles.totalText}>
                  Required {formatWorkDuration(balance.requiredMinutes)}
                </ThemedText>
                <ThemedText
                  style={[
                    styles.difference,
                    { color: difference >= 0 ? "#2e9b69" : "#c84c42" },
                  ]}
                >
                  {difference >= 0 ? "+" : "-"}
                  {formatWorkDuration(difference)}
                </ThemedText>
              </View>
              <View
                accessibilityLabel={`${monthName}: ${
                  difference >= 0 ? "excess" : "shortage"
                } of ${formatWorkDuration(difference)}`}
                style={styles.balanceTrack}
              >
                <View style={styles.centerLine} />
                <View
                  style={[
                    styles.balanceBar,
                    difference >= 0 ? styles.excessBar : styles.shortageBar,
                    { width: barWidth },
                    difference >= 0 ? styles.barRight : styles.barLeft,
                  ]}
                />
              </View>
            </View>
          );
        })}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 24,
    paddingBottom: 36,
    gap: 12,
  },
  title: {
    marginTop: 8,
  },
  description: {
    color: "#718087",
    lineHeight: 20,
  },
  yearSelector: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 20,
    marginTop: 8,
  },
  yearButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  previousIcon: {
    transform: [{ rotate: "180deg" }],
  },
  year: {
    fontSize: 20,
    fontWeight: "700",
  },
  legend: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginTop: 4,
    marginBottom: 2,
  },
  legendDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    marginLeft: 8,
  },
  shortageDot: {
    backgroundColor: "#c84c42",
  },
  legendText: {
    color: "#718087",
    fontSize: 12,
  },
  monthCard: {
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: "#8b929655",
    gap: 8,
  },
  monthHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  dayCount: {
    color: "#718087",
    fontSize: 12,
  },
  totals: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 5,
  },
  totalText: {
    color: "#718087",
    fontSize: 12,
  },
  difference: {
    fontSize: 13,
    fontWeight: "700",
  },
  balanceTrack: {
    height: 12,
    borderRadius: 6,
    backgroundColor: "#8b929622",
    justifyContent: "center",
  },
  centerLine: {
    position: "absolute",
    left: "50%",
    top: -2,
    bottom: -2,
    width: 1,
    backgroundColor: "#8b9296aa",
  },
  balanceBar: {
    position: "absolute",
    height: 8,
    borderRadius: 4,
  },
  excessBar: {
    backgroundColor: "#2e9b69",
  },
  shortageBar: {
    backgroundColor: "#c84c42",
  },
  barRight: {
    left: "50%",
  },
  barLeft: {
    right: "50%",
  },
});
