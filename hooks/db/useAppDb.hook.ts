import * as schema from "@/db/schema";
import { Timesheet, timesheets } from "@/db/schema/timesheets";
import { drizzle, useLiveQuery } from "drizzle-orm/expo-sqlite";
import { and, desc, eq, gte, lt, sql } from "drizzle-orm/sql";
import { SQLiteColumn } from "drizzle-orm/sqlite-core";
import { useSQLiteContext } from "expo-sqlite";

interface DbFilter {
  startDate?: Date;
  endDate?: Date;
}
export default function useAppDb(filter: DbFilter | undefined = undefined) {
  const _db = useSQLiteContext();
  const drizzleDb = drizzle(_db, { schema });
  const selectQueryAllRows = drizzleDb
    .select()
    .from(timesheets)
    .where(
      and(
        filter?.startDate && gte(timesheets.start, filter?.startDate.getTime()),
        filter?.endDate && lt(timesheets.end, filter?.endDate.getTime()),
      ),
    )
    .orderBy(desc(timesheets.id));
  const { data: timesheetRows = undefined } = useLiveQuery(selectQueryAllRows);

  const selectQueryLatestRow = drizzleDb
    .select()
    .from(timesheets)
    .orderBy(desc(timesheets.id))
    .limit(1);
  const {
    data: [newestTimesheetRow = undefined],
  } = useLiveQuery(selectQueryLatestRow);

  const clearAll = () => {
    // Added where clause to prevent optimization causing live query not to update
    // REF: https://github.com/drizzle-team/drizzle-orm/issues/2620
    return drizzleDb
      .delete(timesheets)
      .where(sql`1 = 1`)
      .execute();
  };

  const saveEntry = (
    entry: Omit<Timesheet, "id" | "estimated"> & { estimated?: boolean },
  ) => {
    return drizzleDb.insert(timesheets).values(entry).execute();
  };

  const updateEntry = (entry: Timesheet) => {
    return drizzleDb
      .update(timesheets)
      .set(entry)
      .where(eq(timesheets.id, entry.id))
      .execute();
  };

  const deleteEntry = (id: number) => {
    return drizzleDb
      .delete(timesheets)
      .where(eq(timesheets.id, id))
      .execute();
  };

  const getEntry = (entry: Partial<Timesheet>) => {
    return drizzleDb
      .select()
      .from(timesheets)
      .where(
        and(
          ...Object.keys(entry).map((key) =>
            eq(
              timesheets[key as keyof Timesheet] as SQLiteColumn,
              entry[key as keyof Timesheet],
            ),
          ),
        ),
      )
      .execute()
      .then(([res]) => {
        if (res) return res;
        throw "Item not found";
      });
  };

  return {
    saveEntry,
    clearAll,
    getEntry,
    updateEntry,
    deleteEntry,
    timesheetRows,
    newestTimesheetRow,
  };
}
