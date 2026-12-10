// Cross-device sync: cancel and crossed requests.
// Source: docs/ux/order-ahead/order-contract.md rev 5: 4.2 C3, C4; 5.2 (customer cancels, too-late
// message, undo interplay); 5.7 (duplicate submit); 5.8 (first request wins, every row); ground
// rules 4 and 5; 5.4 (swept orders have no "Got it"); section 6 (Canceled wording, both audiences).
// Races are made with Playwright's routeWebSocket: one device's request is held on the wire while
// the other device's request goes through, then released.
import { test, expect } from '../lib/stack';
import {
  expectAgree,
  expectUsCopy,
  installHold,
  openPhone,
  openTablet,
  pairPlaceAndOpen,
  phoneCancelOrder,
  phoneCard,
  placeOrder,
  tabletCard,
  tabletDetail,
  tabletGroup,
  tabletOpenDetail,
  tabletTap,
  viewOf,
} from './helpers';

const TOO_LATE =
  "We've already started making your order, so it can't be canceled now. If you need help, talk to us at the counter.";

test.describe('Cancel and crossed requests (app)', () => {
  test('C3 + 5.2: cancel while Received; both devices say Canceled with their own reason wording, the card stays marked until Got it, and Got it survives a tablet reload', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    const n = await pairPlaceAndOpen(pair, stack, { name: 'Sam' });
    await phoneCard(phone, n).getByRole('button', { name: 'Cancel order' }).click();
    await expect(phone.getByRole('dialog', { name: `Cancel order ${n}? We'll refund $3.80.` })).toBeVisible();
    await phone.getByRole('dialog').getByRole('button', { name: 'Cancel order' }).click();
    await expect(phoneCard(phone, n).getByText('Canceled', { exact: true }).first()).toBeVisible();
    // The tablet card stays where it was (Received group), marked, with "Check this order"
    const card = tabletGroup(tablet, 'Received').getByRole('article', { name: `Order ${n}`, exact: true });
    await expect(card).toBeVisible();
    const { p, t } = await expectAgree(phone, tablet, n);
    expect(p.status).toBe('cancelled');
    expect(t.status).toBe('cancelled');
    expect(p.slots['badge']).toBe('Canceled');
    expect(t.slots['badge']).toBe('Canceled');
    expect(p.text).toContain('Canceled by you');
    expect(t.text).toContain('Canceled by customer');
    expect(t.text).not.toContain('Canceled by you');
    expect(p.text).not.toContain('Canceled by customer');
    expect(p.text).toContain("You canceled this order. We've refunded $3.80.");
    expect(p.slots['ready-by'], 'no ready-by line when Canceled').toBeUndefined();
    expect(t.slots['ready-by']).toBeUndefined();
    expect(p.timestamps.map((s) => s.split(' ')[0])).toEqual(['Placed', 'Canceled']);
    expect(p.text).toContain('Refunded');
    expect(p.text).toContain('Total refunded $3.80');
    expect(t.text).toContain('Check this order');
    await expect(tablet.getByText('1 order to check', { exact: true })).toBeVisible();
    // nothing stale: no Cancel order on the phone, no Start making on the tablet
    await expect(phoneCard(phone, n).getByRole('button', { name: 'Cancel order' })).toHaveCount(0);
    await expect(card.getByRole('button', { name: `Start making, Order ${n}` })).toHaveCount(0);
    // ground rule 4: a reload does not lose the unacknowledged cancel
    await tablet.reload();
    await tablet.getByRole('button', { name: 'Show orders' }).click();
    await expect(tabletCard(tablet, n).getByText('Check this order', { exact: true })).toBeVisible();
    // Got it: moves to Finished today, and a further reload does not bring the mark back
    await tabletTap(tablet, 'Got it', n);
    await expect(tabletCard(tablet, n)).toHaveCount(0);
    await tablet.reload();
    await tablet.getByRole('button', { name: 'Show orders' }).click();
    await expect(tablet.getByRole('heading', { name: 'Orders', level: 1 })).toBeVisible();
    await expect(tabletCard(tablet, n)).toHaveCount(0);
    await tablet.getByRole('link', { name: 'Finished today' }).click();
    await expect(tablet.getByRole('main').getByRole('article', { name: `Order ${n}`, exact: true })).toBeVisible();
    await expect(phoneCard(phone, n).getByText('Canceled', { exact: true }).first()).toBeVisible();
    await expectUsCopy(phone, tablet);
  });

  test('C3 during swap or refund (P6-22, OC-44): canceling a Received order that has an Unavailable item drops the flag and the notices on both devices; the item keeps its Unavailable state', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    const n = await pairPlaceAndOpen(pair, stack, { name: 'Sam', lines: [{ item: 'Latte', options: ['Oat milk'] }, { item: 'Banana bread' }] });
    await tabletOpenDetail(tablet, n);
    await tablet.getByRole('button', { name: 'Mark unavailable, Banana bread' }).click();
    await tablet.getByRole('dialog').getByRole('button', { name: 'Mark unavailable', exact: true }).click();
    await expect(phoneCard(phone, n)).toContainText('Swap or refund needed');
    // still Received, so Cancel order is still offered next to the choice
    await expect(phoneCard(phone, n).getByRole('button', { name: 'Cancel order' })).toBeVisible();
    await phoneCancelOrder(phone, n);
    await expect(phoneCard(phone, n).getByText('Canceled by you', { exact: true })).toBeVisible();
    const { p, t } = await expectAgree(phone, tablet, n, { tabletLoc: tabletDetail(tablet, n), money: true });
    expect(p.flags).toEqual([]);
    expect(t.flags).toEqual([]);
    expect(p.text).not.toContain('Swap or refund needed');
    expect(p.text).not.toContain('Choose within');
    expect(t.text).not.toContain('Waiting for Sam');
    expect(p.itemStates).toEqual(['normal', 'unavailable']);
    expect(t.itemStates).toEqual(['normal', 'unavailable']);
    expect(p.money).toContain('Total refunded $6.80');
    expect(t.money).toContain('Total refunded $6.80');
    // the choice window is closed on the server: nothing is refunded again when it would have ended
    await stack.advanceClock(5 * 60_000 + 1000);
    const after = await expectAgree(phone, tablet, n, { tabletLoc: tabletDetail(tablet, n), money: true });
    expect(after.p.money).toContain('Total refunded $6.80');
    expect(after.p.text).not.toContain("We didn't hear back");
  });

  test('C4 / 5.2 / 5.8 crossed: the customer taps Cancel while the barista tapped Start making first; the phone gets the too-late message and both agree on Being made', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    const phoneHold = await installHold(phone);
    await openTablet(tablet, stack);
    await openPhone(phone, stack);
    const n = await placeOrder(phone, {});
    await expect(tabletCard(tablet, n)).toBeVisible();
    // The customer opens the confirmation; their confirm tap stays on the wire
    await phoneCard(phone, n).getByRole('button', { name: 'Cancel order' }).click();
    phoneHold.holdOutgoing('customer_action');
    await phone.getByRole('dialog').getByRole('button', { name: 'Cancel order' }).click();
    await expect.poll(() => phoneHold.heldOutgoing).toBe(1);
    // The barista's Start making reaches the server first
    await tabletTap(tablet, 'Start making', n);
    await expect(tabletGroup(tablet, 'Being made').getByRole('article', { name: `Order ${n}`, exact: true })).toBeVisible();
    phoneHold.releaseOutgoing();
    await expect(phone.getByText(TOO_LATE, { exact: true })).toBeVisible();
    const { p, t } = await expectAgree(phone, tablet, n);
    expect(p.status).toBe('being_made');
    expect(t.status).toBe('being_made');
    await expect(phoneCard(phone, n).getByRole('button', { name: 'Cancel order' })).toHaveCount(0);
    // the tablet saw nothing happen: no alert, no "Check this order", no refusal message
    await expect(tabletCard(tablet, n).getByText('Check this order')).toHaveCount(0);
    await expect(tablet.getByRole('alert').filter({ hasText: /changed before your tap/ })).toHaveCount(0);
    expect(p.text).not.toContain('Canceled');
    expect(t.text).not.toContain('Canceled');
  });

  test('5.8 crossed the other way: the customer cancel reaches the server first, the barista Start making is refused, and the tablet shows Canceled with the refusal message', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    const tabletHold = await installHold(tablet);
    await openTablet(tablet, stack);
    await openPhone(phone, stack);
    const n = await placeOrder(phone, {});
    await expect(tabletCard(tablet, n)).toBeVisible();
    tabletHold.holdOutgoing('barista_action');
    await tabletTap(tablet, 'Start making', n);
    await expect.poll(() => tabletHold.heldOutgoing).toBe(1);
    await phoneCancelOrder(phone, n);
    await expect(phoneCard(phone, n).getByText('Canceled', { exact: true }).first()).toBeVisible();
    tabletHold.releaseOutgoing();
    // Barista refusal message, exact wording (contract 5.8)
    await expect(
      tablet.getByRole('alert').filter({ hasText: `Order ${n} changed before your tap went through. It's now Canceled.` }),
    ).toBeVisible();
    const { p, t } = await expectAgree(phone, tablet, n);
    expect(p.status).toBe('cancelled');
    expect(t.status).toBe('cancelled');
    // it did not move to Being made on either device, and it is marked as a C3 cancel
    await expect(tabletGroup(tablet, 'Being made').getByRole('article', { name: `Order ${n}`, exact: true })).toHaveCount(0);
    expect(t.text).toContain('Check this order');
    expect(t.text).toContain('Canceled by customer');
    expect(p.text).toContain('Canceled by you');
    expect(t.timestamps.some((s) => s.startsWith('Started'))).toBe(false);
  });

  test('5.8 undo interplay: a cancel refused as too late is accepted after the barista undoes Start making, and the customer is offered Cancel order again', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    const phoneHold = await installHold(phone);
    await openTablet(tablet, stack);
    await openPhone(phone, stack);
    const n = await placeOrder(phone, {});
    await expect(tabletCard(tablet, n)).toBeVisible();
    phoneHold.start(); // the phone does not hear about Start making
    await tabletTap(tablet, 'Start making', n);
    await expect.poll(() => phoneHold.held).toBeGreaterThan(0);
    await phoneCancelOrder(phone, n);
    await expect(phone.getByText(TOO_LATE, { exact: true })).toBeVisible();
    // the refusal itself brought the current state: Being made, no Cancel order
    await expect(phoneCard(phone, n).getByRole('button', { name: 'Cancel order' })).toHaveCount(0);
    await tabletTap(tablet, 'Undo', n);
    phoneHold.release();
    await expect(tabletGroup(tablet, 'Received').getByRole('article', { name: `Order ${n}`, exact: true })).toBeVisible();
    await expect(phoneCard(phone, n).getByRole('button', { name: 'Cancel order' })).toBeVisible();
    await expectAgree(phone, tablet, n);
    await phoneCancelOrder(phone, n);
    await expect(phoneCard(phone, n).getByText('Canceled by you', { exact: true })).toBeVisible();
    const { t } = await expectAgree(phone, tablet, n);
    expect(t.text).toContain('Canceled by customer');
  });

  test('5.8 late Undo and general refusal wording: Undo after its window is "Too late to undo."', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    const tabletHold = await installHold(tablet);
    await openTablet(tablet, stack);
    await openPhone(phone, stack);
    const n = await placeOrder(phone, {});
    await expect(tabletCard(tablet, n)).toBeVisible();
    await tabletTap(tablet, 'Start making', n);
    await expect(tabletCard(tablet, n).getByRole('button', { name: `Undo, Order ${n}` })).toBeVisible();
    tabletHold.holdOutgoing('barista_action');
    await tabletTap(tablet, 'Undo', n); // on the wire
    await expect.poll(() => tabletHold.heldOutgoing).toBe(1);
    await stack.advanceClock(11_000); // the 10 s window ends before the request arrives
    tabletHold.releaseOutgoing();
    await expect(tablet.getByRole('alert').filter({ hasText: `Too late to undo. Order ${n} is Being made.` })).toBeVisible();
    const { p, t } = await expectAgree(phone, tablet, n);
    expect(p.status, 'the customer sees nothing change').toBe('being_made');
    expect(t.status).toBe('being_made');
  });

  test('5.8 / S4 system cancel first: the customer taps Cancel on a stale screen after the closing sweep; the phone says the order was canceled before the change went through and shows the sweep reason', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    const phoneHold = await installHold(phone);
    await openTablet(tablet, stack);
    await openPhone(phone, stack);
    const n = await placeOrder(phone, {});
    await expect(tabletCard(tablet, n)).toBeVisible();
    phoneHold.start(); // the phone misses the sweep
    await stack.advanceClock(7 * 3600_000); // 5:00 PM: the closing sweep
    await expect(tabletCard(tablet, n)).toHaveCount(0); // swept orders go straight to Finished today
    await phoneCancelOrder(phone, n);
    await expect(phone.getByText('This order was canceled before your change went through.', { exact: true })).toBeVisible();
    phoneHold.release();
    await expect(phoneCard(phone, n).getByText('Not made before closing', { exact: true })).toBeVisible();
    const pv = await viewOf(phoneCard(phone, n));
    expect(pv.status).toBe('cancelled');
    expect(pv.slots['description']).toBe("Sorry, we couldn't make your order before closing. We've refunded $3.80.");
    // tablet: Finished today, same reason, no alert, no Got it (5.4)
    await expect(tablet.getByText('Check this order')).toHaveCount(0);
    await tablet.getByRole('link', { name: 'Finished today' }).click();
    const fin = tablet.getByRole('main').getByRole('article', { name: `Order ${n}`, exact: true });
    await expect(fin).toBeVisible();
    const tv = await viewOf(fin);
    expect(tv.text).toContain('Not made before closing');
    expect(tv.text).not.toContain('Canceled by customer');
    await expect(fin.getByRole('button', { name: /Got it/ })).toHaveCount(0);
  });

  test('5.8 customer first, then the sweep: an order the customer canceled stays "Canceled by you" / "Canceled by customer" and still needs Got it; the sweep skips it', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    const n = await pairPlaceAndOpen(pair, stack);
    await phoneCancelOrder(phone, n);
    await expect(tabletCard(tablet, n).getByText('Check this order', { exact: true })).toBeVisible();
    await stack.advanceClock(7 * 3600_000);
    const { p, t } = await expectAgree(phone, tablet, n);
    expect(p.text).toContain('Canceled by you');
    expect(p.text).not.toContain('Not made before closing');
    expect(t.text).toContain('Canceled by customer');
    expect(t.text).toContain('Check this order');
    await tabletTap(tablet, 'Got it', n);
    await expect(tabletCard(tablet, n)).toHaveCount(0);
  });

  test('5.7 duplicate customer cancel on the wire: applied once, the repeat shows the existing result, both devices agree', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    const phoneHold = await installHold(phone);
    await openTablet(tablet, stack);
    await openPhone(phone, stack);
    const n = await placeOrder(phone, {});
    await expect(tabletCard(tablet, n)).toBeVisible();
    phoneHold.duplicateOutgoing('customer_action');
    await phoneCancelOrder(phone, n);
    await expect(phoneCard(phone, n).getByText('Canceled by you', { exact: true })).toBeVisible();
    const { p, t } = await expectAgree(phone, tablet, n);
    expect(p.text).toContain("You canceled this order. We've refunded $3.80.");
    expect(p.text.match(/Total refunded \$3\.80/g)).toHaveLength(1); // refunded once, not twice
    expect(t.text.match(/Canceled by customer/g)).toHaveLength(1);
    await expect(tablet.getByText('1 order to check', { exact: true })).toBeVisible();
    await expect(phone.getByText('This order was canceled before your change went through.')).toHaveCount(0);
  });

  test('5.7 duplicate barista tap on the wire: one transition, no refusal shown, both devices agree', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    const tabletHold = await installHold(tablet);
    await openTablet(tablet, stack);
    await openPhone(phone, stack);
    const n = await placeOrder(phone, {});
    await expect(tabletCard(tablet, n)).toBeVisible();
    tabletHold.duplicateOutgoing('barista_action');
    await tabletTap(tablet, 'Start making', n);
    await expect(tabletGroup(tablet, 'Being made').getByRole('article', { name: `Order ${n}`, exact: true })).toBeVisible();
    const { p, t } = await expectAgree(phone, tablet, n);
    expect(p.status).toBe('being_made');
    expect(t.timestamps.filter((s) => s.startsWith('Started'))).toHaveLength(1);
    // a quiet duplicate: no "changed before your tap" message on the tablet
    await expect(tablet.getByRole('alert').filter({ hasText: /changed before your tap/ })).toHaveCount(0);
  });
});
