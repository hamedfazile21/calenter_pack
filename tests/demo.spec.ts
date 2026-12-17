import { test, expect } from "@playwright/test";
import { gregorian, parse } from "../demo/date";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("combobox", { name: "locale", exact: true }).selectOption("English");
});
test("opens the calendar without covering or shifting the controls", async ({ page }) => {
  const panel = page.locator('[data-view="dropdown"]');
  await expect(panel).toHaveCount(0);
  const settings = page.getByRole("region", { name: "Calendar props" });
  const before = await settings.boundingBox();
  await page.getByRole("button", { name: "Open calendar" }).click();
  await expect(panel).toBeVisible();
  expect(await settings.boundingBox()).toEqual(before);
  const box = await panel.boundingBox();
  expect(box!.x + box!.width <= before!.x || box!.y + box!.height <= before!.y).toBe(true);
});

test("changes visible props while keeping the selected date", async ({ page }) => {
  const preview = page.getByRole("region", { name: "Calendar preview" });
  const input = preview.getByRole("textbox");
  await page.getByLabel("placeholder", { exact: true }).fill("Pick a date");
  await expect(input).toHaveAttribute("placeholder", "Pick a date");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await input.click();
  await preview.locator('[data-today="true"]').click();
  const date = await input.inputValue();
  await expect(preview.locator(".calender__clear")).toBeVisible();
  expect(date).toBeTruthy();
  await page.getByRole("switch", { name: "clearable" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(preview.locator(".calender__clear")).toHaveCount(0);
  await expect(input).toHaveValue(date);
  await page.getByRole("switch", { name: "disabled" }).click();
  await expect(input).toBeDisabled();
  await page.getByRole("button", { name: "Reset defaults" }).click();
  await expect(input).toBeEnabled();
  await expect(input).toBeEmpty();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("switching to modal waits for the user to open it", async ({ page }) => {
  await page.getByRole("combobox", { name: "view", exact: true }).selectOption("modal");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toHaveCount(0);
  await page.getByRole("button", { name: "Open calendar" }).click();
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("textbox", { name: "placeholder", exact: true }).fill("Choose a date");
  await expect(dialog).toHaveCount(0);
});

test("conversion validates month lengths and leap days; recorded rule output", () => {
  expect(parse("1400/12/30")).toBeNull();
  expect(parse("1399/12/30")).not.toBeNull();
  expect(parse("1375/07/31")).toBeNull();
  expect(gregorian({ jy: 1371, jm: 1, jd: 1 })).toBe("1992-03-21");
});


test("theme follows the device only in system mode and uses per-mode accents", async ({ page }) => {
  const theme = page.getByRole("combobox", { name: "theme" });
  const control = page.locator(".calender__control");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(control).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await theme.selectOption("system");
  await expect(control).toHaveCSS("background-color", "rgb(24, 24, 27)");
  await page.getByRole("button", { name: "teal" }).click();
  await expect(page.getByRole("button", { name: "teal" })).toHaveCSS("background-color", "rgb(94, 234, 212)");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("button", { name: "Open calendar" }).click();
  const panel = page.getByRole("dialog");
  const today = panel.locator('[data-today="true"]');
  await expect(panel).toHaveCSS("background-color", "rgb(24, 24, 27)");
  await expect(today).toHaveCSS("background-color", "rgb(94, 234, 212)");
  await page.emulateMedia({ colorScheme: "light" });
  await expect(panel).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(today).toHaveCSS("background-color", "rgb(0, 134, 117)");
  await page.keyboard.press("Escape");
  await theme.selectOption("dark");
  await page.getByRole("combobox", { name: "view" }).selectOption("modal");
  await page.getByRole("button", { name: "Open calendar" }).click();
  await expect(panel).toHaveCSS("background-color", "rgb(24, 24, 27)");
  await expect(panel).toHaveCSS("color", "rgb(250, 250, 250)");
});

test("inline selection stays visible and carries over to the input", async ({ page }) => {
  const preview = page.getByRole("region", { name: "Calendar preview" });
  const type = page.getByRole("combobox", { name: "type" });
  await type.selectOption("calender");
  await expect(preview.getByRole("textbox")).toHaveCount(0);
  await expect(preview.locator(".calender__trigger")).toHaveCount(0);
  const today = preview.locator('[data-today="true"]');
  await today.click();
  await page.keyboard.press("Escape");
  await expect(today).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("switch", { name: "readOnly" }).click();
  await expect(today).toBeDisabled();
  await page.getByRole("switch", { name: "readOnly" }).click();
  await page.getByRole("switch", { name: "disabled" }).click();
  await expect(preview.locator(".calender__next")).toBeDisabled();
  await page.getByRole("switch", { name: "disabled" }).click();
  await type.selectOption("input");
  const input = preview.getByRole("textbox");
  await expect(input).not.toHaveValue("");
  await expect(input).toHaveAttribute("aria-expanded", "false");
  await input.click();
  await expect(today).toHaveAttribute("aria-pressed", "true");
});

test("button opens dropdown and modal, shows the date and restores focus", async ({ page }) => {
  const preview = page.getByRole("region", { name: "Calendar preview" });
  await page.getByRole("combobox", { name: "type" }).selectOption("button");
  await expect(preview.getByRole("textbox")).toHaveCount(0);
  const trigger = preview.locator(".calender__trigger");
  await expect(trigger).toHaveAccessibleName("Select date");
  for (const view of ["dropdown", "modal"]) {
    await page.getByRole("combobox", { name: "view" }).selectOption(view);
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await trigger.click();
    await expect(preview.getByRole("dialog")).toHaveAttribute("data-view", view);
    await preview.locator('[data-today="true"]').click();
    await expect(trigger).toBeFocused();
    await expect(trigger).toHaveText(/\d{4}\/\d{2}\/\d{2}/);
    await preview.getByRole("button", { name: "Clear date" }).click();
    await expect(trigger).toHaveText("Select date");
  }
});

test("month and year headings can be hidden independently", async ({ page }) => {
  await page.getByRole("combobox", { name: "type" }).selectOption("calender");
  const month = page.locator(".calender__monthSelect");
  const year = page.locator(".calender__yearSelect");
  const showMonth = page.getByRole("switch", { name: "showMonth" });
  const showYear = page.getByRole("switch", { name: "showYear" });
  await expect(month).toBeVisible();
  await expect(year).toBeVisible();
  await year.click();
  await showYear.click();
  await expect(year).toHaveCount(0);
  await expect(month).not.toContainText(",");
  await expect(page.locator(".calender__days")).toBeVisible();
  await month.click();
  await showMonth.click();
  await expect(page.locator(".calender__monthTitle")).toHaveCount(0);
  const first = page.locator("[data-date]").first();
  const before = await first.getAttribute("data-date");
  await page.getByRole("button", { name: "Next month" }).click();
  await expect(first).not.toHaveAttribute("data-date", before!);
  await showYear.click();
  await expect(year).toBeVisible();
  await expect(month).toHaveCount(0);
  await showMonth.click();
  await expect(month).toContainText(",");
});
