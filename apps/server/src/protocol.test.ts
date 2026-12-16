/**
 * Protocol tests against a real server: validation, hello and snapshots, roles, who sees what,
 * duplicate requests and the HTTP endpoints. Every message a client receives is checked against
 * the server-message schema (TestClient.invalid must stay empty).
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { PROTOCOL_VERSION, SYNC_PATH } from '@levelbrew/orders';
import type { RunningServer } from './server.ts';
import {
  barista,
  checkoutMsg,
  customer,
  placeOrder,
  rid,
  startTestServer,
  TestClient,
} from './test/harness.ts';

let server: RunningServer;
let clients: TestClient[];
const track = (c: TestClient) => (clients.push(c), c);

beforeEach(async () => {
  server = await startTestServer();
  clients = [];
});
afterEach(async () => {
  for (const c of clients) expect(c.invalid).toEqual([]);
  await Promise.all(clients.map((c) => c.close()));
  await server.stop();
});

describe('validation', () => {
  it('answers non-JSON, unknown and malformed messages with error bad_message', async () => {
    const c = track(await TestClient.open(server.url, 'barista'));
    let e = c.next((m) => m.type === 'error');
    c.sendRaw('not json');
    expect(await e).toMatchObject({ type: 'error', code: 'bad_message' });
    e = c.next((m) => m.type === 'error');
    c.send({ type: 'nope' });
    expect(await e).toMatchObject({ code: 'bad_message' });
    const reply = await c.request({
      type: 'barista_action',
      requestId: 'r-bad',
      orderId: 'x',
      // @ts-expect-error not an action
      action: 'cancel',
      expectedStatus: 'received',
    });
    expect(reply).toMatchObject({ type: 'error', code: 'bad_message', requestId: 'r-bad' });
  });

  it('refuses a wrong protocol version with protocol_mismatch', async () => {
    const c = track(await TestClient.open(server.url, 'customer'));
    const e = c.next((m) => m.type === 'error');
    c.send({ type: 'hello', protocol: PROTOCOL_VERSION + 1, role: 'customer', clientId: 'x' });
    expect(await e).toMatchObject({ code: 'protocol_mismatch' });
  });

  it('needs hello before anything but ping', async () => {
    const c = track(await TestClient.open(server.url, 'barista'));
    const pong = c.next((m) => m.type === 'pong');
    c.send({ type: 'ping', at: 123 });
    expect(await pong).toMatchObject({ type: 'pong', at: 123 });
    expect(await c.request(barista('o', 'start_making', 'received'))).toMatchObject({
      type: 'error',
      code: 'bad_message',
    });
  });

  it('keeps each role to its own messages', async () => {
    const phone = track(await TestClient.connect(server.url, 'customer'));
    const tablet = track(await TestClient.connect(server.url, 'barista'));
    expect(await phone.request(barista('o', 'start_making', 'received'))).toMatchObject({
      type: 'error',
      code: 'not_allowed',
    });
    expect(await tablet.request(checkoutMsg())).toMatchObject({
      type: 'error',
      code: 'not_allowed',
    });
  });

  it('closes other paths and serves the two HTTP endpoints', async () => {
    const health = await (await fetch(`${server.httpUrl}/health`)).json();
    expect(health).toMatchObject({ ok: true, protocol: PROTOCOL_VERSION, push: false });
    expect(await (await fetch(`${server.httpUrl}/push/public-key`)).json()).toEqual({
      publicKey: null,
    });
    expect((await fetch(`${server.httpUrl}/nope`)).status).toBe(404);
    await expect(
      TestClient.open(server.url.replace(SYNC_PATH, '/other'), 'barista'),
    ).rejects.toThrow();
  });
});

describe('snapshots and who sees what', () => {
  it('sends a full snapshot on hello with the menu, ordering state and server time', async () => {
    const tablet = track(await TestClient.open(server.url, 'barista'));
    const snap = await tablet.hello();
    expect(snap).toMatchObject({
      type: 'snapshot',
      protocol: PROTOCOL_VERSION,
      orders: [],
      pushPublicKey: null,
      devTools: true,
      // The cafe time zone (Phase 5, optional field on protocol 1): apps don't need .env for it.
      timeZone: 'UTC',
    });
    if (snap.type !== 'snapshot') throw new Error();
    expect(Date.parse(snap.serverTime) - Date.parse('2026-12-05T10:00:00.000Z')).toBeLessThan(5000);
    expect(snap.menu.items.map((i) => i.name)).toContain('Grilled ham and cheese');
    expect(snap.ordering).toMatchObject({ open: true, paused: false });
  });

  it("the snapshot carries the cafe's configured time zone", async () => {
    const ny = await startTestServer({ orders: { timeZone: 'America/New_York' } });
    try {
      const phone = await TestClient.open(ny.url, 'customer');
      const snap = await phone.hello();
      expect(snap).toMatchObject({ type: 'snapshot', timeZone: 'America/New_York' });
      await phone.close();
    } finally {
      await ny.stop();
    }
  });

  it('tablet sees every order; a phone sees only the orders it has access to', async () => {
    const tablet = track(await TestClient.connect(server.url, 'barista'));
    const sam = track(await TestClient.connect(server.url, 'customer'));
    const alex = track(await TestClient.connect(server.url, 'customer'));
    const a = await placeOrder(sam);
    const b = await placeOrder(alex, { customerFirstName: 'Alex' });
    await tablet.hasVersion(b.order.id, 1);
    expect([...tablet.orders.keys()].sort()).toEqual([a.order.id, b.order.id].sort());
    expect(a.order.orderNumber).toBe(1);
    expect(b.order.orderNumber).toBe(2);

    await tablet.request(barista(b.order.id, 'start_making', 'received'));
    await alex.hasVersion(b.order.id, 2);
    expect(sam.all('order_updated').some((m) => m.order.id === b.order.id)).toBe(false);
    expect(sam.orders.has(b.order.id)).toBe(false);

    // A phone can't act on, or watch, someone else's order without the token.
    const wrong = { orderId: b.order.id, token: a.access.token };
    expect(await sam.request(customer(wrong, { type: 'cancel' }))).toMatchObject({
      ok: false,
      refusal: { kind: 'not_found' },
    });
    const err = sam.next((m) => m.type === 'error');
    sam.send({ type: 'watch_order', access: wrong });
    expect(await err).toMatchObject({ code: 'not_allowed' });
  });

  it('customer copies never carry tablet-only data', async () => {
    const tablet = track(await TestClient.connect(server.url, 'barista'));
    const phone = track(await TestClient.connect(server.url, 'customer'));
    const { access, order } = await placeOrder(phone, {
      pickup: { kind: 'scheduled', time: '2026-12-05T12:00:00.000Z' },
    });
    expect(order.startBy).toBeNull();
    const t = await tablet.hasVersion(order.id, 1);
    expect(t.startBy).toBe('2026-12-05T11:50:00.000Z');
    await phone.request(customer(access, { type: 'cancel' }));
    const tv = await tablet.hasVersion(order.id, 3);
    expect(tv.changesToCheck).toHaveLength(1);
    const pv = await phone.hasVersion(order.id, 3);
    expect(pv.changesToCheck).toEqual([]);
  });

  it('watch_order adds an order to a phone connection and sends it', async () => {
    const phone = track(await TestClient.connect(server.url, 'customer'));
    const { access, order } = await placeOrder(phone);
    const other = track(await TestClient.connect(server.url, 'customer'));
    const upd = other.next((m) => m.type === 'order_updated');
    other.send({ type: 'watch_order', access });
    expect(await upd).toMatchObject({ order: { id: order.id, changesToCheck: [] }, events: [] });
  });

  it('every reply and update carries serverTime, and seq goes up', async () => {
    const tablet = track(await TestClient.connect(server.url, 'barista'));
    const phone = track(await TestClient.connect(server.url, 'customer'));
    const { order } = await placeOrder(phone);
    await tablet.request(barista(order.id, 'start_making', 'received'));
    await tablet.request(barista(order.id, 'undo_start_making', 'being_made'));
    const seqs = tablet.all('order_updated').map((m) => m.seq);
    expect(seqs.length).toBeGreaterThanOrEqual(3);
    expect([...seqs].sort((x, y) => x - y)).toEqual(seqs);
    expect(new Set(seqs).size).toBe(seqs.length);
    for (const m of tablet.messages)
      if ('serverTime' in m) expect(Date.parse(m.serverTime)).not.toBeNaN();
  });
});

describe('duplicate requests', () => {
  it('a repeated requestId gets the same reply and is applied once', async () => {
    const tablet = track(await TestClient.connect(server.url, 'barista'));
    const phone = track(await TestClient.connect(server.url, 'customer'));
    const { order } = await placeOrder(phone);
    const msg = barista(order.id, 'start_making', 'received');
    const first = await tablet.request(msg);
    const second = await tablet.request(msg);
    expect(second).toEqual(first);
    expect(server.service.order(order.id)!.version).toBe(2);
    expect(tablet.all('order_updated').filter((m) => m.order.id === order.id)).toHaveLength(2);
  });

  it('the same requestId from another client is a different request', async () => {
    const tablet = track(await TestClient.connect(server.url, 'barista'));
    const tablet2 = track(await TestClient.connect(server.url, 'barista'));
    const phone = track(await TestClient.connect(server.url, 'customer'));
    const { order } = await placeOrder(phone);
    const requestId = rid();
    const a = await tablet.request({ ...barista(order.id, 'start_making', 'received'), requestId });
    const b = await tablet2.request({
      ...barista(order.id, 'start_making', 'received'),
      requestId,
    });
    expect(a).toMatchObject({ ok: true });
    expect(b).toMatchObject({ ok: false, refusal: { kind: 'duplicate' } });
  });
});

describe('WebSocket origin check (review issue 1)', () => {
  let originServer: RunningServer;
  beforeEach(async () => {
    originServer = await startTestServer({ allowedOrigins: ['http://192.168.1.20:5173'] });
  });
  afterEach(async () => {
    await originServer.stop();
  });

  const tryOrigin = async (origin: string | undefined) => {
    try {
      const c = await TestClient.connect(originServer.url, 'customer', { origin });
      await c.close();
      return 'accepted';
    } catch (e) {
      return (e as Error).message;
    }
  };

  it('accepts localhost and 127.0.0.1 on any port, http or https', async () => {
    for (const o of [
      'http://localhost:5173',
      'http://localhost:5174',
      'http://127.0.0.1:5173',
      'https://localhost:8443',
      'https://127.0.0.1:3000',
    ])
      expect(await tryOrigin(o), o).toBe('accepted');
  });

  it('accepts an origin on the ALLOWED_ORIGINS list', async () => {
    expect(await tryOrigin('http://192.168.1.20:5173')).toBe('accepted');
  });

  it('refuses any other browser origin with 403', async () => {
    for (const o of [
      'https://evil.example',
      'http://192.168.1.21:5173',
      'http://192.168.1.20:5174',
      'https://192.168.1.20:5173',
      'http://localhost.evil.example',
      'http://evil.example:5173',
      'null',
    ])
      expect(await tryOrigin(o), o).toMatch(/403/);
    expect(originServer.connections()).toBe(0);
  });

  it('accepts a client that sends no Origin (not a browser: tests, e2e, QA)', async () => {
    expect(await tryOrigin(undefined)).toBe('accepted');
  });
});
