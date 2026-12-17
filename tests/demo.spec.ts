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

