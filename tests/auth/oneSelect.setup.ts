import { mkdir, writeFile } from "node:fs/promises";
import { expect, test } from "../../support/fixtures/onsFixtures";
import {
  authDirectory,
  oneSelectAuthFile,
  type OneSelectAuth,
} from "../../support/fixtures/oneSelectAuth";

test("authenticate for OneSelect", async ({ loginPage, dashboardPage, page }) => {
  const { ONS_EMAIL, ONS_PASSWORD } = process.env;
  if (!ONS_EMAIL || !ONS_PASSWORD) {
    throw new Error("Set ONS_EMAIL and ONS_PASSWORD to run the OneSelect tests.");
  }

  const accessToken = await loginPage.loginAndValidate(ONS_EMAIL, ONS_PASSWORD);
  if (!accessToken) {
    throw new Error("OneSelect login completed without an access token.");
  }
  await loginPage.expectAppOpened();
  await expect(dashboardPage.productSelection.roomCoolingCard).toBeVisible({
    timeout: 50_000,
  });

  const auth: OneSelectAuth = {
    accessToken,
    dashboardUrl: page.url(),
    sessionEntries: await page.evaluate(() => Object.entries(window.sessionStorage)),
    storageState: await page.context().storageState(),
  };

  await mkdir(authDirectory, { recursive: true });
  await writeFile(oneSelectAuthFile, JSON.stringify(auth), { mode: 0o600 });
});
