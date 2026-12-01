import { test as base } from "@playwright/test";
import { HrmsLoginPage } from "../pages/hrms/hrmsLoginPage";

type HrmsFixtures = {
  hrmsLogin: (empCode: string, empPassword: string) => Promise<void>;
};

export const test = base.extend<HrmsFixtures>({
  hrmsLogin: async ({ page }, use) => {
    const login = new HrmsLoginPage(page);

    await use(async (empCode: string, empPassword: string) => {
      await login.loginAndValidate(empCode, empPassword);
    });
  },
});

export { expect } from "@playwright/test";
