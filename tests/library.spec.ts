import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/?fixture");
  await page.getByLabel("Language", { exact: true }).selectOption("en");
});
test("dropdown opens on input click, respects bounds and disabled dates, returns a Jalali value", async ({
  page,
}) => {
  await page.getByLabel("Appointment", { exact: true }).click();
  const panel = page.getByRole("dialog");
  await expect(panel).toHaveAttribute("data-view", "dropdown");
  await expect(panel.locator('[data-date="1996-05-09"]')).toBeDisabled();
  await expect(panel.locator('[data-date="1996-05-17"]')).toBeDisabled();
  await expect(panel.locator('[data-date="1996-05-20"]')).toBeDisabled();
  await panel.locator('[data-date="1996-05-16"]').click();
  await expect(panel).toHaveCount(0);
  await expect(page.getByTestId("value")).toHaveText("1375-02-27");
  await expect(page.locator('input[name="appointment"]')).toHaveValue(
    "1375-02-27",
  );
  await expect(page.getByLabel("Appointment", { exact: true })).toBeFocused();
  await expect(page.getByLabel("Independent", { exact: true })).toHaveValue(
    "1375/02/26",
  );
});
test("controlled invalid draft remains visible and cannot submit a stale date", async ({
  page,
}) => {
  const input = page.getByLabel("Appointment", { exact: true });
  await input.fill("1375/13/45");
  await expect(input).toHaveValue("1375/13/45");
  await expect(input).toHaveAttribute("aria-invalid", "true");
  await expect(page.getByTestId("value")).toHaveText("null");
  await expect(page.locator('input[name="appointment"]')).toHaveValue("");
  expect(
    await input.evaluate((el) => (el as HTMLInputElement).checkValidity()),
  ).toBe(false);
  await page.getByRole("button", { name: "External value" }).click();
  await expect(input).toHaveValue("1375/02/27");
  await input.fill("1375/02/26");
  await page.getByRole("button", { name: "External value" }).click();
  await expect(input).toHaveValue("1375/02/27");
  await page.getByRole("button", { name: "External value" }).click();
  await expect(input).toHaveValue("1375/02/26");
  await page.locator(".custom-root").getByRole("button", { name: "Clear date" }).click();
  await expect(input).toHaveValue("");
  await expect(page.getByTestId("value")).toHaveText("null");
});
test("unstyle preserves dropdown layout and classes while isolating appearance from styled instances", async ({ page }) => {
  await page.addStyleTag({ content: 'main { font-family: monospace; color: rgb(117, 29, 91); }' });
  await page.getByRole("button", { name: "Toggle unstyle" }).click();
  await page.getByLabel("Appointment", { exact: true }).click();
  const root = page.locator(".custom-root");
  const panel = root.getByRole("dialog");
  await expect(root).toHaveClass("calender__root custom-root");
  await expect(root).toHaveAttribute("data-unstyled", "true");
  await expect(root.locator(".custom-input")).toHaveClass("calender__input custom-input");
  await expect(panel).toHaveCSS("position", "absolute");
  await expect(root.locator(".calender__days")).toHaveCSS("display", "grid");
  const columns = await root.locator(".calender__days").evaluate(el => getComputedStyle(el).gridTemplateColumns.split(" ").length);
  expect(columns).toBe(7);
  const controlBox = (await root.locator(".calender__control").boundingBox())!;
  const panelBox = (await panel.boundingBox())!;
  expect(panelBox.y).toBeGreaterThanOrEqual(controlBox.y + controlBox.height);
  await expect(root).toHaveCSS("font-family", "monospace");
  await expect(root).toHaveCSS("color", "rgb(117, 29, 91)");
  await expect(panel).toHaveCSS("box-shadow", "none");
  const selected = root.locator(".custom-selected");
  const ordinary = root.locator('[data-date="1996-05-16"]');
  await expect(selected).toHaveAttribute("data-date", "1996-05-15");
  await expect(selected).toHaveCSS("box-shadow", "none");
  const background = await ordinary.evaluate(el => getComputedStyle(el).backgroundColor);
  await expect(selected).toHaveCSS("background-color", background);
  await ordinary.hover();
  await expect(ordinary).toHaveCSS("background-color", background);
  await expect(ordinary).toHaveCSS("box-shadow", "none");
  const month = root.locator(".calender__monthSelect");
  const color = await month.evaluate(el => getComputedStyle(el).color);
  await month.click();
  await expect(month).toHaveCSS("color", color);
  const months = root.locator(".calender__months");
  await expect(months).toHaveCSS("display", "grid");
  expect(await months.evaluate(el => getComputedStyle(el).gridTemplateColumns.split(" ").length)).toBe(3);
  await expect(root.locator('[data-month="2"]')).toHaveCSS("box-shadow", "none");
  await root.locator('[data-month="2"]').click();
  await root.locator('[data-date="1996-05-15"]').focus();
  await page.keyboard.press("ArrowRight");
  await expect(root.locator('[data-date="1996-05-16"]')).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("value")).toHaveText("1375-02-27");
  // A second styled calendar keeps its appearance on the same page.
  await page.getByLabel("Independent", { exact: true }).click();
  const styled = page.locator(".calender__root").last();
  await expect(styled.locator('[data-selected="true"]')).toHaveCSS("background-color", "rgb(0, 123, 255)");
  await expect(styled.getByRole("dialog")).not.toHaveCSS("box-shadow", "none");
});

test("unstyled modal retains centering, focus containment, and dismissal", async ({ page }) => {
  await page.getByRole("button", { name: "Toggle unstyle" }).click();
  await page.getByRole("button", { name: "Toggle view" }).click();
  const input = page.getByLabel("Appointment", { exact: true });
  await input.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveAttribute("data-view", "modal");
  const box = (await dialog.boundingBox())!;
  const viewport = page.viewportSize()!;
  expect(Math.abs(box.x + box.width / 2 - viewport.width / 2)).toBeLessThan(1);
  expect(Math.abs(box.y + box.height / 2 - viewport.height / 2)).toBeLessThan(1);
  await expect(dialog).toHaveCSS("box-shadow", "none");
  for (let i = 0; i < 10; i++) {
    await page.keyboard.press("Tab");
    expect(await dialog.evaluate(el => el.contains(document.activeElement))).toBe(true);
  }
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(input).toBeFocused();
});
test("outside click and Escape dismiss dropdown; disabled and readonly prevent opening", async ({
  page,
}) => {
  const input = page.getByLabel("Appointment", { exact: true });
  await input.click();
  await page.getByRole("button", { name: "Outside", exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await input.click();
  await page.keyboard.press("Escape");
  await expect(input).toBeFocused();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("button", { name: "Toggle disabled" }).click();
  await expect(input).toBeDisabled();
  await page.getByRole("button", { name: "Toggle disabled" }).click();
  await page.getByRole("button", { name: "Toggle readonly" }).click();
  await input.click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});
test("modal traps focus and closes with Escape", async ({ page }) => {
  await page.getByRole("button", { name: "Toggle view" }).click();
  await page.getByLabel("Appointment", { exact: true }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press("Tab");
    expect(
      await dialog.evaluate((el) => el.contains(document.activeElement)),
    ).toBe(true);
  }
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(page.getByLabel("Appointment", { exact: true })).toBeFocused();
});

test("English locale changes preserve the date with matching direction and digits", async ({ page }) => {
  const input = page.getByLabel("Appointment", { exact: true });
  const root = page.locator(".custom-root");
  await expect(root).toHaveAttribute("dir", "ltr");
  await expect(root).toHaveAttribute("lang", "en");
  await expect(input).toHaveValue("1375/02/26");
  await input.click();
  await expect(page.getByRole("dialog", { name: "Select date", exact: true })).toBeVisible();
  await expect(root.locator(".calender__weekday").first()).toHaveText("Sat");
  await expect(root.locator(".calender__monthTitle")).toHaveText("Sawr, 1375");
  await page.keyboard.press("ArrowRight");
  await expect(root.locator('[data-date="1996-05-16"]')).toBeFocused();
  await page.keyboard.press("Escape");
  for (const locale of ["fa", "fa-AF"]) {
    await page.getByLabel("Language", { exact: true }).selectOption(locale);
    await expect(root).toHaveAttribute("dir", "rtl");
    await expect(input).toHaveValue("۱۳۷۵/۰۲/۲۶");
    await root.getByRole("button", { name: "باز کردن تقویم", exact: true }).click();
    await expect(page.getByRole("dialog", { name: "انتخاب تاریخ", exact: true })).toBeVisible();
    await expect(root.locator(".calender__monthTitle")).toHaveText("ثور ۱۳۷۵");
    await expect(root.getByRole("button", { name: "سال: ۱۳۷۵", exact: true })).toBeVisible();
    await page.keyboard.press("ArrowLeft");
    await expect(root.locator('[data-date="1996-05-16"]')).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("value")).toHaveText("1375-02-26");
  }
  await page.getByLabel("Language", { exact: true }).selectOption("en");
  await expect(input).toHaveValue("1375/02/26");
  await input.fill("1375/13/45");
  await page.getByLabel("Language", { exact: true }).selectOption("fa");
  await expect(input).toHaveValue("1375/13/45");
  expect(await input.evaluate((el) => (el as HTMLInputElement).validationMessage)).toContain("تاریخ شمسی");
});

test("month and year grids replace days, respect bounds, and preserve the selected date", async ({ page }) => {
  const input = page.getByLabel("Appointment", { exact: true });
  const root = page.locator(".custom-root");
  await input.click();
  await root.getByRole("button", { name: "Month: Sawr", exact: true }).click();
  await expect(root.locator(".calender__days")).toHaveCount(0);
  await expect(root.locator(".calender__weekdays")).toHaveCount(0);
  await expect(root.locator("[data-month]")).toHaveCount(12);
  await expect(root.locator('[data-month="2"]')).toBeFocused();
  await expect(root.locator('[data-month="1"]')).toBeDisabled();
  await expect(root.getByRole("button", { name: "Previous year", exact: true })).toBeDisabled();
  await expect(root.getByRole("button", { name: "Next year", exact: true })).toBeDisabled();
  await root.locator('[data-month="2"]').click();
  await expect(root.locator(".calender__days")).toBeVisible();
  await root.getByRole("button", { name: "Year: 1375", exact: true }).click();
  await expect(root.locator("[data-year]")).toHaveCount(12);
  await expect(root.locator('[data-year="1375"]')).toBeFocused();
  await expect(root.locator('[data-year="1374"]')).toBeDisabled();
  await expect(root.getByRole("button", { name: "Previous 12 years", exact: true })).toBeDisabled();
  await expect(root.getByRole("button", { name: "Next 12 years", exact: true })).toBeDisabled();
  await page.keyboard.press("Enter");
  await expect(root.locator(".calender__days")).toBeVisible();
  await expect(page.getByTestId("value")).toHaveText("1375-02-26");
  await expect(input).toHaveValue("1375/02/26");
  await root.locator(".calender__yearSelect").click();
  await page.keyboard.press("Escape");
  await input.click();
  await expect(root.locator(".calender__days")).toBeVisible();
});

test("year paging and grid keyboard navigation work in English and Farsi", async ({ page }) => {
  for (const locale of ["en", "fa"]) {
    await page.getByLabel("Language", { exact: true }).selectOption(locale);
    const root = locale === "en" ? page.locator(".calender__root").last() : page.locator(".custom-root");
    await root.locator("input[type=text]").click();
    await root.locator(".calender__yearSelect").click();
    if (locale === "en") {
      await root.locator(".calender__previous").click();
      await expect(root.locator('[data-year="1363"]')).toBeVisible();
      await root.locator('[data-year="1363"]').click();
      await root.locator(".calender__monthSelect").click();
      await page.keyboard.press("ArrowRight");
      await expect(root.locator('[data-month="3"]')).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(root.locator(".calender__monthTitle")).toHaveText("Jawza, 1363");
      await expect(root.locator("input[type=text]")).toHaveValue("1375/02/26");
    } else {
      await expect(root.getByRole("group", { name: "انتخاب سال", exact: true })).toBeVisible();
      await expect(root.locator('[data-year="1375"]')).toHaveText("۱۳۷۵");
      await root.locator('[data-year="1375"]').click();
      await root.locator(".calender__monthSelect").click();
      await expect(root.getByRole("button", { name: "ثور", exact: true })).toBeFocused();
    }
    await page.keyboard.press("Escape");
  }
});

test("future dates default to allowed and can be disabled for input and navigation", async ({ page }) => {
  // Kabul is already May 16 at this UTC instant.
  await page.clock.setFixedTime(new Date("1996-05-15T22:00:00Z"));
  await page.reload();
  await page.getByLabel("Language", { exact: true }).selectOption("en");
  const input = page.getByLabel("Independent", { exact: true });
  const root = page.locator(".calender__root").last();
  const hidden = page.locator('input[name="independent"]');
  await input.click();
  await root.locator('[data-date="1996-05-17"]').click();
  await expect(hidden).toHaveValue("1375-02-28");
  await input.fill("1375/02/28");
  await expect(input).toHaveAttribute("aria-invalid", "false");
  await page.getByRole("button", { name: "Toggle future dates" }).click();
  await expect(input).toHaveAttribute("aria-invalid", "true");
  await expect(hidden).toHaveValue("");
  await input.fill("1375/02/29");
  await expect(input).toHaveAttribute("aria-invalid", "true");
  await input.click();
  await expect(root.locator('[data-date="1996-05-16"]')).toBeEnabled();
  await expect(root.locator('[data-date="1996-05-17"]')).toBeDisabled();
  await expect(root.locator(".calender__next")).toBeDisabled();
  await root.locator('[data-date="1996-05-16"]').focus();
  await page.keyboard.press("ArrowRight");
  await expect(root.locator('[data-date="1996-05-16"]')).toBeFocused();
  await root.locator(".calender__monthSelect").click();
  await expect(root.locator('[data-month="3"]')).toBeDisabled();
  await root.locator(".calender__yearSelect").click();
  await expect(root.locator('[data-year="1376"]')).toBeDisabled();
  await root.locator('[data-year="1375"]').click();
  await root.locator('[data-date="1996-05-16"]').click();
  await expect(hidden).toHaveValue("1375-02-27");
  await page.getByRole("button", { name: "Toggle future dates" }).click();
  await input.click();
  await root.locator('[data-date="1996-05-17"]').click();
  await expect(hidden).toHaveValue("1375-02-28");
});

test("custom theme colors are local to one calendar and respect unstyle", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  const control = page.locator(".custom-root .calender__control");
  await expect(control).toHaveCSS("background-color", "rgb(18, 24, 38)");
  await expect(control).toHaveCSS("color", "rgb(238, 238, 255)");
  await expect(page.locator(".calender__control").last()).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await page.getByRole("button", { name: "Toggle unstyle" }).click();
  await expect(control).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
});
