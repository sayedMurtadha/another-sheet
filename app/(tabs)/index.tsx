import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import useTimesheetLogger from "@/hooks/useTimesheetLogger.hook";
import { Button } from "@react-navigation/elements";
import { StyleSheet, View } from "react-native";

export default function Index() {
  const { isNewLog, logTime, startTime, timeIn } = useTimesheetLogger();

  return (
    <ThemedView style={styles.container}>
      <ThemedView style={styles.content}>
        <Button onPress={() => logTime()} style={styles.logBtn}>
          Log Time {isNewLog ? "in" : "out"}
        </Button>
        <View>
          <ThemedText type="title" style={styles.elapsedTime}>
            {timeIn}
          </ThemedText>
          <ThemedText>
            Log In time:{" "}
            {!isNewLog && startTime
              ? new Date(startTime).toLocaleString()
              : "Not yet started"}
          </ThemedText>
        </View>
      </ThemedView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 32,
  },
  content: {
    gap: 16,
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  logBtn: {
    height: 120,
    textAlign: "center",
    justifyContent: "center",
    borderRadius: 100,
  },
  elapsedTime: {
    fontSize: 40,
    margin: 10,
    textAlign: "center",
    fontWeight: 700,
  },
});
