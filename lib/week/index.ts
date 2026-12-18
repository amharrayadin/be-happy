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

export function formatWitaDate(instant: Date, format = "PPp", locale: "en" | "id" = "en"): string {
  return formatInTimeZone(instant, WITA_TIME_ZONE, format, { locale: locale === "id" ? indonesian : enUS });
}
