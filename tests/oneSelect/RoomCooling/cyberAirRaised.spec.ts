import { SelectionDropdown } from "../../../support/components/onsComponent/SelectionDropdown";
import { expect, test } from "../../../support/fixtures/authFixtures";
import { OcsPage } from "../../../support/pages/oneSelect/OcsPage";
import { waitForApi } from "../../../support/utils/wait-until";

const HOURS_PER_YEAR = 8760;

test.describe("CyberAir Raised Floor room cooling", () => {
  test("validates the operating cost simulation pPUE", async ({
    dashboardPage,
    clickAndWaitForResponse,
    page,
  }) => {
    const { ocsComponent } = new OcsPage(page);

    const [condenserResponse, weatherResponse, calculationResponse] =
      await Promise.all([
        waitForApi(page, "condenserList"),
        waitForApi(page, "weather/Hamburg"),
        test.step("Select the CyberAir unit and open the simulation", async () => {
          await dashboardPage.cyberAirProductLine({
            productLineName: "CyberAir",
            dischargeType: "Raised Floor",
            coolingSystem: "A",
            refrigerantType: "R134a",
            modelName: " ASR 351 A ",
          });

          const response = await clickAndWaitForResponse(
            () => dashboardPage.productSelection.proceed(),
            page,
            "performAllCalculations",
          );
          await ocsComponent.openOcsModel();
          return response;
        }),
      ]);

    expect(condenserResponse.ok(), "Condenser list API should succeed").toBe(
      true,
    );
    expect(weatherResponse.status(), "Hamburg weather API status").toBe(200);

    const { data } = await calculationResponse.json();
    const capacity = Number(
      data?.outputData?.unitOutput?.netSensibleCoolingCapacity,
    );
    // The simulation uses cooling capacity truncated to one decimal place.
    const netSensibleCoolingCapacity = Math.floor(capacity * 10) / 10;
    expect(
      Number.isFinite(netSensibleCoolingCapacity),
      "Cooling capacity must be finite",
    ).toBe(true);
    expect(
      netSensibleCoolingCapacity,
      "Cooling capacity used by the simulation",
    ).toBeGreaterThan(0);

    const annualCoolingEnergy = netSensibleCoolingCapacity * HOURS_PER_YEAR;
    await expect(async () => {
      const [annualEnergyConsumption, displayedPpue, displayAnnualEnergyCost] =
        await Promise.all([
          ocsComponent.returnAnnualConsumption(),
          ocsComponent.returnPpue(),
          ocsComponent.returnAnnualEnergyCost(),
        ]);
      const ppue =
        (annualEnergyConsumption + annualCoolingEnergy) / annualCoolingEnergy;
      const expectedPpue = Math.round(ppue * 100) / 100;

      const annualEnergyCost = annualEnergyConsumption * 0.19;
      expect(
        displayAnnualEnergyCost,
        "Annual energy cost shown in whole currency units",
      ).toBe(Math.round(annualEnergyCost));
      expect(
        displayedPpue,
        `pPUE for annual energy consumption ${annualEnergyConsumption}`,
      ).toBe(expectedPpue);
    }).toPass({ timeout: 5000 });

    await test.step("Validate the location change", async () => {
      await ocsComponent.changeLocation("Reykjavik");
    });
  });

  test("validates the model change persistant", async ({
    dashboardPage,
    clickAndWaitForResponse,
    page,
    configurationPage,
  }) => {
    const { ocsComponent } = new OcsPage(page);
    const selectionDropdown = new SelectionDropdown(page);
    const [condenserResponse, calculationResponse] = await Promise.all([
      waitForApi(page, "condenserList"),
      test.step("Select the CyberAir unit and open the simulation", async () => {
        await dashboardPage.cyberAirProductLine({
          productLineName: "CyberAir",
          dischargeType: "Raised Floor",
          coolingSystem: "A",
          refrigerantType: "R134a",
          modelName: " ASR 351 A ",
        });

        const response = await clickAndWaitForResponse(
          () => dashboardPage.productSelection.proceed(),
          page,
          "performAllCalculations",
        );
        return response;
      }),
    ]);

    expect(condenserResponse.ok(), "Condenser list API should succeed").toBe(
      true,
    );
     await calculationResponse

    // change the location
    const newModel: string = "ASR 802 A";
    const [condRes, calRes] = await Promise.all([
      waitForApi(page, "condenserList"),
      test.step("change he location from the dropdown", async () => {
        const response = await clickAndWaitForResponse(
          () => selectionDropdown.changeModel(newModel),
          page,
          "performAllCalculations",
        );
        return response;
      }),
    ]);
    expect(condRes.ok(), "Condenser list API should succeed").toBe(
      true,
    );
    const { CalData } = await calRes.json();
    const capacity = Number(
      CalData?.outputData?.unitOutput?.netSensibleCoolingCapacity,
    );  

    await ocsComponent.openOcsModel()
    // The simulation uses cooling capacity truncated to one decimal place.
    // const netSensibleCoolingCapacity = Math.floor(capacity * 10) / 10;
    // expect(
    //   Number.isFinite(netSensibleCoolingCapacity),
    //   "Cooling capacity must be finite",
    // ).toBe(true);
    // expect(
    //   netSensibleCoolingCapacity,
    //   "Cooling capacity used by the simulation",
    // ).toBeGreaterThan(0);

    // const annualCoolingEnergy = netSensibleCoolingCapacity * HOURS_PER_YEAR;
    // await expect(async () => {
    //   const [annualEnergyConsumption, displayedPpue, displayAnnualEnergyCost] =
    //     await Promise.all([
    //       ocsComponent.returnAnnualConsumption(),
    //       ocsComponent.returnPpue(),
    //       ocsComponent.returnAnnualEnergyCost(),
    //     ]);
    //   const ppue =
    //     (annualEnergyConsumption + annualCoolingEnergy) / annualCoolingEnergy;
    //   const expectedPpue = Math.round(ppue * 100) / 100;

    //   const annualEnergyCost = annualEnergyConsumption * 0.19;
    //   expect(
    //     displayAnnualEnergyCost,
    //     "Annual energy cost shown in whole currency units",
    //   ).toBe(Math.round(annualEnergyCost));
    //   expect(
    //     displayedPpue,
    //     `pPUE for annual energy consumption ${annualEnergyConsumption}`,
    //   ).toBe(expectedPpue);
    // }).toPass({ timeout: 5000 });

    // await test.step("Validate the location change", async () => {
    //   await ocsComponent.changeLocation("Reykjavik");
    // });
  });
});
