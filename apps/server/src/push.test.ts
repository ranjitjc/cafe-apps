/**
 * Web push with the web-push library mocked: off without keys, on with them, and only the
 * push-worthy events send, with the copy deck's words.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('web-push', () => ({
  setVapidDetails: vi.fn(),
  sendNotification: vi.fn(async () => ({ statusCode: 201 })),
  generateVAPIDKeys: vi.fn(),
}));

import * as webpush from 'web-push';
import { pushTag } from './push.ts';
import type { RunningServer } from './server.ts';
import {
  advance,
  barista,
  customer,
  MIN,
  placeOrder,
  rid,
  SEC,
  startTestServer,
  tempDbPath,
  TestClient,
} from './test/harness.ts';

const sendNotification = vi.mocked(webpush.sendNotification);
const setVapidDetails = vi.mocked(webpush.setVapidDetails);
const vapid = {
  publicKey: 'BTestPublicKey',
  privateKey: 'test-private-key',
  subject: 'mailto:dev@example.invalid',
};

let server: RunningServer;
let clients: TestClient[] = [];
const track = (c: TestClient) => (clients.push(c), c);

beforeEach(() => {
  sendNotification.mockClear();
  sendNotification.mockImplementation(async () => ({ statusCode: 201 }) as never);
  setVapidDetails.mockClear();
});
afterEach(async () => {
  for (const c of clients) expect(c.invalid).toEqual([]);
  await Promise.all(clients.map((c) => c.close()));
  clients = [];
  await server.stop();
});

async function setup(withKeys: boolean) {
  server = await startTestServer(withKeys ? { vapid } : {});
  const tablet = track(await TestClient.connect(server.url, 'barista'));
  const phone = track(await TestClient.connect(server.url, 'customer'));
  const placed = await placeOrder(phone);
  const subscribe = async (endpoint = 'https://push.example.invalid/sub/1') =>
    phone.request({
      type: 'push_subscribe',
      requestId: rid(),
      access: [placed.access],
      subscription: { endpoint, keys: { p256dh: 'p', auth: 'a' } },
    });
  return { tablet, phone, ...placed, subscribe };
}

/** Bodies of the pushes sent so far. */
async function sent(): Promise<string[]> {
  await server.push.idle();
  return sendNotification.mock.calls.map((c) => JSON.parse(c[1] as string).body as string);
}

const markUnavailable = (
  tablet: TestClient,
  target: { kind: 'menu_item'; menuItemId: string } | { kind: 'option'; optionId: string },
) => tablet.request({ type: 'mark_unavailable', requestId: rid(), target });

describe('push off', () => {
  it('without VAPID keys: no public key, nothing sent, in-app updates still flow', async () => {
    const { tablet, phone, order, subscribe } = await setup(false);
    expect(phone.messages[0]).toMatchObject({ type: 'snapshot', pushPublicKey: null });
    expect(await subscribe()).toMatchObject({ ok: true });
    await tablet.request(barista(order.id, 'start_making', 'received'));
    await tablet.request(barista(order.id, 'mark_ready', 'being_made'));
    await advance(tablet, 10 * SEC);
    await phone.hasVersion(order.id, server.service.order(order.id)!.version);
    expect(phone.orders.get(order.id)!.readyConfirmed).toBe(true);
    expect(await sent()).toEqual([]);
    expect(setVapidDetails).not.toHaveBeenCalled();
  });
});

describe('push on', () => {
  it('uses the keys and publishes the public key', async () => {
    const { phone } = await setup(true);
    expect(setVapidDetails).toHaveBeenCalledWith(vapid.subject, vapid.publicKey, vapid.privateKey);
    expect(phone.messages[0]).toMatchObject({ pushPublicKey: vapid.publicKey });
    expect(await (await fetch(`${server.httpUrl}/push/public-key`)).json()).toEqual({
      publicKey: vapid.publicKey,
    });
  });

  it('refuses endpoints the server must not call, and keeps at most 5 subscriptions per order', async () => {
    const { tablet, order, subscribe } = await setup(true);
    for (const bad of ['http://127.0.0.1/x', 'https://192.168.0.9/x', 'https://localhost/x']) {
      const r = await subscribe(bad);
      expect(r).toMatchObject({ type: 'error', code: 'bad_message' });
    }
    for (let i = 1; i <= 7; i++) await subscribe(`https://push.example.com/sub/${i}`);
    await tablet.request(barista(order.id, 'start_making', 'received'));
    await tablet.request(barista(order.id, 'mark_ready', 'being_made'));
    await advance(tablet, 10 * SEC);
    await sent();
    expect(sendNotification.mock.calls.map((c) => c[0].endpoint).sort()).toEqual(
      [3, 4, 5, 6, 7].map((i) => `https://push.example.com/sub/${i}`),
    );
  });

  it('refuses a look-alike of a known push host, and accepts the known hosts (review 1 issue 13)', async () => {
    const { subscribe } = await setup(true);
    for (const bad of [
      'https://fcm.googleapis.com.evil.example/fcm/send/abc',
      'https://push.evil.example/send',
      'https://example.com.evil.net/send',
    ])
      expect(await subscribe(bad), bad).toMatchObject({ type: 'error', code: 'bad_message' });
    for (const good of [
      'https://fcm.googleapis.com/fcm/send/abc',
      'https://updates.push.services.mozilla.com/wpush/v2/abc',
      'https://web.push.apple.com/QGxyz',
    ])
      expect(await subscribe(good), good).toMatchObject({ ok: true });
  });

  it('a production server (no extra suffixes) refuses the test hosts', async () => {
    await server.stop();
    server = await startTestServer({ vapid, pushAllowedHostSuffixes: [] });
    const phone = track(await TestClient.connect(server.url, 'customer'));
    const placed = await placeOrder(phone);
    const sub = (endpoint: string) =>
      phone.request({
        type: 'push_subscribe',
        requestId: rid(),
        access: [placed.access],
        subscription: { endpoint, keys: { p256dh: 'p', auth: 'a' } },
      });
    expect(await sub('https://push.example.com/sub/1')).toMatchObject({ code: 'bad_message' });
    expect(await sub('https://fcm.googleapis.com/fcm/send/abc')).toMatchObject({ ok: true });
  });

  it('send-time recheck: a stored subscription whose host is no longer allowed is skipped, the allowed one is still sent to', async () => {
    const databasePath = tempDbPath();
    // First run: both hosts are allowed when the subscriptions are stored.
    server = await startTestServer({ vapid, databasePath });
    const phone = track(await TestClient.connect(server.url, 'customer'));
    const placed = await placeOrder(phone);
    for (const endpoint of [
      'https://push.example.com/sub/old',
      'https://push.example.invalid/sub/ok',
    ])
      expect(
        await phone.request({
          type: 'push_subscribe',
          requestId: rid(),
          access: [placed.access],
          subscription: { endpoint, keys: { p256dh: 'p', auth: 'a' } },
        }),
      ).toMatchObject({ ok: true });
    await server.stop();
    // Second run, same database: the allow-list changed (PUSH_ALLOWED_HOST_SUFFIXES), so
    // "example.com" is no longer allowed, but its stored subscription is still in the database.
    sendNotification.mockClear();
    server = await startTestServer({
      vapid,
      databasePath,
      pushAllowedHostSuffixes: ['example.invalid'],
    });
    const tablet = track(await TestClient.connect(server.url, 'barista'));
    await markUnavailable(tablet, { kind: 'menu_item', menuItemId: 'latte' });
    await server.push.idle();
    expect(sendNotification.mock.calls.map((c) => c[0].endpoint)).toEqual([
      'https://push.example.invalid/sub/ok',
    ]);
  });

  it('B3/S10: Ready only on ready confirmed; nothing for Start making or Mark ready itself', async () => {
    const { tablet, order, subscribe } = await setup(true);
    await subscribe();
    await tablet.request(barista(order.id, 'start_making', 'received'));
    await tablet.request(barista(order.id, 'mark_ready', 'being_made'));
    expect(await sent()).toEqual([]);
    await advance(tablet, 10 * SEC);
    expect(await sent()).toEqual(['Order 1 is ready. Pick it up at the counter.']);
    const [sub, payload, options] = sendNotification.mock.calls[0]!;
    expect(sub).toMatchObject({ endpoint: 'https://push.example.invalid/sub/1' });
    expect(JSON.parse(payload as string)).toEqual({
      key: 'push.ready',
      title: 'Order 1',
      body: 'Order 1 is ready. Pick it up at the counter.',
      orderId: order.id,
      orderNumber: 1,
      tag: `order-${order.id}`,
      renotify: true,
    });
    expect(options).toMatchObject({ urgency: 'high' });
  });

  it('B5 inside the window: no late Ready push', async () => {
    const { tablet, order, subscribe } = await setup(true);
    await subscribe();
    await tablet.request(barista(order.id, 'start_making', 'received'));
    await tablet.request(barista(order.id, 'mark_ready', 'being_made'));
    await tablet.request(barista(order.id, 'mark_picked_up', 'ready'));
    await advance(tablet, 20 * SEC);
    expect(await sent()).toEqual([]);
  });

  it('B8 item unavailable (one per item), S1 not last, then S1 last item: only the cancellation', async () => {
    const { tablet, subscribe } = await setup(true);
    await subscribe();
    await markUnavailable(tablet, { kind: 'option', optionId: 'oat' });
    expect(await sent()).toEqual(['Sorry, Latte is unavailable. Choose a swap or a refund.']);
    await advance(tablet, 5 * MIN);
    expect((await sent()).at(-1)).toBe("We've refunded $7.60 for Latte.");
    await markUnavailable(tablet, { kind: 'menu_item', menuItemId: 'almond_croissant' });
    await advance(tablet, 5 * MIN);
    expect((await sent()).slice(-2)).toEqual([
      'Sorry, Almond croissant is unavailable. Choose a swap or a refund.',
      'Order 1 was canceled: All items unavailable.',
    ]);
  });

  it('4.15: one tag per order for every kind, title "Order {n}", re-alert on replace', async () => {
    const { tablet, phone, order, subscribe } = await setup(true);
    await subscribe();
    await markUnavailable(tablet, { kind: 'option', optionId: 'oat' }); // push.item_unavailable
    await advance(tablet, 5 * MIN); // push.window_ended
    await markUnavailable(tablet, { kind: 'menu_item', menuItemId: 'almond_croissant' });
    await advance(tablet, 5 * MIN); // push.item_unavailable, push.window_ended_last
    await server.push.idle();
    const payloads = sendNotification.mock.calls.map(
      (c) => JSON.parse(c[1] as string) as Record<string, unknown>,
    );
    expect(payloads.map((p) => p.key)).toEqual([
      'push.item_unavailable',
      'push.window_ended',
      'push.item_unavailable',
      'push.window_ended_last',
    ]);
    for (const p of payloads)
      expect(p).toMatchObject({ title: 'Order 1', tag: pushTag(order.id), renotify: true });
    expect(pushTag(order.id)).toBe(`order-${order.id}`);
    void phone;
  });

  it('customer actions (cancel, refund the last item) send nothing', async () => {
    const { tablet, phone, access, order, subscribe } = await setup(true);
    await subscribe();
    await markUnavailable(tablet, { kind: 'option', optionId: 'oat' });
    await markUnavailable(tablet, { kind: 'menu_item', menuItemId: 'almond_croissant' });
    sendNotification.mockClear();
    for (const it of order.items)
      await phone.request(customer(access, { type: 'refund_item', itemId: it.id }));
    await phone.hasVersion(order.id, server.service.order(order.id)!.version);
    expect(phone.orders.get(order.id)!.status).toBe('cancelled');
    const other = await placeOrder(phone, {
      lines: [{ menuItemId: 'tea', optionIds: [], quantity: 1 }],
    });
    await phone.request(customer(other.access, { type: 'cancel' }));
    expect(await sent()).toEqual([]);
  });

  it('S3 Pickup overdue: once only', async () => {
    const { tablet, order, subscribe } = await setup(true);
    await subscribe();
    await tablet.request(barista(order.id, 'start_making', 'received'));
    await tablet.request(barista(order.id, 'mark_ready', 'being_made'));
    await advance(tablet, 16 * MIN);
    await advance(tablet, 10 * MIN);
    expect(await sent()).toEqual([
      'Order 1 is ready. Pick it up at the counter.',
      'Order 1 is waiting at the counter.',
    ]);
  });

  it('S4 closing sweep: one push per swept order with the customer reason label', async () => {
    const { tablet, phone, order, subscribe } = await setup(true);
    await subscribe();
    const ready = await placeOrder(phone, { customerFirstName: 'Alex' });
    await phone.request({
      type: 'push_subscribe',
      requestId: rid(),
      access: [ready.access],
      subscription: {
        endpoint: 'https://push.example.invalid/sub/2',
        keys: { p256dh: 'p', auth: 'a' },
      },
    });
    await tablet.request(barista(ready.order.id, 'start_making', 'received'));
    await tablet.request(barista(ready.order.id, 'mark_ready', 'being_made'));
    await advance(tablet, 20 * SEC);
    sendNotification.mockClear();
    await advance(tablet, 7 * 60 * MIN);
    const bodies = await sent();
    expect(bodies).toContain('Order 1 was canceled: Not made before closing.');
    expect(bodies).toContain('Order 2 was canceled: Not picked up.');
    expect(bodies.filter((b) => b.startsWith('Order 2 is waiting'))).toHaveLength(0);
    void order;
  });

  it('only the subscriptions for that order are used; a gone subscription (410) is removed', async () => {
    const { tablet, phone, order, subscribe } = await setup(true);
    await subscribe('https://push.example.invalid/gone');
    const other = await placeOrder(phone);
    await phone.request({
      type: 'push_subscribe',
      requestId: rid(),
      access: [other.access],
      subscription: {
        endpoint: 'https://push.example.invalid/other',
        keys: { p256dh: 'p', auth: 'a' },
      },
    });
    sendNotification.mockImplementationOnce(async () => {
      throw Object.assign(new Error('Gone'), { statusCode: 410 });
    });
    await markUnavailable(tablet, { kind: 'menu_item', menuItemId: 'almond_croissant' });
    await server.push.idle();
    const endpoints = sendNotification.mock.calls.map((c) => c[0].endpoint).sort();
    expect(endpoints).toEqual([
      'https://push.example.invalid/gone',
      'https://push.example.invalid/other',
    ]);
    sendNotification.mockClear();
    await tablet.request(barista(order.id, 'start_making', 'received'));
    await tablet.request(barista(order.id, 'mark_ready', 'being_made')).catch(() => null);
    await advance(tablet, 6 * MIN); // S1 on both orders
    const after = sendNotification.mock.calls.map((c) => c[0].endpoint);
    await server.push.idle();
    expect(after).not.toContain('https://push.example.invalid/gone');
  });

  it('a push failure never breaks the update', async () => {
    const { tablet, phone, order, subscribe } = await setup(true);
    await subscribe();
    sendNotification.mockImplementation(async () => {
      throw Object.assign(new Error('Server error'), { statusCode: 500 });
    });
    await markUnavailable(tablet, { kind: 'menu_item', menuItemId: 'latte' });
    await server.push.idle();
    await phone.hasVersion(order.id, server.service.order(order.id)!.version);
    expect(phone.orders.get(order.id)!.flags).toEqual(['swap_or_refund_needed']);
    expect(sendNotification).toHaveBeenCalled();
  });
});
