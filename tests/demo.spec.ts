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
  await page
    .getByRole("combobox", { name: "Year", exact: true })
    .selectOption("1375");
  await page
    .getByRole("combobox", { name: "Month", exact: true })
    .selectOption("1");
  await expect(page.locator(".calender__monthTitle")).toHaveText("حمل ۱۳۷۵");
  await page.getByRole("button", { name: "۱۵ حمل ۱۳۷۵", exact: true }).click();
  await expect(
    page.getByRole("textbox", { name: /Date of birth/ }),
  ).toHaveValue("۱۳۷۵/۰۱/۱۵");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByTestId("saved")).toContainText("1996-04-03");
  await page.getByRole("button", { name: "فارسی · ایران" }).click();
  await expect(
    page.getByRole("textbox", { name: /Date of birth/ }),
  ).toHaveValue("۱۳۷۵/۰۱/۱۵");
  await page.getByRole("button", { name: "Open calendar" }).click();
  await expect(page.locator(".calender__monthTitle")).toHaveText(
    "فروردین ۱۳۷۵",
  );
  await expect(
    page.getByRole("button", { name: "۱۵ فروردین ۱۳۷۵", exact: true }),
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
  await page
    .getByRole("combobox", { name: "Year", exact: true })
    .selectOption("1375");
  await page
    .getByRole("combobox", { name: "Month", exact: true })
    .selectOption("1");
  await page.getByRole("button", { name: "۱ حمل ۱۳۷۵", exact: true }).focus();
  await page.keyboard.press("ArrowLeft");
  await expect(
    page.getByRole("button", { name: "۲ حمل ۱۳۷۵", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("textbox", { name: /Date of birth/ }),
  ).toHaveValue("۱۳۷۵/۰۱/۰۲");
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
