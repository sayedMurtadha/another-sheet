import * as schema from "@/db/schema/index";
import { Timesheet, timesheets } from "@/db/schema/timesheets";
import { drizzle, useLiveQuery } from "drizzle-orm/expo-sqlite";
import { sql } from "drizzle-orm/sql";
import { useSQLiteContext } from "expo-sqlite";

export default function useAppDb() {
  const _db = useSQLiteContext();
  const drizzleDb = drizzle(_db, { schema });

  const { data: timesheetRows } = useLiveQuery(
    drizzleDb.select().from(timesheets)
  );

  const clearAll = () => {
    // Added where clause to prevent optimization causing live query not to update
    // REF: https://github.com/drizzle-team/drizzle-orm/issues/2620
    return drizzleDb
      .delete(timesheets)
      .where(sql`1 = 1`)
      .execute();
  };

  const saveEntry = (entry: Omit<Timesheet, "id">) => {
    return drizzleDb.insert(timesheets).values(entry).execute();
  };

  return { saveEntry, clearAll, timesheetRows };
}
