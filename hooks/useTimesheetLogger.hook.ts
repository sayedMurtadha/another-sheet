import { useEffect, useState } from "react";
import useAppDb from "./db/useAppDb.hook";

export default function useTimesheetLogger() {
  const { newestTimesheetRow, timesheetRows, updateEntry, saveEntry } = useAppDb();
  const isNewLog = !newestTimesheetRow || newestTimesheetRow.end;
  const startTime = newestTimesheetRow?.start;

  const logTime = (isIn: boolean | undefined = undefined) => {
    if (isNewLog || isIn) {
      saveEntry({
        start: Date.now(),
        end: null,
      });
    } else {
      updateEntry({
        ...newestTimesheetRow,
        end: Date.now(),
      });
    }
  };

  const [timeIn, setTimeIn] = useState("");

  useEffect(() => {
    if (isNewLog || !startTime) {
      setTimeIn("00:00:00");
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
          "0",
        )}:${String(seconds).padStart(2, "0")}`,
      );
    }, 1000);

    return () => {
      clearInterval(interval);
    };
  }, [startTime, isNewLog]);

  return { isNewLog, startTime, timeIn, logTime, timesheetRows };
}
