/**
 * Orders live only on the server, in SQLite: they survive a restart, the in-memory copy always
 * matches the database, repeated requests and checkout keys keep working across a restart, and
 * the schema migrates once.
 */
import { DatabaseSync } from 'node:sqlite';
import { cartLineProblems } from '@levelbrew/orders';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { RunningServer } from './server.ts';
import { Store, SCHEMA_VERSION } from './store.ts';
import {
  barista,
  checkoutMsg,
  clockFrom,
  customer,
  dev,
  MIN,
  placeOrder,
  rid,
  startTestServer,
  T0,
  tempDbPath,
  TestClient,
} from './test/harness.ts';

let running: RunningServer[] = [];
let clients: TestClient[] = [];
const track = (c: TestClient) => (clients.push(c), c);

afterEach(async () => {
  for (const c of clients) expect(c.invalid).toEqual([]);
  await Promise.all(clients.map((c) => c.close()));
  await Promise.all(running.map((s) => s.stop()));
  running = [];
  clients = [];
});

async function start(databasePath: string, wall = clockFrom(T0)) {
  const server = await startTestServer({ databasePath, wallClock: wall });
  running.push(server);
  return server;
}

describe('surviving a restart', () => {
  it('orders, menu, "Got it" state and access come back exactly as they were', async () => {
    const databasePath = tempDbPath();
    const s1 = await start(databasePath);
    const tablet = track(await TestClient.connect(s1.url, 'barista'));
    const phone = track(await TestClient.connect(s1.url, 'customer'));
    const a = await placeOrder(phone);
    const b = await placeOrder(phone, { customerFirstName: 'Alex' });
    await tablet.request(barista(a.order.id, 'start_making', 'received'));
    await phone.request(customer(b.access, { type: 'cancel' }));
    await tablet.request({
      type: 'mark_unavailable',
      requestId: rid(),
      target: { kind: 'option', optionId: 'vanilla' },
    });
    await tablet.hasVersion(b.order.id, 3);
    const before = [...tablet.orders.values()];
    const menuBefore = tablet.menu;
    await s1.stop();

    const s2 = await start(databasePath, clockFrom(T0 + 2000));
    const tablet2 = track(await TestClient.connect(s2.url, 'barista'));
    expect([...tablet2.orders.values()]).toEqual(before);
    expect(tablet2.menu).toEqual(menuBefore);
    expect(tablet2.orders.get(b.order.id)!.changesToCheck).toHaveLength(1);

    // The phone's saved access still works, and numbering carries on (A3).
    const phone2 = track(
      await TestClient.connect(s2.url, 'customer', { orders: [a.access, b.access] }),
    );
    expect(phone2.orders.size).toBe(2);
    expect(await phone2.request(customer(a.access, { type: 'cancel' }))).toMatchObject({
      ok: false,
      refusal: { kind: 'cancel_too_late' },
    });
    const c = await placeOrder(phone2);
    expect(c.order.orderNumber).toBe(3);
  });

  it('closing sweep (contract §5.4, Phase 5 clarification): swept orders\' "Got it" is cleared on the server; an order Cancelled before closing stays marked until "Got it"', async () => {
    const databasePath = tempDbPath();
    const s1 = await start(databasePath);
    const tablet = track(await TestClient.connect(s1.url, 'barista'));
    const phone = track(await TestClient.connect(s1.url, 'customer'));
    const swept = await placeOrder(phone); // a refund waiting for "Got it", then swept
    const cancelled = await placeOrder(phone); // cancelled by the customer before closing
    await tablet.request({
      type: 'mark_unavailable',
      requestId: rid(),
      target: { kind: 'menu_item', menuItemId: 'almond_croissant' },
    });
    const croissant = swept.order.items.find((i) => i.menuItemId === 'almond_croissant')!;
    await phone.request(customer(swept.access, { type: 'refund_item', itemId: croissant.id }));
    await phone.request(customer(cancelled.access, { type: 'cancel' }));
    await vi.waitFor(() => {
      expect(tablet.orders.get(swept.order.id)!.changesToCheck).toHaveLength(1);
      expect(tablet.orders.get(cancelled.order.id)!.changesToCheck.length).toBeGreaterThan(0);
    });
    const pendingOnCancelled = tablet.orders.get(cancelled.order.id)!.changesToCheck;

    await tablet.request(dev({ type: 'advance_clock', ms: 7 * 60 * MIN })); // 17:00, closing
    await vi.waitFor(() => expect(s1.service.order(swept.order.id)!.status).toBe('cancelled'));
    expect(s1.service.order(swept.order.id)!.changesToCheck).toEqual([]);
    expect(s1.service.order(cancelled.order.id)!.changesToCheck).toEqual(pendingOnCancelled);
    await s1.stop();

    // A tablet reload after a restart: the swept order is not marked again; the cancelled one is.
    // (The dev clock offset is stored, so the restarted server is still at closing.)
    const s2 = await start(databasePath, clockFrom(T0 + 2000));
    const tablet2 = track(await TestClient.connect(s2.url, 'barista'));
    expect(tablet2.orders.get(swept.order.id)).toMatchObject({
      status: 'cancelled',
      cancellationReason: 'not_made_before_closing',
      changesToCheck: [],
    });
    expect(tablet2.orders.get(cancelled.order.id)).toMatchObject({
      status: 'cancelled',
      cancellationReason: 'customer',
      changesToCheck: pendingOnCancelled,
    });
    expect(
      await tablet2.request({
        type: 'acknowledge',
        requestId: rid(),
        orderId: cancelled.order.id,
        changeIds: pendingOnCancelled.map((c) => c.id),
      }),
    ).toMatchObject({ ok: true });
    expect(s2.service.order(cancelled.order.id)!.changesToCheck).toEqual([]);
  });

  it('U13: the menu changes under a saved cart across a restart: checkout refused as invalid, not charged', async () => {
    const databasePath = tempDbPath();
    const s1 = await start(databasePath);
    const phone = track(await TestClient.connect(s1.url, 'customer'));
    const cart = [
      { menuItemId: 'latte', optionIds: ['regular', 'soya'], quantity: 1 },
      { menuItemId: 'tea', optionIds: [], quantity: 1 },
      { menuItemId: 'almond_croissant', optionIds: [], quantity: 1 },
    ];
    expect(cartLineProblems(phone.menu!, cart)).toEqual([]);
    await phone.close();
    await s1.stop();

    // The owner edits the menu while the server is down: Soy milk and the croissant are gone.
    const store = new Store(databasePath);
    const menu = store.loadMenu()!;
    store.saveMenu(
      {
        items: menu.items
          .filter((i) => i.id !== 'almond_croissant')
          .map((i) => ({
            ...i,
            optionGroups: i.optionGroups.map((g) => ({
              ...g,
              choices: g.choices.filter((c) => c.optionId !== 'soya'),
            })),
          })),
        options: Object.fromEntries(Object.entries(menu.options).filter(([id]) => id !== 'soya')),
      },
      new Date(T0).toISOString(),
    );
    store.close();

    const s2 = await start(databasePath);
    const phone2 = track(await TestClient.connect(s2.url, 'customer'));
    // The phone's check with the new snapshot menu marks the same lines the server refuses.
    expect(cartLineProblems(phone2.menu!, cart)).toEqual([
      // Its milk group no longer offers Soy milk, so the latte has no valid milk choice.
      { lineIndex: 0, problem: 'invalid_choice' },
      { lineIndex: 2, problem: 'unknown_menu_item' },
    ]);
    const r = await phone2.request(checkoutMsg({ lines: cart }));
    expect(r).toMatchObject({
      outcome: { kind: 'refused', refusal: { code: 'invalid', lineIndexes: [0, 2] } },
    });
    expect(s2.payment.charges).toHaveLength(0);
    expect(s2.service.orderCount).toBe(0);
  });

  it('a repeated requestId and a repeated checkout key give the same answer after a restart', async () => {
    const databasePath = tempDbPath();
    const s1 = await start(databasePath);
    const tablet = track(await TestClient.connect(s1.url, 'barista', { clientId: 'tablet-1' }));
    const phone = track(await TestClient.connect(s1.url, 'customer', { clientId: 'phone-1' }));
    const co = checkoutMsg();
    const created = await phone.request(co);
    if (created.type !== 'checkout_result' || created.outcome.kind !== 'created') throw new Error();
    const startMaking = barista(created.outcome.order.id, 'start_making', 'received');
    const first = await tablet.request(startMaking);
    await s1.stop();

    const s2 = await start(databasePath);
    const tablet2 = track(await TestClient.connect(s2.url, 'barista', { clientId: 'tablet-1' }));
    const phone2 = track(await TestClient.connect(s2.url, 'customer', { clientId: 'phone-1' }));
    expect(await tablet2.request(startMaking)).toEqual(first);
    expect(s2.service.order(created.outcome.order.id)!.version).toBe(2);
    const again = await phone2.request({ ...co, requestId: rid() });
    expect(again).toMatchObject({
      outcome: { kind: 'created', access: created.outcome.access, order: { status: 'being_made' } },
    });
    expect(s2.payment.charges).toHaveLength(0);
    expect(s2.service.orderCount).toBe(1);
  });

  it('the in-memory copy always matches SQLite', async () => {
    const databasePath = tempDbPath();
    const s = await start(databasePath);
    const tablet = track(await TestClient.connect(s.url, 'barista'));
    const phone = track(await TestClient.connect(s.url, 'customer'));
    const { order } = await placeOrder(phone);
    await tablet.request(barista(order.id, 'start_making', 'received'));
    await tablet.request(barista(order.id, 'mark_ready', 'being_made'));
    const reader = new DatabaseSync(databasePath, { readOnly: true });
    const row = reader
      .prepare('SELECT body, version, status FROM orders WHERE id = ?')
      .get(order.id) as {
      body: string;
      version: number;
      status: string;
    };
    reader.close();
    expect(JSON.parse(row.body)).toEqual(s.service.order(order.id));
    expect(row).toMatchObject({ version: 3, status: 'ready' });
  });

  it('orders from another day stay stored; the tablet snapshot shows only today and open orders', async () => {
    const databasePath = tempDbPath();
    const s1 = await start(databasePath);
    const phone = track(await TestClient.connect(s1.url, 'customer'));
    const tablet = track(await TestClient.connect(s1.url, 'barista'));
    const { order } = await placeOrder(phone);
    await tablet.request(barista(order.id, 'start_making', 'received'));
    await tablet.request(barista(order.id, 'mark_ready', 'being_made'));
    await tablet.request(barista(order.id, 'mark_picked_up', 'ready'));
    await s1.stop();
    const s2 = await start(databasePath, clockFrom(T0 + 24 * 60 * MIN));
    const tablet2 = track(await TestClient.connect(s2.url, 'barista'));
    expect(tablet2.orders.size).toBe(0);
    expect(s2.service.orderCount).toBe(1);
  });
});

describe('schema and migrations', () => {
  it('migrates a new database once and refuses a newer schema', () => {
    const path = tempDbPath();
    const a = new Store(path);
    a.close();
    const b = new Store(path);
    expect(
      (b.db.prepare('PRAGMA user_version').get() as { user_version: number }).user_version,
    ).toBe(SCHEMA_VERSION);
    b.db.exec(`PRAGMA user_version = ${SCHEMA_VERSION + 1}`);
    b.close();
    expect(() => new Store(path)).toThrow(/newer/);
  });

  it('rolls back a failed transaction completely', () => {
    const s = new Store(':memory:');
    expect(() =>
      s.transaction(() => {
        s.setMeta('a', '1');
        throw new Error('boom');
      }),
    ).toThrow('boom');
    expect(s.getMeta('a')).toBeNull();
    s.close();
  });
});
