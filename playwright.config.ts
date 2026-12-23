import { defineConfig, devices } from "@playwright/test";

const viewports = { phone: { width: 390, height: 844 }, tablet: { width: 834, height: 1194 }, desktop: { width: 1440, height: 900 } };
const browsers = { chromium: devices["Desktop Chrome"], firefox: devices["Desktop Firefox"], webkit: devices["Desktop Safari"] };

/**
 * E2E (`npm run e2e:build && npm run e2e`). `webServer` хэрэглэхгүй: тест бүр ижил build дээр өөрийн `next start`-тай
 * (tests/e2e/support/server.ts), mock өгөгдөл тусдаа тул зэрэг ажиллана.
 *
 * - `<хөтөч>-<өргөн>`: урсгал, гарын удирдлага (`*.spec.ts`).
 * - `a11y`: axe (`*.a11y.ts`), `visual`: дэлгэцийн зураг (`*.visual.ts`). Хөтчөөс хамаарахгүй тул зөвхөн Chromium.
 */
export default defineConfig({
  testDir: "tests/e2e",
  globalSetup: "./tests/e2e/support/global-setup.ts",
  outputDir: "test-results",
  snapshotPathTemplate: "{testDir}/__screenshots__/{arg}{ext}",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? "100%" : 5,
  timeout: 60_000,
  expect: { timeout: 10_000, toHaveScreenshot: { maxDiffPixelRatio: 0.002, animations: "disabled" } },
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }], ["list"]] : [["list"]],
  use: { locale: "mn-MN", timezoneId: "Asia/Ulaanbaatar", trace: "retain-on-failure", screenshot: "only-on-failure" },
  projects: [
    ...Object.entries(browsers).flatMap(([browser, device]) =>
      Object.entries(viewports).map(([size, viewport]) => ({
        name: `${browser}-${size}`,
        testMatch: "**/*.spec.ts",
        use: { ...device, viewport, deviceScaleFactor: 1 },
      })),
    ),
    { name: "a11y", testMatch: "**/*.a11y.ts", use: { ...browsers.chromium, viewport: viewports.desktop } },
    { name: "visual", testMatch: "**/*.visual.ts", use: { ...browsers.chromium, viewport: viewports.desktop, deviceScaleFactor: 1 } },
  ],
});
