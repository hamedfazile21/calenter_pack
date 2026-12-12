import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/?fixture");
});
test("dropdown opens on input click, respects bounds and disabled dates, selects ISO value", async ({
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
  await expect(page.getByTestId("value")).toHaveText("1996-05-16");
  await expect(page.locator('input[name="appointment"]')).toHaveValue(
    "1996-05-16",
  );
  await expect(page.getByLabel("Appointment", { exact: true })).toBeFocused();
  await expect(page.getByLabel("Independent", { exact: true })).toHaveValue(
    "۱۳۷۵/۰۲/۲۶",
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
  await expect(input).toHaveValue("۱۳۷۵/۰۲/۲۷");
  await input.fill("1375/02/26");
  await page.getByRole("button", { name: "External value" }).click();
  await expect(input).toHaveValue("۱۳۷۵/۰۲/۲۷");
  await page.getByRole("button", { name: "External value" }).click();
  await expect(input).toHaveValue("۱۳۷۵/۰۲/۲۶");
  await page.locator(".custom-root").getByRole("button", { name: "Clear date" }).click();
  await expect(input).toHaveValue("");
  await expect(page.getByTestId("value")).toHaveText("null");
});
test("unstyle removes all default classes and styles but keeps caller classes", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Toggle unstyle" }).click();
  await page.getByLabel("Appointment", { exact: true }).click();
  const root = page.locator(".custom-root");
  await expect(root.locator("style")).toHaveCount(0);
  await expect(root.locator('[class*="calender__"]')).toHaveCount(0);
  await expect(root).toHaveClass("custom-root");
  await expect(root.locator(".custom-selected")).toHaveAttribute(
    "data-date",
    "1996-05-15",
  );
  await expect(root.locator(".custom-input")).toBeVisible();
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
