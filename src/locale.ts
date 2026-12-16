import type { Calendar } from "./calendar.js";
import type { Locale } from "./date.js";

const en = {
  title: "Select date",
  placeholder: "YYYY/MM/DD",
  date: "Date",
  open: "Open calendar",
  close: "Close calendar",
  clear: "Clear date",
  previous: "Previous month",
  next: "Next month",
  previousYear: "Previous year",
  nextYear: "Next year",
  previousYears: "Previous 12 years",
  nextYears: "Next 12 years",
  months: "Choose month",
  years: "Choose year",
  month: "Month",
  year: "Year",
  days: "Days; use arrow keys to navigate",
  invalid: "Enter a valid, available Shamsi date (YYYY/MM/DD).",
  weekdays: ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"],
};
const fa: typeof en = {
  title: "انتخاب تاریخ",
  placeholder: "سال / ماه / روز",
  date: "تاریخ",
  open: "باز کردن تقویم",
  close: "بستن تقویم",
  clear: "پاک کردن تاریخ",
  previous: "ماه قبل",
  next: "ماه بعد",
  previousYear: "سال قبل",
  nextYear: "سال بعد",
  previousYears: "۱۲ سال قبل",
  nextYears: "۱۲ سال بعد",
  months: "انتخاب ماه",
  years: "انتخاب سال",
  month: "ماه",
  year: "سال",
  days: "روزها؛ برای حرکت از کلیدهای جهت‌نما استفاده کنید",
  invalid: "یک تاریخ شمسی معتبر و مجاز وارد کنید (سال/ماه/روز).",
  weekdays: ["ش", "ی", "د", "س", "چ", "پ", "ج"],
};
const ar: typeof en = {
  title: "اختر التاريخ",
  placeholder: "سنة / شهر / يوم",
  date: "التاريخ",
  open: "فتح التقويم",
  close: "إغلاق التقويم",
  clear: "مسح التاريخ",
  previous: "الشهر السابق",
  next: "الشهر التالي",
  previousYear: "السنة السابقة",
  nextYear: "السنة التالية",
  previousYears: "١٢ سنة سابقة",
  nextYears: "١٢ سنة تالية",
  months: "اختر الشهر",
  years: "اختر السنة",
  month: "الشهر",
  year: "السنة",
  days: "الأيام؛ استخدم مفاتيح الأسهم للتنقل",
  invalid: "أدخل تاريخًا شمسيًا صالحًا ومتاحًا (سنة/شهر/يوم).",
  weekdays: ["سبت", "أحد", "اثنين", "ثلاثاء", "أربعاء", "خميس", "جمعة"],
};
export function labels(locale: Locale, calendar: Calendar = "persian") {
  const text = locale === "en" ? en : locale === "ar" ? ar : fa;
  return {
    ...text,
    weekdays: calendar === "gregorian" ? [...text.weekdays.slice(1), text.weekdays[0]!] : text.weekdays,
    invalid: calendar === "persian" ? text.invalid : locale === "en"
      ? `Enter a valid, available ${calendar === "gregorian" ? "Gregorian" : "Hijri"} date (YYYY/MM/DD).`
      : locale === "ar"
      ? `أدخل تاريخًا ${calendar === "gregorian" ? "ميلاديًا" : "هجريًا"} صالحًا ومتاحًا (سنة/شهر/يوم).`
      : `یک تاریخ ${calendar === "gregorian" ? "میلادی" : "هجری قمری"} معتبر و مجاز وارد کنید (سال/ماه/روز).`,
  };
}
