/**
 * The barista passcode with the real apps and server (docs/ux/order-ahead-tablet/passcode.md):
 * the passcode step, wrong tries and the lockout (also after a reload), the stored token, a token
 * revoked by changing the passcode, and the phone untouched. Run with `pnpm test:e2e:passcode`.
 */
import { test as base, expect, type Page } from '@playwright/test';
import { env, TestServer } from '../support/server.ts';

const PASSCODE = '482915';
const WRONG = '111111';

interface PasscodeServer {
  wsUrl: string;
  /** Another server on the same data (the process is replaced), for example with a new passcode. */
  restart(env: Record<string, string>): Promise<void>;
}

const test = base.extend<{ server: PasscodeServer; tablet: Page }>({
  // eslint-disable-next-line no-empty-pattern -- Playwright needs a destructured first argument
  server: async ({}, use, testInfo) => {
    let current = await TestServer.start(`pc${testInfo.workerIndex}-${testInfo.testId}`, {
      env: { BARISTA_PASSCODE: PASSCODE },
    });
    try {
      await use({
        wsUrl: current.wsUrl,
        restart: async (extra) => {
          current = await current.restart({ env: extra });
        },
      });
    } finally {
      await current.stop();
    }
  },
  tablet: async ({ browser }, use) => {
    const ctx = await browser.newContext({
      viewport: { width: 1194, height: 834 },
      hasTouch: true,
    });
    await use(await ctx.newPage());
    await ctx.close();
  },
});

const passcodeField = (page: Page) => page.getByLabel('Passcode', { exact: true });
const enter = async (page: Page, digits: string) => {
  await passcodeField(page).fill(digits);
  await passcodeField(page).press('Enter');
};

test('first visit: the passcode step, a wrong try, then the right one; the orders show and a reload does not ask again', async ({
  server,
  tablet,
}) => {
  void server; // the fixture starts it
  await tablet.goto(env.tabletUrl);
  await expect(tablet.getByRole('heading', { name: 'Barista passcode', level: 1 })).toBeVisible();
  await expect(passcodeField(tablet)).toBeFocused();
  await expect(tablet).toHaveTitle("Barista passcode · Kirk's Cafe counter");

  await enter(tablet, WRONG);
  await expect(tablet.getByText("That passcode isn't right. 4 tries left.")).toBeVisible();
  await expect(passcodeField(tablet)).toHaveValue('');

  await enter(tablet, PASSCODE);
  await expect(tablet.getByRole('heading', { name: 'Orders', level: 1 })).toBeVisible();
  await expect(tablet.getByText('No orders right now.')).toBeVisible();
  await expect(tablet.getByLabel('Passcode', { exact: true })).toHaveCount(0);

  await tablet.reload();
  // The token is kept: T0-1, the plain "Show orders", then the orders; no passcode step.
  await tablet.getByRole('button', { name: 'Show orders' }).click();
  await expect(tablet.getByText('No orders right now.')).toBeVisible();
  await expect(tablet.getByRole('heading', { name: 'Barista passcode' })).toHaveCount(0);
});

test('five wrong tries lock out for a minute, also after a reload (per cafe), with a countdown', async ({
  server,
  tablet,
}) => {
  void server;
  await tablet.goto(env.tabletUrl);
  // Each wrong try shows its own count; wait for it before the next one.
  for (const left of [
    "That passcode isn't right. 4 tries left.",
    "That passcode isn't right. 3 tries left.",
    "That passcode isn't right. 2 tries left.",
    "That passcode isn't right. 1 try left before a 1-minute wait.",
  ]) {
    await enter(tablet, WRONG);
    await expect(tablet.getByText(left)).toBeVisible();
  }
  await enter(tablet, WRONG);
  await expect(
    tablet.getByText('Too many wrong tries. Wait 1 minute, then try again.'),
  ).toBeVisible();
  await expect(tablet.getByRole('timer')).toContainText(/Try again in \d+ s\./);
  await expect(passcodeField(tablet)).toHaveAttribute('aria-disabled', 'true');
  await expect(tablet.getByRole('button', { name: 'Show orders' })).toHaveAttribute(
    'aria-disabled',
    'true',
  );
  await tablet.reload();
  // Locked on arrival (T0-11): an Error banner holds focus; the time is the server's.
  const text = tablet.getByText('Too many wrong tries. Wait 1 minute, then try again.');
  await expect(text).toBeVisible();
  await expect(tablet.getByRole('timer')).toContainText(/Try again in (5\d|[1-4]?\d) s\./);
  // Even the right passcode isn't looked at until the lockout ends.
  await expect(passcodeField(tablet)).toHaveAttribute('aria-disabled', 'true');
});

test('changing the passcode and restarting signs the tablet out; the new passcode signs it in again', async ({
  server,
  tablet,
}) => {
  await tablet.goto(env.tabletUrl);
  await enter(tablet, PASSCODE);
  await expect(tablet.getByText('No orders right now.')).toBeVisible();

  // Restart on the same data with another passcode: every token stops working.
  await server.restart({ BARISTA_PASSCODE: '135790' });
  await expect(tablet.getByText("You've been signed out.")).toBeVisible({ timeout: 30_000 });
  await expect(tablet.getByText('No orders right now.')).toHaveCount(0);
  await expect(tablet.getByText(/offline|Reconnecting/i)).toHaveCount(0);

  await enter(tablet, PASSCODE); // the old passcode is now wrong
  await expect(tablet.getByText("That passcode isn't right. 4 tries left.")).toBeVisible();
  await enter(tablet, '135790');
  await expect(tablet.getByText('No orders right now.')).toBeVisible({ timeout: 30_000 });
});

test('the phone needs no passcode, and a script that claims to be the barista without a token is refused', async ({
  server,
  browser,
}) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  const page = await ctx.newPage();
  await page.goto(`${env.phoneUrl}/`);
  await expect(page.getByRole('heading', { name: 'Menu', level: 1 })).toBeVisible();
  await ctx.close();

  const ws = new WebSocket(server.wsUrl);
  const first = new Promise<{ type: string; reason?: string }>((resolve, reject) => {
    ws.onmessage = (e) => resolve(JSON.parse(String(e.data)) as { type: string; reason?: string });
    ws.onerror = () => reject(new Error('socket error'));
  });
  await new Promise<void>((resolve) => (ws.onopen = () => resolve()));
  ws.send(JSON.stringify({ type: 'hello', protocol: 1, role: 'barista', clientId: 'script-1' }));
  expect(await first).toEqual({ type: 'auth_required', reason: 'passcode_required' });
  ws.close();
});

test('the same invalid entry three times: the message is written into the alert slot each time and focus goes to the field (passcode.md 3.2 rule 3)', async ({
  server,
  tablet,
}) => {
  void server;
  await tablet.goto(env.tabletUrl);
  await expect(passcodeField(tablet)).toBeFocused();
  await tablet.evaluate(() => {
    (window as unknown as { __writes: number }).__writes = 0;
    new MutationObserver((records) => {
      for (const r of records) {
        const el = r.target instanceof Element ? r.target : r.target.parentElement;
        if (el?.closest('[role=alert]') && [...r.addedNodes].some((n) => n.textContent?.trim())) {
          (window as unknown as { __writes: number }).__writes++;
        }
      }
    }).observe(document.body, { childList: true, subtree: true });
  });
  await passcodeField(tablet).fill('12345');
  for (let i = 1; i <= 3; i++) {
    await tablet.getByRole('button', { name: 'Show orders' }).click();
    await expect
      .poll(() => tablet.evaluate(() => (window as unknown as { __writes: number }).__writes))
      .toBe(i);
    await expect(passcodeField(tablet)).toBeFocused();
  }
});
