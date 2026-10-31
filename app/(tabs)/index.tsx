import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColorScheme } from "@/hooks/use-color-scheme";
import useTimesheetLogger from "@/hooks/useTimesheetLogger.hook";
import useWorkRequirements, {
  toDateKey,
} from "@/hooks/useWorkRequirements.hook";
import {
  calculateMonthBalance,
  formatWorkDuration,
} from "@/utils/workBalance";
import {
  startWorkSessionNotification,
  stopWorkSessionNotification,
} from "@/utils/workSessionNotification";
import { Alert, Platform, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useEffect, useRef } from "react";

export default function Index() {
  const { isNewLog, logTime, startTime, timeIn, timesheetRows } =
    useTimesheetLogger();
  const { settings, periods } = useWorkRequirements();
  const colorScheme = useColorScheme();
  const accent = colorScheme === "dark" ? "#25a58a" : "#0a7ea4";
  const isClockedIn = !isNewLog;
  const now = Date.now();
  const today = new Date();
  const todayKey = toDateKey(today);
  const todayTotalMs = (timesheetRows ?? []).reduce((total, entry) => {
    const startDate = new Date(entry.start);
    if (toDateKey(startDate) !== todayKey) {
      return total;
    }
    return total + Math.max(0, (entry.end ?? now) - entry.start);
  }, 0);
  const todayTotalMinutes = todayTotalMs / 60_000;
  const todayRequiredMinutes = periods.some(
    (period) => todayKey >= period.startDate && todayKey <= period.endDate,
  )
    ? settings.ramadanDailyMinutes
    : settings.normalDailyMinutes;
  const dailyProgress = Math.min(
    1,
    todayTotalMinutes / todayRequiredMinutes,
  );
  const monthBalance = calculateMonthBalance(
    timesheetRows ?? [],
    today.getFullYear(),
    today.getMonth(),
    now,
    settings.normalDailyMinutes,
    settings.ramadanDailyMinutes,
    periods,
  );
  const monthDifference =
    monthBalance.loggedMinutes - monthBalance.requiredMinutes;
  const notificationSession = useRef<number | null>(null);
  const activeSession = useRef<number | null>(null);
  activeSession.current = isClockedIn && startTime ? startTime : null;
  const previouslyLoggedTodayMinutes = (timesheetRows ?? []).reduce(
    (total, entry) => {
      if (!entry.end || toDateKey(new Date(entry.start)) !== todayKey) {
        return total;
      }
      return total + Math.max(0, entry.end - entry.start) / 60_000;
    },
    0,
  );

  useEffect(() => {
    if (Platform.OS !== "android") return;

    if (!isClockedIn || !startTime) {
      if (notificationSession.current !== null) {
        notificationSession.current = null;
        stopWorkSessionNotification().catch((error: unknown) => {
          Alert.alert(
            "Notification could not be dismissed",
            error instanceof Error ? error.message : "Please close it from the notification panel.",
          );
        });
      }
      return;
    }

    if (notificationSession.current === startTime) return;
    notificationSession.current = startTime;

    startWorkSessionNotification(
      startTime,
      todayRequiredMinutes,
      previouslyLoggedTodayMinutes,
    )
      .then((result) => {
        if (result === "permission-denied") {
          Alert.alert(
            "Notifications are off",
            "Allow notifications for Another Sheet in Android settings to see your live work progress in the notification panel.",
          );
          return;
        }
        if (result === "disabled") return;
        if (activeSession.current !== startTime) {
          return stopWorkSessionNotification();
        }
      })
      .catch((error: unknown) => {
        if (activeSession.current !== startTime) return;
        notificationSession.current = null;
        Alert.alert(
          "Live notification unavailable",
          error instanceof Error
            ? error.message
            : "Could not start the work-session notification.",
        );
      });
  }, [
    isClockedIn,
    startTime,
    todayRequiredMinutes,
    previouslyLoggedTodayMinutes,
  ]);

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <ThemedText style={styles.eyebrow}>TIMESHEET</ThemedText>
          <ThemedText type="title">Time tracker</ThemedText>
        </View>
        <View style={styles.timerSection}>
          <View style={[styles.status, { borderColor: accent }]}>
            <View
              style={[
                styles.statusDot,
                { backgroundColor: isClockedIn ? "#2e9b69" : "#8b9296" },
              ]}
            />
            <ThemedText style={styles.statusText}>
              {isClockedIn ? "Currently working" : "Not clocked in"}
            </ThemedText>
          </View>
          <ThemedText style={styles.timer}>{timeIn}</ThemedText>
          <ThemedText style={styles.caption}>Current session</ThemedText>
          <View style={styles.dailyTotal}>
            <ThemedText style={styles.dailyTotalLabel}>TOTAL TODAY</ThemedText>
            <ThemedText style={styles.dailyTotalValue}>
              {formatWorkDuration(todayTotalMinutes)}
            </ThemedText>
          </View>
        </View>

        <View style={styles.progressCard}>
          {isClockedIn && (
            <View style={styles.dayProgress}>
              <View style={styles.cardHeading}>
                <View style={styles.headingText}>
                  <ThemedText style={styles.cardEyebrow}>
                    TODAY&apos;S PROGRESS
                  </ThemedText>
                  <ThemedText type="defaultSemiBold">
                    {todayTotalMinutes >= todayRequiredMinutes
                      ? "Daily target reached"
                      : "Your workday is underway"}
                  </ThemedText>
                </View>
                <View
                  style={[
                    styles.progressIcon,
                    { backgroundColor: `${accent}18` },
                  ]}
                >
                  <IconSymbol name="clock" size={20} color={accent} />
                </View>
              </View>

              <View style={styles.progressLabels}>
                <ThemedText style={styles.progressValue}>
                  {formatWorkDuration(todayTotalMinutes)}
                </ThemedText>
                <ThemedText style={styles.progressGoal}>
                  of {formatWorkDuration(todayRequiredMinutes)}
                </ThemedText>
              </View>
              <View
                accessibilityRole="progressbar"
                accessibilityLabel="Today's required work progress"
                accessibilityValue={{
                  min: 0,
                  max: todayRequiredMinutes,
                  now: Math.min(todayTotalMinutes, todayRequiredMinutes),
                }}
                style={styles.progressTrack}
              >
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${dailyProgress * 100}%` as `${number}%`,
                      backgroundColor: "#2e9b69",
                    },
                  ]}
                />
              </View>
              <ThemedText style={styles.progressFootnote}>
                {todayTotalMinutes >= todayRequiredMinutes
                  ? `${formatWorkDuration(
                      todayTotalMinutes - todayRequiredMinutes,
                    )} extra today`
                  : `${formatWorkDuration(
                      todayRequiredMinutes - todayTotalMinutes,
                    )} remaining to reach today’s target`}
              </ThemedText>
            </View>
          )}

          <View
            style={[
              styles.monthProgress,
              isClockedIn && styles.monthProgressSeparated,
            ]}
          >
            <View style={styles.monthSummary}>
              <View style={styles.headingText}>
                <ThemedText style={styles.cardEyebrow}>THIS MONTH</ThemedText>
                <ThemedText type="defaultSemiBold">
                  {monthBalance.loggedDays
                    ? `${monthBalance.loggedDays} ${
                        monthBalance.loggedDays === 1
                          ? "working day"
                          : "working days"
                      } logged`
                    : "No workdays logged yet"}
                </ThemedText>
              </View>
              {monthBalance.loggedDays > 0 && (
                <ThemedText
                  style={[
                    styles.monthDifference,
                    {
                      color: monthDifference >= 0 ? "#2e9b69" : "#c84c42",
                    },
                  ]}
                >
                  {monthDifference >= 0 ? "+" : "-"}
                  {formatWorkDuration(monthDifference)}
                </ThemedText>
              )}
            </View>
            {monthBalance.loggedDays > 0 && (
              <ThemedText style={styles.monthDetail}>
                {formatWorkDuration(monthBalance.loggedMinutes)} logged ·{" "}
                {formatWorkDuration(monthBalance.requiredMinutes)} required
              </ThemedText>
            )}
            {!isClockedIn && (
              <ThemedText style={styles.monthDetail}>
                Clock in on a day to count it toward your monthly requirement.
              </ThemedText>
            )}
          </View>
        </View>

        <View style={styles.footer}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: false }}
            onPress={() => logTime()}
            style={({ pressed }) => [
              styles.logButton,
              { backgroundColor: isClockedIn ? "#a84037" : accent },
              pressed && styles.pressed,
            ]}
          >
            <IconSymbol
              name={isClockedIn ? "stop.fill" : "play.fill"}
              size={22}
              color="#ffffff"
            />
            <ThemedText style={styles.logButtonText}>
              {isClockedIn ? "Clock out" : "Clock in"}
            </ThemedText>
          </Pressable>
          {isClockedIn && startTime && (
            <View style={styles.startTime}>
              <ThemedText style={styles.startLabel}>SESSION STARTED</ThemedText>
              <ThemedText style={styles.startValue}>
                {new Date(startTime).toLocaleString()}
              </ThemedText>
            </View>
          )}
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 24,
    gap: 24,
  },
  header: {
    gap: 8,
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: "700",
    color: "#718087",
  },
  timerSection: {
    alignItems: "center",
    gap: 16,
  },
  status: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 14,
    fontWeight: "600",
  },
  timer: {
    fontSize: 56,
    lineHeight: 64,
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
  },
  caption: {
    fontSize: 14,
    color: "#718087",
  },
  dailyTotal: {
    alignItems: "center",
    gap: 5,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#7f8a8e55",
    paddingTop: 16,
    marginTop: 2,
  },
  dailyTotalLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: "#718087",
  },
  dailyTotalValue: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: "600",
    fontVariant: ["tabular-nums"],
  },
  progressCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#8b929655",
    backgroundColor: "#8b92960d",
    gap: 14,
  },
  dayProgress: {
    gap: 10,
  },
  cardHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  headingText: {
    flex: 1,
    gap: 3,
  },
  cardEyebrow: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.6,
    color: "#718087",
  },
  progressIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  progressLabels: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 5,
  },
  progressValue: {
    fontSize: 20,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  progressGoal: {
    color: "#718087",
    fontSize: 13,
  },
  progressTrack: {
    height: 9,
    borderRadius: 5,
    overflow: "hidden",
    backgroundColor: "#8b929633",
  },
  progressFill: {
    height: "100%",
    borderRadius: 5,
  },
  progressFootnote: {
    color: "#718087",
    fontSize: 12,
  },
  monthProgress: {
    gap: 5,
  },
  monthProgressSeparated: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#8b929655",
    paddingTop: 12,
  },
  monthSummary: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  monthDifference: {
    fontSize: 16,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  monthDetail: {
    color: "#718087",
    fontSize: 12,
  },
  footer: {
    gap: 14,
  },
  logButton: {
    minHeight: 60,
    borderRadius: 8,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  logButtonText: {
    color: "#ffffff",
    fontSize: 17,
    fontWeight: "700",
  },
  pressed: {
    opacity: 0.82,
  },
  startTime: {
    gap: 5,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: "#7f8a8e55",
    paddingTop: 14,
  },
  startLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: "#718087",
  },
  startValue: {
    fontSize: 15,
  },
});
