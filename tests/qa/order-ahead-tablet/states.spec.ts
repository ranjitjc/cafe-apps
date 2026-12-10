import type { Page } from '@playwright/test';
import { test, expect } from '../lib/stack';
import { expectNoAxeViolations, expectNoHorizontalScroll, expectTargetSizes } from '../lib/checks';
import {
  expectUsConventions,
  liveRoleOf,
  placeLatteOrder,
  settleAnimations,
  expectContrastDetail,
} from '../order-ahead-phone/helpers';

// Running tablet app, states reachable with the server dev tools (DEV_TOOLS=1).
// Sources:
//  - docs/build/order-ahead-tablet.md section 3 (state inventory to code to how to trigger)
//  - docs/ux/order-ahead-tablet/flow.md state inventory: T1-3 empty, T1d-1/T1d-2 offline,
//    OC-1/OC-2 Just in, OC-7..OC-10 Undo, OC-19 canceled by customer, OC-25 Running late,
//    OC-28 Pickup overdue, OC-29 closing sweep; section 2.15 (focus rules, inline messages);
//    section 4.1 and 4.3 (copy, announcements)
//  - docs/design-system/components.md section 7 (BaristaActions, names "{label}, {target}"),
//    section 9 (banner modes)
//  - docs/ux/order-ahead/order-contract.md rev 5 (US English)
//  - WCAG 2.2 AA: 1.4.3, 2.4.3, 4.1.2, 4.1.3

const PHONE = { viewport: { width: 390, height: 844 }, hasTouch: true, timezoneId: 'Europe/London', locale: 'en-US' } as const;
const TABLET = { viewport: { width: 1194, height: 834 }, hasTouch: true, timezoneId: 'Europe/London', locale: 'en-US' } as const;

async function openTablet(page: Page, url: string) {
  await page.goto(url);
  await page.getByRole('button', { name: 'Show orders' }).click();
  await expect(page.getByRole('heading', { name: 'Orders', level: 1 })).toBeVisible();
}

async function checks(page: Page, testInfo: Parameters<typeof expectNoAxeViolations>[1]) {
  await settleAnimations(page);
  await expectNoAxeViolations(page, testInfo);
  await expectContrastDetail(page, 'tablet state');
  await expectTargetSizes(page);
  await expectNoHorizontalScroll(page);
  await expectUsConventions(page, 'tablet state');
}

test.describe('Tablet states (app)', () => {
  test('T1-3 empty board is accessible and says what to expect', async ({ stack, browser }, testInfo) => {
    const ctx = await browser.newContext(TABLET);
    const page = await ctx.newPage();
    await openTablet(page, stack.tabletUrl);
    await expect(page.getByText('No orders right now.', { exact: true })).toBeVisible();
    await expect(page.getByText('Orders appear here as soon as customers pay.', { exact: true })).toBeVisible();
    await checks(page, testInfo);
    await ctx.close();
  });

  test('OC-1, OC-7, OC-11, OC-17: Just in, Start making with Undo, Mark ready, Mark picked up; names follow "{label}, {target}"', async ({ stack, browser }, testInfo) => {
    const tCtx = await browser.newContext(TABLET);
    const pCtx = await browser.newContext(PHONE);
    const tablet = await tCtx.newPage();
    const phone = await pCtx.newPage();
    await openTablet(tablet, stack.tabletUrl);
    await phone.goto(stack.phoneUrl);
    const n = await placeLatteOrder(phone);
    const card = tablet.getByRole('article', { name: `Order ${n}`, exact: true });
    await expect(card.getByText('Just in', { exact: true })).toBeVisible();
    await expect(tablet.getByRole('region', { name: 'Received', exact: true })).toBeVisible();
    await checks(tablet, testInfo);

    await card.getByRole('button', { name: `Start making, Order ${n}` }).click();
    await expect(tablet.getByRole('region', { name: 'Being made', exact: true }).getByRole('article', { name: `Order ${n}`, exact: true })).toBeVisible();
    const undo = card.getByRole('button', { name: new RegExp(`^Undo, Order ${n}, \\d+ seconds left$`) });
    await expect(undo).toBeVisible();
    await checks(tablet, testInfo);
    await stack.advanceClock(10_000);
    await expect(undo).toBeHidden();
    // Undo window over: Start making is gone, Mark ready is the one primary
    await card.getByRole('button', { name: `Mark ready, Order ${n}` }).click();
    await expect(tablet.getByRole('region', { name: 'Ready', exact: true }).getByRole('article', { name: `Order ${n}`, exact: true })).toBeVisible();
    await stack.advanceClock(10_000);
    await card.getByRole('button', { name: `Mark picked up, Order ${n}` }).click();
    await expect(card).toBeHidden();
    await expect(tablet.getByText(`Order ${n} moved to Finished today.`).first()).toBeAttached();
    await tCtx.close();
    await pCtx.close();
  });

  test('OC-19 customer cancels: Check this order, 1 order to check, Got it moves it on; Canceled by customer', async ({ stack, browser }, testInfo) => {
    const tCtx = await browser.newContext(TABLET);
    const pCtx = await browser.newContext(PHONE);
    const tablet = await tCtx.newPage();
    const phone = await pCtx.newPage();
    await openTablet(tablet, stack.tabletUrl);
    await phone.goto(stack.phoneUrl);
    const n = await placeLatteOrder(phone);
    await phone.getByRole('button', { name: 'Cancel order' }).click();
    await phone.getByRole('dialog').getByRole('button', { name: 'Cancel order' }).click();
    const card = tablet.getByRole('article', { name: `Order ${n}`, exact: true });
    await expect(card.getByText('Check this order', { exact: true })).toBeVisible();
    await expect(card.getByText('Canceled', { exact: true }).first()).toBeVisible();
    await expect(card.getByText('Canceled by customer', { exact: true })).toBeVisible();
    await expect(tablet.getByText('1 order to check', { exact: true })).toBeVisible();
    await checks(tablet, testInfo);
    await card.getByRole('button', { name: `Got it, Order ${n}` }).click();
    await expect(card).toBeHidden();
    await tCtx.close();
    await pCtx.close();
  });

  test('T1d-1 and T1d-2 offline: banner is a status, actions are aria-disabled with the visible reason, then back online', async ({ stack, browser }, testInfo) => {
    const tCtx = await browser.newContext(TABLET);
    const pCtx = await browser.newContext(PHONE);
    const tablet = await tCtx.newPage();
    const phone = await pCtx.newPage();
    await openTablet(tablet, stack.tabletUrl);
    await phone.goto(stack.phoneUrl);
    const n = await placeLatteOrder(phone);
    const card = tablet.getByRole('article', { name: `Order ${n}`, exact: true });
    await expect(card).toBeVisible();
    await stack.dropConnections('baristas', 30_000);
    const offline = /Tablet offline\. Last updated 10:\d\d\sAM\. Orders may be out of date\./;
    await expect(tablet.getByText(offline).first()).toBeVisible();
    const live = await liveRoleOf(tablet, offline);
    expect.soft(live.found && live.role, 'offline banner is a status, not an alert').not.toBe('alert');
    const start = card.getByRole('button', { name: `Start making, Order ${n}` });
    await expect(start).toHaveAttribute('aria-disabled', 'true');
    await expect(card.getByText("Can't be used while the tablet is offline.", { exact: true })).toBeVisible();
    expect.soft(await start.getAttribute('aria-describedby'), 'blocked control points at its reason').not.toBeNull();
    // QA fix: Playwright's toBeDisabled() also counts aria-disabled, so it can't tell "blocked but
    // focusable" from a native disabled button. Test the real property: no `disabled` attribute,
    // and the button takes focus.
    await expect(start, 'a blocked control has no native disabled attribute').not.toHaveAttribute('disabled', /.*/);
    await start.focus();
    await expect(start, 'a blocked control stays focusable (components.md section 1)').toBeFocused();
    await checks(tablet, testInfo);
    await stack.restoreConnections();
    await expect(tablet.getByText('Back online.').first()).toBeAttached({ timeout: 20_000 });
    await tCtx.close();
    await pCtx.close();
  });

  test('OC-25 Running late and OC-28 Pickup overdue: tags, Add 5 min, accessible', async ({ stack, browser }, testInfo) => {
    const tCtx = await browser.newContext(TABLET);
    const pCtx = await browser.newContext(PHONE);
    const tablet = await tCtx.newPage();
    const phone = await pCtx.newPage();
    await openTablet(tablet, stack.tabletUrl);
    await phone.goto(stack.phoneUrl);
    const n = await placeLatteOrder(phone);
    const card = tablet.getByRole('article', { name: `Order ${n}`, exact: true });
    await card.getByRole('button', { name: `Start making, Order ${n}` }).click();
    await stack.advanceClock(10_000);
    await stack.advanceClock(15 * 60_000);
    await expect(card.getByText('Running late', { exact: true })).toBeVisible();
    await expect(card.getByRole('button', { name: `Add 5 min, Order ${n}` })).toBeVisible();
    await checks(tablet, testInfo);
    await card.getByRole('button', { name: `Mark ready, Order ${n}` }).click();
    await stack.advanceClock(10_000);
    await stack.advanceClock(15 * 60_000 + 1_000);
    await expect(card.getByText('Pickup overdue', { exact: true })).toBeVisible();
    await checks(tablet, testInfo);
    await tCtx.close();
    await pCtx.close();
  });

  test('OC-29 closing sweep: orders leave the board and Finished today shows the reasons', async ({ stack, browser }, testInfo) => {
    const tCtx = await browser.newContext(TABLET);
    const pCtx = await browser.newContext(PHONE);
    const tablet = await tCtx.newPage();
    const phone = await pCtx.newPage();
    await openTablet(tablet, stack.tabletUrl);
    await phone.goto(stack.phoneUrl);
    const n = await placeLatteOrder(phone);
    await stack.advanceClock(7 * 3600_000 + 1_000); // 5:00:01 PM
    await expect(tablet.getByRole('article', { name: `Order ${n}`, exact: true })).toBeHidden();
    await tablet.getByRole('link', { name: 'Finished today' }).click();
    const finished = tablet.getByRole('main').getByRole('article', { name: `Order ${n}`, exact: true });
    await expect(finished).toContainText('Not made before closing');
    await expect(finished).toContainText(/Canceled 5:00\sPM/);
    await checks(tablet, testInfo);
    await tCtx.close();
    await pCtx.close();
  });
});
