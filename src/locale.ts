import { getCalendar, type Calendar } from "./calendar.js";
import { dateValue, type Day, type Locale } from "./date.js";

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
const pashtoMonths = {
  gregorian: [
    "جنوري", "فبروري", "مارچ", "اپرېل", "مۍ", "جون",
    "جولای", "اګست", "سپتمبر", "اکتوبر", "نومبر", "دسمبر",
  ],
  arabic: [
    "محرم", "صفر", "ربیع الاول", "ربیع الثاني", "جمادی الاول", "جمادی الثاني",
    "رجب", "شعبان", "رمضان", "شوال", "ذوالقعده", "ذوالحجه",
  ],
};
const ps: typeof en = {
  title: "نېټه وټاکئ",
  placeholder: "کال / میاشت / ورځ",
  date: "نېټه",
  open: "کلیزه پرانیزئ",
  close: "کلیزه وتړئ",
  clear: "نېټه پاکه کړئ",
  previous: "تېره میاشت",
  next: "راتلونکې میاشت",
  previousYear: "تېر کال",
  nextYear: "راتلونکی کال",
  previousYears: "تېر ۱۲ کاله",
  nextYears: "راتلونکي ۱۲ کاله",
  months: "میاشت وټاکئ",
  years: "کال وټاکئ",
  month: "میاشت",
  year: "کال",
  days: "ورځې؛ د تګ راتګ لپاره د غشو تڼۍ وکاروئ",
  invalid: "یوه سمه او د ټاکلو وړ لمریزه نېټه ولیکئ (کال/میاشت/ورځ).",
  weekdays: ["اونۍ", "يونۍ", "دونۍ", "درېنۍ", "څلرنۍ", "پينځنۍ", "جمعه"],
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

export type CalendarLabels = Omit<typeof en, "weekdays">;
type MonthNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
export type Localization = {
  direction?: "ltr" | "rtl";
  /** Ten distinct characters, ordered zero through nine. */
  digits?: string;
  /** One-based month overrides in the active calendar. */
  months?: Partial<Record<MonthNumber, string>>;
  /** Saturday through Friday, regardless of the first displayed day. */
  weekdays?: readonly string[];
  labels?: Partial<CalendarLabels>;
};

function languageTag(locale: Locale) {
  try {
    return new Intl.Locale(locale);
  } catch {
    return new Intl.Locale("en");
  }
}

function direction(tag: Intl.Locale) {
  const info = tag as Intl.Locale & { getTextInfo?: () => { direction: string } };
  return info.getTextInfo?.().direction ??
    (/^(Arab|Hebr|Thaa|Syrc|Nkoo|Adlm|Rohg)$/.test(tag.maximize().script ?? "") ? "rtl" : "ltr");
}

export function localeDefaults(locale: Locale, calendar: Calendar) {
  const tag = languageTag(locale);
  const lang = tag.toString();
  const supported = Intl.DateTimeFormat.supportedLocalesOf(lang).length > 0;
  const resolved = supported ? lang : "en";
  const base = tag.language === "fa" ? fa : tag.language === "ar" ? ar : tag.language === "ps" ? ps : en;
  const invalid = calendar === "persian" ? base.invalid : base === en
    ? `Enter a valid, available ${calendar === "gregorian" ? "Gregorian" : "Hijri"} date (YYYY/MM/DD).`
    : base === ps
    ? `یوه سمه او د ټاکلو وړ ${calendar === "gregorian" ? "میلادي" : "قمري"} نېټه ولیکئ (کال/میاشت/ورځ).`
    : base === ar
    ? `أدخل تاريخًا ${calendar === "gregorian" ? "ميلاديًا" : "هجريًا"} صالحًا ومتاحًا (سنة/شهر/يوم).`
    : `یک تاریخ ${calendar === "gregorian" ? "میلادی" : "هجری قمری"} معتبر و مجاز وارد کنید (سال/ماه/روز).`;
  let weekdays = base.weekdays;
  if (supported && !["fa", "fa-AF", "ar", "en", "ps", "ps-AF"].includes(lang)) {
    const formatter = new Intl.DateTimeFormat(lang, { weekday: "short", timeZone: "UTC" });
    // January 1, 2000 was a Saturday.
    weekdays = Array.from({ length: 7 }, (_, i) => formatter.format(Date.UTC(2000, 0, i + 1)));
  }
  const numbers = new Intl.NumberFormat(resolved, { useGrouping: false });
  const digits = lang === "ar" ? "٠١٢٣٤٥٦٧٨٩"
    : ["fa", "fa-AF", "ps", "ps-AF"].includes(lang) ? "۰۱۲۳۴۵۶۷۸۹"
    : Array.from({ length: 10 }, (_, i) => numbers.format(i)).join("");
  return {
    lang, digits, direction: direction(tag),
    labels: { ...base, invalid },
    weekdays,
    months: base === ps && calendar !== "persian"
      ? pashtoMonths[calendar]
      : getCalendar(calendar).months(base === ps ? "ps-AF" : resolved),
  };
}

export function localize(defaults: ReturnType<typeof localeDefaults>, calendar: Calendar, custom?: Localization) {
  const weekdays = custom?.weekdays ?? defaults.weekdays;
  if (weekdays.length !== 7) throw new RangeError("Calender: weekdays must contain seven names.");
  const names = defaults.months.map((name, i) => custom?.months?.[(i + 1) as MonthNumber] ?? name);
  const text = {
    ...defaults.labels, ...custom?.labels,
    weekdays: calendar === "gregorian" ? [...weekdays.slice(1), weekdays[0]!] : weekdays,
  };
  return { names, text, rtl: (custom?.direction ?? defaults.direction) === "rtl" };
}

export function digitFormatter(symbols: string) {
  const chars = Array.from(symbols);
  if (chars.length !== 10 || new Set(chars).size !== 10 || /[\s/-]/.test(symbols))
    throw new RangeError("Calender: digits must contain ten distinct characters without spaces or date separators.");
  const digits = (value: string | number) => String(value).replace(/\d/g, n => chars[Number(n)]!);
  const latin = (text: string) => Array.from(text, char => {
    const index = chars.indexOf(char);
    return index < 0 ? char : String(index);
  }).join("");
  const format = (day: Day) => digits(dateValue(day).replaceAll("-", "/"));
  return { digits, latin, format };
}
