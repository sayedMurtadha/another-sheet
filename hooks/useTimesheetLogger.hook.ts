import useAppDb from "./db/useAppDb.hook";

export default function useTimesheetLogger() {
  const { newestTimesheetRow, updateEntry, saveEntry } = useAppDb();
  const isNewLog = !newestTimesheetRow || newestTimesheetRow.end;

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

  return { isNewLog, startTime: newestTimesheetRow?.start, logTime };
}
