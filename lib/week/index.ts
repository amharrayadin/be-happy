import { formatInTimeZone, fromZonedTime } from "date-fns-tz";
import { enUS, id as indonesian } from "date-fns/locale";

export const WITA_TIME_ZONE = "Asia/Makassar";
const DAY_MS = 24 * 60 * 60 * 1000;
const WEEK_MS = 7 * DAY_MS;

export type IsoWeek = { isoYear: number; isoWeek: number };

export function getWitaIsoWeek(instant: Date): IsoWeek {
  const [year, month, day] = formatInTimeZone(instant, WITA_TIME_ZONE, "yyyy-MM-dd")
    .split("-")
    .map(Number);
  const witaDay = Date.UTC(year!, month! - 1, day!);
  const weekday = new Date(witaDay).getUTCDay() || 7;
  const thursday = witaDay + (4 - weekday) * DAY_MS;
  const isoYear = new Date(thursday).getUTCFullYear();
  const januaryFourth = Date.UTC(isoYear, 0, 4);
  const januaryFourthDay = new Date(januaryFourth).getUTCDay() || 7;
  const firstThursday = januaryFourth + (4 - januaryFourthDay) * DAY_MS;

  return { isoYear, isoWeek: 1 + Math.round((thursday - firstThursday) / WEEK_MS) };
}

export function getWitaDayBounds(day: string): { start: Date; end: Date } {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) throw new Error("Day must use YYYY-MM-DD format.");
  const parsed = new Date(`${day}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== day) {
    throw new Error("Day is invalid.");
  }

  const nextDay = new Date(parsed.getTime() + DAY_MS).toISOString().slice(0, 10);
  return {
    start: fromZonedTime(`${day}T00:00:00`, WITA_TIME_ZONE),
    end: fromZonedTime(`${nextDay}T00:00:00`, WITA_TIME_ZONE),
  };
}

export function addWitaCalendarDays(day: string, amount: number): string {
  const parsed = new Date(`${day}T00:00:00.000Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== day) {
    throw new Error("Day is invalid.");
  }
  parsed.setUTCDate(parsed.getUTCDate() + amount);
  return parsed.toISOString().slice(0, 10);
}

function firstIsoMonday(isoYear: number): Date {
  const januaryFourth = new Date(Date.UTC(isoYear, 0, 4));
  const weekday = januaryFourth.getUTCDay() || 7;
  januaryFourth.setUTCDate(januaryFourth.getUTCDate() - weekday + 1);
  return januaryFourth;
}

export function getIsoWeeksInYear(isoYear: number): number {
  const start = firstIsoMonday(isoYear).getTime();
  const nextStart = firstIsoMonday(isoYear + 1).getTime();
  return (nextStart - start) / WEEK_MS;
}

export function getWitaIsoWeekBounds(isoYear: number, isoWeek: number): { start: Date; end: Date } {
  const weeksInYear = getIsoWeeksInYear(isoYear);
  if (!Number.isInteger(isoYear) || !Number.isInteger(isoWeek) || isoWeek < 1 || isoWeek > weeksInYear) {
    throw new Error("ISO week is invalid.");
  }
  const firstMonday = firstIsoMonday(isoYear);
  firstMonday.setUTCDate(firstMonday.getUTCDate() + (isoWeek - 1) * 7);
  const monday = firstMonday.toISOString().slice(0, 10);
  const followingMonday = addWitaCalendarDays(monday, 7);
  return {
    start: getWitaDayBounds(monday).start,
    end: getWitaDayBounds(followingMonday).start,
  };
}

export function getWitaMonthBounds(year: number, month: number): { start: Date; end: Date } {
  if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) {
    throw new Error("Month is invalid.");
  }
  const firstDay = new Date(Date.UTC(year, month - 1, 1)).toISOString().slice(0, 10);
  const nextMonth = new Date(Date.UTC(year, month, 1)).toISOString().slice(0, 10);
  return {
    start: getWitaDayBounds(firstDay).start,
    end: getWitaDayBounds(nextMonth).start,
  };
}

export function getDaysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function getIsoWeekday(day: string): number {
  const parsed = new Date(`${day}T00:00:00.000Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== day) {
    throw new Error("Day is invalid.");
  }
  return parsed.getUTCDay() || 7;
}

export function formatWitaDate(instant: Date, format = "PPp", locale: "en" | "id" = "en"): string {
  return formatInTimeZone(instant, WITA_TIME_ZONE, format, { locale: locale === "id" ? indonesian : enUS });
}
