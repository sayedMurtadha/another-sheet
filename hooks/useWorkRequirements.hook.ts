import { ramadanPeriods, workSettings } from "@/db/schema/workRequirements";
import { drizzle, useLiveQuery } from "drizzle-orm/expo-sqlite";
import { asc, eq } from "drizzle-orm/sql";
import { useSQLiteContext } from "expo-sqlite";

export { toDateKey } from "@/utils/workBalance";

export const DEFAULT_WORK_SETTINGS = {
  normalDailyMinutes: 480,
  ramadanDailyMinutes: 360,
};

export function formatDateKey(dateKey: string) {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString();
}

export default function useWorkRequirements() {
  const sqlite = useSQLiteContext();
  const db = drizzle(sqlite);
  const settingsQuery = db.select().from(workSettings).limit(1);
  const periodsQuery = db
    .select()
    .from(ramadanPeriods)
    .orderBy(asc(ramadanPeriods.startDate));
  const { data: settingsRows } = useLiveQuery(settingsQuery);
  const { data: periods = [] } = useLiveQuery(periodsQuery);

  const settings = settingsRows?.[0] ?? DEFAULT_WORK_SETTINGS;

  const saveSettings = (values: typeof DEFAULT_WORK_SETTINGS) =>
    db
      .insert(workSettings)
      .values({ id: 1, ...values })
      .onConflictDoUpdate({
        target: workSettings.id,
        set: values,
      })
      .execute();

  const addRamadanPeriod = (startDate: string, endDate: string) =>
    db.insert(ramadanPeriods).values({ startDate, endDate }).execute();

  const deleteRamadanPeriod = (id: number) =>
    db.delete(ramadanPeriods).where(eq(ramadanPeriods.id, id)).execute();

  return {
    settings,
    periods,
    saveSettings,
    addRamadanPeriod,
    deleteRamadanPeriod,
  };
}
