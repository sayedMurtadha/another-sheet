import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const workSettings = sqliteTable("work_settings", {
  id: integer("id").primaryKey().default(1),
  normalDailyMinutes: integer("normal_daily_minutes").notNull().default(480),
  ramadanDailyMinutes: integer("ramadan_daily_minutes").notNull().default(360),
});

export const ramadanPeriods = sqliteTable("ramadan_periods", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  startDate: text("start_date").notNull(),
  endDate: text("end_date").notNull(),
});
