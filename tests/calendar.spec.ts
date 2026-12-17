import { test, expect } from "@playwright/test";
import { getCalendar, MIN_DATE, MAX_DATE } from "../src/calendar";

test("calendar conversions round-trip known dates, bounds, and Hijri year transitions", () => {
  for (const calendar of ["persian", "gregorian", "arabic"] as const) {
    const adapter = getCalendar(calendar);
    for (const iso of [MIN_DATE, "1996-05-15", "2000-02-29", "2026-12-16", MAX_DATE]) {
      expect(adapter.toISO(adapter.fromISO(iso)!)).toBe(iso);
    }
    expect(adapter.fromISO("2026-02-30")).toBeNull();
    expect(adapter.fromISO("1800-01-01")).toBeNull();
  }
  const gregorian = getCalendar("gregorian");
  expect(gregorian.parse("2000/02/29")).not.toBeNull();
  expect(gregorian.parse("1900/02/29")).toBeNull();
  expect(getCalendar("persian").parse("1399/12/30")).not.toBeNull();
  expect(getCalendar("persian").parse("1400/12/30")).toBeNull();
  const arabic = getCalendar("arabic");
  expect(arabic.toISO({ jy: 1445, jm: 1, jd: 1 })).toBe("2023-07-19");
  expect(arabic.parse("1445/12/30")).not.toBeNull();
  expect(arabic.parse("1446/12/30")).toBeNull();
  // Check arithmetic Hijri conversion against Intl's civil Hijri implementation.
  const formatter = new Intl.DateTimeFormat("en-US-u-ca-islamic-civil-nu-latn", {
    timeZone: "UTC", year: "numeric", month: "numeric", day: "numeric",
  });
  for (let year = 1400; year < 1430; year++) {
    for (const month of [1, 12]) {
      const day = { jy: year, jm: month, jd: arabic.monthLength(year, month) };
      const parts = formatter.formatToParts(new Date(`${arabic.toISO(day)}T00:00:00Z`));
      const part = (type: string) => Number(parts.find(p => p.type === type)!.value);
      expect([part("year"), part("month"), part("day")]).toEqual([year, month, day.jd]);
      expect(arabic.fromDayNumber(arabic.toDayNumber(day))).toEqual(day);
    }
  }
});

test("switching calendars preserves the selected day and supports localized input and bounds", async ({ page }) => {
  await page.goto("/?fixture");
  await page.getByLabel("Language", { exact: true }).selectOption("en");
  const root = page.locator(".custom-root");
  const input = page.getByLabel("Appointment", { exact: true });
  const calendar = page.getByLabel("Calendar system");
  const hidden = page.locator('input[name="appointment"]');
  await input.click();
  await expect(input).toHaveValue("1375/02/26");
  for (const [system, draft, heading, firstWeekday] of [
    ["gregorian", "1996/05/15", "May, 1996", "Sun"],
    ["arabic", "1416/12/26", "Dhuʻl-Hijjah, 1416", "Sat"],
    ["persian", "1375/02/26", "Sawr, 1375", "Sat"],
  ]) {
    await calendar.selectOption(system!);
    await expect(input).toHaveValue(draft!);
    await expect(hidden).toHaveValue(draft!.replaceAll("/", "-"));
    await input.click();
    await expect(root.locator(".calender__monthTitle")).toHaveText(heading!);
    await expect(root.locator(".calender__weekday").first()).toHaveText(firstWeekday!);
    await expect(root.locator('[data-date="1996-05-15"]')).toHaveAttribute("data-selected", "true");
    await expect(root.locator('[data-date="1996-05-17"]')).toBeDisabled();
  }
  await calendar.selectOption("gregorian");
  await input.fill("1996/05/16");
  await expect(hidden).toHaveValue("1996-05-16");
  await expect(page.getByTestId("value")).toHaveText("1996-05-16");
  await input.fill("1996/02/30");
  await expect(input).toHaveAttribute("aria-invalid", "true");
  await expect(hidden).toHaveValue("");
  await input.fill("1996/05/15");
  await calendar.selectOption("arabic");
  await input.click();
  await root.locator(".calender__yearSelect").click();
  await expect(root.locator('[data-year="1416"]')).toHaveAttribute("aria-pressed", "true");
  await root.locator('[data-year="1416"]').click();
  await root.locator(".calender__monthSelect").click();
  await root.locator('[data-month="12"]').click();
  await root.locator('[data-date="1996-05-16"]').click();
  await expect(hidden).toHaveValue("1416-12-27");
  await expect(page.getByTestId("value")).toHaveText("1416-12-27");
  await expect(input).toHaveValue("1416/12/27");
  await page.getByLabel("Language", { exact: true }).selectOption("fa");
  await expect(input).toHaveValue("۱۴۱۶/۱۲/۲۷");
  await expect(root).toHaveAttribute("dir", "rtl");
});

test("Gregorian keyboard navigation crosses months and leap days", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("combobox", { name: "locale", exact: true }).selectOption("English");
  await page.getByRole("combobox", { name: "calendar", exact: true }).selectOption("gregorian");
  const input = page.getByRole("textbox", { name: "Date", exact: true });
  await input.fill("2024/02/28");
  await page.getByRole("heading", { name: "Calendar playground" }).click();
  await input.click();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator('[data-date="2024-02-29"]')).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator('[data-date="2024-03-01"]')).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(input).toHaveValue("2024/03/01");
});
