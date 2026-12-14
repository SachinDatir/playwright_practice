import { test } from "../../../support/fixtures/authFixtures";
import { InputPage } from "../../../support/pages/oneSelect/InputPage";

test.describe("Validate the Wall Air", () => {
  let inputPage: InputPage;
  test.beforeEach(async ({ page, dashboardPage }) => {
    inputPage = new InputPage(page);
    await page.waitForLoadState("domcontentloaded");
    await dashboardPage.productSelection.openShelterCooling();
  });

  test("Validate the compressor expert tab", async ({
    dashboardPage,
    clickAndWaitForResponse,
    page,
  }) => {
    await dashboardPage.selectShelterCooling({
      productLineName: "WallAir",
      coolingSystem: "A",
      refrigerantType: "R407C",
      modelName: " WXD 60 0 ",
    });

    await clickAndWaitForResponse(
      () => dashboardPage.productSelection.proceed(),
      page,
      "performAllCalculations",
    );
  });
});
