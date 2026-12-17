import { test, expect } from "@playwright/test";

test("Arabic locale localizes every calendar and preserves calendar values when switching languages", async ({ page }) => {
  await page.goto("/?fixture");
  const root = page.locator(".custom-root");
  const input = page.getByLabel("Appointment", { exact: true });
  const hidden = page.locator('input[name="appointment"]');
  await page.getByLabel("Language", { exact: true }).selectOption("ar");
  await expect(root).toHaveAttribute("lang", "ar");
  await expect(root).toHaveAttribute("dir", "rtl");
  await expect(input).toHaveAttribute("placeholder", "سنة / شهر / يوم");
  for (const [calendar, draft, month, year, value] of [
    ["persian", "١٣٧٥/٠٢/٢٦", "ثور", "١٣٧٥", "1375-02-26"],
    ["gregorian", "١٩٩٦/٠٥/١٥", "مايو", "١٩٩٦", "1996-05-15"],
    ["arabic", "١٤١٦/١٢/٢٦", "ذو الحجة", "١٤١٦", "1416-12-26"],
  ]) {
    await page.getByLabel("Calendar system").selectOption(calendar!);
    await expect(input).toHaveValue(draft!);
    await expect(hidden).toHaveValue(value!);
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
    await expect(page.getByTestId("value")).toHaveText(value!);
    await expect(hidden).toHaveValue(value!);
  }
  await page.getByLabel("Language", { exact: true }).selectOption("fa");
  await expect(input).toHaveValue("۱۴۱۶/۱۲/۲۶");
  await page.getByLabel("Language", { exact: true }).selectOption("en");
  await expect(input).toHaveValue("1416/12/26");
  await expect(root).toHaveAttribute("dir", "ltr");
  await expect(hidden).toHaveValue("1416-12-26");
});

test("playground exposes Pashto alongside the existing regional locales", async ({ page }) => {
  await page.goto("/");
  const locale = page.getByRole("combobox", { name: "locale", exact: true });
  await expect(locale.locator('option[value="fr-FR"]')).toHaveCount(0);
  for (const [language, code, direction] of [["Pashto", "ps-AF", "rtl"], ["Persian", "fa", "rtl"], ["Arabic", "ar", "rtl"], ["English", "en", "ltr"]]) {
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
  await expect(page.getByRole("combobox", { name: "locale", exact: true })).toHaveValue("fa");
  await expect(page.locator(".calender__root")).toHaveAttribute("lang", "fa");
});

test("regional overrides preserve fallback names and Latin output unless requested", async ({ page }) => {
  await page.goto("/?fixture");
  await page.getByLabel("Language", { exact: true }).selectOption("en");
  const root = page.locator(".custom-root");
  const input = root.getByRole("textbox");
  const hidden = page.locator('input[name="appointment"]');
  const value = page.getByTestId("value");
  await page.getByText("Regional overrides").click();
  await expect(root).toHaveAttribute("dir", "rtl");
  await expect(input).toHaveValue("१३७५/०२/२६");
  await root.getByRole("button", { name: "Pick appointment" }).click();
  await expect(root.locator(".calender__weekday").first()).toHaveText("Sa");
  await root.getByRole("button", { name: "Month: Local month" }).click();
  await expect(root.locator('[data-month="1"]')).toHaveText("Hamal");
  await root.locator('[data-month="2"]').click();
  await root.locator('[data-date="1996-05-16"]').click();
  await expect(value).toHaveText("1375-02-27");
  await expect(hidden).toHaveValue("1375-02-27");
  await page.getByText("Localized output").click();
  await expect(hidden).toHaveValue("१३७५-०२-२७");
  await input.fill("१३७५/०२/२६");
  await expect(value).toHaveText("१३७५-०२-२६");
  await input.click();
  await root.locator('[data-date="1996-05-16"]').click();
  await expect(value).toHaveText("१३७५-०२-२७");
  await page.getByText("Regional overrides").click();
  await expect(input).toHaveValue("1375/02/27");
  await expect(hidden).toHaveValue("1375-02-27");
});

test("Intl supplies additional language names and keyboard digits", async ({ page }) => {
  await page.goto("/?fixture");
  const language = page.getByLabel("Language", { exact: true });
  await language.selectOption("ps-AF");
  await page.getByLabel("Calendar system").selectOption("gregorian");
  const root = page.locator(".custom-root");
  const input = root.getByRole("textbox");
  await root.getByRole("button", { name: "کلیزه پرانیزئ" }).click();
  await expect(root.getByRole("dialog", { name: "نېټه وټاکئ" })).toBeVisible();
  await expect(root.locator(".calender__monthSelect")).toHaveText("مۍ");
  await expect(root.locator(".calender__weekday").first()).toHaveText("يونۍ");
  await page.keyboard.press("Escape");
  await language.selectOption("bn-BD");
  await expect(input).toHaveValue("১৯৯৬/০৫/১৫");
  await input.fill("১৯৯৬/০৫/১৬");
  await expect(page.getByTestId("value")).toHaveText("1996-05-16");
});


test("Pashto localizes Afghan months, input and validation while keeping Latin output", async ({ page }) => {
  await page.goto("/?fixture");
  await page.getByLabel("Language", { exact: true }).selectOption("ps-AF");
  const root = page.locator(".custom-root");
  const input = root.getByRole("textbox");
  await expect(input).toHaveAttribute("placeholder", "کال / میاشت / ورځ");
  await expect(input).toHaveValue("۱۳۷۵/۰۲/۲۶");
  await input.click();
  await root.getByRole("button", { name: "میاشت: غویی" }).click();
  await expect(root.locator('[data-month="3"]')).toHaveText("غبرګولی");
  await page.keyboard.press("Escape");
  await input.fill("۱۳۷۵/۰۲/۲۷");
  await expect(page.getByTestId("value")).toHaveText("1375-02-27");
  await input.fill("۱۳۷۵/۱۳/۴۰");
  expect(await input.evaluate(el => (el as HTMLInputElement).validationMessage)).toContain("لمریزه نېټه");
});
