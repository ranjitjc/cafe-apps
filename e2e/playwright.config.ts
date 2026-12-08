import { defineConfig, type ReporterDescription } from '@playwright/test';
import { join } from 'node:path';

/**
 * `pnpm test:e2e` (e2e/run.ts) sets E2E_RUN_DIR to a new folder under e2e/runs/: the HTML report,
 * the JSON and JUnit results and (for failed tests only) traces and screenshots go there. Without
 * it (plain `playwright test`), only the list output and the old test-results folder are used.
 */
const runDir = process.env['E2E_RUN_DIR'];
const reporter: ReporterDescription[] = runDir
  ? [
      ['list'],
      ['html', { outputFolder: join(runDir, 'report'), open: 'never' }],
      ['json', { outputFile: join(runDir, 'results.json') }],
      ['junit', { outputFile: join(runDir, 'results.xml') }],
    ]
  : [['list']];

/**
 * End-to-end: a real phone and a real tablet through the real server (docs/build/order-ahead.md,
 * "End-to-end test"). `global-setup.ts` builds both apps and serves them on random free ports; each
 * test starts its own server with a fresh SQLite file (support/fixtures.ts).
 */
export default defineConfig({
  testDir: './tests',
  outputDir: runDir ? join(runDir, 'artifacts') : './test-results',
  globalSetup: './global-setup.ts',
  // One worker: every test restarts the server on the one port the apps were built for.
  workers: 1,
  fullyParallel: false,
  retries: 0,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter,
  use: {
    browserName: 'chromium',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    // The browser's own zone differs from the cafe's on purpose: times must follow the snapshot.
    timezoneId: 'Europe/London',
    locale: 'en-US',
  },
});
