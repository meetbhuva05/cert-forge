import { defineConfig, devices } from "@playwright/test";

// Set PW_CHANNEL=msedge or chrome to use an installed browser instead of Playwright's Chromium.
const channel = process.env.PW_CHANNEL;

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  reporter: [["list"]],
  use: {
    baseURL: "http://127.0.0.1:3100",
    trace: "retain-on-failure",
    ...devices["Desktop Chrome"],
    channel,
  },
  // Runs against the exported site, so build first (npm run build).
  webServer: {
    command: "npm run preview",
    url: "http://127.0.0.1:3100",
    reuseExistingServer: !process.env.CI,
  },
});
