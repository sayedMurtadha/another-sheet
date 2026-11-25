import { sql } from "drizzle-orm";
import { integer, sqliteTable } from "drizzle-orm/sqlite-core";

export const timesheets = sqliteTable("timesheets", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  start: integer("start")
    .notNull()
    .default(sql<number>`(unixepoch())`),
  end: integer("end"),
  estimated: integer("estimated", { mode: "boolean" }).notNull().default(false),
});

export type Timesheet = typeof timesheets.$inferSelect;
