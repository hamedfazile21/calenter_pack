import {
  toGregorian,
  toJalaali,
  isValidJalaaliDate,
  jalaaliMonthLength,
  j2d,
  d2j,
} from "jalaali-js";
export { jalaaliMonthLength, j2d, d2j };
export type Day = { jy: number; jm: number; jd: number };
export const MIN_YEAR = 1200;
const persianMonths = [
  "فروردین",
  "اردیبهشت",
  "خرداد",
  "تیر",
  "مرداد",
  "شهریور",
  "مهر",
  "آبان",
  "آذر",
  "دی",
  "بهمن",
  "اسفند",
];
export const months = {
  en: [
    "Farvardin",
    "Ordibehesht",
    "Khordad",
    "Tir",
    "Mordad",
    "Shahrivar",
    "Mehr",
    "Aban",
    "Azar",
    "Dey",
    "Bahman",
    "Esfand",
  ],
  fa: persianMonths,
  "fa-AF": [
    "حمل",
    "ثور",
    "جوزا",
    "سرطان",
    "اسد",
    "سنبله",
    "میزان",
    "عقرب",
    "قوس",
    "جدی",
    "دلو",
    "حوت",
  ],
  "fa-IR": persianMonths,
};
export type Locale = keyof typeof months;
export function digits(value: string | number, locale: Locale = "en") {
  if (locale === "en") return normalize(String(value));
  return String(value).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)]!);
}
export function normalize(value: string) {
  return value
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 1776))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632))
    .replace(/[\u200e\u200f\u061c]/g, "")
    .trim();
}
export function gregorian(day: Day) {
  const { gy, gm, gd } = toGregorian(day.jy, day.jm, day.jd);
  return `${gy}-${String(gm).padStart(2, "0")}-${String(gd).padStart(2, "0")}`;
}
export function fromGregorian(value: string): Day {
  const [y, m, d] = value.split("-").map(Number);
  return toJalaali(y!, m!, d!);
}
export function today(timeZone = "Asia/Kabul"): Day {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(new Date());
  const part = (type: string) =>
    Number(parts.find((p) => p.type === type)!.value);
  return toJalaali(part("year"), part("month"), part("day"));
}
export function format(day: Day, locale: Locale = "en") {
  return digits(
    `${day.jy}/${String(day.jm).padStart(2, "0")}/${String(day.jd).padStart(2, "0")}`,
    locale,
  );
}
export function parse(value: string): Day | null {
  const match = /^(\d{4})[/-](\d{1,2})[/-](\d{1,2})$/.exec(normalize(value));
  if (!match) return null;
  const day = {
    jy: Number(match[1]),
    jm: Number(match[2]),
    jd: Number(match[3]),
  };
  if (
    day.jy < MIN_YEAR ||
    day.jy > 3177 ||
    !isValidJalaaliDate(day.jy, day.jm, day.jd)
  )
    return null;
  return day;
}

export function parseISO(value: string | null | undefined): Day | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  try {
    const day = fromGregorian(value);
    return day.jy >= MIN_YEAR && day.jy <= 3177 && gregorian(day) === value
      ? day
      : null;
  } catch {
    return null;
  }
}
