import { defineConfig } from '@playwright/test';

/**
 * End-to-end: a real phone and a real tablet through the real server (docs/build/order-ahead.md,
 * "End-to-end test"). `global-setup.ts` builds both apps and serves them on random free ports; each
 * test starts its own server with a fresh SQLite file (support/fixtures.ts).
 */
export default defineConfig({
  testDir: './tests',
  outputDir: './test-results',
  globalSetup: './global-setup.ts',
  // One worker: every test restarts the server on the one port the apps were built for.
  workers: 1,
  fullyParallel: false,
  retries: 0,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [['list']],
  use: {
    browserName: 'chromium',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    // The browser's own zone differs from the cafe's on purpose: times must follow the snapshot.
    timezoneId: 'Europe/London',
    locale: 'en-US',
  },
});
