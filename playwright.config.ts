import { defineConfig, devices } from "@playwright/test";

const CI = !!process.env.CI;

export default defineConfig({
  testDir: "./tests/e2e",
  testMatch: "*.spec.ts",
  fullyParallel: true,
  retries: CI ? 1 : 0,
  reporter: [["list"]],
  timeout: 30_000,
  expect: { timeout: 15_000 },
  use: {
    baseURL: "http://localhost:3112",
    trace: "retain-on-failure",
    ...devices["Desktop Chrome"],
    // CI uses the Google Chrome preinstalled on the runner (no browser download);
    // locally, Playwright's own Chromium.
    ...(CI ? { channel: "chrome" } : {}),
  },
  webServer: {
    command: "bun run dev -- --port 3112",
    url: "http://localhost:3112",
    reuseExistingServer: !CI,
    timeout: 120_000,
    stdout: "ignore",
    stderr: "pipe",
  },
});
