/**
 * The sync client against a fake socket (build notes §9.3): hello with a stable clientId and the
 * saved accesses, snapshot on every connect, version ordering, requests settled by requestId
 * (including `error`), close codes 1001 / 4000 / 4001 as normal drops with reconnectDelay, the
 * offline, reconnecting and unreachable states, ping and pong.
 */
import { PING_INTERVAL_MS, PONG_TIMEOUT_MS, type ServerMessage } from '@levelbrew/orders';
import { T0, testMenu } from '@levelbrew/orders/test-fixtures';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { clientId, KEYS } from '../lib/storage.ts';
import { FakeSocket, barista, openOrdering, order42, view } from '../test/harness.tsx';
import {
  ConnectionLostError,
  NotConnectedError,
  SyncClient,
  type SyncEvent,
} from './SyncClient.ts';

let sockets: FakeSocket[];
let online: boolean;
let events: SyncEvent[];

function make(random = () => 0.5) {
  const c = new SyncClient({
    url: 'ws://x.invalid/ws',
    clientId: 'client-abc',
    getAccesses: () => [{ orderId: 'order-1', token: 'token-0123456789abcdef' }],
    createSocket: (url) => {
      const s = new FakeSocket(url);
      sockets.push(s);
      return s;
    },
    isOnline: () => online,
    random,
  });
  c.onEvent((e) => events.push(e));
  return c;
}

const last = () => sockets[sockets.length - 1]!;

function snapshot(over: Partial<Extract<ServerMessage, { type: 'snapshot' }>> = {}): ServerMessage {
  return {
    type: 'snapshot',
    protocol: 1,
    seq: 1,
    serverTime: new Date(Date.now() + 60_000).toISOString(),
    orders: [view(order42())],
    menu: testMenu(),
    ordering: openOrdering(),
    pushPublicKey: 'vapid-public',
    devTools: true,
    ...over,
  };
}

function connect(c: SyncClient, snap = snapshot()) {
  last().accept();
  last().receive(snap);
  return c;
}

beforeEach(() => {
  vi.useFakeTimers({ now: T0 });
  sockets = [];
  online = true;
  events = [];
});
afterEach(() => vi.useRealTimers());

describe('SyncClient', () => {
  it('clientId is stable per browser (localStorage)', () => {
    const a = clientId();
    expect(clientId()).toBe(a);
    expect(localStorage.getItem(KEYS.clientId)).toBe(a);
  });

  it('sends hello first with protocol, role, clientId and the saved accesses; the snapshot replaces all state', () => {
    const c = make();
    c.start();
    expect(c.getState().status).toBe('connecting');
    last().accept();
    expect(last().sent[0]).toEqual({
      type: 'hello',
      protocol: 1,
      role: 'customer',
      clientId: 'client-abc',
      orders: [{ orderId: 'order-1', token: 'token-0123456789abcdef' }],
    });
    last().receive(snapshot());
    const s = c.getState();
    expect(s).toMatchObject({
      status: 'online',
      loaded: true,
      pushPublicKey: 'vapid-public',
      devTools: true,
    });
    expect(Object.keys(s.orders)).toEqual(['order-1']);
    expect(s.helloAccessIds).toEqual(['order-1']);
    // Clock offset from serverTime (§4 Clock).
    expect(c.now() - Date.now()).toBe(60_000);
  });

  it('applies order_updated only when version is higher (seq is ignored)', () => {
    const c = make();
    c.start();
    connect(c);
    const o = order42();
    const made = barista(o, 'start_making');
    last().receive({
      type: 'order_updated',
      seq: 99,
      serverTime: new Date().toISOString(),
      order: view(made.order),
      events: [],
    });
    expect(c.getState().orders['order-1']!.status).toBe('being_made');
    // An older version arriving later (lower version, higher seq) is ignored.
    last().receive({
      type: 'order_updated',
      seq: 100,
      serverTime: new Date().toISOString(),
      order: view(o),
      events: [],
    });
    expect(c.getState().orders['order-1']!.status).toBe('being_made');
  });

  it('settles each request by requestId, including error replies; other ids are ignored', async () => {
    const c = make();
    c.start();
    connect(c);
    const a = c.request({ type: 'dev', requestId: 'r-1', action: { type: 'fail_next_payment' } });
    const b = c.request({ type: 'checkout_status', requestId: 'r-2', checkoutKey: 'k-1' });
    last().receive({ type: 'result', requestId: 'zzz', ok: true });
    last().receive({
      type: 'error',
      code: 'not_allowed',
      message: 'Dev tools are off',
      requestId: 'r-1',
    });
    last().receive({
      type: 'checkout_result',
      requestId: 'r-2',
      checkoutKey: 'k-1',
      outcome: { kind: 'unknown' },
    });
    await expect(a).resolves.toMatchObject({ type: 'error', code: 'not_allowed' });
    await expect(b).resolves.toMatchObject({
      type: 'checkout_result',
      outcome: { kind: 'unknown' },
    });
  });

  it('a request before the snapshot is refused (nothing is queued while offline)', async () => {
    const c = make();
    c.start();
    await expect(
      c.request({ type: 'dev', requestId: 'r', action: { type: 'reset_clock' } }),
    ).rejects.toBeInstanceOf(NotConnectedError);
  });

  it.each([1001, 4000, 4001, 1006])(
    'close code %i: pending requests reject with ConnectionLostError; offline; reconnect after reconnectDelay',
    async (code) => {
      const c = make(() => 0.5);
      c.start();
      connect(c);
      const p = c.request({ type: 'dev', requestId: 'r-1', action: { type: 'reset_clock' } });
      last().serverClose(code);
      await expect(p).rejects.toBeInstanceOf(ConnectionLostError);
      expect(c.getState().status).toBe('offline');
      expect(sockets).toHaveLength(1);
      // reconnectDelay(0, 0.5) = 250 ms.
      vi.advanceTimersByTime(249);
      expect(sockets).toHaveLength(1);
      vi.advanceTimersByTime(1);
      expect(sockets).toHaveLength(2);
      expect(c.getState().status).toBe('reconnecting');
      connect(c);
      expect(c.getState().status).toBe('online');
      expect(
        events
          .filter((e) => e.type === 'snapshot')
          .map((e) => (e as { reconnect: boolean }).reconnect),
      ).toEqual([false, true]);
    },
  );

  it('backs off on repeated failures, and turns unreachable after three attempts that never got a snapshot', () => {
    const c = make(() => 1);
    c.start();
    connect(c);
    last().serverClose(1006);
    const delays = [500, 1000, 2000];
    for (const d of delays) {
      vi.advanceTimersByTime(d);
      last().serverClose(4001);
    }
    expect(c.getState().status).toBe('unreachable');
    vi.advanceTimersByTime(4000);
    connect(c);
    expect(c.getState().status).toBe('online');
  });

  it('offline (no network) does not retry until the browser says online; first load offline is reported', () => {
    online = false;
    const c = make();
    c.start();
    expect(sockets).toHaveLength(0);
    expect(c.getState().firstLoadError).toBe('offline');
    online = true;
    window.dispatchEvent(new Event('online'));
    expect(sockets).toHaveLength(1);
    connect(c);
    expect(c.getState().firstLoadError).toBeNull();
    c.stop();
  });

  it('no pong within the timeout drops the socket', () => {
    const c = make();
    c.start();
    last().autoPong = false;
    connect(c);
    vi.advanceTimersByTime(PING_INTERVAL_MS);
    expect(last().sent.at(-1)).toMatchObject({ type: 'ping' });
    vi.advanceTimersByTime(PONG_TIMEOUT_MS);
    expect(c.getState().status).not.toBe('online');
    c.stop();
  });

  it('a connect that never reaches a snapshot times out', () => {
    const c = make();
    c.start();
    last().accept();
    vi.advanceTimersByTime(8000);
    expect(last().closed).toBe(true);
    expect(c.getState().firstLoadError).toBe('server');
    c.stop();
  });

  it('watch_order for an order saved after the hello; a wrong token reports watch_failed', () => {
    const c = make();
    c.start();
    connect(c, snapshot({ orders: [] }));
    c.watch({ orderId: 'order-9', token: 'token-9999999999999999' });
    expect(last().sent.at(-1)).toEqual({
      type: 'watch_order',
      access: { orderId: 'order-9', token: 'token-9999999999999999' },
    });
    last().receive({ type: 'error', code: 'not_allowed', message: 'No access' });
    expect(events.at(-1)).toEqual({ type: 'watch_failed', orderId: 'order-9' });
    c.stop();
  });

  it('dev "go offline (this phone)" simulates a lost network and comes back on demand', () => {
    const c = make();
    c.start();
    connect(c);
    c.setSimulatedOffline(true);
    expect(c.getState().status).toBe('offline');
    vi.advanceTimersByTime(60_000);
    expect(sockets).toHaveLength(1);
    c.setSimulatedOffline(false);
    expect(sockets).toHaveLength(2);
    c.stop();
  });

  it("keeps the snapshot's cafe time zone (build notes §11.1); absent, it stays null", () => {
    const c = make();
    c.start();
    connect(c, snapshot({ timeZone: 'America/New_York' }));
    expect(c.getState().timeZone).toBe('America/New_York');
    c.stop();
    const d = make();
    d.start();
    connect(d);
    expect(d.getState().timeZone).toBeNull();
    d.stop();
  });

  it('fetchOrder (P6-28): sends watch_order even when already watching; resolves with the order, or not_found', async () => {
    const c = make();
    c.start();
    connect(c);
    const access = { orderId: 'order-1', token: 'token-0123456789abcdef' };
    const p = c.fetchOrder(access);
    expect(last().sent.at(-1)).toEqual({ type: 'watch_order', access });
    const made = barista(order42(), 'start_making');
    last().receive({
      type: 'order_updated',
      seq: 2,
      serverTime: new Date().toISOString(),
      order: view(made.order),
      events: [],
    });
    await expect(p).resolves.toEqual({ kind: 'order', order: view(made.order) });
    // Same version again: resolves with what it holds.
    const again = c.fetchOrder(access);
    last().receive({
      type: 'order_updated',
      seq: 3,
      serverTime: new Date().toISOString(),
      order: view(made.order),
      events: [],
    });
    await expect(again).resolves.toMatchObject({ kind: 'order' });
    const gone = c.fetchOrder(access);
    last().receive({ type: 'error', code: 'not_allowed', message: 'No access' });
    await expect(gone).resolves.toEqual({ kind: 'not_found' });
    c.stop();
  });

  it('fetchOrder rejects with ConnectionLostError when the socket drops first, and NotConnectedError when offline', async () => {
    const c = make();
    c.start();
    connect(c);
    const p = c.fetchOrder({ orderId: 'order-1', token: 'token-0123456789abcdef' });
    last().serverClose(1006);
    await expect(p).rejects.toBeInstanceOf(ConnectionLostError);
    await expect(
      c.fetchOrder({ orderId: 'order-1', token: 'token-0123456789abcdef' }),
    ).rejects.toBeInstanceOf(NotConnectedError);
    c.stop();
  });
});
