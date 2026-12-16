import { test, expect } from "@playwright/test";
import { gregorian, parse } from "../demo/date";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.getByRole("combobox", { name: "locale", exact: true }).selectOption("English");
});
test("opens the calendar over the settings without shifting them", async ({ page }) => {
  const panel = page.locator('[data-view="dropdown"]');
  await expect(panel).toBeVisible();
  await page.getByRole("heading", { name: "Calendar playground" }).click();
  await expect(panel).toHaveCount(0);
  const settings = page.getByRole("region", { name: "Calendar props" });
  const before = await settings.boundingBox();
  await page.getByRole("button", { name: "Open calendar" }).click();
  await expect(panel).toBeVisible();
  expect(await settings.boundingBox()).toEqual(before);
  expect(await panel.evaluate(el => {
    const box = el.getBoundingClientRect();
    const y = document.querySelector(".settings")!.getBoundingClientRect().top + 10;
    return el.contains(document.elementFromPoint(box.left + box.width / 2, y));
  })).toBe(true);
});

test("configures the preview and restores defaults", async ({ page }) => {
  await expect(page.locator(".calender__days")).toBeVisible();
  const field = (name: string) => page.getByRole("combobox", { name, exact: true });
  await field("value").selectOption("2026-03-21");
  await expect(field("defaultValue")).toBeDisabled();
  await expect(page.getByRole("textbox")).toHaveValue("1405/01/01");
  await field("disabled").selectOption("On");
  await expect(page.getByRole("textbox")).toBeDisabled();
  await page.getByRole("button", { name: "Reset defaults" }).click();
  await expect(page.getByRole("textbox")).toBeEmpty();
  await expect(page.locator(".calender__days")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
test("conversion validates month lengths and leap days; recorded rule output", () => {
  expect(parse("1400/12/30")).toBeNull();
  expect(parse("1399/12/30")).not.toBeNull();
  expect(parse("1375/07/31")).toBeNull();
  expect(gregorian({ jy: 1371, jm: 1, jd: 1 })).toBe("1992-03-21");
});

