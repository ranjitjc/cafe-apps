import type { Page } from '@playwright/test';
import { test, expect } from '../lib/stack';
import {
  trackExternalRequests,
  expectNoAxeViolations,
  expectNoHorizontalScroll,
  expectTargetSizes,
} from '../lib/checks';
import {
  expectUsConventions,
  liveRoleOf,
  placeLatteOrder,
  addLatte,
  zoomText200,
  settleAnimations,
  expectContrastDetail,
} from './helpers';

// Running phone app, states reachable with the dev tools (server DEV_TOOLS=1).
// Sources:
//  - docs/build/order-ahead-phone.md section 4 (state map: how to reach each state)
//  - docs/ux/order-ahead-phone/flow.md state inventory P0-1 closed, P0-2/P0-3 paused and resumed,
//    P0-4 offline, P5-12 payment failed, P6-9 pickup overdue, P6-11a one minute left, P6-17 window
//    ended, P6-19 running late, P6-C1.. cancel dialog; copy deck 5.1 and 5.2; 5.4 announcement modes
//  - docs/design-system/components.md section 9 (banner modes: a focused banner has no live role;
//    first-load banners are not announced; the default is status, alert for error and warning)
//  - docs/ux/order-ahead/order-contract.md rev 5 (wording; US English)
//  - WCAG 2.2 AA: 1.4.3, 1.4.10, 2.4.3, 4.1.3

const PHONE = { viewport: { width: 390, height: 844 }, hasTouch: true, timezoneId: 'Europe/London', locale: 'en-US' } as const;

async function openTablet(page: Page, url: string) {
  await page.goto(url);
  await page.getByRole('button', { name: 'Show orders' }).click();
  await expect(page.getByRole('heading', { name: 'Orders', level: 1 })).toBeVisible();
}

async function axeAndSize(page: Page, testInfo: Parameters<typeof expectNoAxeViolations>[1]) {
  await settleAnimations(page);
  await expectNoAxeViolations(page, testInfo);
  await expectContrastDetail(page, 'state');
  await expectTargetSizes(page);
  await expectNoHorizontalScroll(page);
  await expectUsConventions(page, 'state');
}

test.describe('Phone states (app)', () => {
  test('P0-1 closed: the message, no live role on first load, accessible at 390 and with text at 200%', async ({ stack, browser }, testInfo) => {
    await stack.advanceClock(6 * 3600_000 + 35 * 60_000); // 4:35 PM, after ordering ends (4:30 PM)
    const context = await browser.newContext(PHONE);
    const page = await context.newPage();
    await page.goto(stack.phoneUrl);
    const closed = /We're closed\. Ordering ahead opens at 7:30\sAM\./;
    await expect(page.getByText(closed).first()).toBeVisible();
    const live = await liveRoleOf(page, closed);
    expect.soft(live.found && live.role, 'a banner present at first load is not announced (flow 5.4)').not.toBe('alert');
    await axeAndSize(page, testInfo);
    await zoomText200(page);
    await expectNoHorizontalScroll(page);
    await context.close();
  });

  test('P0-2 and P0-3 paused, then resumed when a tablet reconnects: paused text, resumed is polite', async ({ stack, browser }, testInfo) => {
    await stack.dev({ type: 'advance_clock', ms: 4 * 60_000 }, 'customer'); // no tablet for 2+ minutes
    const context = await browser.newContext(PHONE);
    const page = await context.newPage();
    await page.goto(stack.phoneUrl);
    const paused =
      'Ordering ahead is paused right now. Your cart is saved. Please try again in a few minutes.';
    await expect(page.getByText(paused, { exact: true })).toBeVisible();
    await axeAndSize(page, testInfo);
    const tabletCtx = await browser.newContext({ viewport: { width: 1194, height: 834 } });
    const tablet = await tabletCtx.newPage();
    await openTablet(tablet, stack.tabletUrl);
    const resumed = 'Ordering ahead is back on. You can place your order now.';
    await expect(page.getByText(resumed, { exact: true })).toBeVisible();
    const live = await liveRoleOf(page, resumed);
    expect.soft(live.found && live.role, 'the resumed message is polite (status), not an alert').toBe('status');
    await tabletCtx.close();
    await context.close();
  });

  test('P0-4 offline: "You\'re offline. Last updated", polite not alert, then back online', async ({ stack, browser }, testInfo) => {
    const context = await browser.newContext(PHONE);
    const page = await context.newPage();
    await page.goto(stack.phoneUrl);
    await expect(page.getByRole('heading', { name: 'Menu', level: 1 })).toBeVisible();
    await expect(page.locator('[aria-live="assertive"]'), 'the phone has its assertive live region').toHaveCount(1);
    await expect(page.locator('[aria-live="polite"]').first()).toBeAttached();
    await stack.dropConnections('customers', 30_000);
    const offline = /You're offline\. Last updated 10:\d\d\sAM\./;
    await expect(page.getByText(offline).first()).toBeVisible();
    const live = await liveRoleOf(page, offline);
    expect.soft(live.found && live.role, 'offline banner is a status, not an alert (components.md section 9)').not.toBe('alert');
    await axeAndSize(page, testInfo);
    await stack.restoreConnections();
    await expect(page.getByText(offline)).toBeHidden({ timeout: 20_000 });
    await context.close();
  });

  test('P5-12 payment failed: the locked sentence, the banner is focused with no live role, Try again works', async ({ stack, browser }, testInfo) => {
    const context = await browser.newContext(PHONE);
    const page = await context.newPage();
    await page.goto(stack.phoneUrl);
    await addLatte(page);
    await page.getByRole('link', { name: 'Cart' }).click();
    await page.getByRole('button', { name: 'Choose pickup time' }).click();
    await page.getByRole('radio', { name: 'ASAP', exact: true }).check({ force: true });
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('textbox', { name: 'Your first name' }).fill('Sam');
    await stack.failNextPayment();
    await page.getByRole('button', { name: 'Pay and place order' }).click();
    const failed =
      "Your payment didn't go through. You haven't been charged. Check your details and try again.";
    const banner = page.getByText(failed, { exact: true });
    await expect(banner).toBeVisible();
    const live = await liveRoleOf(page, failed);
    expect.soft(live.found && live.role, 'focused banner has no live role (components.md section 9)').toBeNull();
    expect.soft(live.found && live.live, 'focused banner has no aria-live').toBeNull();
    // QA fix (run 2026-12-09_073533, one failure in 63; 8 of 8 passed on a repeat): the banner is
    // inserted and then focused in the next frame (Banner `announce="focus"`, build notes), and the
    // check read the focus in between. The assertion is the same; it now waits up to 3 s for focus to land.
    await expect
      .poll(() => page.evaluate(() => document.activeElement?.textContent ?? ''), {
        message: 'focus is on the failure message (flow section 6 item 6)',
        timeout: 3000,
      })
      .toContain("Your payment didn't go through");
    await axeAndSize(page, testInfo);
    await page.getByRole('button', { name: 'Try again' }).click();
    await expect(page.getByRole('heading', { name: /^Order \d+$/, level: 1 })).toBeVisible();
    await context.close();
  });

  test('P6 Received, Being made, Running late, Ready, Pickup overdue: wording, polite status and accessibility', async ({ stack, pair }, testInfo) => {
    const { phone, tablet } = pair;
    await openTablet(tablet, stack.tabletUrl);
    await phone.goto(stack.phoneUrl);
    const n = await placeLatteOrder(phone);
    const card = phone.getByRole('article', { name: `Order ${n}`, exact: true });
    await expect(card.getByText('Received', { exact: true })).toBeVisible();
    await expect(card).toContainText("We've got your order. We'll start making it soon.");
    await axeAndSize(phone, testInfo);

    await tablet.getByRole('button', { name: `Start making, Order ${n}` }).click();
    await expect(card.getByText('Being made', { exact: true })).toBeVisible();
    await expect(card.getByRole('button', { name: 'Cancel order' })).toHaveCount(0);
    await stack.advanceClock(10_000);
    await stack.advanceClock(15 * 60_000);
    await expect(card.getByText('Running late.', { exact: true })).toBeVisible();
    await expect(card.getByText("We're working on it.", { exact: true })).toBeVisible();
    const late = await liveRoleOf(phone, 'Running late.');
    expect.soft(late.found && late.role, 'Running late is polite, never an alert').not.toBe('alert');
    await axeAndSize(phone, testInfo);

    await tablet.getByRole('button', { name: `Mark ready, Order ${n}` }).click();
    await expect(card.getByText('Ready', { exact: true }).first()).toBeVisible();
    await stack.advanceClock(10_000);
    await stack.advanceClock(15 * 60_000 + 1_000);
    await expect(card.getByText('Your order is waiting at the counter.', { exact: true })).toBeVisible();
    await axeAndSize(phone, testInfo);
    expect(pair.errors, 'uncaught page errors').toEqual([]);
  });

  test('P6-11 to P6-17 unavailable item: notice, one minute left, window ends with a system refund and cancel', async ({ stack, pair }, testInfo) => {
    const { phone, tablet } = pair;
    await openTablet(tablet, stack.tabletUrl);
    await phone.goto(stack.phoneUrl);
    const n = await placeLatteOrder(phone);
    await tablet.getByRole('button', { name: `Start making, Order ${n}` }).click();
    await tablet.getByRole('link', { name: `Order ${n}`, exact: true }).click();
    await tablet.getByRole('button', { name: 'Mark unavailable, Latte' }).click();
    const dialog = tablet.getByRole('dialog', { name: "What can't you make?" });
    await dialog.getByText('Oat milk only', { exact: true }).click();
    await dialog.getByRole('button', { name: 'Mark unavailable', exact: true }).click();
    await expect(dialog).toBeHidden();

    const card = phone.getByRole('article', { name: `Order ${n}`, exact: true });
    await expect(card).toContainText('Sorry, Latte is unavailable. Choose a swap or a refund for it.');
    await expect(card).toContainText("Choose within 5 min or we'll refund it.");
    await expect(card.getByRole('button', { name: 'Refund this item, Latte' })).toBeVisible();
    await expect(card.getByRole('link', { name: 'Choose a swap for Latte' })).toBeVisible();
    await axeAndSize(phone, testInfo);

    await stack.advanceClock(4 * 60_000);
    const oneMin = "1 minute left to choose for Latte. After that, we'll refund it.";
    await expect(card.getByText(oneMin, { exact: true })).toBeVisible();
    await expect(card.getByRole('timer').first(), 'one-minute warning is a timer region').toBeAttached();
    await axeAndSize(phone, testInfo);

    await stack.advanceClock(61_000);
    await expect(card.getByText('Canceled', { exact: true }).first()).toBeVisible();
    await expect(card.getByText('All items unavailable', { exact: true })).toBeVisible();
    await expect(card).toContainText("Sorry, nothing in this order was available. We've refunded $3.80.");
    await expect(card).toContainText(/Canceled 10:\d\d\sAM/);
    await axeAndSize(phone, testInfo);
  });

  test('P6-C1 cancel dialog: a real dialog with the locked question, focus inside, Escape closes, then Canceled by you', async ({ stack, browser }, testInfo) => {
    const context = await browser.newContext(PHONE);
    const page = await context.newPage();
    await trackExternalRequests(page, [stack.phoneUrl, stack.serverUrl]);
    await page.goto(stack.phoneUrl);
    const n = await placeLatteOrder(page);
    const open = page.getByRole('button', { name: 'Cancel order' });
    await open.click();
    const dialog = page.getByRole('dialog', { name: `Cancel order ${n}? We'll refund $3.80.` });
    await expect(dialog).toBeVisible();
    expect.soft(await dialog.getAttribute('aria-modal'), 'dialog is modal').toBe('true');
    await expect(dialog.getByRole('button', { name: 'Keep order' })).toBeVisible();
    expect.soft(await page.evaluate(() => !!document.activeElement?.closest('[role=dialog]')), 'focus is inside the dialog').toBe(true);
    await axeAndSize(page, testInfo);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(open, 'focus returns to the control that opened the dialog').toBeFocused();
    await open.click();
    await page.getByRole('dialog').getByRole('button', { name: 'Cancel order' }).click();
    const card = page.getByRole('article', { name: `Order ${n}`, exact: true });
    await expect(card.getByText('Canceled', { exact: true }).first()).toBeVisible();
    await expect(card.getByText('Canceled by you', { exact: true })).toBeVisible();
    await expect(card).toContainText("You canceled this order. We've refunded $3.80.");
    await expectUsConventions(page, 'canceled order');
    await context.close();
  });
});
