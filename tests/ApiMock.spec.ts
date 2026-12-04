import { test, expect } from "../support/fixtures/onsFixtures";

import { DashboardPage } from "../support/pages/oneSelect/DashboardPage";
import { ConfigurationPage } from "../support/pages/oneSelect/ConfigurationPage";
import { roomCoolingData } from "../support/test-data/roomCooling";
import { waitForApi } from "../support/utils/wait-until";
const email = process.env.ONS_EMAIL;
const password = process.env.ONS_PASSWORD;
test.describe("Validate the api mocking", () => {
  let dashboardPage: DashboardPage;
  let configurationPage: ConfigurationPage;

  test.beforeEach(async ({ loginPage, page }) => {
    dashboardPage = new DashboardPage(page);
    configurationPage = new ConfigurationPage(page);
    await loginPage.loginAndValidate(email, password);
    await loginPage.expectAppOpened();
  });
  test.skip("Mock the api", async ({ page }) => {
    //intercept the api before navigation
    await page.route("**/api/v1/fruits", async (route) => {
      const json = [
        { name: "Gauva", id: 21 },
        { name: "Strawberry", id: 2 },
      ];
      await route.fulfill({ json });
    });

    await page.goto("https://demo.playwright.dev/api-mocking");

    await expect(page.getByText("Gauva")).toBeVisible();
    await page.pause();
  });

  test("Mock a 500 response and validate error handling.", async ({ page }) => {
    // const preProd = waitForApi(page, "preProdMode");

    await dashboardPage.cyberAirProductLine({
      productLineName: "CyberAir",
      dischargeType: "Downflow",
      coolingSystem: "A",
      refrigerantType: "R407C",
      modelName: " ASD 211 A ",
    });

    await page.route("**/performAllCalculations", async (route) => {
      await route.fulfill({
        status: 500,
        json: {
          message: "Calculation failed",
        },
      });
    });

    await dashboardPage.validateCyberAirRefrigerantTypes(
      roomCoolingData.refrigerantType,
    );
    await dashboardPage.validateCyberAirACompType(
      roomCoolingData.compressorType,
    );
    const waitForApi = page.waitForResponse("**/performAllCalculations");
    await dashboardPage.productSelection.proceed();
    const res = await waitForApi;
    const outPutRes = await res.json();
    console.log(outPutRes, "outPutRes");

    expect(outPutRes.message).toEqual("Calculation failed");
  });

  test("Mock a successful GET API response in Playwright.", async ({
    page,
  }) => {
    await dashboardPage.cyberAirProductLine({
      productLineName: "CyberAir",
      dischargeType: "Downflow",
      coolingSystem: "A",
      refrigerantType: "R407C",
      modelName: " ASD 211 A ",
    });

    await page.route("**/ocs/cities", async (route) => {
      const json = [
        {
          city: "Akole",
          lat: 15.85,
          lon: 74.617,
          alt: 747,
        },
      ];
      await route.fulfill({
        status: 200,
        json: json,
      });
    });

    await dashboardPage.validateCyberAirRefrigerantTypes(
      roomCoolingData.refrigerantType,
    );
    await dashboardPage.validateCyberAirACompType(
      roomCoolingData.compressorType,
    );
    const waitForApi = page.waitForResponse("**/performAllCalculations");
    const waitForApicities = page.waitForResponse("**/ocs/cities");
    await dashboardPage.productSelection.proceed();
    const res = await waitForApi;
    const outPutRes = await res.json();
    console.log(outPutRes, "outPutRes");
    expect(outPutRes.message).toEqual("Success");

    const apicitiesRes = await waitForApicities;
    const apicitiesOutput = await apicitiesRes.json();
    expect(apicitiesOutput[0].city).toEqual("Akole");
    console.log(apicitiesOutput, "apicitiesOutput");
  });

  test("Mock an empty response and validate the UI.", async ({ page }) => {
    await dashboardPage.productSelection.openRoomCooling();

    await page.route("**/listFilteredModels", async (route) => {
      await route.fulfill({
        status: 200,
        json: [],
      });
    });
    const productLine = dashboardPage.productSelection.deuProductLine;
    const waitForApi = page.waitForResponse("**/listFilteredModels");
    await productLine
      .getByRole("heading", {
        name: "CyberAir",
        exact: true,
      })
      .click();

    const response = await waitForApi;
    const responseData = await response.json();
    expect(responseData).toEqual([]);
    await expect(page.getByText("ASD 211 A")).not.toBeVisible();
  });

  test("Modify a specific field from the actual API response.", async ({
    page,
  }) => {
    await dashboardPage.productSelection.openRoomCooling();

    await page.route("**/listFilteredModels", async (route) => {
      const response = await route.fetch();
      const json = await response.json();

      const modifiedData = json.data.map((item: any) => {
        if (item.modelName === "ASD 211 A") {
          return { ...item, modelName: "Sachin" };
        }
        return item;
      });

      await route.fulfill({
        response,
        json: {
          ...json,
          data: modifiedData,
        },
      });
    });

    const productLine = dashboardPage.productSelection.deuProductLine;

    const waitForApi = page.waitForResponse("**/listFilteredModels");

    await productLine
      .getByRole("heading", {
        name: "CyberAir",
        exact: true,
      })
      .click();

    const response = await waitForApi;
    const responseData = await response.json();

    // Validate the mocked API response
    expect(responseData.data).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          modelName: "Sachin",
        }),
      ]),
    );

    // Validate the UI
    await expect(page.getByText("Sachin", { exact: true })).toBeVisible();
  });

  test("Mock a 401 response and validate session expiry behavior.", async ({
    page,
  }) => {
    await dashboardPage.cyberAirProductLine({
      productLineName: "CyberAir",
      dischargeType: "Downflow",
      coolingSystem: "A",
      refrigerantType: "R407C",
      modelName: " ASD 211 A ",
    });

    await page.route("**/performAllCalculations", async (route) => {
      await route.fulfill({
        status: 401,
        json: {
          message: "Session expired",
        },
      });
    });

    await dashboardPage.validateCyberAirRefrigerantTypes(
      roomCoolingData.refrigerantType,
    );
    await dashboardPage.validateCyberAirACompType(
      roomCoolingData.compressorType,
    );
    const waitForApi = page.waitForResponse("**/performAllCalculations");
    await dashboardPage.productSelection.proceed();
    const res = await waitForApi;
    const outPutRes = await res.json();
    console.log(outPutRes, "outPutRes");

    await expect(outPutRes.message).toEqual("Session expired");
    await expect(page.getByText("Session expired")).toBeVisible();
    await expect(page.url()).toContain("/login");
  });

  test.only("Simulate a slow API and validate the loading spinner.", async ({
    page,
  }) => {
    await dashboardPage.cyberAirProductLine({
      productLineName: "CyberAir",
      dischargeType: "Downflow",
      coolingSystem: "A",
      refrigerantType: "R407C",
      modelName: " ASD 211 A ",
    });

    await page.route("**/performAllCalculations", async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 4000));
      await route.continue();
    });

    await dashboardPage.validateCyberAirRefrigerantTypes(
      roomCoolingData.refrigerantType,
    );
    await dashboardPage.validateCyberAirACompType(
      roomCoolingData.compressorType,
    );

    const waitForApi = page.waitForResponse("**/performAllCalculations");

    await dashboardPage.productSelection.proceed();

    await expect(page.locator('[aria-labelledby="swal2-title"]')).toBeVisible();

    const res = await waitForApi;
    const outPutRes = await res.json();
    console.log(outPutRes, "outPutRes");

    await expect(page.locator('[aria-labelledby="swal2-title"]')).toBeHidden();
  });
});
