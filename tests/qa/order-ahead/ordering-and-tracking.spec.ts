// Cross-device sync: ordering and tracking (phone + tablet on one real server).
// Source of truth: docs/ux/order-ahead/order-contract.md rev 5 section 4.1 (B1 to B5), 4.2 (C1),
// 4.3 (S8, S10), section 3 (details, `{time}` and `{amount}` rules), section 6 (locked wording);
// docs/design-system/components.md section 8 (the 8 slots of the shared order-status component);
// docs/briefs/order-ahead.md "Rules that keep the apps in sync".
// Each check performs an action on one device and asserts that BOTH devices agree afterwards.
import { test, expect } from '../lib/stack';
import {
  expectAgree,
  expectUsCopy,
  installHold,
  newPhone,
  phoneCancelOrder,
  tabletCloseDetail,
  tabletOpenDetail,
  norm,
  openPhone,
  openTablet,
  pageText,
  pairPlaceAndOpen,
  phoneCard,
  placeOrder,
  tabletCard,
  tabletGroup,
  tabletTap,
  viewOf,
} from './helpers';

const STAMP = (label: string) => new RegExp(`^${label} \\d{1,2}:\\d{2} [AP]M$`);


test.describe('Ordering and tracking (app)', () => {
  test('C1 + section 3: a placed ASAP order is the same order on both devices (all 8 slots, wording, prices)', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    const n = await pairPlaceAndOpen(pair, stack, { name: 'Sam', lines: [{ item: 'Latte', options: ['Oat milk'] }, { item: 'Banana bread' }] });
    const { p, t } = await expectAgree(phone, tablet, n);
    // Phone (customer wording, section 6)
    expect(p.status).toBe('received');
    expect(p.audience).toBe('customer');
    expect(p.slots['badge']).toBe('Received');
    expect(p.slots['description']).toBe("We've got your order. We'll start making it soon.");
    expect(p.slots['pickup']).toBe('ASAP');
    expect(p.slots['ready-by']).toMatch(/^Ready around \d{1,2}:\d{2} [AP]M$/);
    expect(p.timestamps).toHaveLength(1);
    expect(p.timestamps[0]).toMatch(STAMP('Placed'));
    expect(p.text).toContain('for Sam');
    expect(p.text).toContain('1 x Latte');
    expect(p.text).toContain('$3.80');
    expect(p.text).toContain('$3.00');
    expect(p.money).toContain('Total $6.80');
    // Tablet (barista wording: label only, no description)
    expect(t.status).toBe('received');
    expect(t.audience).toBe('barista');
    expect(t.slots['badge']).toBe('Received');
    expect(t.slots['description']).toBeUndefined();
    expect(t.text).toContain('Sam');
    expect(t.text).toContain('Just in');
    expect(t.text).toContain('Start making');
    await expect(tabletGroup(tablet, 'Received').getByRole('article', { name: `Order ${n}`, exact: true })).toBeVisible();
    // Same order number and first name on both
    await expect(phone.getByRole('heading', { name: `Order ${n}`, level: 1 })).toBeVisible();
    await expectUsCopy(phone, tablet);
    expect(pair.errors).toEqual([]);
  });

  test('B1, B2 (Start making and Undo): both devices follow, nothing stale', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    const n = await pairPlaceAndOpen(pair, stack);
    await tabletTap(tablet, 'Start making', n);
    // B1: Being made on both; no Cancel order on the phone; Started on the tablet only; Undo offered
    await expect(tabletGroup(tablet, 'Being made').getByRole('article', { name: `Order ${n}`, exact: true })).toBeVisible();
    const { p, t } = await expectAgree(phone, tablet, n);
    expect(p.status).toBe('being_made');
    expect(p.slots['description']).toBe('Your order is being made now.');
    expect(p.text).not.toContain('Started');
    expect(t.timestamps.some((s) => STAMP('Started').test(s))).toBe(true);
    await expect(phoneCard(phone, n).getByRole('button', { name: 'Cancel order' })).toHaveCount(0);
    await expect(tabletCard(tablet, n).getByRole('button', { name: `Undo, Order ${n}` })).toBeVisible();
    // B2: Undo within 10 s
    await tabletTap(tablet, 'Undo', n);
    await expect(tabletGroup(tablet, 'Received').getByRole('article', { name: `Order ${n}`, exact: true })).toBeVisible();
    const after = await expectAgree(phone, tablet, n);
    expect(after.p.status).toBe('received');
    expect(after.p.slots['description']).toBe("We've got your order. We'll start making it soon.");
    expect(after.t.text).not.toContain('Started');
    expect(after.p.slots['ready-by']).toMatch(/^Ready around /);
    await expect(phoneCard(phone, n).getByRole('button', { name: 'Cancel order' })).toBeVisible();
  });

  test('B3, B4, S10 (Mark ready, Undo, ready confirmed): the in-page Ready alert waits for confirmation; Undo brings ready-by back', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    const n = await pairPlaceAndOpen(pair, stack);
    await tabletTap(tablet, 'Start making', n);
    const before = await expectAgree(phone, tablet, n);
    await tabletTap(tablet, 'Mark ready', n);
    // B3: Ready straight away on both, ready-by line gone on both (Phase 4 clarification), Ready timestamp on both
    await expect(tabletGroup(tablet, 'Ready').getByRole('article', { name: `Order ${n}`, exact: true })).toBeVisible();
    const ready = await expectAgree(phone, tablet, n);
    expect(ready.p.status).toBe('ready');
    expect(ready.p.slots['description']).toBe('Your order is ready. Pick it up at the counter.');
    expect(ready.p.slots['ready-by'], 'phone: no ready-by line while Ready').toBeUndefined();
    expect(ready.t.slots['ready-by'], 'tablet: no ready-by line while Ready').toBeUndefined();
    expect(ready.p.slots['pickup']).toBe('ASAP');
    expect(ready.p.timestamps.map((s) => s.split(' ')[0])).toEqual(['Placed', 'Ready']);
    // S10 not yet: the in-page Ready alert waits for ready confirmed
    await expect(phone.locator('[data-ready-alert="true"]')).toHaveCount(0);
    // B4: Undo within the window
    await tabletTap(tablet, 'Undo', n);
    await expect(tabletGroup(tablet, 'Being made').getByRole('article', { name: `Order ${n}`, exact: true })).toBeVisible();
    const undone = await expectAgree(phone, tablet, n);
    expect(undone.p.status).toBe('being_made');
    expect(undone.p.slots['ready-by'], 'ready-by comes back after Undo of Mark ready').toBe(before.p.slots['ready-by']);
    expect(undone.t.slots['ready-by']).toBe(before.p.slots['ready-by']);
    expect(undone.p.timestamps.map((s) => s.split(' ')[0])).toEqual(['Placed']);
    expect(undone.p.slots['description']).toBe('Your order is being made now.');
    await expect(phone.locator('[data-ready-alert="true"]')).toHaveCount(0);
    // Mark ready again, let the window end: S10
    await tabletTap(tablet, 'Mark ready', n);
    await expect(tabletGroup(tablet, 'Ready').getByRole('article', { name: `Order ${n}`, exact: true })).toBeVisible();
    await stack.advanceClock(11_000);
    await expect(phone.locator('[data-ready-alert="true"]')).toHaveCount(1);
    await expect(tabletCard(tablet, n).getByRole('button', { name: `Undo, Order ${n}` })).toHaveCount(0);
    await expectAgree(phone, tablet, n);
  });

  test('B4 + section 5.3: Undo of Mark ready for an order past its ready-by time brings Running late back on both', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    const n = await pairPlaceAndOpen(pair, stack);
    await tabletTap(tablet, 'Start making', n);
    await stack.advanceClock(11 * 60_000); // 10:11, ready-by was 10:10
    await expect(phoneCard(phone, n)).toContainText('Running late. We\'re working on it.');
    await tabletTap(tablet, 'Mark ready', n);
    const ready = await expectAgree(phone, tablet, n);
    expect(ready.p.flags, 'Running late no longer applies while Ready').toEqual([]);
    expect(ready.p.text).not.toContain('Running late');
    await tabletTap(tablet, 'Undo', n);
    await expect(tabletGroup(tablet, 'Being made').getByRole('article', { name: `Order ${n}`, exact: true })).toBeVisible();
    const back = await expectAgree(phone, tablet, n);
    expect(back.p.flags).toEqual(['running_late']);
    expect(back.p.text).toContain("Running late. We're working on it.");
    expect(back.t.text).toContain('Running late');
    expect(back.p.slots['ready-by']).toMatch(/^Ready around /);
    await expect(tabletCard(tablet, n).getByRole('button', { name: `Add 5 min, Order ${n}` })).toBeVisible();
  });

  test('B5 (Mark picked up) inside the Mark ready undo window: Picked up on both, no ready confirmed, no late Ready alert', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    const n = await pairPlaceAndOpen(pair, stack);
    await tabletTap(tablet, 'Start making', n);
    await tabletTap(tablet, 'Mark ready', n);
    await expect(phoneCard(phone, n).getByText('Ready', { exact: true }).first()).toBeVisible();
    await tabletTap(tablet, 'Mark picked up', n);
    // Tablet: off the active board, in Finished today. Phone: Picked up with its description.
    await expect(tabletCard(tablet, n)).toHaveCount(0);
    await expect(phoneCard(phone, n).getByText('Picked up', { exact: true }).first()).toBeVisible();
    const v = await viewOf(phoneCard(phone, n));
    expect(v.slots['description']).toBe("You've picked up this order. Enjoy!");
    expect(v.slots['ready-by']).toBeUndefined();
    expect(v.timestamps.map((s) => s.split(' ').slice(0, 2).join(' ').replace(/ \d.*/, ''))).toEqual(['Placed', 'Ready', 'Picked up']);
    expect(v.slots['pickup']).toBe('ASAP');
    await stack.advanceClock(15_000); // the old undo window ends: nothing must fire
    await expect(phone.locator('[data-ready-alert="true"]')).toHaveCount(0);
    await tablet.getByRole('link', { name: 'Finished today' }).click();
    const fin = tablet.getByRole('main').getByRole('article', { name: `Order ${n}`, exact: true });
    await expect(fin).toBeVisible();
    const tv = await viewOf(fin);
    expect(tv.status).toBe('picked_up');
    expect(tv.slots['badge']).toBe('Picked up');
    expect(tv.slots['ready-by']).toBeUndefined();
    // The Finished today card (T4, summary variant) shows the finishing time, not the full timestamps:
    // it must be the same "Picked up" time the phone shows.
    const pickedTime = v.timestamps.find((s) => s.startsWith('Picked up'))!.replace('Picked up ', '');
    expect(tv.text, 'T4 card shows the same pickup time as the phone').toContain(pickedTime);
  });

  test('C1 scheduled + S8: a scheduled order waits in Later today and moves into Received at its start-by time; the customer sees no change', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    await openTablet(tablet, stack);
    await openPhone(phone, stack);
    const n = await placeOrder(phone, { name: 'Zed', pickup: 'Later today', lines: [{ item: 'Banana bread' }], slot: '10:30 AM' });
    const before = await viewOf(phoneCard(phone, n));
    expect(before.slots['description']).toBe("We've got your order for 10:30 AM. We'll have it ready then.");
    expect(before.slots['pickup']).toBe('Pickup at 10:30 AM');
    expect(before.slots['ready-by'], 'scheduled orders show no separate ready-by line').toBeUndefined();
    // Tablet: Later today group with the start-by time; not in Received
    await expect(tablet.getByText('Later today (1)')).toBeVisible();
    expect(await pageText(tablet)).toContain('start by 10:20 AM');
    await expect(tabletGroup(tablet, 'Received').getByRole('article', { name: `Order ${n}`, exact: true })).toHaveCount(0);
    // S8: the start-by time (10:20 cafe time) arrives
    await stack.advanceClock(21 * 60_000);
    await expect(tabletGroup(tablet, 'Received').getByRole('article', { name: `Order ${n}`, exact: true })).toBeVisible();
    const { p, t } = await expectAgree(phone, tablet, n);
    expect(p.status, 'S8: status stays Received for the customer').toBe('received');
    expect(p.slots['description']).toBe(before.slots['description']);
    expect(p.slots['pickup']).toBe('Pickup at 10:30 AM');
    expect(t.text).toContain('Start by 10:20 AM');
    expect(p.text).not.toContain('Start by');
  });

  test('Time: both devices show the cafe clock (New York) although the browsers are on London time', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    await openTablet(tablet, stack);
    await openPhone(phone, stack);
    await stack.setCafeClock('14:05'); // 2:05 PM in New York; it is 7:05 PM in London
    const n = await placeOrder(phone, { name: 'Tia' });
    await expect(tabletCard(tablet, n)).toBeVisible();
    const { p, t } = await expectAgree(phone, tablet, n);
    expect(p.timestamps[0]).toMatch(/^Placed 2:0[5-9] PM$/);
    expect(t.timestamps[0]).toBe(p.timestamps[0]);
    expect(p.slots['ready-by']).toMatch(/^Ready around 2:\d{2} PM$/);
    // the written time uses the narrow no-break space before PM on both apps (contract section 3)
    for (const page of [phone, tablet]) {
      const raw = await page.locator('[data-part="time"]').first().textContent();
      expect(raw, `time text on ${page === phone ? 'phone' : 'tablet'}`).toMatch(/^\d{1,2}:\d{2} [AP]M$/);
    }
    // the tablet's clock follows the server too
    expect(await pageText(tablet)).toMatch(/\b2:0[5-9] PM\b/);
    await expectUsCopy(phone, tablet);
  });

  test('Contract ground rule 7: both devices announce the same status change in the same words (visually hidden live regions), including the flag', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    const n = await pairPlaceAndOpen(pair, stack, { name: 'Sam', lines: [{ item: 'Latte', options: ['Oat milk'] }, { item: 'Banana bread' }] });
    await tabletTap(tablet, 'Start making', n);
    await expect(phone.getByText(`Order ${n}, Being made.`).first()).toBeAttached();
    await expect(tablet.getByText(`Order ${n}, Being made.`).first()).toBeAttached();
    await tabletOpenDetail(tablet, n);
    await tablet.getByRole('button', { name: 'Mark unavailable, Banana bread' }).click();
    await tablet.getByRole('dialog').getByRole('button', { name: 'Mark unavailable', exact: true }).click();
    // phone: "Order n, Being made, Swap or refund needed. Unavailable: Banana bread."; tablet: "Order n, Being made, Swap or refund needed."
    await expect(phone.getByText(`Order ${n}, Being made, Swap or refund needed.`).first()).toBeAttached();
    await expect(tablet.getByText(`Order ${n}, Being made, Swap or refund needed.`).first()).toBeAttached();
    await phoneCard(phone, n).getByRole('button', { name: 'Refund this item, Banana bread' }).click();
    await expect(tablet.getByRole('button', { name: `Mark ready, Order ${n}` })).not.toHaveAttribute('aria-disabled', 'true');
    await tablet.getByRole('button', { name: `Mark ready, Order ${n}` }).click();
    await stack.advanceClock(11_000); // the phone announces Ready on ready confirmed only (phone flow 5.4.1, a11y.status)
    await expect(phone.getByText(`Order ${n}, Ready.`).first()).toBeAttached();
    await expect(tablet.getByText(`Order ${n}, Ready.`).first()).toBeAttached();
  });

  test('Reordering: updates that reach a device late and out of order never leave it on a stale status (the version rule), on either device', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    const phoneHold = await installHold(phone);
    const tabletHold = await installHold(tablet);
    await openTablet(tablet, stack);
    await openPhone(phone, stack);
    const n = await placeOrder(phone, {});
    await expect(tabletCard(tablet, n)).toBeVisible();
    // the phone hears three updates late and newest first
    phoneHold.start();
    await tabletTap(tablet, 'Start making', n);
    await stack.advanceClock(11_000);
    await tabletTap(tablet, 'Mark ready', n);
    await stack.advanceClock(11_000);
    await expect.poll(() => phoneHold.held).toBeGreaterThanOrEqual(3);
    expect((await viewOf(phoneCard(phone, n))).status).toBe('received');
    phoneHold.releaseReversed();
    await expect(phone.locator('[data-ready-alert="true"]')).toHaveCount(1);
    await expect(tabletGroup(tablet, 'Ready').getByRole('article', { name: `Order ${n}`, exact: true })).toBeVisible();
    const done = await expectAgree(phone, tablet, n);
    expect(done.p.status).toBe('ready');
    // the tablet hears the customer's cancel of a second order late, behind a later change
    await phone.goto(stack.phoneUrl);
    const m = await placeOrder(phone, { name: 'Mo', lines: [{ item: 'Banana bread' }] });
    await expect(tabletCard(tablet, m)).toBeVisible();
    tabletHold.start();
    await phoneCancelOrder(phone, m);
    await expect.poll(() => tabletHold.held).toBeGreaterThan(0);
    expect((await viewOf(tabletCard(tablet, m))).status).toBe('received'); // not heard yet
    tabletHold.releaseReversed();
    const c = await expectAgree(phone, tablet, m);
    expect(c.t.status).toBe('cancelled');
    expect(c.t.text).toContain('Canceled by customer');
  });

  test('P7 "Your orders" panel on the phone agrees with the tablet: live status and, when an item is unavailable, the soonest time left', async ({ stack, pair }) => {
    const { phone, tablet } = pair;
    const n = await pairPlaceAndOpen(pair, stack, { name: 'Sam', lines: [{ item: 'Latte', options: ['Oat milk'] }, { item: 'Banana bread' }] });
    await tabletTap(tablet, 'Start making', n);
    await tabletOpenDetail(tablet, n);
    await tablet.getByRole('button', { name: 'Mark unavailable, Banana bread' }).click();
    await tablet.getByRole('dialog').getByRole('button', { name: 'Mark unavailable', exact: true }).click();
    await expect(tablet.getByRole('dialog')).toBeHidden();
    await tabletCloseDetail(tablet);
    await phone.goto(stack.phoneUrl);
    const panel = phone.getByRole('main');
    await expect(panel).toContainText(`Order ${n}`);
    await expect(panel).toContainText('Being made');
    await expect(panel).toContainText('Swap or refund needed');
    await expect(panel).toContainText('Choose within 5 min');
    await stack.advanceClock(2 * 60_000);
    await expect(tabletCard(tablet, n)).toContainText('Waiting for Sam (3 min left)');
    await phone.goto(stack.phoneUrl);
    await expect(phone.getByRole('main')).toContainText('Choose within 3 min');
  });

  test('Many orders: three customers and the tablet board agree order by order, and no phone sees another customer\'s order', async ({ stack, pair, browser }) => {
    const { phone, tablet } = pair;
    await openTablet(tablet, stack);
    await openPhone(phone, stack);
    const second = await newPhone(browser);
    const third = await newPhone(browser);
    try {
      await openPhone(second.page, stack);
      await openPhone(third.page, stack);
      const a = await placeOrder(phone, { name: 'Ann', lines: [{ item: 'Latte', options: ['Oat milk'] }] });
      const b = await placeOrder(second.page, { name: 'Ben', lines: [{ item: 'Banana bread' }] });
      const c = await placeOrder(third.page, { name: 'Cy', lines: [{ item: 'Americano' }, { item: 'Almond croissant' }] });
      expect(new Set([a, b, c]).size, 'three different order numbers').toBe(3);
      expect([a, b, c].sort()).toEqual([1, 2, 3]);
      for (const [pg, n] of [[phone, a], [second.page, b], [third.page, c]] as const) {
        await expect(tabletCard(tablet, n)).toBeVisible();
        await expectAgree(pg, tablet, n);
      }
      // the barista moves them on in a different order from placing
      await tabletTap(tablet, 'Start making', c);
      await tabletTap(tablet, 'Start making', a);
      await tabletTap(tablet, 'Mark ready', c);
      await expectAgree(third.page, tablet, c);
      await expectAgree(phone, tablet, a);
      await expectAgree(second.page, tablet, b);
      expect((await viewOf(third.page.getByRole('article', { name: `Order ${c}`, exact: true }))).status).toBe('ready');
      expect((await viewOf(second.page.getByRole('article', { name: `Order ${b}`, exact: true }))).status).toBe('received');
      // privacy: a phone shows only its own order
      for (const [pg, mine, others] of [[phone, a, [b, c]], [second.page, b, [a, c]], [third.page, c, [a, b]]] as const) {
        await pg.goto(stack.phoneUrl);
        await expect(pg.getByRole('heading', { name: 'Menu', level: 1 })).toBeVisible();
        const text = norm(await pg.locator('body').innerText());
        expect(text).toContain(`Order ${mine}`);
        for (const o of others) expect(text, `phone of order ${mine} must not show order ${o}`).not.toMatch(new RegExp(`Order ${o}\\b`));
      }
    } finally {
      await second.close();
      await third.close();
    }
  });
});
