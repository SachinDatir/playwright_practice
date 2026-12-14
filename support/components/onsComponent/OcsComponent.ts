import { type Page, type Locator, expect } from "@playwright/test";
import { waitForApi } from "../../utils/wait-until";
export class OcsComponent {
  readonly annualEnergyConsumption: Locator;
  readonly ppue: Locator;
  readonly ocsButton: Locator;
  readonly annualEnergyCost: Locator;
  readonly searchCity: Locator;
  readonly confirmCityButton: Locator;
  // readonly cutomList : Locator
  constructor(readonly page: Page) {
    this.annualEnergyConsumption = page.locator("#ocsAnnualEnergyConsumption");
    this.ppue = page.locator("#ocsPpue");
    this.ocsButton = page.getByTitle("Operating Cost Simulation");
    this.annualEnergyCost = page.locator("#annualEnergyCostId1");
    this.searchCity = page.getByRole("textbox", { name: "Search city..." });
    this.confirmCityButton = page.getByRole("button", { name: "Confirm city" });
    // this.cutomList = page.locator()
  }

  async openOcsModel() {
    await expect(this.ocsButton).toBeVisible();
    await this.ocsButton.click();
    await expect(
      this.page.getByText("Operating Cost Simulation -"),
    ).toBeVisible({
      timeout: 3000,
    });
    await expect(this.annualEnergyConsumption).toBeVisible();
    await expect(this.ppue).toBeVisible();
    await expect(this.annualEnergyConsumption).toHaveText(/\d/);
    await expect(this.ppue).toHaveText(/\d/);
  }

  async returnAnnualConsumption(): Promise<number> {
    return this.parseNumber(
      await this.annualEnergyConsumption.textContent(),
      "annual energy consumption",
    );
  }

  async returnPpue(): Promise<number> {
    return this.parseNumber(await this.ppue.textContent(), "pPUE");
  }

  async returnAnnualEnergyCost(): Promise<number> {
    return this.parseNumber(
      await this.annualEnergyCost.textContent(),
      "Annual Energy Cost",
    );
  }

  private parseNumber(text: string | null, label: string): number {
    const cleanString = text?.replace(/[^0-9.-]/g, "").trim();
    const value = cleanString ? Number(cleanString) : Number.NaN;

    if (!Number.isFinite(value)) {
      throw new Error(`Unable to parse ${label} from: "${text}"`);
    }

    return value;
  }

  async changeLocation(location: string) {
    const [citiesResponse] = await Promise.all([
      waitForApi(this.page, "ocs/cities"),
      this.page.locator("span.dropdown-item.align-items-center.pointer").click(),
    ]);
    expect(citiesResponse.ok(), "OCS cities API should succeed").toBe(true);
    await expect(this.searchCity).toBeVisible();
    await this.searchCity.fill(location);
    await this.searchCity.press("Enter");
    await this.page.getByRole("button", { name: location }).click();
    await this.confirmCityButton.click();
  }
}
