/**
 * The `cafe` fixture: a fresh real server (new SQLite file, clock set to 10:00 cafe time), plus a
 * phone page (390x844) and a tablet page (1194x834) in two browser contexts open at the same time.
 * Pages are opened and signed in by the tests through `PhoneApp.open()` and `TabletApp.open()`.
 */
import { test as base, expect, type BrowserContext, type Page } from '@playwright/test';
import { setCafeClock } from './devtools.ts';
import { env, TestServer } from './server.ts';
import { PhoneApp, TabletApp } from './apps.ts';

export interface Cafe {
  server: TestServer;
  phone: PhoneApp;
  tablet: TabletApp;
  /** The server clock when the test started (10:00 cafe time, ISO). */
  startedAt: string;
}

export const test = base.extend<{ cafe: Cafe }>({
  cafe: async ({ browser }, use, testInfo) => {
    const server = await TestServer.start(`t${testInfo.workerIndex}-${testInfo.testId}`);
    const contexts: BrowserContext[] = [];
    try {
      const startedAt = await setCafeClock(server.wsUrl);
      const phoneCtx = await browser.newContext({
        viewport: { width: 390, height: 844 },
        deviceScaleFactor: 2,
        hasTouch: true,
      });
      const tabletCtx = await browser.newContext({
        viewport: { width: 1194, height: 834 },
        hasTouch: true,
      });
      contexts.push(phoneCtx, tabletCtx);
      const errors: string[] = [];
      const watch = (name: string, page: Page) => {
        page.on('pageerror', (e) => errors.push(`${name} page error: ${e.message}`));
      };
      const phonePage = await phoneCtx.newPage();
      const tabletPage = await tabletCtx.newPage();
      watch('phone', phonePage);
      watch('tablet', tabletPage);
      const phone = new PhoneApp(phonePage, env.phoneUrl);
      const tablet = new TabletApp(tabletPage, env.tabletUrl);
      await use({ server, phone, tablet, startedAt });
      expect(errors, 'uncaught errors in the apps').toEqual([]);
    } finally {
      await Promise.all(contexts.map((c) => c.close()));
      await server.stop();
    }
  },
});

export { expect };
