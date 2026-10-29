import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColorScheme } from "@/hooks/use-color-scheme";
import useTimesheetLogger from "@/hooks/useTimesheetLogger.hook";
import { Pressable, StyleSheet, View } from "react-native";

export default function Index() {
  const { isNewLog, logTime, startTime, timeIn, timesheetRows } =
    useTimesheetLogger();
  const colorScheme = useColorScheme();
  const accent = colorScheme === "dark" ? "#25a58a" : "#0a7ea4";
  const isClockedIn = !isNewLog;
  const now = Date.now();
  const today = new Date();
  const todayTotalMs = (timesheetRows ?? []).reduce((total, entry) => {
    const startDate = new Date(entry.start);
    if (
      startDate.getFullYear() !== today.getFullYear() ||
      startDate.getMonth() !== today.getMonth() ||
      startDate.getDate() !== today.getDate()
    ) {
      return total;
    }
    return total + Math.max(0, (entry.end ?? now) - entry.start);
  }, 0);
  const todayTotalSeconds = Math.floor(todayTotalMs / 1000);
  const todayTotal = `${String(Math.floor(todayTotalSeconds / 3600)).padStart(2, "0")}:${String(
    Math.floor((todayTotalSeconds % 3600) / 60),
  ).padStart(2, "0")}:${String(todayTotalSeconds % 60).padStart(2, "0")}`;

  return (
    <ThemedView style={styles.container}>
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
          <ThemedText style={styles.dailyTotalValue}>{todayTotal}</ThemedText>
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
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 24,
    justifyContent: "space-between",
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
  footer: {
    gap: 22,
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
