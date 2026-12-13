import {
  toGregorian,
  toJalaali,
  jalaaliMonthLength,
  j2d,
  d2j,
} from "jalaali-js";
export { jalaaliMonthLength, j2d, d2j };
export type Day = { jy: number; jm: number; jd: number };
export const MIN_YEAR = 1200;
export { months } from "../src/date";
export type { Locale } from "../src/date";
export function digits(value: string | number) {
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
export function today(): Day {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kabul",
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(new Date());
  const part = (type: string) =>
    Number(parts.find((p) => p.type === type)!.value);
  return toJalaali(part("year"), part("month"), part("day"));
}
export function format(day: Day) {
  return digits(
    `${day.jy}/${String(day.jm).padStart(2, "0")}/${String(day.jd).padStart(2, "0")}`,
  );
}
export { parse } from "../src/date";
