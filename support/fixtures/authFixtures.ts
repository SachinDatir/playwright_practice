import { readFile } from "node:fs/promises";
import { expect, test as base } from "./onsFixtures";
import { oneSelectAuthFile, type OneSelectAuth } from "./oneSelectAuth";
import { ProductSelection } from "../components/onsComponent/ProductSelection";

export const test = base.extend<{ oneSelectAuth: OneSelectAuth; getAccessToken: string }>({
  oneSelectAuth: async ({}, use) => {
    const auth: OneSelectAuth = JSON.parse(await readFile(oneSelectAuthFile, "utf8"));
    await use(auth);
  },

  getAccessToken: async ({ oneSelectAuth }, use) => {
    await use(oneSelectAuth.accessToken);
  },

  storageState: async ({ oneSelectAuth }, use) => {
    await use(oneSelectAuth.storageState);
  },

  page: async ({ page, oneSelectAuth }, use) => {
    const { dashboardUrl, sessionEntries } = oneSelectAuth;
    await page.addInitScript(
      ({ origin, entries }) => {
        if (window.location.origin !== origin) return;

        for (const [key, value] of entries) {
          window.sessionStorage.setItem(key, value);
        }
      },
      { origin: new URL(dashboardUrl).origin, entries: sessionEntries },
    );

    await page.goto(dashboardUrl);
    await expect(new ProductSelection(page).roomCoolingCard).toBeVisible({
      timeout: 50_000,
    });
    await use(page);
  },
});

export { expect };
