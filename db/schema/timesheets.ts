import { sql } from "drizzle-orm";
import { integer, sqliteTable } from "drizzle-orm/sqlite-core";

export const timesheets = sqliteTable("timesheets", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  start: integer("start")
    .notNull()
    .default(sql<number>`(unixepoch())`),
  end: integer("end"),
});

export type Timesheet = typeof timesheets.$inferSelect;
