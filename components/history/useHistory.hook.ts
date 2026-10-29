import { Timesheet } from "@/db/schema/timesheets";
import useAppDb from "@/hooks/db/useAppDb.hook";

interface HistoryFilter {
  startDate?: Date;
  endDate?: Date;
}
export default function useHistory(
  filter: HistoryFilter | undefined = undefined,
) {
  let dbFilter = undefined;
  if (filter) {
    const min = filter.startDate?.setHours(0);
    const max = filter.endDate?.setHours(24);
    const start = min ? new Date(min) : undefined;
    const end = max ? new Date(max) : undefined;
    dbFilter = { startDate: start, endDate: end };
  }
  const { timesheetRows } = useAppDb(dbFilter);

  const groupedRows = timesheetRows?.reduce<Record<string, Timesheet[]>>(
    (acc, cur) => {
      const date = new Date(cur.start).toLocaleDateString();
      if (!(date in acc)) {
        acc[date] = [];
      }
      acc[date].push(cur);

      return acc;
    },
    {},
  );

  return { timesheetRows, groupedRows };
}
