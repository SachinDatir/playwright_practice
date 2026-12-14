import { join } from "node:path";
import type { BrowserContext } from "@playwright/test";

export const authDirectory = "playwright/.auth";
export const oneSelectAuthFile = join(authDirectory, "oneSelect.json");

export type OneSelectAuth = {
  accessToken: string;
  dashboardUrl: string;
  sessionEntries: [string, string][];
  storageState: Awaited<ReturnType<BrowserContext["storageState"]>>;
};
