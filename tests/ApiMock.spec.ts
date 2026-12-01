import { test, expect } from "@playwright/test";

test.describe("Validate the api mocking", () => {
  test("Mock the api", async ({ page }) => {

    //intercept the api before navigation
    await page.route("**/api/v1/fruits", async (route) => {
      const json = [{ name: "Gauva", id: 21 }, {name:"Strawberry",id:2}];
      await route.fulfill({ json });
    });

    await page.goto("https://demo.playwright.dev/api-mocking");

    await expect(page.getByText("Gauva")).toBeVisible();
    await page.pause()
  });
});
