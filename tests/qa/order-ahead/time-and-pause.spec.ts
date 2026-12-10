// Cross-device sync: timers, late states, closing sweep, ordering hours, pause and resume.
// Source: docs/ux/order-ahead/order-contract.md rev 5: 4.1 B7; 4.3 S2, S3, S4, S5, S6, S9; 5.3
// (running late, time-added line), 5.4 (pickup overdue, closing sweep, swept orders have no Got it,
// Phase 5 clarification: the sweep clears pending changes); 5.6 R1 to R4 (refused before payment);
// 5.5 (S5/S6 wording); section 6 (wording, `{time}` rule); components.md section 8 (slot 5, slot 8).
// The server clock is moved with the dev tools (stack.advanceClock). While a tablet is offline the
// clock is moved over a customer-role socket, because a barista-role socket would count as a tablet.
import { test, expect } from '../lib/stack';
import {
  addToCart,
  expectAgree,
  expectUsCopy,
  fillCheckout,
  installHold,
  newPhone,
  openPhone,
  openTablet,
  pageText,
  pairPlaceAndOpen,
  phoneCancelOrder,
  phoneCard,
  placeOrder,
  tabletCard,
  tabletGroup,
  tabletTap,
  viewOf,
  norm,
} from './helpers';

const advanceAsCustomer = (stack: import('../lib/stack').Stack, ms: number) =>
  stack.dev({ type: 'advance_clock', ms }, 'customer');

test.describe('Late states and timers (app)', () => {
  test('S2 + B7 + 5.3 (ASAP): Running late on both; Add 5 min moves the ready-by time on both; the time-added line replaces "Ready around"; the flag returns when the new time passes', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    const n = await pairPlaceAndOpen(pair, stack);
    await tabletTap(tablet, 'Start making', n);
    await stack.advanceClock(11_000);
    const before = await expectAgree(phone, tablet, n);
    expect(before.p.flags).toEqual([]);
    const readyBy = before.p.slots['ready-by']; // "Ready around 10:10 AM"
    expect(readyBy).toBe('Ready around 10:10 AM');
    await stack.advanceClock(11 * 60_000); // server clock about 10:11
    const late = await expectAgree(phone, tablet, n);
    expect(late.p.flags).toEqual(['running_late']);
    expect(late.t.flags).toEqual(['running_late']);
    expect(late.p.text).toContain("Running late. We're working on it.");
    expect(late.t.text).toContain('Running late');
    expect(late.t.text).not.toContain("We're working on it");
    await expect(tabletCard(tablet, n).getByRole('button', { name: `Add 5 min, Order ${n}` })).toBeVisible();
    // B7: ready-by 10:15, still before the clock (10:11 + a few seconds): flag stops applying while the new time is in the future
    await tabletTap(tablet, 'Add 5 min', n);
    const added = await expectAgree(phone, tablet, n);
    expect(added.p.flags).toEqual([]);
    expect(added.t.flags).toEqual([]);
    expect(added.p.slots['ready-by']).toBe('Now ready around 10:15 AM.');
    expect(added.t.slots['ready-by']).toBe('Now ready around 10:15 AM.');
    expect(added.p.text).not.toContain('Ready around 10:10 AM');
    expect(added.p.text).not.toContain("Running late. We're working on it.");
    await expect(tabletCard(tablet, n).getByRole('button', { name: `Add 5 min, Order ${n}` })).toHaveCount(0);
    // the new time passes: S2 again, "Running late. We're working on it." replaces the time-added line
    await stack.advanceClock(5 * 60_000);
    const again = await expectAgree(phone, tablet, n);
    expect(again.p.flags).toEqual(['running_late']);
    expect(again.t.flags).toEqual(['running_late']);
    expect(again.p.text).toContain("Running late. We're working on it.");
    expect(again.p.slots['ready-by']).toBe('Ready around 10:15 AM');
    expect(again.p.text).not.toContain('Now ready around');
    expect(again.t.text).not.toContain('Now ready around');
    await expectUsCopy(phone, tablet);
  });

  test('B7 + 5.3 (scheduled): "Pickup at {time}" stays and the time-added line goes under it, the same on both devices', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    await openTablet(tablet, stack);
    await openPhone(phone, stack);
    const n = await placeOrder(phone, { name: 'Zed', pickup: 'Later today', lines: [{ item: 'Banana bread' }], slot: '10:30 AM' });
    await stack.advanceClock(21 * 60_000); // 10:21, past the start-by time 10:20
    await expect(tabletGroup(tablet, 'Received').getByRole('article', { name: `Order ${n}`, exact: true })).toBeVisible();
    await tabletTap(tablet, 'Start making', n);
    await stack.advanceClock(11_000);
    await stack.advanceClock(10 * 60_000); // 10:31, after the pickup time
    const late = await expectAgree(phone, tablet, n);
    expect(late.p.flags).toEqual(['running_late']);
    expect(late.p.slots['pickup']).toBe('Pickup at 10:30 AM');
    expect(late.t.slots['pickup']).toBe('Pickup at 10:30 AM');
    await tabletTap(tablet, 'Add 5 min', n);
    const added = await expectAgree(phone, tablet, n);
    expect(added.p.slots['pickup']).toBe('Pickup at 10:30 AM'); // kept, even after Add 5 min
    expect(added.p.slots['ready-by']).toBe('Now ready around 10:35 AM.');
    expect(added.t.slots['ready-by']).toBe('Now ready around 10:35 AM.');
    expect(added.p.flags).toEqual([]);
  });

  test('S3 + 5.4 (ASAP): Pickup overdue starts 15 minutes after Ready on both devices, the phone shows the reminder without a label, and Mark picked up clears it', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    const n = await pairPlaceAndOpen(pair, stack);
    await tabletTap(tablet, 'Start making', n);
    await tabletTap(tablet, 'Mark ready', n);
    await stack.advanceClock(11_000);
    await stack.advanceClock(14 * 60_000);
    const quiet = await expectAgree(phone, tablet, n);
    expect(quiet.p.flags).toEqual([]);
    expect(quiet.t.flags).toEqual([]);
    expect(quiet.p.text).not.toContain('waiting at the counter');
    await stack.advanceClock(2 * 60_000); // past 15 minutes
    await expect(phoneCard(phone, n)).toContainText('Your order is waiting at the counter.');
    const late = await expectAgree(phone, tablet, n);
    expect(late.t.flags).toEqual(['pickup_overdue']);
    expect(late.p.flags, 'phone: reminder line only, no flag label').toEqual([]);
    expect(late.p.slots['notices']).toContain('Your order is waiting at the counter.');
    expect(late.p.status).toBe('ready');
    expect(late.t.text).toContain('Pickup overdue');
    expect(late.p.text).not.toContain('Pickup overdue');
    await tabletTap(tablet, 'Mark picked up', n);
    await expect(phoneCard(phone, n).getByText('Picked up', { exact: true }).first()).toBeVisible();
    const done = await viewOf(phoneCard(phone, n));
    expect(done.text).not.toContain('waiting at the counter');
    expect(done.flags).toEqual([]);
  });

  test('S3 scheduled: Pickup overdue counts from the later of Ready + 15 min or the pickup time + 15 min, the same on both devices', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    await openTablet(tablet, stack);
    await openPhone(phone, stack);
    const n = await placeOrder(phone, { name: 'Zed', pickup: 'Later today', lines: [{ item: 'Banana bread' }], slot: '10:30 AM' });
    await stack.advanceClock(21 * 60_000); // 10:21
    await tabletTap(tablet, 'Start making', n);
    await tabletTap(tablet, 'Mark ready', n);
    await stack.advanceClock(11_000);
    await stack.advanceClock(16 * 60_000); // about 10:37: Ready + 15 passed (10:36) but pickup + 15 is 10:45
    const early = await expectAgree(phone, tablet, n);
    expect(early.t.flags).toEqual([]);
    expect(early.p.text).not.toContain('waiting at the counter');
    await stack.advanceClock(10 * 60_000); // about 10:47
    await expect(phoneCard(phone, n)).toContainText('Your order is waiting at the counter.');
    const late = await expectAgree(phone, tablet, n);
    expect(late.t.flags).toEqual(['pickup_overdue']);
  });

  test('S4 + 5.4: the closing sweep cancels every open order with the right reason on both devices; swept orders go to Finished today with no alert and no Got it; a pending change is cleared and does not come back after a reload', async ({ stack, pair, browser }) => {
    const { phone, tablet } = pair;
    const p2 = await newPhone(browser);
    const p3 = await newPhone(browser);
    try {
      await openTablet(tablet, stack);
      await openPhone(phone, stack);
      await openPhone(p2.page, stack);
      await openPhone(p3.page, stack);
      // A: Ready, never picked up. B: still Received. C: Being made with a refunded item still waiting for Got it.
      const a = await placeOrder(phone, { name: 'Ann' });
      await tabletTap(tablet, 'Start making', a);
      await tabletTap(tablet, 'Mark ready', a);
      const b = await placeOrder(p2.page, { name: 'Ben', lines: [{ item: 'Banana bread' }] });
      const c = await placeOrder(p3.page, { name: 'Cy', lines: [{ item: 'Latte', options: ['Oat milk'] }, { item: 'Banana bread' }] });
      await tabletTap(tablet, 'Start making', c);
      await tabletCard(tablet, c).getByRole('link', { name: `Order ${c}`, exact: true }).click();
      await tablet.getByRole('button', { name: 'Mark unavailable, Latte' }).click();
      await tablet.getByRole('dialog').getByText('Oat milk only', { exact: true }).click();
      await tablet.getByRole('dialog').getByRole('button', { name: 'Mark unavailable', exact: true }).click();
      await p3.page.getByRole('button', { name: 'Refund this item, Latte' }).click();
      await expect(tablet.getByRole('article', { name: new RegExp(`^Order ${c}, `) })).toContainText('Check this order');
      await tablet.getByRole('link', { name: 'Close', exact: true }).click();
      await expect(tabletCard(tablet, c).getByText('Check this order', { exact: true })).toBeVisible();

      await stack.advanceClock(7 * 3600_000); // 5:00 PM

      // customers: Canceled with the right reason and description
      const va = await viewOf(phoneCard(phone, a));
      expect(va.status).toBe('cancelled');
      expect(va.text).toContain('Not picked up');
      expect(va.slots['description']).toBe("This order wasn't picked up before closing. If you need help, talk to us at the counter.");
      expect(va.text, 'Not picked up: no automatic refund').not.toContain('Total refunded');
      const vb = await viewOf(phoneCard(p2.page, b));
      expect(vb.text).toContain('Not made before closing');
      expect(vb.slots['description']).toBe("Sorry, we couldn't make your order before closing. We've refunded $3.00.");
      expect(vb.text).toContain('Total refunded $3.00');
      expect(vb.timestamps.map((s) => s.replace(/ \d.*/, ''))).toEqual(['Placed', 'Canceled']);
      expect(vb.timestamps[1]).toBe('Canceled 5:00 PM');
      const vc = await viewOf(phoneCard(p3.page, c));
      expect(vc.text).toContain('Not made before closing');
      expect(vc.text).toContain('Total refunded $6.80');
      expect(vc.slots['description']).toContain("We've refunded $6.80.");
      // tablet: nothing left on the board, no "Check this order", no Got it; all three in Finished today
      for (const n of [a, b, c]) await expect(tabletCard(tablet, n)).toHaveCount(0);
      await expect(tablet.getByText('Check this order')).toHaveCount(0);
      await tablet.getByRole('link', { name: 'Finished today' }).click();
      const main = tablet.getByRole('main');
      const fa = norm(await main.getByRole('article', { name: `Order ${a}`, exact: true }).innerText());
      const fb = norm(await main.getByRole('article', { name: `Order ${b}`, exact: true }).innerText());
      const fc = norm(await main.getByRole('article', { name: `Order ${c}`, exact: true }).innerText());
      expect(fa).toContain('Not picked up');
      expect(fb).toContain('Not made before closing');
      expect(fc).toContain('Not made before closing');
      for (const f of [fa, fb, fc]) {
        expect(f).toContain('Canceled');
        expect(f).not.toContain('Canceled by customer');
        expect(f).not.toContain('Got it');
        expect(f).toContain('5:00 PM');
      }
      await expect(main.getByRole('button', { name: /Got it/ })).toHaveCount(0);
      // a reload does not bring the swept order's change back (Phase 5 clarification)
      await tablet.reload();
      await tablet.getByRole('button', { name: 'Show orders' }).click();
      await expect(tablet.getByRole('heading', { name: 'Orders', level: 1 })).toBeVisible();
      await expect(tablet.getByText('Check this order')).toHaveCount(0);
      await expect(tablet.getByText(/order to check|orders to check/)).toHaveCount(0);
    } finally {
      await p2.close();
      await p3.close();
    }
  });

  test('S9 + R1: ordering hours end 30 minutes before closing and start at opening; the phone shows the closed message and Pay is blocked; the open order is unaffected on both devices; a checkout already on the wire is refused with R1 and creates no order', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    const shopper = await newPhone(pair.phone.context().browser()!);
    try {
      const hold = await installHold(shopper.page);
      await openTablet(tablet, stack);
      await openPhone(phone, stack);
      await openPhone(shopper.page, stack);
      const n = await placeOrder(phone, { name: 'Sam' });
      await expect(tabletCard(tablet, n)).toBeVisible();
      await fillCheckout(shopper.page, { name: 'Late', lines: [{ item: 'Banana bread' }] });
      hold.holdOutgoing('checkout');
      await shopper.page.getByRole('button', { name: 'Pay and place order' }).click();
      await expect.poll(() => hold.heldOutgoing).toBe(1);
      await stack.advanceClock(6 * 3600_000 + 31 * 60_000); // 4:31 PM: ordering has ended
      hold.releaseOutgoing();
      await expect(shopper.page.getByText(/We're closed\. Ordering ahead opens at 7:30\sAM\. You haven't been charged\. Your cart is saved\./)).toBeVisible();
      // back in the cart; Pay and place order can't be used while closed (P5-8), with its reason
      await shopper.page.getByRole('button', { name: 'Choose pickup time' }).click();
      await shopper.page.getByRole('radio', { name: 'ASAP', exact: true }).check({ force: true });
      await shopper.page.getByRole('button', { name: 'Continue' }).click();
      await shopper.page.getByRole('textbox', { name: 'Your first name' }).fill('Late');
      await expect(shopper.page.getByRole('button', { name: 'Pay and place order' })).toHaveAttribute('aria-disabled', 'true');
      await expect(shopper.page.getByText(/You can pay when ordering ahead opens at 7:30\sAM\./)).toBeVisible();
      // nothing created: the tablet still has only order n
      await expect(shopper.page.getByRole('heading', { name: /Order \d+/, level: 1 })).toHaveCount(0);
      await expect(tabletCard(tablet, n)).toBeVisible();
      expect(await pageText(tablet)).not.toContain('Late');
      // existing order unaffected on both
      const { p, t } = await expectAgree(phone, tablet, n);
      expect(p.status).toBe('received');
      expect(t.status).toBe('received');
      // menu closed message on the phone for everyone (S9)
      await openPhone(phone, stack);
      await expect(phone.getByText(/We're closed\. Ordering ahead opens at 7:30\sAM\./).first()).toBeVisible();
      // the next opening time: ordering is possible again
      await stack.advanceClock(15 * 3600_000); // about 7:31 AM next day... first the sweep ran at 5:00 PM
      await openPhone(phone, stack);
      await expect(phone.getByText(/We're closed/)).toHaveCount(0);
    } finally {
      await shopper.close();
    }
  });
});

test.describe('Ordering paused and resumed (app)', () => {
  test('S5 + S6: the tablet is away for 2 minutes of server time; customers see the paused message and cannot pay; when the tablet is back both say so, the cart is kept and ordering works again', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    await openTablet(tablet, stack);
    await openPhone(phone, stack);
    await addToCart(phone, { item: 'Banana bread' });
    await phone.getByRole('link', { name: 'Cart' }).click();
    await stack.dropConnections('baristas', 60_000);
    await expect(tablet.getByRole('status').filter({ hasText: /Tablet offline\. Last updated \d{1,2}:\d{2}\sAM\. Orders may be out of date\./ })).toBeVisible();
    await advanceAsCustomer(stack, 3 * 60_000);
    await expect(phone.getByText("Ordering ahead is paused right now. Your cart is saved. Please try again in a few minutes.", { exact: true })).toBeVisible();
    // Pay and place order can't be used while paused (it is blocked on screen)
    await phone.getByRole('button', { name: 'Choose pickup time' }).click();
    await phone.getByRole('radio', { name: 'ASAP', exact: true }).check({ force: true });
    await phone.getByRole('button', { name: 'Continue' }).click();
    await phone.getByRole('textbox', { name: 'Your first name' }).fill('Pia');
    await expect(phone.getByRole('button', { name: 'Pay and place order' })).toHaveAttribute('aria-disabled', 'true');
    // S6: the tablet is back
    await stack.restoreConnections();
    await expect(phone.getByText('Ordering ahead is back on. You can place your order now.', { exact: true })).toBeVisible();
    await expect(tablet.getByText('Back online. Customers can order again.').first()).toBeAttached();
    await expect(phone.getByRole('button', { name: 'Pay and place order' })).not.toHaveAttribute('aria-disabled', 'true');
    await phone.getByRole('button', { name: 'Pay and place order' }).click();
    const heading = phone.getByRole('heading', { name: /^Order \d+$/, level: 1 });
    await expect(heading).toBeVisible();
    const n = Number((await heading.innerText()).replace('Order ', ''));
    await expect(tabletCard(tablet, n)).toBeVisible();
    await expectAgree(phone, tablet, n);
  });

  test('R2: a checkout that reaches the server during a pause is refused with the R2 message, not charged, and the tablet never sees an order', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    const hold = await installHold(phone);
    await openTablet(tablet, stack);
    await openPhone(phone, stack);
    await fillCheckout(phone, { name: 'Pia', lines: [{ item: 'Banana bread' }] });
    hold.holdOutgoing('checkout');
    await phone.getByRole('button', { name: 'Pay and place order' }).click();
    await expect.poll(() => hold.heldOutgoing).toBe(1);
    await stack.dropConnections('baristas', 60_000);
    await advanceAsCustomer(stack, 3 * 60_000);
    hold.releaseOutgoing();
    await expect(phone.getByText("Ordering ahead is paused right now. You haven't been charged. Your cart is saved. Please try again in a few minutes.", { exact: true })).toBeVisible();
    await stack.restoreConnections();
    await expect(tablet.getByText('Back online. Customers can order again.').first()).toBeAttached();
    expect(await pageText(tablet)).toContain('No orders right now');
    await expect(phone.getByRole('heading', { name: /^Order \d+$/, level: 1 })).toHaveCount(0);
  });

  test('S5 (tablet side): after 2 real minutes offline the tablet adds "Customers can\'t order ahead until the tablet is back online."', async ({ stack, pair }) => {
    test.setTimeout(240_000);
    const { tablet } = pair;
    await openTablet(tablet, stack);
    // Re-check 2026-12-10: wait until the tablet has its first snapshot before dropping. The "Orders" heading
    // shows before that; a tablet with no stored token connects only after the "Show orders" tap (passcode.md
    // T0-2, T0-3), so a drop that lands first shows the first-load banner (contract 5.5), not "Tablet offline".
    // Run 2026-12-10_062755 failed that way. The requirement checked below did not change.
    await expect(tablet.getByText("Can't load orders. The tablet is offline.")).toHaveCount(0);
    await expect(tablet.getByText('No orders right now')).toBeVisible();
    await stack.dropConnections('baristas', 170_000);
    await expect(tablet.getByRole('status').filter({ hasText: /Tablet offline/ })).toBeVisible();
    await expect(tablet.getByText("Customers can't order ahead until the tablet is back online.").first()).toBeVisible({ timeout: 150_000 });
    await stack.restoreConnections();
    await expect(tablet.getByRole('status').filter({ hasText: /Tablet offline/ })).toBeHidden();
  });

  test('R3 + R4: a checkout crossed with an unavailable item or a pickup time that has gone is refused with the exact message, no order, and the cart marked', async ({ stack, pair, browser }) => {
    const { phone, tablet } = pair;
    const hold = await installHold(phone);
    await openTablet(tablet, stack);
    await openPhone(phone, stack);
    // R3: Latte is marked unavailable on the tablet's Menu screen while the checkout is on the wire
    await fillCheckout(phone, { name: 'Rae', lines: [{ item: 'Latte', options: ['Oat milk'] }] });
    hold.holdOutgoing('checkout');
    await phone.getByRole('button', { name: 'Pay and place order' }).click();
    await expect.poll(() => hold.heldOutgoing).toBe(1);
    await tablet.getByRole('link', { name: 'Menu' }).first().click();
    await tablet.getByRole('button', { name: /^Mark unavailable.*Latte/ }).first().click();
    await tablet.getByRole('dialog').getByRole('button', { name: 'Mark unavailable', exact: true }).click();
    await expect(tablet.getByRole('button', { name: /^Make available.*Latte/ }).first()).toBeVisible();
    hold.releaseOutgoing();
    await expect(phone.getByText("Sorry, Latte isn't available anymore. You haven't been charged. Remove it or change it, then try again.", { exact: true })).toBeVisible();
    await expect(phone.getByRole('main')).toContainText('Unavailable');
    await tablet.getByRole('link', { name: 'Back to orders' }).click();
    await expect(tablet.getByRole('heading', { name: 'Orders', level: 1 })).toBeVisible();
    expect(await pageText(tablet)).toContain('No orders right now');
    // R4: a Later today slot becomes too soon while the checkout is on the wire
    const second = await newPhone(browser);
    try {
      const hold2 = await installHold(second.page);
      await openPhone(second.page, stack);
      await fillCheckout(second.page, { name: 'Rae', pickup: 'Later today', lines: [{ item: 'Banana bread' }], slot: '10:30 AM' });
      hold2.holdOutgoing('checkout');
      await second.page.getByRole('button', { name: 'Pay and place order' }).click();
      await expect.poll(() => hold2.heldOutgoing).toBe(1);
      await stack.advanceClock(20 * 60_000); // 10:20: 10:30 is less than 15 minutes away
      hold2.releaseOutgoing();
      await expect(second.page.getByText(/10:30\sAM isn't available anymore\. Choose another pickup time\. You haven't been charged\./)).toBeVisible();
      expect(await pageText(tablet)).toContain('No orders right now');
    } finally {
      await second.close();
    }
  });

  test('C4/5.8 customer cancel on a stale screen after the order is Ready is refused and both devices agree', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    const hold = await installHold(phone);
    const n = await pairPlaceAndOpen(pair, stack);
    hold.start();
    await tabletTap(tablet, 'Start making', n);
    await tabletTap(tablet, 'Mark ready', n);
    await expect(tabletGroup(tablet, 'Ready').getByRole('article', { name: `Order ${n}`, exact: true })).toBeVisible();
    await phoneCancelOrder(phone, n);
    await expect(phone.getByText("We've already started making your order, so it can't be canceled now. If you need help, talk to us at the counter.", { exact: true })).toBeVisible();
    hold.release();
    const { p, t } = await expectAgree(phone, tablet, n);
    expect(p.status).toBe('ready');
    expect(t.status).toBe('ready');
  });
});
