import { Timesheet } from "@/db/schema/timesheets";

export type MonthBalance = {
  month: number;
  loggedDays: number;
  loggedMinutes: number;
  requiredMinutes: number;
};

type RamadanPeriod = {
  startDate: string;
  endDate: string;
};

export function toDateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate(),
  ).padStart(2, "0")}`;
}

export function calculateMonthBalance(
  entries: Timesheet[],
  year: number,
  month: number,
  now: number,
  normalDailyMinutes: number,
  ramadanDailyMinutes: number,
  periods: RamadanPeriod[],
): MonthBalance {
  const loggedDays = new Set<string>();
  let loggedMinutes = 0;

  entries.forEach((entry) => {
    const start = new Date(entry.start);
    if (start.getFullYear() !== year || start.getMonth() !== month) return;

    loggedDays.add(toDateKey(start));
    loggedMinutes += Math.max(0, (entry.end ?? now) - entry.start) / 60_000;
  });

  const requiredMinutes = Array.from(loggedDays).reduce(
    (total, dateKey) => {
      const isRamadan = periods.some(
        (period) => dateKey >= period.startDate && dateKey <= period.endDate,
      );
      return total + (isRamadan ? ramadanDailyMinutes : normalDailyMinutes);
    },
    0,
  );

  return {
    month,
    loggedDays: loggedDays.size,
    loggedMinutes,
    requiredMinutes,
  };
}

export function calculateYearBalances(
  entries: Timesheet[],
  year: number,
  now: number,
  normalDailyMinutes: number,
  ramadanDailyMinutes: number,
  periods: RamadanPeriod[],
) {
  return Array.from({ length: 12 }, (_, month) =>
    calculateMonthBalance(
      entries,
      year,
      month,
      now,
      normalDailyMinutes,
      ramadanDailyMinutes,
      periods,
    ),
  );
}

export function formatWorkDuration(minutes: number) {
  const roundedMinutes = Math.round(Math.abs(minutes));
  const hours = Math.floor(roundedMinutes / 60);
  const remainingMinutes = roundedMinutes % 60;
  if (!hours) return `${remainingMinutes}m`;
  if (!remainingMinutes) return `${hours}h`;
  return `${hours}h ${remainingMinutes}m`;
}
