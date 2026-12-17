import { d2g, g2d } from "jalaali-js";
import * as persian from "./date.js";
import type { Day, Locale } from "./date.js";

export type Calendar = "persian" | "gregorian" | "arabic";

// All calendars share the library's existing supported ISO date range.
export const MIN_DATE = persian.gregorian({ jy: 1200, jm: 1, jd: 1 });
export const MAX_DATE = persian.gregorian({ jy: 3177, jm: 12, jd: 29 });
const islamicEpoch = 1948440;
const leapHijri = (year: number) => (11 * year + 14) % 30 < 11;
const hijriDayNumber = (day: Day) => islamicEpoch - 1 + day.jd +
  Math.ceil(29.5 * (day.jm - 1)) + 354 * (day.jy - 1) +
  Math.floor((3 + 11 * day.jy) / 30);

export function getCalendar(calendar: Calendar = "persian") {
  function toDayNumber(day: Day): number {
    if (calendar === "persian") return persian.j2d(day.jy, day.jm, day.jd);
    if (calendar === "gregorian") return g2d(day.jy, day.jm, day.jd);
    return hijriDayNumber(day);
  }
  function fromDayNumber(number: number): Day {
    if (calendar === "persian") return persian.d2j(number);
    if (calendar === "gregorian") {
      const { gy, gm, gd } = d2g(number);
      return { jy: gy, jm: gm, jd: gd };
    }
    const jy = Math.floor((30 * (number - islamicEpoch) + 10646) / 10631);
    let jm = 1;
    while (jm < 12 && hijriDayNumber({ jy, jm: jm + 1, jd: 1 }) <= number) jm++;
    return { jy, jm, jd: number - hijriDayNumber({ jy, jm, jd: 1 }) + 1 };
  }
  function toISO(day: Day): string {
    const { gy, gm, gd } = d2g(toDayNumber(day));
    return `${String(gy).padStart(4, "0")}-${String(gm).padStart(2, "0")}-${String(gd).padStart(2, "0")}`;
  }
  function fromISO(value: string | null | undefined): Day | null {
    if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value < MIN_DATE || value > MAX_DATE) return null;
    const [year, month, day] = value.split("-").map(Number);
    try {
      const result = fromDayNumber(g2d(year!, month!, day!));
      return toISO(result) === value ? result : null;
    } catch {
      return null;
    }
  }
  function monthLength(year: number, month: number): number {
    if (calendar === "persian") return persian.jalaaliMonthLength(year, month);
    if (calendar === "arabic") return month === 12 ? (leapHijri(year) ? 30 : 29) : month % 2 ? 30 : 29;
    return g2d(year + (month === 12 ? 1 : 0), month === 12 ? 1 : month + 1, 1) - g2d(year, month, 1);
  }
  function parse(value: string): Day | null {
    const match = /^(\d{4})[/-](\d{1,2})[/-](\d{1,2})$/.exec(persian.normalize(value));
    if (!match) return null;
    const day = { jy: Number(match[1]), jm: Number(match[2]), jd: Number(match[3]) };
    if (day.jy < 1 || day.jm < 1 || day.jm > 12 || day.jd < 1) return null;
    try {
      if (day.jd > monthLength(day.jy, day.jm)) return null;
      return fromISO(toISO(day)) ? day : null;
    } catch {
      return null;
    }
  }
  function months(locale: Locale): string[] {
    if (calendar === "persian" && Object.hasOwn(persian.months, locale))
      return persian.months[locale as keyof typeof persian.months];
    const formatter = new Intl.DateTimeFormat(locale, {
      calendar: calendar === "arabic" ? "islamic-civil" : calendar === "persian" ? "persian" : "gregory",
      month: "long", timeZone: "UTC",
    });
    return Array.from({ length: 12 }, (_, i) => {
      const iso = toISO({ jy: calendar === "arabic" ? 1447 : calendar === "persian" ? 1405 : 2026, jm: i + 1, jd: 1 });
      return formatter.format(new Date(`${iso}T00:00:00Z`));
    });
  }
  return { toISO, fromISO, toDayNumber, fromDayNumber, monthLength, parse, months,
    today: (timeZone?: string) => fromISO(persian.gregorian(persian.today(timeZone)))!,
    weekStart: calendar === "gregorian" ? 0 : 6,
  };
}
