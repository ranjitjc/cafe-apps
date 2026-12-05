/**
 * Scheduler rules driven by the server clock: each time-driven rule in the contract fires on
 * its own (real timers with short durations), and a restart catches up on anything that came
 * due while the server was off. (Jumps of the dev clock for every rule are in sync.test.ts.)
 */
import { afterEach, describe, expect, it } from 'vitest';
import type { RunningServer } from './server.ts';
import {
  advance,
  agree,
  barista,
  clockFrom,
  MIN,
  placeOrder,
  rid,
  SEC,
  startTestServer,
  T0,
  tempDbPath,
  TestClient,
  type TestServerOptions,
} from './test/harness.ts';

let running: RunningServer[] = [];
let clients: TestClient[] = [];
const track = (c: TestClient) => (clients.push(c), c);

async function boot(opts: TestServerOptions = {}) {
  const server = await startTestServer(opts);
  running.push(server);
  const tablet = track(await TestClient.connect(server.url, 'barista'));
  const phone = track(await TestClient.connect(server.url, 'customer'));
  return { server, tablet, phone };
}

afterEach(async () => {
  for (const c of clients) expect(c.invalid).toEqual([]);
  await Promise.all(clients.map((c) => c.close()));
  await Promise.all(running.map((s) => s.stop()));
  running = [];
  clients = [];
});

describe('rules fire on their own (real timers, short durations)', () => {
  it('Undo window end -> ready confirmed (S10)', async () => {
    const { server, tablet, phone } = await boot({ orders: { undoWindowMs: 300 } });
    const { order } = await placeOrder(phone);
    await tablet.request(barista(order.id, 'start_making', 'received'));
    await tablet.request(barista(order.id, 'mark_ready', 'being_made'));
    const confirmed = phone.next(
      (m) => m.type === 'order_updated' && m.events.some((e) => e.type === 'ready_confirmed'),
    );
    await confirmed;
    const v = await agree(server, phone, tablet, order.id);
    expect(v).toMatchObject({ readyConfirmed: true, undo: null });
  });

  it('Choice window end -> system refund (S1)', async () => {
    const { server, tablet, phone } = await boot({ orders: { choiceWindowMs: 300 } });
    const { order } = await placeOrder(phone);
    await tablet.request({
      type: 'mark_unavailable',
      requestId: rid(),
      target: { kind: 'menu_item', menuItemId: 'almond_croissant' },
    });
    await phone.next(
      (m) => m.type === 'order_updated' && m.events.some((e) => e.type === 'item_refunded'),
    );
    const v = await agree(server, phone, tablet, order.id);
    expect(v.items[1]).toMatchObject({ state: 'item_refunded', refundedBy: 'system' });
    expect(v.paymentState).toBe('partly_refunded');
  });

  it('Ready-by passes -> Running late (S2)', async () => {
    const { server, tablet, phone } = await boot({ orders: { prepMs: 300, perOrderMs: 0 } });
    const { order } = await placeOrder(phone);
    await phone.next((m) => m.type === 'order_updated' && m.order.flags.includes('running_late'));
    await agree(server, phone, tablet, order.id);
  });

  it('Pickup grace passes -> Pickup overdue (S3)', async () => {
    const { server, tablet, phone } = await boot({ orders: { pickupGraceMs: 300 } });
    const { order } = await placeOrder(phone);
    await tablet.request(barista(order.id, 'start_making', 'received'));
    await tablet.request(barista(order.id, 'mark_ready', 'being_made'));
    await phone.next((m) => m.type === 'order_updated' && m.order.flags.includes('pickup_overdue'));
    await agree(server, phone, tablet, order.id);
  });

  it('Closing time -> closing sweep (S4), and ordering hours end (S9)', async () => {
    // Start 400 ms before 17:00.
    const { server, tablet, phone } = await boot({
      wallClock: clockFrom(Date.parse('2026-12-05T16:59:59.600Z')),
      orders: { orderingEndsBeforeCloseMs: 0 },
    });
    const { order } = await placeOrder(phone);
    await phone.next((m) => m.type === 'order_updated' && m.order.status === 'cancelled', 3000);
    const v = await agree(server, phone, tablet, order.id);
    expect(v.cancellationReason).toBe('not_made_before_closing');
    expect(phone.ordering!.open).toBe(false);
  });

  it('No tablet for the pause time -> ordering paused (S5)', async () => {
    const server = await startTestServer({ orders: { pauseAfterOfflineMs: 300 } });
    running.push(server);
    const phone = track(await TestClient.connect(server.url, 'customer'));
    await phone.next((m) => m.type === 'ordering_updated' && m.ordering.paused);
  });
});

describe('the scheduler is based on the server clock, so a restart catches up', () => {
  it('restart after closing: open orders are swept at start, before any snapshot', async () => {
    const databasePath = tempDbPath();
    const first = await boot({ databasePath });
    const { access, order } = await placeOrder(first.phone);
    await first.tablet.request(barista(order.id, 'start_making', 'received'));
    await first.phone.close();
    await first.tablet.close();
    await first.server.stop();

    const later = await startTestServer({
      databasePath,
      wallClock: clockFrom(Date.parse('2026-12-05T18:00:00.000Z')),
    });
    running.push(later);
    const phone = track(await TestClient.connect(later.url, 'customer', { orders: [access] }));
    expect(phone.orders.get(order.id)).toMatchObject({
      status: 'cancelled',
      cancellationReason: 'not_made_before_closing',
      paymentState: 'refunded',
    });
  });

  it('restart after the Undo window: ready confirmed is emitted, and Undo is too late', async () => {
    const databasePath = tempDbPath();
    const first = await boot({ databasePath });
    const { access, order } = await placeOrder(first.phone);
    await first.tablet.request(barista(order.id, 'start_making', 'received'));
    await first.tablet.request(barista(order.id, 'mark_ready', 'being_made'));
    await first.server.stop();

    const later = await startTestServer({ databasePath, wallClock: clockFrom(T0 + 30 * SEC) });
    running.push(later);
    const tablet = track(await TestClient.connect(later.url, 'barista'));
    const phone = track(await TestClient.connect(later.url, 'customer', { orders: [access] }));
    expect(tablet.orders.get(order.id)).toMatchObject({ readyConfirmed: true, undo: null });
    expect(await tablet.request(barista(order.id, 'undo_mark_ready', 'ready'))).toMatchObject({
      ok: false,
      refusal: { kind: 'undo_too_late', status: 'ready' },
    });
    await agree(later, phone, tablet, order.id);
  });

  it('the dev clock offset is kept across a restart (dev tools on)', async () => {
    const databasePath = tempDbPath();
    const first = await boot({ databasePath });
    const { access, order } = await placeOrder(first.phone);
    await advance(first.tablet, 3 * MIN);
    await first.server.stop();

    const later = await startTestServer({ databasePath, wallClock: clockFrom(T0) });
    running.push(later);
    expect(later.clock.offsetMs()).toBe(3 * MIN);
    const phone = track(await TestClient.connect(later.url, 'customer', { orders: [access] }));
    expect(phone.orders.get(order.id)!.flags).toEqual([]);
    // 10 min after the order: Running late, counted on the moved clock.
    await advance(phone, 7 * MIN + SEC);
    expect(phone.orders.get(order.id)!.flags).toEqual(['running_late']);
  });
});
