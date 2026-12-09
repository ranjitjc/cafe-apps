// Cross-device sync: more crossed requests and edge cases.
// Source: docs/ux/order-ahead/order-contract.md rev 5: 5.8 (rows "Closing sweep / barista marks picked
// up", "Customer action / system cancellation"), 5.2 and 2.2 (scheduled orders can be canceled in Later
// today), 5.4 (sweep applies to scheduled orders too), 5.6 (Checking payment when the customer reopens
// the app); phone flow 2026-12-07c P6-27 (a change that no longer fits is refused with the current
// order); tablet flow 2.13 step 3 (sweep wins over a tap). Races are made with routeWebSocket.
import { test, expect } from '../lib/stack';
import {
  expectAgree,
  fillCheckout,
  installHold,
  norm,
  openPhone,
  openTablet,
  pageText,
  pairPlaceAndOpen,
  phoneCard,
  phoneOrderNumber,
  placeOrder,
  tabletCard,
  tabletDetail,
  tabletMarkUnavailable,
  tabletOpenDetail,
  tabletTap,
  viewOf,
} from './helpers';

test.describe('More crossed requests and edges (app)', () => {
  test('5.8 sweep first: Mark picked up on the wire loses to the closing sweep; the tablet is told the order is now Canceled and the order is in Finished today as Not picked up, the same as on the phone', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    const hold = await installHold(tablet);
    await openTablet(tablet, stack);
    await openPhone(phone, stack);
    const n = await placeOrder(phone, {});
    await expect(tabletCard(tablet, n)).toBeVisible();
    await tabletTap(tablet, 'Start making', n);
    await tabletTap(tablet, 'Mark ready', n);
    await stack.advanceClock(11_000);
    hold.holdOutgoing('barista_action');
    await tabletTap(tablet, 'Mark picked up', n);
    await expect.poll(() => hold.heldOutgoing).toBe(1);
    await stack.advanceClock(7 * 3600_000); // the closing sweep cancels the Ready order first
    hold.releaseOutgoing();
    await expect(tablet.getByText(`Order ${n} changed before your tap went through. It's now Canceled.`).first()).toBeVisible();
    await expect(phoneCard(phone, n).getByText('Not picked up', { exact: true })).toBeVisible();
    const pv = await viewOf(phoneCard(phone, n));
    expect(pv.status).toBe('cancelled');
    expect(pv.text).not.toContain('Picked up');
    await tablet.getByRole('link', { name: 'Finished today' }).click();
    const fin = tablet.getByRole('main').getByRole('article', { name: `Order ${n}`, exact: true });
    await expect(fin).toBeVisible();
    const tv = norm(await fin.innerText());
    expect(tv).toContain('Not picked up');
    expect(tv).not.toContain('Picked up 5:');
  });

  test('5.8 / P6-27: a swap sent while the swap target is marked unavailable first is refused as "no longer fits"; the phone shows the current order, the tablet is unchanged, and both agree', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    const hold = await installHold(phone);
    await openTablet(tablet, stack);
    await openPhone(phone, stack);
    const n = await placeOrder(phone, { name: 'Sam', lines: [{ item: 'Latte', options: ['Oat milk'] }, { item: 'Banana bread' }] });
    await expect(tabletCard(tablet, n)).toBeVisible();
    await tabletTap(tablet, 'Start making', n);
    await tabletOpenDetail(tablet, n);
    await tabletMarkUnavailable(tablet, 'Latte', 'Oat milk only');
    await phoneCard(phone, n).getByRole('link', { name: 'Choose a swap for Latte' }).click();
    await phone.getByRole('link', { name: /^Americano/ }).click();
    hold.holdOutgoing('customer_action');
    await phone.getByRole('button', { name: 'Swap for Americano' }).click();
    await expect.poll(() => hold.heldOutgoing).toBe(1);
    // the barista takes Americano off the menu first
    await tablet.getByRole('link', { name: 'Close', exact: true }).click();
    await tablet.getByRole('link', { name: 'Menu' }).first().click();
    await tablet.getByRole('button', { name: /^Mark unavailable.*Americano/ }).first().click();
    await tablet.getByRole('dialog').getByRole('button', { name: 'Mark unavailable', exact: true }).click();
    await expect(tablet.getByRole('button', { name: /^Make available.*Americano/ }).first()).toBeVisible();
    hold.releaseOutgoing();
    await expect(phone.getByText("Sorry, your change didn't go through. Here's your order as it is now.", { exact: true })).toBeVisible();
    await tablet.getByRole('link', { name: 'Back to orders' }).click();
    const { p, t } = await expectAgree(phone, tablet, n);
    expect(p.itemStates).toEqual(['unavailable', 'normal']);
    expect(t.itemStates).toEqual(['unavailable', 'normal']);
    expect(p.flags).toEqual(['swap_or_refund_needed']);
    expect(p.text).not.toContain('Swapped from');
    expect(t.text).not.toContain('Swapped from');
    await expect(tabletCard(tablet, n).getByText('Check this order')).toHaveCount(0); // nothing happened
    await expect(phoneCard(phone, n).getByRole('button', { name: 'Refund this item, Latte' })).toBeVisible();
  });

  test('2.2 / 5.2: a scheduled order in Later today can be canceled; the tablet marks it even while the group is collapsed, then Got it clears it; the sweep also cancels an uncanceled scheduled order as Not made before closing', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    await openTablet(tablet, stack);
    await openPhone(phone, stack);
    const a = await placeOrder(phone, { name: 'Ann', pickup: 'Later today', lines: [{ item: 'Banana bread' }], slot: '3:00 PM' });
    await phone.goto(stack.phoneUrl);
    const b = await placeOrder(phone, { name: 'Bea', pickup: 'Later today', lines: [{ item: 'Banana bread' }], slot: '3:30 PM' });
    await expect(tablet.getByText('Later today (2)')).toBeVisible();
    // A: the customer cancels
    await phone.goto(stack.phoneUrl);
    await phone.getByRole('link', { name: `View order ${a}` }).click();
    await phone.getByRole('button', { name: 'Cancel order' }).click();
    await phone.getByRole('dialog').getByRole('button', { name: 'Cancel order' }).click();
    await expect(phoneCard(phone, a).getByText('Canceled by you', { exact: true })).toBeVisible();
    await expect(tablet.getByText('1 order to check', { exact: true })).toBeVisible(); // visible with the group collapsed
    await tablet.getByRole('button', { name: /Later today/ }).click(); // expand
    await expect(tabletCard(tablet, a)).toContainText('Canceled by customer');
    await expect(tabletCard(tablet, a)).toContainText('Check this order');
    await expectAgree(phone, tablet, a);
    await tabletTap(tablet, 'Got it', a);
    await expect(tabletCard(tablet, a)).toHaveCount(0);
    await expect(tabletCard(tablet, b)).toBeVisible();
    // B: never started; the sweep at closing cancels it, full refund
    await stack.advanceClock(7 * 3600_000);
    await phone.goto(stack.phoneUrl);
    await phone.getByRole('link', { name: `View order ${b}` }).click();
    const vb = await viewOf(phoneCard(phone, b));
    expect(vb.status).toBe('cancelled');
    expect(vb.text).toContain('Not made before closing');
    expect(vb.slots['description']).toBe("Sorry, we couldn't make your order before closing. We've refunded $3.00.");
    await expect(tabletCard(tablet, b)).toHaveCount(0);
    await tablet.getByRole('link', { name: 'Finished today' }).click();
    await expect(tablet.getByRole('main').getByRole('article', { name: `Order ${b}`, exact: true })).toContainText('Not made before closing');
  });

  test('5.6 the customer reopens the app while Paying: the phone checks the same checkout attempt and ends on the one order; the tablet has exactly one order', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    const hold = await installHold(phone);
    await openTablet(tablet, stack);
    await openPhone(phone, stack);
    await fillCheckout(phone, { name: 'Rob', lines: [{ item: 'Banana bread' }] });
    hold.start('checkout_result', 'order_updated');
    await phone.getByRole('button', { name: 'Pay and place order' }).click();
    await expect(tabletCard(tablet, 1)).toBeVisible(); // the server took the payment and created the order
    hold.discard();
    await phone.reload(); // the customer closes and reopens the site before the result arrived
    const n = await phoneOrderNumber(phone);
    expect(n).toBe(1);
    const { p, t } = await expectAgree(phone, tablet, n);
    expect(p.status).toBe('received');
    expect(t.status).toBe('received');
    expect(await tablet.getByRole('article', { name: /^Order \d+$/ }).count()).toBe(1);
    expect(await pageText(phone)).not.toContain('Checking your payment');
  });
});
