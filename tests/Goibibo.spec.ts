import { expect, test } from "@playwright/test";

test.use({
  channel: "chrome", // Uses installed Google Chrome instead of bundled Chromium
  headless: false,   // Many travel WAFs block headless browsers at the HTTP/2 layer
  launchOptions: {
    ignoreDefaultArgs: ["--enable-automation"],
    args: [
      "--disable-blink-features=AutomationControlled",
      "--disable-http2", // Fallback: forces HTTP/1.1 if HTTP/2 stream resets persist
    ],
  },
});
let getDate = (daysToAdd: number) => {
  let date = new Date();
  date.setDate(date.getDate() + daysToAdd);
  return date;
}
test("Search a Delhi to Mumbai round trip for two adults", async ({ page }) => {
  await page.goto("https://www.goibibo.com/", { waitUntil: "domcontentloaded" });
  await expect(page).toHaveTitle(/Goibibo/);

  await page.getByTestId("roundTrip").click();

  await page.getByTestId("fromCity").click();
  await page.getByRole("textbox", { name: "From", exact: true }).fill("Delhi");
  await page.locator('.revampedCityName').filter({ hasText: 'New Delhi, India' }).click();
  // await page.getByRole("option", { name: /DEL New Delhi, India/ }).click();
  await page.getByTestId("toCity").click();
  await page.getByRole("textbox", { name: "To", exact: true }).fill("Mumbai");
  await page.locator('.revampedCityName').filter({ hasText: 'Mumbai, India' }).click();
  await page.locator(".DayPicker-Day").locator(`[aria-label=${getDate(5).toDateString()}]`).click();
  await page.pause()
  // await page.getByTestId("toCity").click();
  // await page.getByRole("textbox", { name: "To", exact: true }).fill("Mumbai");
  // await page.getByRole("option", { name: /BOM Mumbai, India/ }).click();

 

  // await page.getByTestId("flightTraveller").click();
  // await page.getByTestId("adults-2").click();
  // await expect(page.getByTestId("adults-2")).toHaveClass(/selected/);
  // await page.getByTestId("travellerApplyBtn").click();

  // await page.getByRole("button", { name: "Search", exact: true }).click();
  // await expect(page).toHaveURL(/\/flight\/search\?/);

  // const url = new URL(page.url());
  // expect(url.searchParams.get("itinerary")).toBe("DEL-BOM-12/01/2027_BOM-DEL-30/01/2027");
  // expect(url.searchParams.get("tripType")).toBe("R");
  // expect(url.searchParams.get("paxType")).toBe("A-2_C-0_I-0");
});