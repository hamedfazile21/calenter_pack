import { test, expect } from "@playwright/test";

test("Arabic locale localizes every calendar and preserves ISO dates when switching languages", async ({ page }) => {
  await page.goto("/?fixture");
  const root = page.locator(".custom-root");
  const input = page.getByLabel("Appointment", { exact: true });
  const hidden = page.locator('input[name="appointment"]');
  await page.getByLabel("Language", { exact: true }).selectOption("ar");
  await expect(root).toHaveAttribute("lang", "ar");
  await expect(root).toHaveAttribute("dir", "rtl");
  await expect(input).toHaveAttribute("placeholder", "سنة / شهر / يوم");
  for (const [calendar, draft, month, year] of [
    ["persian", "١٣٧٥/٠٢/٢٦", "ثور", "١٣٧٥"],
    ["gregorian", "١٩٩٦/٠٥/١٥", "مايو", "١٩٩٦"],
    ["arabic", "١٤١٦/١٢/٢٦", "ذو الحجة", "١٤١٦"],
  ]) {
    await page.getByLabel("Calendar system").selectOption(calendar!);
    await expect(input).toHaveValue(draft!);
    await expect(hidden).toHaveValue("1996-05-15");
    await input.click();
    const dialog = page.getByRole("dialog", { name: "اختر التاريخ", exact: true });
    await expect(dialog).toBeVisible();
    await expect(root.locator(".calender__monthSelect")).toHaveText(month!);
    await expect(root.locator(".calender__yearSelect")).toHaveText(year!);
    await expect(root.locator(".calender__weekday").first()).toHaveText(calendar === "gregorian" ? "أحد" : "سبت");
    await page.keyboard.press("ArrowLeft");
    await expect(root.locator('[data-date="1996-05-16"]')).toBeFocused();
    await root.getByRole("button", { name: `السنة: ${year}`, exact: true }).click();
    await expect(root.getByRole("group", { name: "اختر السنة", exact: true })).toBeVisible();
    await root.locator('[data-year][aria-pressed="true"]').click();
    await page.keyboard.press("Escape");
    await input.fill("١٩٩٦/١٣/٤٥");
    await expect(input).toHaveAttribute("aria-invalid", "true");
    expect(await input.evaluate(el => (el as HTMLInputElement).validationMessage)).toContain("أدخل تاريخًا");
    await input.fill(draft!);
    await expect(input).toHaveAttribute("aria-invalid", "false");
    await expect(hidden).toHaveValue("1996-05-15");
  }
  await page.getByLabel("Language", { exact: true }).selectOption("fa");
  await expect(input).toHaveValue("۱۴۱۶/۱۲/۲۶");
  await page.getByLabel("Language", { exact: true }).selectOption("en");
  await expect(input).toHaveValue("1416/12/26");
  await expect(root).toHaveAttribute("dir", "ltr");
  await expect(hidden).toHaveValue("1996-05-15");
});

test("playground exposes English, Persian, and Arabic locales", async ({ page }) => {
  await page.goto("/");
  const locale = page.getByRole("combobox", { name: "locale", exact: true });
  for (const [language, code, direction] of [["Persian", "fa", "rtl"], ["Arabic", "ar", "rtl"], ["English", "en", "ltr"]]) {
    await locale.selectOption(language!);
    await expect(page.locator(".calender__root")).toHaveAttribute("lang", code!);
    await expect(page.locator(".calender__root")).toHaveAttribute("dir", direction!);
  }
});

test("Persian is the default locale in the library and playground", async ({ page }) => {
  await page.goto("/?fixture");
  const root = page.locator(".custom-root");
  await expect(root).toHaveAttribute("lang", "fa");
  await expect(root).toHaveAttribute("dir", "rtl");
  await expect(page.getByLabel("Appointment", { exact: true })).toHaveValue("۱۳۷۵/۰۲/۲۶");
  await root.getByRole("button", { name: "باز کردن تقویم", exact: true }).click();
  await expect(root.getByRole("dialog", { name: "انتخاب تاریخ", exact: true })).toBeVisible();
  await page.goto("/");
  await expect(page.getByRole("combobox", { name: "locale", exact: true })).toHaveValue("Persian");
  await expect(page.locator(".calender__root")).toHaveAttribute("lang", "fa");
});
