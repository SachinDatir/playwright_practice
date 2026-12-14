import { defineConfig, devices } from '@playwright/test';
import dotenv from "dotenv";
dotenv.config();

const oneSelectTests = '**/oneSelect/**/*.spec.ts';
const oneSelectLoginTests = ['**/oneSelect/login.spec.ts', '**/oneSelect/loginSmoke.spec.ts'];
const oneSelectSetup = '**/auth/oneSelect.setup.ts';

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
// import dotenv from 'dotenv';
// import path from 'path';
// dotenv.config({ path: path.resolve(__dirname, '.env') });

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './tests',
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 0 : 0,
  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 4 : undefined,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: 'html',
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL to use in actions like `await page.goto('')`. */

    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',

    screenshot: 'only-on-failure',

    video: 'retain-on-failure',
    

    headless: true,
    testIdAttribute: 'data-cy',
    baseURL:"https://development.oneselect.global/",
    
    
  },
      // baseURL: 'http://localhost:3000',
  /* Configure projects for major browsers */
//  projects: [
//   {
//     name: "hrms-setup",
//     testMatch: /auth\.setup\.ts/,
//   },
//   {
//     name: "hrms",
//     testMatch: /HRMS\/.*\.spec\.ts/,
//     use: {
//       // storageState: "playwright/.auth/user.json",
//     },
//     dependencies: ["hrms-setup"],
//   },
//   {
//     name: "oneselct",
//     testMatch: /oneSelect\/.*\.spec\.ts/,
//     use: {
//       storageState: undefined,
//     },
//   },
//   {
//     name: "saucedemo",
//     testMatch: /sauceDemo\/.*\.spec\.ts/,
//     use: {
//       storageState: undefined,
//     },
//   },
// ],

  projects: [
    {
      name: 'chromium',
      testIgnore: [oneSelectTests, oneSelectSetup],
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'oneselect-auth',
      testMatch: oneSelectSetup,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'oneselect',
      testMatch: oneSelectTests,
      testIgnore: oneSelectLoginTests,
      dependencies: ['oneselect-auth'],
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'oneselect-login',
      testMatch: oneSelectLoginTests,
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  /* Run your local dev server before starting the tests */
  // webServer: {
  //   command: 'npm run start',
  //   url: 'http://localhost:3000',
  //   reuseExistingServer: !process.env.CI,
  // },
});
