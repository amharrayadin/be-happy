import { describe, expect, it } from "vitest";
import { getWitaDayBounds, getWitaIsoWeek } from "../../lib/week";

describe("WITA ISO week handling", () => {
  it("keeps Sunday 23:59 WITA in the current week", () => {
    expect(getWitaIsoWeek(new Date("2026-12-27T15:59:00.000Z"))).toEqual({ isoYear: 2026, isoWeek: 52 });
  });

  it("starts a new ISO week at Monday 00:00 WITA", () => {
    expect(getWitaIsoWeek(new Date("2026-12-27T16:00:00.000Z"))).toEqual({ isoYear: 2026, isoWeek: 53 });
  });

  it("uses the ISO week-year when the week crosses New Year", () => {
    expect(getWitaIsoWeek(new Date("2027-01-03T15:59:00.000Z"))).toEqual({ isoYear: 2026, isoWeek: 53 });
  });

  it("maps a WITA calendar day to its UTC interval", () => {
    expect(getWitaDayBounds("2026-01-05")).toEqual({
      start: new Date("2026-01-04T16:00:00.000Z"),
      end: new Date("2026-01-05T16:00:00.000Z"),
    });
  });
});
