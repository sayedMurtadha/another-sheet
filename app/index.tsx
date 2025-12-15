import useTimesheetLogger from "@/hooks/useTimesheetLogger.hook";
import { Button } from "@react-navigation/elements";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Text, View } from "react-native";

export default function Index() {
  const { isNewLog, logTime, startTime } = useTimesheetLogger();
  const [timeIn, setTimeIn] = useState("");

  useEffect(() => {
    if (isNewLog || !startTime) {
      setTimeIn("Not Started");
      return;
    }
    const interval = setInterval(() => {
      let timeElapsed = (Date.now() - startTime) / 1000;
      let factor = 60 * 60;
      const hours = Math.floor(timeElapsed / factor);
      timeElapsed -= hours * factor;
      factor = 60;
      const minutes = Math.floor(timeElapsed / factor);
      timeElapsed -= minutes * factor;
      const seconds = Math.floor(timeElapsed);
      setTimeIn(
        `${String(hours).padStart(2, "0")}:${String(minutes).padStart(
          2,
          "0"
        )}:${String(seconds).padStart(2, "0")}`
      );
    }, 1000);

    return () => {
      clearInterval(interval);
    };
  }, [startTime, isNewLog]);
  return (
    <View style={{ height: "100%" }}>
      <Button
        onPress={() => logTime()}
        style={{ marginTop: "auto", marginBottom: "auto" }}
      >
        Log Time {isNewLog ? "in" : "out"}
      </Button>

      <Text>
        Log In time:{" "}
        {!isNewLog && startTime
          ? new Date(startTime).toLocaleString()
          : "Not yet started"}
      </Text>
      <Text>Current time in: {timeIn}</Text>

      <Button
        onPress={() => router.navigate("/screens/TimesheetExample")}
        style={{ marginTop: "auto", marginBottom: 4, height: 50 }}
      >
        Open example
      </Button>
    </View>
  );
}
