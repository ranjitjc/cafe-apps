import { defineConfig } from '@playwright/test';
import base from './playwright.config.ts';

/**
 * The barista passcode specs (`pnpm test:e2e:passcode`): the same apps, global setup and options as
 * the default run, but a server with BARISTA_PASSCODE set (e2e/tests-passcode/). They are a separate
 * run on purpose: `pnpm test:e2e` (19 tests) never sets a passcode.
 */
export default defineConfig({
  ...base,
  testDir: './tests-passcode',
  outputDir: './test-results',
  reporter: [['list']],
});
