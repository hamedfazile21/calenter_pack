import { test, expect } from "@playwright/test";
import { gregorian, parse } from "../demo/date";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});
test("empty opening selects nothing; direct year and month selection; locale preserves day", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Open calendar" }).click();
  await expect(
    page.locator('.calender__days [aria-pressed="true"]'),
  ).toHaveCount(0);
  await page.locator(".calender__yearSelect").click();
  while (await page.locator('[data-year="1375"]').count() === 0) {
    await page.getByRole("button", { name: "Previous 12 years", exact: true }).click();
  }
  await page.locator('[data-year="1375"]').click();
  await page.locator(".calender__monthSelect").click();
  await page.locator('[data-month="1"]').click();
  await expect(page.locator(".calender__monthTitle")).toHaveText("Hamal 1375");
  await page.getByRole("button", { name: "15 Hamal 1375", exact: true }).click();
  await expect(
    page.getByRole("textbox", { name: /Date of birth/ }),
  ).toHaveValue("1375/01/15");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByTestId("saved")).toContainText("1996-04-03");
  await page.getByRole("button", { name: "دری · افغانستان" }).click();
  await expect(
    page.getByRole("textbox", { name: /Date of birth/ }),
  ).toHaveValue("۱۳۷۵/۰۱/۱۵");
  await page.getByRole("button", { name: "باز کردن تقویم" }).click();
  await expect(page.locator(".calender__monthTitle")).toHaveText(
    "حمل ۱۳۷۵",
  );
  await expect(
    page.getByRole("button", { name: "۱۵ حمل ۱۳۷۵", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByTestId("saved")).toContainText("1996-04-03");
  await expect(page.locator(".form-card")).toHaveAttribute("dir", "rtl");
});
test("invalid edit cannot submit stale valid date; correction succeeds", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Load sample" }).click();
  await page.getByRole("button", { name: "Save" }).click();
  await page.getByRole("textbox", { name: /Date of birth/ }).fill("1375/13/45");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("alert")).toContainText("Nothing was saved");
  await expect(page.getByTestId("save-count")).toHaveText(
    "1 successful submission",
  );
  await expect(page.getByTestId("saved")).toContainText("1996-05-15");
  await page.getByRole("textbox", { name: /Date of birth/ }).fill("۱۳۷۵/۰۲/۲۷");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("alert")).toHaveCount(0);
  await expect(page.getByTestId("saved")).toContainText("1996-05-16");
  await expect(page.getByTestId("save-count")).toHaveText(
    "2 successful submissions",
  );
});
test("all digit scripts, clear and reset", async ({ page }) => {
  for (const text of ["1375/02/26", "۱۳۷۵/۰۲/۲۶", "١٣٧٥/٠٢/٢٦"]) {
    await page.getByRole("textbox", { name: /Date of birth/ }).fill(text);
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByTestId("saved")).toContainText("1996-05-15");
  }
  await page.getByRole("button", { name: "پاک کردن · Clear", exact: true }).click();
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByTestId("saved")).toContainText("null");
  await page.getByRole("button", { name: "Load sample" }).click();
  await page.getByRole("button", { name: "Reset" }).click();
  await expect(
    page.getByRole("textbox", { name: /Date of birth/ }),
  ).toBeEmpty();
  await expect(page.getByTestId("saved")).toContainText("1996-05-15");
});
test("keyboard selection and modal focus; responsive viewport", async ({
  page,
}) => {
  await page.getByRole("button", { name: "Open calendar" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.locator(".calender__yearSelect").click();
  while (await page.locator('[data-year="1375"]').count() === 0) {
    await page.getByRole("button", { name: "Previous 12 years", exact: true }).click();
  }
  await page.locator('[data-year="1375"]').click();
  await page.locator(".calender__monthSelect").click();
  await page.locator('[data-month="1"]').click();
  await page.getByRole("button", { name: "1 Hamal 1375", exact: true }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(
    page.getByRole("button", { name: "2 Hamal 1375", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("textbox", { name: /Date of birth/ }),
  ).toHaveValue("1375/01/02");
  await expect(
    page.getByRole("textbox", { name: /Date of birth/ }),
  ).toBeFocused();
  await page.getByRole("button", { name: "Open calendar" }).click();
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("button", { name: "Open calendar" }),
  ).toBeFocused();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
test("conversion validates month lengths and leap days; recorded rule output", () => {
  expect(parse("1400/12/30")).toBeNull();
  expect(parse("1399/12/30")).not.toBeNull();
  expect(parse("1375/07/31")).toBeNull();
  expect(gregorian({ jy: 1371, jm: 1, jd: 1 })).toBe("1992-03-21");
});

test("a selected future date saves and survives a locale change", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-13T08:00:00Z"));
  await page.reload();
  await page.getByRole("button", { name: "Open calendar" }).click();
  await page.locator('[data-date="2026-12-14"]').click();
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("alert")).toHaveCount(0);
  await expect(page.getByTestId("saved")).toContainText("2026-12-14");
  await page.getByRole("button", { name: "دری · افغانستان" }).click();
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("alert")).toHaveCount(0);
  await expect(page.getByTestId("saved")).toContainText("2026-12-14");
});
