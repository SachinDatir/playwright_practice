import { expect, test } from "@playwright/test";

test.use({
  channel: "chrome", // Uses installed Google Chrome instead of bundled Chromium
  headless: false, // Many travel WAFs block headless browsers at the HTTP/2 layer
  launchOptions: {
    ignoreDefaultArgs: ["--enable-automation"],
    args: [
      "--disable-blink-features=AutomationControlled",
      "--disable-http2", // Fallback: forces HTTP/1.1 if HTTP/2 stream resets persist
    ],
  },
});
const getFormattedDate = (daysToAdd: number): string => {
  const date = new Date();
  date.setDate(date.getDate() + daysToAdd);
  return date.toDateString();
};
test("Search a Delhi to Mumbai round trip for two adults", async ({ page }) => {
  await page.goto("https://www.goibibo.com/", {
    waitUntil: "domcontentloaded",
  });
  await expect(page).toHaveTitle(/Goibibo/);
  const loginModel = '[data-id="auth-container"]';
  if (loginModel.length > 0) {
    await page.locator(".icClose").click();
    await expect(page.locator(loginModel)).toBeHidden();
  }
  await page.getByTestId("roundTrip").click();

  await page.getByTestId("fromCity").click();
  await page.getByRole("textbox", { name: "From", exact: true }).fill("Delhi");
  await page
    .locator(".revampedCityName")
    .filter({ hasText: "New Delhi, India" })
    .click();
  await page.getByTestId("toCity").click();
  await page.getByRole("textbox", { name: "To", exact: true }).fill("Mumbai");
  await page
    .locator(".revampedCityName")
    .filter({ hasText: "Mumbai, India" })
    .click();
  const departureDay = page.getByRole("gridcell", {
    name: getFormattedDate(5),
    exact: true,
  });
  const returnDay = page.getByRole("gridcell", {
    name: getFormattedDate(10),
    exact: true,
  });
  await departureDay.click();
  await expect(departureDay).toHaveAttribute("aria-selected", "true");
  await returnDay.click();

  await page.getByTestId("flightTraveller").click();
  await page.getByTestId("adults-2").click();
  await expect(page.getByTestId("adults-2")).toHaveClass(/selected/);
  await page.getByTestId("travellerApplyBtn").click();

  await page.getByRole("button", { name: "Search", exact: true }).click();
  await expect(page).toHaveURL(/\/flight\/search\?/);
});
