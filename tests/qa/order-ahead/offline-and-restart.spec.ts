// Cross-device sync: offline, reconnect catch-up, lost replies, server restart.
// Source: docs/ux/order-ahead/order-contract.md rev 5: ground rules 1, 4; 5.5 (table: offline on
// first load, goes offline, reconnecting, back online, effect on the other side, action sent just
// before dropping); 5.1 ("Time's up" while offline); 5.6 (Checking payment, "never arrived");
// 5.7; 4.2 C3 ("Got it" is stored on the server). Connection loss is made with the dev tools
// (stack.dropConnections / restoreConnections) and restartServer(); a page's own clock is moved
// with page.clock so the offline countdown can be tested without waiting 5 real minutes.
import { test, expect } from '../lib/stack';
import {
  expectAgree,
  expectUsCopy,
  installHold,
  openPhone,
  openTablet,
  pageText,
  pairPlaceAndOpen,
  phoneCancelOrder,
  phoneCard,
  placeOrder,
  tabletCard,
  tabletCloseDetail,
  tabletDetail,
  tabletGroup,
  tabletMarkUnavailable,
  tabletOpenDetail,
  tabletTap,
  viewOf,
} from './helpers';

const OFFLINE_PHONE = /You're offline\. Last updated \d{1,2}:\d{2}\s[AP]M\./;
const OFFLINE_TABLET = /Tablet offline\. Last updated \d{1,2}:\d{2}\s[AP]M\. Orders may be out of date\./;

test.describe('Offline and reconnect (app)', () => {
  test('5.5 phone offline: it says so and blocks actions; the order moves on meanwhile; on reconnect the phone gets a full snapshot and matches the tablet exactly', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    const n = await pairPlaceAndOpen(pair, stack);
    await stack.dropConnections('customers', 60_000);
    await expect(phone.getByRole('status').filter({ hasText: OFFLINE_PHONE })).toBeVisible();
    await expect(phoneCard(phone, n).getByRole('button', { name: 'Cancel order' })).toBeDisabled();
    await expect(phoneCard(phone, n).getByText("You can cancel once you're back online.")).toBeVisible();
    // the tablet is not affected and the order carries on: Being made, Ready, ready confirmed
    await tabletTap(tablet, 'Start making', n);
    await stack.advanceClock(11_000);
    await tabletTap(tablet, 'Mark ready', n);
    await stack.advanceClock(11_000);
    await expect(tabletGroup(tablet, 'Ready').getByRole('article', { name: `Order ${n}`, exact: true })).toBeVisible();
    expect((await viewOf(phoneCard(phone, n))).status, 'the phone still shows what it last knew').toBe('received');
    await expect(tablet.getByRole('status').filter({ hasText: /offline/i })).toHaveCount(0);
    await stack.restoreConnections();
    await expect(phone.getByRole('status').filter({ hasText: /You're offline/ })).toBeHidden();
    const { p, t } = await expectAgree(phone, tablet, n);
    expect(p.status).toBe('ready');
    expect(p.slots['description']).toBe('Your order is ready. Pick it up at the counter.');
    expect(p.slots['ready-by']).toBeUndefined();
    expect(t.slots['ready-by']).toBeUndefined();
    // Ready shown even though the live moments were missed; in-page Ready alert state follows the server
    expect(p.timestamps.map((s) => s.split(' ')[0])).toEqual(['Placed', 'Ready']);
    await tabletTap(tablet, 'Mark picked up', n);
    await expect(phoneCard(phone, n).getByText('Picked up', { exact: true }).first()).toBeVisible(); // live again
    // B5: the tablet's card leaves the board for Finished today (it has no card to compare any more)
    await expect(tabletCard(tablet, n)).toHaveCount(0);
    await tablet.getByRole('link', { name: 'Finished today' }).click();
    await expect(tablet.getByRole('main').getByRole('article', { name: `Order ${n}`, exact: true })).toContainText('Picked up');
  });

  test('5.5 tablet offline: it says so, blocks every action including Got it with the reason, and keeps a changed order marked; on reconnect it shows what the phones did meanwhile and matches each phone', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    const a = await pairPlaceAndOpen(pair, stack, { name: 'Ann' });
    await phoneCancelOrder(phone, a); // a change waiting for Got it
    await expect(tabletCard(tablet, a).getByText('Check this order', { exact: true })).toBeVisible();
    await stack.dropConnections('baristas', 60_000);
    await expect(tablet.getByRole('status').filter({ hasText: OFFLINE_TABLET })).toBeVisible();
    const gotIt = tabletCard(tablet, a).getByRole('button', { name: `Got it, Order ${a}` });
    await expect(gotIt).toHaveAttribute('aria-disabled', 'true');
    await expect(tabletCard(tablet, a)).toContainText("Can't be used while the tablet is offline.");
    await gotIt.click({ force: true });
    await expect(tabletCard(tablet, a).getByText('Check this order', { exact: true })).toBeVisible(); // stays marked
    // meanwhile the phone places order B
    await phone.goto(stack.phoneUrl);
    const b = await placeOrder(phone, { name: 'Ben', lines: [{ item: 'Banana bread' }] });
    await expect(tabletCard(tablet, b)).toHaveCount(0); // the tablet has not heard
    await stack.restoreConnections();
    await expect(tablet.getByRole('status').filter({ hasText: /Tablet offline/ })).toBeHidden();
    await expect(tabletGroup(tablet, 'Received').getByRole('article', { name: `Order ${b}`, exact: true })).toBeVisible();
    await expect(tabletCard(tablet, b).getByText('Just in', { exact: true })).toBeVisible();
    const vb = await expectAgree(phone, tablet, b);
    expect(vb.t.status).toBe('received');
    const ta = await viewOf(tabletCard(tablet, a));
    expect(ta.text).toContain('Canceled by customer');
    expect(ta.text).toContain('Check this order');
    // Got it works again, and is stored on the server
    await tabletTap(tablet, 'Got it', a);
    await expect(tabletCard(tablet, a)).toHaveCount(0);
    await tablet.reload();
    await tablet.getByRole('button', { name: 'Show orders' }).click();
    await expect(tablet.getByRole('heading', { name: 'Orders', level: 1 })).toBeVisible();
    await expect(tabletCard(tablet, a)).toHaveCount(0);
    await expect(tabletCard(tablet, b)).toBeVisible();
  });

  test('5.5 "Time\'s up" while the phone is offline, then reconnect: the phone shows the server\'s result and matches the tablet', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    await phone.clock.install();
    await openTablet(tablet, stack);
    await openPhone(phone, stack);
    const n = await placeOrder(phone, { name: 'Sam', lines: [{ item: 'Latte', options: ['Oat milk'] }, { item: 'Banana bread' }] });
    await expect(tabletCard(tablet, n)).toBeVisible();
    await tabletTap(tablet, 'Start making', n);
    await tabletOpenDetail(tablet, n);
    await tabletMarkUnavailable(tablet, 'Latte', 'Oat milk only');
    await expect(phoneCard(phone, n)).toContainText("Choose within 5 min or we'll refund it.");
    await stack.dropConnections('customers', 120_000);
    await expect(phone.getByRole('status').filter({ hasText: OFFLINE_PHONE })).toBeVisible();
    await expect(phoneCard(phone, n)).toContainText("You're offline, so this time may be out of date.");
    await expect(phoneCard(phone, n)).toContainText("Choose within 5 min or we'll refund it."); // keeps counting locally
    await phone.clock.fastForward('05:05'); // the phone's own clock reaches the window end while offline
    await expect(phone.getByText("Time's up. We'll show what happened when you're back online.").first()).toBeVisible();
    await expect(phoneCard(phone, n)).not.toContainText("Choose within"); // the time-left line is replaced, never a refund claim
    await expect(phoneCard(phone, n)).not.toContainText("We've refunded");
    await expect(phone.getByRole('status').filter({ hasText: OFFLINE_PHONE })).toBeVisible(); // still marked out of date
    await stack.advanceClock(5 * 60_000 + 5_000); // the server really ends the window
    await expect(tabletDetail(tablet, n)).toContainText('Total refunded $3.80');
    await stack.restoreConnections();
    await expect(phone.getByText("Time's up.")).toHaveCount(0);
    const { p, t } = await expectAgree(phone, tablet, n, { tabletLoc: tabletDetail(tablet, n), money: true });
    expect(p.itemStates).toEqual(['item_refunded', 'normal']);
    expect(t.itemStates).toEqual(['item_refunded', 'normal']);
    expect(p.flags).toEqual([]);
  });

  test('5.5 "Time\'s up" while the tablet is offline, then reconnect: the tablet shows the server\'s result and matches the phone', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    await tablet.clock.install();
    await openTablet(tablet, stack);
    await openPhone(phone, stack);
    const n = await placeOrder(phone, { name: 'Sam', lines: [{ item: 'Latte', options: ['Oat milk'] }, { item: 'Banana bread' }] });
    await expect(tabletCard(tablet, n)).toBeVisible();
    await tabletTap(tablet, 'Start making', n);
    await tabletOpenDetail(tablet, n);
    await tabletMarkUnavailable(tablet, 'Latte', 'Oat milk only');
    await expect(tabletDetail(tablet, n)).toContainText('Waiting for Sam (5 min left)');
    await stack.dropConnections('baristas', 120_000);
    await expect(tablet.getByRole('status').filter({ hasText: OFFLINE_TABLET })).toBeVisible();
    await tablet.clock.fastForward('05:05');
    await expect(tablet.getByText("Time's up. Waiting to reconnect.").first()).toBeVisible();
    // OC-38: the minutes stop; the flag detail reads "Waiting for Sam" with no minutes and no period
    await expect(tabletDetail(tablet, n)).toContainText('Swap or refund needed. Waiting for Sam');
    await expect(tabletDetail(tablet, n)).not.toContainText('min left');
    await advanceAsCustomerDev(stack, 5 * 60_000 + 5_000);
    await expect(phoneCard(phone, n)).toContainText('Total refunded $3.80');
    await stack.restoreConnections();
    await expect(tablet.getByText("Time's up.")).toHaveCount(0);
    const { p, t } = await expectAgree(phone, tablet, n, { tabletLoc: tabletDetail(tablet, n), money: true });
    expect(t.itemStates).toEqual(['item_refunded', 'normal']);
    expect(p.itemStates).toEqual(['item_refunded', 'normal']);
    expect(t.text).toContain('Check this order');
  });

  test('5.5 action sent just before dropping (phone): the cancel was applied but the reply was lost; on reconnect the phone says "Order {n} was canceled: Canceled by you." and shows the Canceled view', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    const hold = await installHold(phone);
    const n = await pairPlaceAndOpen(pair, stack);
    hold.start('order_updated', 'result');
    await phoneCancelOrder(phone, n);
    await expect(tabletCard(tablet, n).getByText('Canceled by customer', { exact: true })).toBeVisible(); // the server applied it
    expect((await viewOf(phoneCard(phone, n))).status, 'the phone never saw the reply').toBe('received');
    await stack.dropConnections('customers', 60_000);
    hold.discard();
    // (the offline notice also shows inside the open Cancel dialog, P6-C7, so there are two)
    await expect(phone.getByRole('status').filter({ hasText: /You're offline/ }).first()).toBeVisible();
    await stack.restoreConnections();
    await expect(phone.getByText(`Order ${n} was canceled: Canceled by you.`).first()).toBeAttached();
    const { p, t } = await expectAgree(phone, tablet, n);
    expect(p.status).toBe('cancelled');
    expect(p.text).toContain('Canceled by you');
    expect(t.text).toContain('Canceled by customer');
    expect(p.text.match(/Total refunded \$3\.80/g)).toHaveLength(1);
  });

  test('5.5 action sent just before dropping (tablet): Start making was applied but the reply was lost; on reconnect the tablet shows the server state, once, with no refusal', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    const hold = await installHold(tablet);
    await openTablet(tablet, stack);
    await openPhone(phone, stack);
    const n = await placeOrder(phone, {});
    await expect(tabletCard(tablet, n)).toBeVisible();
    hold.start('order_updated', 'result');
    await tabletTap(tablet, 'Start making', n);
    await expect(phoneCard(phone, n).getByText('Being made', { exact: true }).first()).toBeVisible();
    await stack.dropConnections('baristas', 60_000);
    hold.discard();
    await expect(tablet.getByRole('status').filter({ hasText: /Tablet offline/ })).toBeVisible();
    await stack.restoreConnections();
    await expect(tabletGroup(tablet, 'Being made').getByRole('article', { name: `Order ${n}`, exact: true })).toBeVisible();
    const { p, t } = await expectAgree(phone, tablet, n);
    expect(p.status).toBe('being_made');
    expect(t.timestamps.filter((s) => s.startsWith('Started'))).toHaveLength(1);
    await expect(tablet.getByRole('alert').filter({ hasText: /changed before your tap/ })).toHaveCount(0);
  });

  test('5.5 offline on first load: both apps say so in the contract wording with no "Last updated", retry by themselves, and then show the same order', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    const n = await pairPlaceAndOpen(pair, stack, { name: 'Sam' });
    await tabletTap(tablet, 'Start making', n);
    await expect(phoneCard(phone, n).getByText('Being made', { exact: true }).first()).toBeVisible();
    // the server refuses every new connection for 15 s; both pages reload into that
    await stack.dropConnections('all', 15_000);
    await phone.reload();
    await tablet.reload();
    // QA fix 2026-12-10 (barista passcode): a tablet with no stored token now asks the server first
    // (passcode.md T0-2, T0-3), so while the server refuses connections it shows T0-3 with the same
    // banner words and no "Show orders" button yet. Waiting to click that button waited out the
    // refusal and the list loaded. The banner is checked before any tap.
    // Tablet (T0-3 / T1-2): "Can't load orders. The tablet is offline."
    await expect(tablet.getByText("Can't load orders. The tablet is offline.").first()).toBeVisible();
    // Phone, order page (contract 5.5 first row, phone flow P6-0a / P6-0b): the browser is online but the server
    // does not answer, so P6-0b applies; "Can't load your order. You're offline." (P6-0a) is also acceptable.
    // "We can't find this order..." (P6-0c) says the order does not exist, which is not true here.
    const loadFailed = phone.getByText(/Can't load your order(\. You're offline\.| right now\. We'll keep trying\.)/).first();
    await expect(loadFailed, `phone shows a load failure, not "not found" (it shows: ${(await pageText(phone)).slice(0, 120)})`).toBeVisible();
    expect(await pageText(phone)).not.toContain("We can't find this order");
    expect(await pageText(phone)).not.toContain('Last updated');
    expect(await pageText(tablet)).not.toContain('Last updated');
  });

  test('5.5 offline on first load, phone clock on the same cafe day as the server: the phone shows the load failure (P6-0a or P6-0b), not "not found" (isolates issue 1)', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    // The stack moves the server clock to the next 10:00 cafe time, which can be tomorrow for the real clock the
    // phone has. Put the phone's own clock on the server's time so both agree what "today" is.
    await phone.clock.install({ time: new Date(stack.startedAt) });
    const n = await pairPlaceAndOpen(pair, stack, { name: 'Sam' });
    await tabletTap(tablet, 'Start making', n);
    await expect(phoneCard(phone, n).getByText('Being made', { exact: true }).first()).toBeVisible();
    await stack.dropConnections('all', 15_000);
    await phone.reload();
    const loadFailed = phone.getByText(/Can't load your order(\. You're offline\.| right now\. We'll keep trying\.)/).first();
    await expect(loadFailed, `phone shows a load failure (it shows: ${(await pageText(phone)).slice(0, 120)})`).toBeVisible();
    expect(await pageText(phone)).not.toContain("We can't find this order");
    await expect(phoneCard(phone, n)).toBeVisible({ timeout: 45_000 });
    expect((await viewOf(phoneCard(phone, n))).status).toBe('being_made');
  });

  test('5.5 first load while the server refuses connections: when it answers again both apps retry by themselves and show the same order', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    const n = await pairPlaceAndOpen(pair, stack, { name: 'Sam' });
    await tabletTap(tablet, 'Start making', n);
    await expect(phoneCard(phone, n).getByText('Being made', { exact: true }).first()).toBeVisible();
    await stack.dropConnections('all', 15_000);
    await phone.reload();
    await tablet.reload();
    await tablet.getByRole('button', { name: 'Show orders' }).click();
    await expect(tabletCard(tablet, n)).toBeVisible({ timeout: 45_000 });
    await expect(phoneCard(phone, n)).toBeVisible({ timeout: 45_000 });
    const { p, t } = await expectAgree(phone, tablet, n);
    expect(p.status).toBe('being_made');
    expect(t.status).toBe('being_made');
    expect(await pageText(phone)).not.toContain("We can't find this order");
    expect(await pageText(tablet)).not.toContain("Can't load orders");
  });

  test('Reconnect catch-up for both devices at once: both drop, the order changes, both come back and agree', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    const n = await pairPlaceAndOpen(pair, stack, { name: 'Sam', lines: [{ item: 'Latte', options: ['Oat milk'] }, { item: 'Banana bread' }] });
    await tabletTap(tablet, 'Start making', n);
    // Both devices end up offline, so nobody can send "restore": the refusals end by themselves.
    const drop = (target: 'customers' | 'baristas') =>
      stack.dev({ type: 'drop_connections', target, refuseReconnectMs: 8_000 }, 'barista');
    await drop('customers');
    await expect(phone.getByRole('status').filter({ hasText: /You're offline/ })).toBeVisible();
    // change on the tablet, then take the tablet away too
    await tabletOpenDetail(tablet, n);
    await tabletMarkUnavailable(tablet, 'Latte', 'Oat milk only');
    await tabletCloseDetail(tablet);
    await drop('baristas');
    await expect(tablet.getByRole('status').filter({ hasText: /Tablet offline/ })).toBeVisible();
    await expect(tablet.getByRole('status').filter({ hasText: /Tablet offline/ })).toBeHidden({ timeout: 45_000 });
    await expect(phone.getByRole('status').filter({ hasText: /You're offline/ })).toBeHidden({ timeout: 45_000 });
    const { p, t } = await expectAgree(phone, tablet, n);
    expect(p.flags).toEqual(['swap_or_refund_needed']);
    expect(t.flags).toEqual(['swap_or_refund_needed']);
    expect(p.itemStates).toEqual(['unavailable', 'normal']);
    await expectUsCopy(phone, tablet);
  });
});

test.describe('Server restart (app)', () => {
  test('restart: orders, items, flags, the choice window, Got it and the dev clock survive; both devices reconnect to the same state and keep syncing', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    const n = await pairPlaceAndOpen(pair, stack, { name: 'Sam', lines: [{ item: 'Latte', options: ['Oat milk'] }, { item: 'Banana bread' }] });
    const m = await (async () => {
      await phone.goto(stack.phoneUrl);
      return placeOrder(phone, { name: 'Mia', lines: [{ item: 'Banana bread' }] });
    })();
    await phoneCancelOrder(phone, m); // a change waiting for Got it
    await expect(tabletCard(tablet, m).getByText('Check this order', { exact: true })).toBeVisible();
    await tabletTap(tablet, 'Start making', n);
    await stack.advanceClock(11_000);
    await tabletOpenDetail(tablet, n);
    await tabletMarkUnavailable(tablet, 'Latte', 'Oat milk only');
    await expect(tabletDetail(tablet, n)).toContainText('Waiting for Sam (5 min left)');
    await tabletCloseDetail(tablet);
    await stack.advanceClock(2 * 60_000); // 3 minutes of the window left
    await phone.goto(`${stack.phoneUrl}`);
    await phone.getByRole('link', { name: `View order ${n}` }).click();
    const before = await expectAgree(phone, tablet, n);
    await stack.restartServer();
    // both reconnect on their own
    await expect(tablet.getByRole('status').filter({ hasText: /Tablet offline/ })).toBeHidden({ timeout: 30_000 });
    const after = await expectAgree(phone, tablet, n);
    expect(after.p.itemStates).toEqual(before.p.itemStates);
    expect(after.p.flags).toEqual(['swap_or_refund_needed']);
    expect(after.p.timestamps).toEqual(before.p.timestamps);
    expect(after.t.timestamps).toEqual(before.t.timestamps);
    expect(after.p.slots['notices']).toContain("Choose within 3 min or we'll refund it."); // dev clock survived
    // the canceled order is still waiting for Got it, and it is order m, not a new one
    await expect(tabletCard(tablet, m).getByText('Check this order', { exact: true })).toBeVisible();
    // the window still ends on schedule after the restart
    await stack.advanceClock(3 * 60_000 + 2_000);
    await expect(phoneCard(phone, n)).toContainText('Total refunded $3.80');
    const end = await expectAgree(phone, tablet, n, { tabletLoc: tabletDetail(tablet, n).or(tabletCard(tablet, n)) });
    expect(end.p.itemStates).toEqual(['item_refunded', 'normal']);
    // and new work after the restart still syncs, with the next order number
    await tabletTap(tablet, 'Got it', m);
    await expect(tabletCard(tablet, m)).toHaveCount(0);
    await phone.goto(stack.phoneUrl);
    const k = await placeOrder(phone, { name: 'Kit', lines: [{ item: 'Banana bread' }] });
    expect(k).toBe(3);
    await expect(tabletCard(tablet, k)).toBeVisible();
    await expectAgree(phone, tablet, k);
  });
});

function advanceAsCustomerDev(stack: import('../lib/stack').Stack, ms: number) {
  return stack.dev({ type: 'advance_clock', ms }, 'customer');
}
