import { resolve } from "node:path";
import { defineConfig } from "playwright/test";

export default defineConfig({
  testDir: ".",
  testMatch: "themes.spec.mjs",
  outputDir: "../reports/visual/results",
  snapshotPathTemplate: resolve("reports/visual/base/{projectName}/{arg}{ext}"),
  reporter: [
    ["list"],
    ["html", { outputFolder: resolve("reports/visual/html"), open: "never" }],
  ],
  workers: 2,
  use: {
    trace: "retain-on-failure",
    screenshot: { mode: "only-on-failure", fullPage: true },
    browserName: "chromium",
    deviceScaleFactor: 1,
    locale: "en-US",
    timezoneId: "America/Los_Angeles",
    reducedMotion: "reduce",
    colorScheme: "light",
    serviceWorkers: "block",
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 900 } } },
    { name: "mobile", use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
  ],
});
