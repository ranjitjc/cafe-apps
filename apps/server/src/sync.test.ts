/**
 * The cross-device sync checklist (order contract rev 4, §4 mirror table and §5 exceptions),
 * run against a real server with two clients: a phone (customer) and a tablet (barista).
 * After every action, `agree()` waits for both clients to hold the server's current version and
 * checks the phone's copy equals the tablet's copy (customer projection) and the server record.
 * Test names start with the contract row they cover.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { baristaRefusalLines, cartLineProblems, type OrderView } from '@levelbrew/orders';
import type { RunningServer } from './server.ts';
import {
  advance,
  agree,
  barista,
  checkoutMsg,
  customer,
  dev,
  MIN,
  placeOrder,
  rid,
  SEC,
  startTestServer,
  TestClient,
} from './test/harness.ts';

let server: RunningServer;
let tablet: TestClient;
let phone: TestClient;
let clients: TestClient[];
const track = (c: TestClient) => (clients.push(c), c);

beforeEach(async () => {
  server = await startTestServer();
  clients = [];
  tablet = track(await TestClient.connect(server.url, 'barista'));
  phone = track(await TestClient.connect(server.url, 'customer'));
});
afterEach(async () => {
  for (const c of clients) expect(c.invalid).toEqual([]);
  await Promise.all(clients.map((c) => c.close()));
  await server.stop();
});

const item = (v: OrderView, menuItemOrName: string) =>
  v.items.find((i) => i.menuItemId === menuItemOrName || i.name === menuItemOrName)!;
const markUnavailable = (
  target: { kind: 'menu_item'; menuItemId: string } | { kind: 'option'; optionId: string },
  fromOrder?: { orderId: string; itemId: string },
) =>
  tablet.request({
    type: 'mark_unavailable',
    requestId: rid('mu'),
    target,
    ...(fromOrder ? { fromOrder } : {}),
  });
const ack = (orderId: string, changeIds: string[]) =>
  tablet.request({ type: 'acknowledge', requestId: rid('ack'), orderId, changeIds });
const eventsFor = (c: TestClient, orderId: string) =>
  c
    .all('order_updated')
    .filter((m) => m.order.id === orderId)
    .flatMap((m) => m.events.map((e) => e.type));

/* ================================================================== §4.1 barista actions */

describe('§4.1 barista actions -> what the customer sees', () => {
  it('B1 Start making: Being made on both; cancel is then too late (C4; OC-21: nothing changes on the tablet, no alert)', async () => {
    const { access, order } = await placeOrder(phone);
    expect(await tablet.request(barista(order.id, 'start_making', 'received'))).toMatchObject({
      ok: true,
    });
    const v = await agree(server, phone, tablet, order.id);
    expect(v).toMatchObject({ status: 'being_made', undo: { action: 'start_making' } });
    expect(v.startedAt).not.toBeNull();
    const tabletBefore = tablet.messages.length;
    const r = await phone.request(customer(access, { type: 'cancel' }));
    expect(r).toMatchObject({
      ok: false,
      refusal: { kind: 'cancel_too_late', status: 'being_made' },
    });
    expect(tablet.messages.length).toBe(tabletBefore); // OC-21
    await agree(server, phone, tablet, order.id);
  });

  it('B2 Undo Start making within 10 s: Received on both, cancel offered again (5.2)', async () => {
    const { access, order } = await placeOrder(phone);
    await tablet.request(barista(order.id, 'start_making', 'received'));
    await advance(tablet, 5 * SEC);
    expect(
      await tablet.request(barista(order.id, 'undo_start_making', 'being_made')),
    ).toMatchObject({ ok: true });
    const v = await agree(server, phone, tablet, order.id);
    expect(v).toMatchObject({ status: 'received', startedAt: null, undo: null });
    expect(await phone.request(customer(access, { type: 'cancel' }))).toMatchObject({ ok: true });
    await agree(server, phone, tablet, order.id);
  });

  it('B3 + S10 Mark ready: Ready at once; ready confirmed when the window ends', async () => {
    const { order } = await placeOrder(phone);
    await tablet.request(barista(order.id, 'start_making', 'received'));
    await tablet.request(barista(order.id, 'mark_ready', 'being_made'));
    let v = await agree(server, phone, tablet, order.id);
    expect(v).toMatchObject({
      status: 'ready',
      readyConfirmed: false,
      undo: { action: 'mark_ready' },
    });
    expect(eventsFor(phone, order.id)).not.toContain('ready_confirmed');
    await advance(tablet, 10 * SEC);
    v = await agree(server, phone, tablet, order.id);
    expect(v).toMatchObject({ status: 'ready', readyConfirmed: true, undo: null });
    expect(eventsFor(phone, order.id).filter((e) => e === 'ready_confirmed')).toHaveLength(1);
    expect(eventsFor(tablet, order.id)).toContain('ready_confirmed');
  });

  it('B4 Undo Mark ready: Being made again, Running late back if due, no ready confirmed', async () => {
    const { order } = await placeOrder(phone);
    await tablet.request(barista(order.id, 'start_making', 'received'));
    await advance(tablet, 11 * MIN); // past the ready-by time (10 min)
    expect((await agree(server, phone, tablet, order.id)).flags).toEqual(['running_late']);
    await tablet.request(barista(order.id, 'mark_ready', 'being_made'));
    expect((await agree(server, phone, tablet, order.id)).flags).toEqual([]);
    await tablet.request(barista(order.id, 'undo_mark_ready', 'ready'));
    const v = await agree(server, phone, tablet, order.id);
    expect(v).toMatchObject({ status: 'being_made', readyAt: null, flags: ['running_late'] });
    await advance(tablet, 15 * SEC);
    await agree(server, phone, tablet, order.id);
    expect(eventsFor(phone, order.id)).not.toContain('ready_confirmed');
  });

  it('B5 Mark picked up inside the Mark ready window: Picked up, never ready confirmed', async () => {
    const { order } = await placeOrder(phone);
    await tablet.request(barista(order.id, 'start_making', 'received'));
    await tablet.request(barista(order.id, 'mark_ready', 'being_made'));
    await tablet.request(barista(order.id, 'mark_picked_up', 'ready'));
    const v = await agree(server, phone, tablet, order.id);
    expect(v).toMatchObject({ status: 'picked_up', undo: null, readyConfirmed: false });
    expect(v.pickedUpAt).not.toBeNull();
    await advance(tablet, 20 * SEC);
    expect(eventsFor(phone, order.id)).not.toContain('ready_confirmed');
    expect(server.service.order(order.id)!.readyConfirmed).toBe(false);
  });

  it('B6 Mark unavailable from an order: item Unavailable with a window, flag, menu changes (OQ 3)', async () => {
    const { order } = await placeOrder(phone);
    const latte = item(order, 'latte');
    const r = await markUnavailable(
      { kind: 'menu_item', menuItemId: 'latte' },
      { orderId: order.id, itemId: latte.id },
    );
    expect(r).toMatchObject({ ok: true, order: { id: order.id } });
    const v = await agree(server, phone, tablet, order.id);
    expect(item(v, 'latte')).toMatchObject({ state: 'unavailable' });
    expect(item(v, 'latte').choiceWindowEndsAt).not.toBeNull();
    expect(v.flags).toEqual(['swap_or_refund_needed']);
    expect(eventsFor(phone, order.id)).toContain('item_unavailable');
    // Applied as B8: the menu changes for both apps.
    await vi.waitFor(() =>
      expect(phone.menu!.items.find((i) => i.id === 'latte')!.available).toBe(false),
    );
    expect(tablet.menu!.items.find((i) => i.id === 'latte')!.available).toBe(false);
    // Mark ready is refused while an item is Unavailable (OC-48): the general refusal plus the
    // blocked reason, which the tablet shows as a second line (tablet §2.15).
    await tablet.request(barista(order.id, 'start_making', 'received'));
    const refused = await tablet.request(barista(order.id, 'mark_ready', 'being_made'));
    expect(refused).toMatchObject({
      ok: false,
      refusal: { kind: 'conflict', status: 'being_made', blocked: 'mark_ready' },
    });
    if (refused.type !== 'result' || refused.ok) throw new Error('expected a refusal');
    expect(baristaRefusalLines(refused.refusal, refused.order!)).toEqual([
      `Order ${order.orderNumber} changed before your tap went through. It's now Being made.`,
      `Can't mark ready until ${order.customerFirstName} chooses a swap or refund.`,
    ]);
    await agree(server, phone, tablet, order.id);
  });

  it('B6 from an order that is already Canceled or Picked up is a conflict, not "unknown order"', async () => {
    const canceled = await placeOrder(phone);
    await phone.request(customer(canceled.access, { type: 'cancel' }));
    const picked = await placeOrder(phone);
    await tablet.request(barista(picked.order.id, 'start_making', 'received'));
    await tablet.request(barista(picked.order.id, 'mark_ready', 'being_made'));
    await tablet.request(barista(picked.order.id, 'mark_picked_up', 'ready'));
    for (const [o, status] of [
      [canceled.order, 'cancelled'],
      [picked.order, 'picked_up'],
    ] as const) {
      const r = await markUnavailable(
        { kind: 'menu_item', menuItemId: 'latte' },
        { orderId: o.id, itemId: item(o, 'latte').id },
      );
      expect(r).toMatchObject({ ok: false, refusal: { kind: 'conflict', status } });
    }
    // Nothing changed: the menu is untouched.
    expect(tablet.menu!.items.find((i) => i.id === 'latte')!.available).toBe(true);
  });

  it('B7 Add 5 min while Running late: time-added line on both; repeat tap refused quietly', async () => {
    const { order } = await placeOrder(phone);
    await advance(tablet, 10 * MIN + SEC);
    let v = await agree(server, phone, tablet, order.id);
    expect(v.flags).toEqual(['running_late']);
    const readyBy = v.readyBy;
    expect(await tablet.request(barista(order.id, 'add_time', 'received'))).toMatchObject({
      ok: true,
    });
    v = await agree(server, phone, tablet, order.id);
    expect(v).toMatchObject({ flags: [], timeAdded: true, readyByMoved: true });
    expect(Date.parse(v.readyBy) - Date.parse(readyBy)).toBe(5 * MIN);
    expect(await tablet.request(barista(order.id, 'add_time', 'received'))).toMatchObject({
      ok: false,
      refusal: { kind: 'duplicate' },
    });
    // 5.3: when the new time passes, Running late applies again.
    await advance(tablet, 5 * MIN);
    v = await agree(server, phone, tablet, order.id);
    expect(v).toMatchObject({ flags: ['running_late'], timeAdded: false });
  });

  it('B8 Menu screen Mark unavailable: every matching open item, menu and basket checks follow', async () => {
    const other = track(await TestClient.connect(server.url, 'customer'));
    const a = await placeOrder(phone);
    const b = await placeOrder(other, {
      customerFirstName: 'Alex',
      lines: [{ menuItemId: 'flat_white', optionIds: ['large', 'oat'], quantity: 1 }],
    });
    const c = await placeOrder(phone, {
      lines: [{ menuItemId: 'latte', optionIds: ['regular', 'oat'], quantity: 1 }],
    });
    // c is Ready: not affected.
    await tablet.request(barista(c.order.id, 'start_making', 'received'));
    await tablet.request(barista(c.order.id, 'mark_ready', 'being_made'));
    const menuMsg = phone.next((m) => m.type === 'menu_updated');
    expect(await markUnavailable({ kind: 'option', optionId: 'oat' })).toMatchObject({ ok: true });
    await menuMsg;
    expect(phone.menu!.options.oat!.available).toBe(false);
    const va = await agree(server, phone, tablet, a.order.id);
    const vb = await agree(server, other, tablet, b.order.id);
    expect(item(va, 'latte').state).toBe('unavailable');
    expect(item(va, 'almond_croissant').state).toBe('normal');
    expect(item(vb, 'flat_white').state).toBe('unavailable');
    expect(server.service.order(c.order.id)!.items[0]!.state).toBe('normal');
    // R3 for a basket that uses it.
    const r = await phone.request(checkoutMsg());
    expect(r).toMatchObject({
      outcome: {
        kind: 'refused',
        refusal: { code: 'R3', first: { kind: 'option', name: 'Oat milk' }, lineIndexes: [0] },
      },
    });
    // Marking it again is a quiet duplicate.
    expect(await markUnavailable({ kind: 'option', optionId: 'oat' })).toMatchObject({
      ok: false,
      refusal: { kind: 'duplicate' },
    });
  });

  it('B9 Make available: menu back for new orders; open orders unchanged', async () => {
    const { order } = await placeOrder(phone);
    await markUnavailable({ kind: 'option', optionId: 'oat' });
    const before = await agree(server, phone, tablet, order.id);
    const menuMsg = phone.next((m) => m.type === 'menu_updated');
    expect(
      await tablet.request({
        type: 'make_available',
        requestId: rid(),
        target: { kind: 'option', optionId: 'oat' },
      }),
    ).toMatchObject({ ok: true });
    await menuMsg;
    expect(phone.menu!.options.oat!.available).toBe(true);
    expect(tablet.menu!.options.oat!.available).toBe(true);
    const after = await agree(server, phone, tablet, order.id);
    expect(after.version).toBe(before.version);
    expect(item(after, 'latte').state).toBe('unavailable');
    expect(await phone.request(checkoutMsg())).toMatchObject({ outcome: { kind: 'created' } });
  });
});

/* ================================================================== §4.2 customer actions */

describe('§4.2 customer actions -> what the barista sees', () => {
  it('C1 Place order: the tablet gets the new Received order; scheduled orders carry start-by', async () => {
    const { order } = await placeOrder(phone);
    const v = await agree(server, phone, tablet, order.id);
    expect(v).toMatchObject({
      status: 'received',
      orderNumber: 1,
      totalPaid: 1080,
      paymentState: 'paid',
    });
    expect(eventsFor(tablet, order.id)).toEqual(['order_created']);
    expect(Date.parse(v.readyBy) - Date.parse(v.placedAt)).toBe(10 * MIN);

    const s = await placeOrder(phone, {
      pickup: { kind: 'scheduled', time: '2026-12-05T12:00:00.000Z' },
    });
    const vs = await agree(server, phone, tablet, s.order.id);
    expect(vs).toMatchObject({
      orderNumber: 2,
      readyBy: '2026-12-05T12:00:00.000Z',
      startByReached: false,
    });
    expect(vs.startBy).toBe('2026-12-05T11:50:00.000Z');
    // A2: the next ASAP order's estimate counts the orders already Received or Being made.
    const n = await placeOrder(phone);
    expect(Date.parse(n.order.readyBy) - Date.parse(n.order.placedAt)).toBe(14 * MIN);
  });

  it('C2 / OC-5 Payment fails: Payment failed on the phone, nothing on the tablet (no order exists); Try again works', async () => {
    await phone.request(dev({ type: 'fail_next_payment' }));
    const r = await phone.request(checkoutMsg());
    expect(r).toMatchObject({ type: 'checkout_result', outcome: { kind: 'payment_failed' } });
    expect(tablet.all('order_updated')).toHaveLength(0);
    expect(server.service.orderCount).toBe(0);
    expect(server.payment.charges).toHaveLength(0);
    const { order } = await placeOrder(phone); // new key
    await agree(server, phone, tablet, order.id);
    expect(server.payment.charges).toHaveLength(1);
  });

  it('C2a / OC-6 Refused before payment (R3, R4, G1): not charged, nothing on the tablet (no order exists)', async () => {
    await markUnavailable({ kind: 'menu_item', menuItemId: 'banana_bread' });
    const r3 = await phone.request(
      checkoutMsg({
        lines: [
          { menuItemId: 'banana_bread', optionIds: [], quantity: 1 },
          { menuItemId: 'tea', optionIds: [], quantity: 1 },
        ],
      }),
    );
    expect(r3).toMatchObject({
      outcome: {
        kind: 'refused',
        refusal: { code: 'R3', first: { kind: 'menu_item', name: 'Banana bread' } },
      },
    });
    const r4 = await phone.request(
      checkoutMsg({ pickup: { kind: 'scheduled', time: '2026-12-05T10:05:00.000Z' } }),
    );
    expect(r4).toMatchObject({
      outcome: { kind: 'refused', refusal: { code: 'R4', time: '2026-12-05T10:05:00.000Z' } },
    });
    const g1 = await phone.request(
      checkoutMsg({
        customerFirstName: '  ',
        lines: [{ menuItemId: 'tea', optionIds: [], quantity: 11 }],
      }),
    );
    expect(g1).toMatchObject({
      outcome: {
        kind: 'refused',
        refusal: {
          code: 'G1',
          problems: [
            { field: 'customer_first_name', problem: 'missing' },
            { field: 'quantity', lineIndex: 0, problem: 'too_high' },
          ],
        },
      },
    });
    const bad = await phone.request(checkoutMsg({ lines: [] }));
    expect(bad).toMatchObject({ outcome: { kind: 'refused', refusal: { code: 'invalid' } } });
    expect(server.payment.charges).toHaveLength(0);
    expect(tablet.all('order_updated')).toHaveLength(0);
  });

  it('C2a invalid (§5.6 Phase 5 clarification): refused before payment, never charged; the phone can run the same check', async () => {
    const lines = [
      { menuItemId: 'latte', optionIds: ['regular', 'whole', 'gone_syrup'], quantity: 1 },
      { menuItemId: 'tea', optionIds: [], quantity: 1 },
      { menuItemId: 'gone_item', optionIds: [], quantity: 1 },
    ];
    const msg = checkoutMsg({ lines });
    const r = await phone.request(msg);
    expect(r).toEqual({
      type: 'checkout_result',
      requestId: msg.requestId,
      checkoutKey: msg.checkoutKey,
      outcome: {
        kind: 'refused',
        refusal: {
          code: 'invalid',
          detail: 'line 0: unknown_option; line 2: unknown_menu_item',
          lineIndexes: [0, 2],
        },
      },
    });
    // The phone's own check with the menu the server sent it finds the same lines (P3-11).
    expect(cartLineProblems(phone.menu!, lines).map((p) => p.lineIndex)).toEqual([0, 2]);
    // Checking payment can end in this outcome too (contract §5.6).
    const status = await phone.request({
      type: 'checkout_status',
      requestId: rid(),
      checkoutKey: msg.checkoutKey,
    });
    expect(status).toMatchObject({ outcome: { kind: 'refused', refusal: { code: 'invalid' } } });
    expect(server.payment.charges).toHaveLength(0);
    expect(server.service.orderCount).toBe(0);
    expect(tablet.all('order_updated')).toHaveLength(0);
    // The next "Pay and place order" is a new attempt with a new key (§5.7) and goes through.
    await placeOrder(phone, { lines: [lines[1]!] });
    expect(server.payment.charges).toHaveLength(1);
  });

  it('C3 + S7 Cancel order: Canceled by customer with full refund; stays for "Got it" on the tablet', async () => {
    const { access, order } = await placeOrder(phone);
    expect(await phone.request(customer(access, { type: 'cancel' }))).toMatchObject({ ok: true });
    const v = await agree(server, phone, tablet, order.id);
    expect(v).toMatchObject({
      status: 'cancelled',
      cancellationReason: 'customer',
      cancelledFromStatus: 'received',
      totalRefunded: 1080,
      refundInProgress: false,
      paymentState: 'refunded',
    });
    expect(v.changesToCheck).toMatchObject([{ kind: 'cancelled_by_customer' }]);
    expect(eventsFor(phone, order.id)).toEqual(
      expect.arrayContaining(['order_cancelled', 'refund_confirmed']),
    );
    expect(server.payment.refunds).toEqual([{ orderId: order.id, amount: 1080 }]);
    expect(await ack(order.id, [v.changesToCheck[0]!.id])).toMatchObject({ ok: true });
    const after = await agree(server, phone, tablet, order.id);
    expect(after.changesToCheck).toEqual([]);
    // Repeat cancel: shown the existing result, nothing applied twice.
    expect(await phone.request(customer(access, { type: 'cancel' }))).toMatchObject({
      ok: false,
      refusal: { kind: 'duplicate' },
    });
    expect(server.payment.refunds).toHaveLength(1);
  });

  it('C5 Choose a swap: Swapped from, difference refunded, flag gone, Mark ready allowed', async () => {
    const { access, order } = await placeOrder(phone);
    const latte = item(order, 'latte');
    await markUnavailable(
      { kind: 'menu_item', menuItemId: 'latte' },
      { orderId: order.id, itemId: latte.id },
    );
    await agree(server, phone, tablet, order.id);
    const r = await phone.request(
      customer(access, {
        type: 'choose_swap',
        itemId: latte.id,
        menuItemId: 'flat_white',
        optionIds: ['regular', 'oat'],
      }),
    );
    expect(r).toMatchObject({ ok: true });
    const v = await agree(server, phone, tablet, order.id);
    expect(v.items[0]).toMatchObject({
      name: 'Flat white',
      state: 'swapped',
      swappedFrom: { menuItemId: 'latte', name: 'Latte' },
      unitPricePaid: 370,
      quantity: 2,
      choiceWindowEndsAt: null,
    });
    expect(v).toMatchObject({ flags: [], totalRefunded: 20, paymentState: 'partly_refunded' });
    expect(v.changesToCheck).toMatchObject([{ kind: 'item_swapped', itemId: latte.id }]);
    // A dearer swap is never accepted.
    await tablet.request(barista(order.id, 'start_making', 'received'));
    expect(await tablet.request(barista(order.id, 'mark_ready', 'being_made'))).toMatchObject({
      ok: true,
    });
    await agree(server, phone, tablet, order.id);
  });

  it('C6 Refund this item: Item refunded; the last item cancels with All items unavailable', async () => {
    const { access, order } = await placeOrder(phone);
    await markUnavailable({ kind: 'option', optionId: 'oat' });
    const latte = item(order, 'latte');
    expect(
      await phone.request(customer(access, { type: 'refund_item', itemId: latte.id })),
    ).toMatchObject({ ok: true });
    let v = await agree(server, phone, tablet, order.id);
    expect(item(v, 'latte')).toMatchObject({ state: 'item_refunded', refundedBy: 'customer' });
    expect(v).toMatchObject({
      status: 'received',
      flags: [],
      totalRefunded: 760,
      paymentState: 'partly_refunded',
    });
    // Last item.
    const croissant = item(order, 'almond_croissant');
    await markUnavailable({ kind: 'menu_item', menuItemId: 'almond_croissant' });
    await phone.request(customer(access, { type: 'refund_item', itemId: croissant.id }));
    v = await agree(server, phone, tablet, order.id);
    expect(v).toMatchObject({
      status: 'cancelled',
      cancellationReason: 'all_items_unavailable',
      totalRefunded: 1080,
      paymentState: 'refunded',
    });
    expect(v.changesToCheck.map((c) => c.kind)).toEqual(
      expect.arrayContaining(['item_refunded', 'all_items_unavailable']),
    );
  });

  it('C7 / OC-35 Turn notifications on: stored, the order does not change, the tablet sees nothing', async () => {
    const { access, order } = await placeOrder(phone);
    const before = tablet.messages.length;
    const r = await phone.request({
      type: 'push_subscribe',
      requestId: rid(),
      access: [access],
      subscription: {
        endpoint: 'https://push.example.invalid/sub/1',
        keys: { p256dh: 'p', auth: 'a' },
      },
    });
    expect(r).toMatchObject({ ok: true });
    expect(server.service.order(order.id)!.version).toBe(1);
    expect(tablet.messages.length).toBe(before);
    expect(
      await phone.request({
        type: 'push_unsubscribe',
        requestId: rid(),
        endpoint: 'https://push.example.invalid/sub/1',
      }),
    ).toMatchObject({ ok: true });
  });
});

/* ================================================================== §4.3 system events */

describe('§4.3 system events -> both sides', () => {
  it('S1 Choice window ends: system refund; the last item cancels the order', async () => {
    const { order } = await placeOrder(phone);
    await markUnavailable({ kind: 'option', optionId: 'oat' });
    await advance(tablet, 5 * MIN);
    let v = await agree(server, phone, tablet, order.id);
    expect(item(v, 'latte')).toMatchObject({ state: 'item_refunded', refundedBy: 'system' });
    expect(v).toMatchObject({ status: 'received', flags: [], totalRefunded: 760 });
    await markUnavailable({ kind: 'menu_item', menuItemId: 'almond_croissant' });
    await advance(tablet, 5 * MIN);
    v = await agree(server, phone, tablet, order.id);
    expect(v).toMatchObject({
      status: 'cancelled',
      cancellationReason: 'all_items_unavailable',
      paymentState: 'refunded',
    });
  });

  it('S2 Running late starts when the ready-by time passes', async () => {
    const { order } = await placeOrder(phone);
    await advance(tablet, 10 * MIN - SEC);
    expect((await agree(server, phone, tablet, order.id)).flags).toEqual([]);
    await advance(tablet, 2 * SEC);
    const v = await agree(server, phone, tablet, order.id);
    expect(v.flags).toEqual(['running_late']);
    expect(eventsFor(phone, order.id)).toContain('flag_started');
  });

  it('S3 Pickup overdue 15 min after Ready: flag on both, started once', async () => {
    const { order } = await placeOrder(phone);
    await tablet.request(barista(order.id, 'start_making', 'received'));
    await tablet.request(barista(order.id, 'mark_ready', 'being_made'));
    await advance(tablet, 15 * MIN + SEC);
    const v = await agree(server, phone, tablet, order.id);
    expect(v).toMatchObject({ flags: ['pickup_overdue'], pickupOverdueNotified: true });
    await advance(tablet, 10 * MIN);
    expect(eventsFor(phone, order.id).filter((e) => e === 'pickup_overdue_started')).toHaveLength(
      1,
    );
  });

  it('S4 Closing sweep: Not made before closing (refunded) and Not picked up (not refunded), no "Got it"', async () => {
    const other = track(await TestClient.connect(server.url, 'customer'));
    const a = await placeOrder(phone); // stays Received
    const b = await placeOrder(other); // Ready
    const c = await placeOrder(phone); // Picked up: untouched
    const d = await placeOrder(phone); // Cancelled by the customer first: the sweep skips it
    await phone.request(customer(d.access, { type: 'cancel' }));
    await tablet.request(barista(b.order.id, 'start_making', 'received'));
    await tablet.request(barista(b.order.id, 'mark_ready', 'being_made'));
    await tablet.request(barista(c.order.id, 'start_making', 'received'));
    await tablet.request(barista(c.order.id, 'mark_ready', 'being_made'));
    await tablet.request(barista(c.order.id, 'mark_picked_up', 'ready'));
    // a has an unacknowledged swap: the sweep clears it (Phase 5 clarification of §5.4).
    await markUnavailable({ kind: 'menu_item', menuItemId: 'almond_croissant' });
    await phone.request(
      customer(a.access, {
        type: 'choose_swap',
        itemId: item(a.order, 'almond_croissant').id,
        menuItemId: 'banana_bread',
        optionIds: [],
      }),
    );
    expect((await agree(server, phone, tablet, a.order.id)).changesToCheck).toHaveLength(1);
    await advance(tablet, 7 * 60 * MIN); // 17:00, closing
    const va = await agree(server, phone, tablet, a.order.id);
    const vb = await agree(server, other, tablet, b.order.id);
    expect(va).toMatchObject({
      status: 'cancelled',
      cancellationReason: 'not_made_before_closing',
      totalRefunded: 1080,
      paymentState: 'refunded',
      changesToCheck: [],
    });
    expect(vb).toMatchObject({
      status: 'cancelled',
      cancellationReason: 'not_picked_up',
      totalRefunded: 0,
      paymentState: 'paid',
      changesToCheck: [],
    });
    expect(server.service.order(c.order.id)!.status).toBe('picked_up');
    expect(server.service.order(d.order.id)!).toMatchObject({
      cancellationReason: 'customer',
      version: 3,
    });
    const sweep = phone
      .all('order_updated')
      .flatMap((m) => m.events)
      .find((e) => e.type === 'order_cancelled' && e.orderId === a.order.id);
    expect(sweep).toMatchObject({ sweep: true, reason: 'not_made_before_closing' });
  });

  it('S5 + S6 Ordering pauses after 2 min without the tablet, and resumes when it is back', async () => {
    await tablet.close();
    await advance(phone, 2 * MIN - SEC);
    expect(phone.ordering!.paused).toBe(false);
    const paused = phone.next((m) => m.type === 'ordering_updated' && m.ordering.paused);
    await advance(phone, 2 * SEC);
    await paused;
    // R2: not charged.
    expect(await phone.request(checkoutMsg())).toMatchObject({
      outcome: { kind: 'refused', refusal: { code: 'R2' } },
    });
    const resumed = phone.next((m) => m.type === 'ordering_updated' && !m.ordering.paused);
    tablet = track(await TestClient.connect(server.url, 'barista'));
    await resumed;
    // The tablet's own snapshot said paused; then it hears ordering resume.
    expect(tablet.all('snapshot')[0]!.ordering.paused).toBe(true);
    await vi.waitFor(() => expect(tablet.ordering!.paused).toBe(false));
    const { order } = await placeOrder(phone);
    await agree(server, phone, tablet, order.id);
    expect(server.payment.charges).toHaveLength(1);
  });

  it('S8 Start-by reached: the tablet hears it; the customer sees no change of status', async () => {
    const { order } = await placeOrder(phone, {
      pickup: { kind: 'scheduled', time: '2026-12-05T12:00:00.000Z' },
    });
    await advance(tablet, 110 * MIN - SEC);
    expect((await agree(server, phone, tablet, order.id)).startByReached).toBe(false);
    await advance(tablet, 2 * SEC);
    const v = await agree(server, phone, tablet, order.id);
    expect(v).toMatchObject({ status: 'received', startByReached: true });
    expect(eventsFor(tablet, order.id)).toContain('start_by_reached');
    expect(eventsFor(phone, order.id)).not.toContain('start_by_reached');
  });

  it('S9 / T1-7 Ordering hours end and start: both apps hear it; R1 in between', async () => {
    const closed = phone.next((m) => m.type === 'ordering_updated' && !m.ordering.open);
    await advance(tablet, 6 * 60 * MIN + 30 * MIN); // 16:30
    await closed;
    expect(tablet.ordering!.open).toBe(false);
    expect(await phone.request(checkoutMsg())).toMatchObject({
      outcome: { kind: 'refused', refusal: { code: 'R1', opensAt: '2026-12-06T07:30:00.000Z' } },
    });
    const opened = phone.next((m) => m.type === 'ordering_updated' && m.ordering.open);
    await advance(tablet, 15 * 60 * MIN); // 07:30 next day
    await opened;
    expect(tablet.ordering!.open).toBe(true);
    const { order } = await placeOrder(phone);
    expect(order.orderNumber).toBe(1); // A3: numbers restart each day
  });
});

/* ================================================================== §5 shared exceptions */

describe('§5 shared exceptions', () => {
  it('5.1 a swapped item can be marked unavailable again (OQ 11); refund is what was paid', async () => {
    const { access, order } = await placeOrder(phone);
    const latte = item(order, 'latte');
    await markUnavailable({ kind: 'menu_item', menuItemId: 'latte' });
    await phone.request(
      customer(access, {
        type: 'choose_swap',
        itemId: latte.id,
        menuItemId: 'flat_white',
        optionIds: ['regular', 'oat'],
      }),
    );
    await markUnavailable({ kind: 'menu_item', menuItemId: 'flat_white' });
    let v = await agree(server, phone, tablet, order.id);
    expect(v.items[0]).toMatchObject({ state: 'unavailable', swappedFrom: { name: 'Latte' } });
    await advance(tablet, 5 * MIN);
    v = await agree(server, phone, tablet, order.id);
    expect(v.items[0]).toMatchObject({ state: 'item_refunded', swappedFrom: { name: 'Latte' } });
    expect(v.totalRefunded).toBe(20 + 740);
  });

  it('5.1 conflict: a choice that crosses the window end is told "already refunded"', async () => {
    const { access, order } = await placeOrder(phone);
    await markUnavailable({ kind: 'option', optionId: 'oat' });
    const latte = item(order, 'latte');
    // Move the clock without letting the scheduler run first: set the offset directly.
    server.clock.setOffset(server.clock.offsetMs() + 5 * MIN);
    const r = await phone.request(customer(access, { type: 'refund_item', itemId: latte.id }));
    expect(r).toMatchObject({
      ok: false,
      refusal: { kind: 'already_refunded', itemName: 'Latte' },
      order: { items: [{ state: 'item_refunded', refundedBy: 'system' }, {}] },
    });
    // The refusal's ticked order was saved and broadcast.
    const v = await agree(server, phone, tablet, order.id);
    expect(item(v, 'latte').refundedBy).toBe('system');
  });

  it('5.5 phone offline: changes and windows carry on; the reconnect snapshot shows them', async () => {
    const { access, order } = await placeOrder(phone);
    await markUnavailable({ kind: 'option', optionId: 'oat' });
    await phone.close();
    await tablet.request(barista(order.id, 'start_making', 'received'));
    await advance(tablet, 5 * MIN);
    phone = track(
      await TestClient.connect(server.url, 'customer', {
        clientId: phone.clientId,
        orders: [access],
      }),
    );
    expect(phone.snapshots).toBe(1);
    const v = await agree(server, phone, tablet, order.id);
    expect(v).toMatchObject({ status: 'being_made' });
    expect(item(v, 'latte').state).toBe('item_refunded');
  });

  it('5.5 tablet offline: a cancellation stays marked until "Got it", which survives a reload', async () => {
    const { access, order } = await placeOrder(phone);
    await tablet.close();
    await phone.request(customer(access, { type: 'cancel' }));
    const placedWhileOffline = await placeOrder(phone); // within 2 min: not paused
    tablet = track(await TestClient.connect(server.url, 'barista'));
    let v = await agree(server, phone, tablet, order.id);
    expect(v.changesToCheck).toHaveLength(1);
    // Orders that arrived while offline are in the reconnect snapshot.
    expect(tablet.all('snapshot')[0]!.orders.map((o) => o.id)).toContain(
      placedWhileOffline.order.id,
    );
    await ack(order.id, [v.changesToCheck[0]!.id]);
    await tablet.close();
    tablet = track(await TestClient.connect(server.url, 'barista'));
    v = await agree(server, phone, tablet, order.id);
    expect(v.changesToCheck).toEqual([]);
  });

  it('5.5 action sent just before dropping: the reconnect snapshot shows what happened', async () => {
    const { order } = await placeOrder(phone);
    tablet.send(barista(order.id, 'start_making', 'received'));
    await tablet.close();
    tablet = track(await TestClient.connect(server.url, 'barista'));
    const v = await agree(server, phone, tablet, order.id);
    expect(v.status).toBe('being_made');
  });

  it('5.6 Checking payment: created, payment failed, refused and never-arrived outcomes', async () => {
    const created = checkoutMsg();
    const first = await phone.request(created);
    const status = await phone.request({
      type: 'checkout_status',
      requestId: rid(),
      checkoutKey: created.checkoutKey,
    });
    expect(status).toMatchObject({ outcome: { kind: 'created' } });
    if (first.type !== 'checkout_result' || status.type !== 'checkout_result') throw new Error();
    expect(status.outcome).toEqual(first.outcome);

    await phone.request(dev({ type: 'fail_next_payment' }));
    const failed = checkoutMsg();
    await phone.request(failed);
    expect(
      await phone.request({
        type: 'checkout_status',
        requestId: rid(),
        checkoutKey: failed.checkoutKey,
      }),
    ).toMatchObject({ outcome: { kind: 'payment_failed' } });

    const refused = checkoutMsg({ customerFirstName: '' });
    await phone.request(refused);
    expect(
      await phone.request({
        type: 'checkout_status',
        requestId: rid(),
        checkoutKey: refused.checkoutKey,
      }),
    ).toMatchObject({ outcome: { kind: 'refused', refusal: { code: 'G1' } } });

    expect(
      await phone.request({
        type: 'checkout_status',
        requestId: rid(),
        checkoutKey: 'never-sent-0000000000',
      }),
    ).toMatchObject({ outcome: { kind: 'unknown' } });

    // A phone that lost the reply can watch the order it gets back (Checking payment -> Received).
    const fresh = track(await TestClient.connect(server.url, 'customer'));
    await fresh.request({
      type: 'checkout_status',
      requestId: rid(),
      checkoutKey: created.checkoutKey,
    });
    await tablet.request(
      barista(
        first.outcome.kind === 'created' ? first.outcome.order.id : '',
        'start_making',
        'received',
      ),
    );
    await fresh.hasVersion(first.outcome.kind === 'created' ? first.outcome.order.id : '', 2);
  });

  it('5.7 Duplicate submit: one order per checkout key, one charge; a declined key stays declined', async () => {
    const msg = checkoutMsg();
    const a = await phone.request(msg);
    const b = await phone.request({ ...msg, requestId: rid() });
    if (a.type !== 'checkout_result' || b.type !== 'checkout_result') throw new Error();
    expect(b.outcome).toEqual(a.outcome);
    expect(server.service.orderCount).toBe(1);
    expect(server.payment.charges).toHaveLength(1);
    expect(tablet.all('order_updated')).toHaveLength(1);

    await phone.request(dev({ type: 'fail_next_payment' }));
    const declined = checkoutMsg();
    await phone.request(declined);
    expect(await phone.request({ ...declined, requestId: rid() })).toMatchObject({
      outcome: { kind: 'payment_failed' },
    });
    expect(server.payment.charges).toHaveLength(1);
  });

  it('5.7 Duplicate barista taps are refused quietly: no double transition', async () => {
    const { order } = await placeOrder(phone);
    await tablet.request(barista(order.id, 'start_making', 'received'));
    expect(await tablet.request(barista(order.id, 'start_making', 'received'))).toMatchObject({
      ok: false,
      refusal: { kind: 'duplicate' },
    });
    const v = await agree(server, phone, tablet, order.id);
    expect(v.version).toBe(2);
    expect(eventsFor(phone, order.id).filter((e) => e === 'status_changed')).toHaveLength(1);
  });

  describe('5.8 conflicts: first request wins', () => {
    it('customer cancels first: the barista Start making is refused, the order shows Cancelled', async () => {
      const { access, order } = await placeOrder(phone);
      await phone.request(customer(access, { type: 'cancel' }));
      expect(await tablet.request(barista(order.id, 'start_making', 'received'))).toMatchObject({
        ok: false,
        refusal: { kind: 'conflict', status: 'cancelled' },
        order: { status: 'cancelled' },
      });
      await agree(server, phone, tablet, order.id);
    });

    it('system cancels first (closing sweep): the customer action is refused with its reason', async () => {
      const { access, order } = await placeOrder(phone);
      await markUnavailable({ kind: 'option', optionId: 'oat' });
      server.clock.setOffset(server.clock.offsetMs() + 7 * 60 * MIN);
      server.scheduler.run();
      const latte = item(order, 'latte');
      expect(
        await phone.request(customer(access, { type: 'refund_item', itemId: latte.id })),
      ).toMatchObject({
        ok: false,
        refusal: { kind: 'order_cancelled', reason: 'not_made_before_closing' },
      });
      await agree(server, phone, tablet, order.id);
    });

    it('closing sweep first: a late Mark picked up is refused ("It\'s now Canceled.")', async () => {
      const { order } = await placeOrder(phone);
      await tablet.request(barista(order.id, 'start_making', 'received'));
      await tablet.request(barista(order.id, 'mark_ready', 'being_made'));
      await advance(tablet, 7 * 60 * MIN);
      expect(await tablet.request(barista(order.id, 'mark_picked_up', 'ready'))).toMatchObject({
        ok: false,
        refusal: { kind: 'conflict', status: 'cancelled' },
      });
      await agree(server, phone, tablet, order.id);
    });

    it('Undo after its 10 s window gets the late-Undo refusal', async () => {
      const { order } = await placeOrder(phone);
      await tablet.request(barista(order.id, 'start_making', 'received'));
      server.clock.setOffset(server.clock.offsetMs() + 11 * SEC);
      expect(
        await tablet.request(barista(order.id, 'undo_start_making', 'being_made')),
      ).toMatchObject({ ok: false, refusal: { kind: 'undo_too_late', status: 'being_made' } });
      await agree(server, phone, tablet, order.id);
    });

    it('Undo inside the window after the order moved on (S1 cancelled it) gets the general refusal', async () => {
      const { order } = await placeOrder(phone, {
        lines: [{ menuItemId: 'latte', optionIds: ['regular', 'oat'], quantity: 1 }],
      });
      await markUnavailable({ kind: 'option', optionId: 'oat' });
      await advance(tablet, 5 * MIN - 5 * SEC);
      await tablet.request(barista(order.id, 'start_making', 'received'));
      await advance(tablet, 6 * SEC); // S1: last item refunded -> Cancelled, inside the Undo window
      expect(
        await tablet.request(barista(order.id, 'undo_start_making', 'being_made')),
      ).toMatchObject({ ok: false, refusal: { kind: 'conflict', status: 'cancelled' } });
      const v = await agree(server, phone, tablet, order.id);
      expect(v.cancellationReason).toBe('all_items_unavailable');
    });

    it('a customer action after S1 cancelled the order is refused with All items unavailable', async () => {
      const { access, order } = await placeOrder(phone, {
        lines: [{ menuItemId: 'latte', optionIds: ['regular', 'oat'], quantity: 1 }],
      });
      await markUnavailable({ kind: 'option', optionId: 'oat' });
      await advance(tablet, 5 * MIN);
      expect(await phone.request(customer(access, { type: 'cancel' }))).toMatchObject({
        ok: false,
        refusal: { kind: 'order_cancelled', reason: 'all_items_unavailable' },
      });
      await agree(server, phone, tablet, order.id);
    });
  });
});
