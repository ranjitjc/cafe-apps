/**
 * Unit tests: the connection's phases and timers (fake timers), the 60-second reminder, the
 * board stabiliser, configuration, and how unanswered actions are settled.
 */
import {
  defaultConfig,
  formatMoney,
  formatTime,
  PING_INTERVAL_MS,
  PONG_TIMEOUT_MS,
} from '@kirks/orders';
import { APP_LOCALE, CURRENCY } from './app/format.ts';
import { min, T0 } from '@kirks/orders/test-fixtures';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { applied } from './actions/actions.ts';
import { AlertsController } from './alerts/alerts.ts';
import { stabilise } from './board/stable.ts';
import { resolveSyncUrl, resolveTimeZone } from './config.ts';
import { TabletConnection } from './sync/connection.ts';
import {
  barista,
  customer,
  FakeSocket,
  FakeSound,
  memoryCueStorage,
  newOrder,
  snapshotMsg,
  updatedMsg,
  view,
} from './test/harness.tsx';

function connection(opts: { pauseAfterOfflineMs?: number } = {}) {
  const sockets: FakeSocket[] = [];
  const conn = new TabletConnection({
    url: 'ws://test.invalid/ws',
    clientId: 'tablet-test',
    createSocket: (url) => {
      const s = new FakeSocket(url);
      sockets.push(s);
      return s;
    },
    requestTimeoutMs: 1000,
    backOnlineMs: 6000,
    ...opts,
  });
  return { conn, sockets, last: () => sockets[sockets.length - 1]! };
}

describe('TabletConnection', () => {
  beforeEach(() => vi.useFakeTimers({ now: T0 }));
  afterEach(() => vi.useRealTimers());

  it('loading → first_load_offline → online, with no back-online message on the first load', () => {
    const { conn, last } = connection();
    conn.start();
    expect(conn.getState().phase).toBe('loading');
    last().drop();
    expect(conn.getState().phase).toBe('first_load_offline');
    vi.advanceTimersByTime(600);
    last().open();
    last().receive(snapshotMsg([], { paused: true }));
    expect(conn.getState()).toMatchObject({ phase: 'online', loaded: true, backOnline: null });
  });

  it('offline after a load; Reconnecting… once retrying; paused line after 2 min by its own count', () => {
    const { conn, last, sockets } = connection();
    conn.start();
    last().open();
    last().receive(snapshotMsg([]));
    last().drop();
    expect(conn.getState()).toMatchObject({
      phase: 'offline',
      attempting: false,
      pausedLine: false,
    });
    vi.advanceTimersByTime(600);
    expect(sockets).toHaveLength(2);
    expect(conn.getState().attempting).toBe(true);
    last().drop(); // the retry fails: still "Reconnecting…" (no flicker)
    expect(conn.getState().attempting).toBe(true);
    vi.advanceTimersByTime(min(2));
    expect(conn.getState().pausedLine).toBe(true);
    // Connected again: refreshing; the paused line stays until the snapshot.
    const s = last();
    s.open();
    expect(conn.getState()).toMatchObject({ phase: 'refreshing', pausedLine: true });
    s.receive(snapshotMsg([], { paused: false }));
    expect(conn.getState()).toMatchObject({
      phase: 'online',
      pausedLine: false,
      backOnline: 'plain',
    });
    vi.advanceTimersByTime(6000);
    expect(conn.getState().backOnline).toBeNull();
  });

  it('no pong in time means offline', () => {
    const { conn, last } = connection();
    conn.start();
    last().open();
    last().receive(snapshotMsg([]));
    vi.advanceTimersByTime(PING_INTERVAL_MS);
    expect(last().last('ping')).toBeDefined();
    vi.advanceTimersByTime(PONG_TIMEOUT_MS);
    expect(conn.getState().phase).toBe('offline');
    expect(last().closedByClient).toBe(true);
  });

  it('a pong keeps the connection and updates the clock offset', () => {
    const { conn, last } = connection();
    conn.start();
    last().open();
    last().receive(snapshotMsg([]));
    vi.advanceTimersByTime(PING_INTERVAL_MS);
    last().receive({ type: 'pong', at: 1, serverTime: new Date(+T0 + min(30)).toISOString() });
    vi.advanceTimersByTime(PONG_TIMEOUT_MS);
    expect(conn.getState().phase).toBe('online');
    expect(Math.round(conn.getState().offsetMs / 60000)).toBe(30);
  });

  it('ignores an order update that is not newer than the one held', () => {
    const { conn, last } = connection();
    conn.start();
    last().open();
    const o = newOrder({ number: 1 });
    const started = barista(o, 'start_making').order;
    last().receive(snapshotMsg([view(started)]));
    last().receive(updatedMsg(view(o)));
    expect(conn.getState().orders[o.id]!.status).toBe('being_made');
  });

  it('never sends a request while offline or refreshing, and times out without a reply', async () => {
    const { conn, last } = connection();
    conn.start();
    expect(await conn.request({ type: 'acknowledge', orderId: 'x', changeIds: ['c'] })).toEqual({
      kind: 'offline',
    });
    last().open(); // refreshing-like: connected, no snapshot yet
    expect(await conn.request({ type: 'acknowledge', orderId: 'x', changeIds: ['c'] })).toEqual({
      kind: 'offline',
    });
    last().receive(snapshotMsg([]));
    const p = conn.request({ type: 'acknowledge', orderId: 'x', changeIds: ['c'] });
    vi.advanceTimersByTime(1000);
    expect(await p).toEqual({ kind: 'timeout' });
  });

  it('a drop settles waiting requests as dropped', async () => {
    const { conn, last } = connection();
    conn.start();
    last().open();
    last().receive(snapshotMsg([]));
    const p = conn.request({ type: 'acknowledge', orderId: 'x', changeIds: ['c'] });
    last().drop();
    expect(await p).toEqual({ kind: 'dropped' });
  });
});

describe('60-second reminder (§2.5 rule 3)', () => {
  beforeEach(() => vi.useFakeTimers({ now: T0 }));
  afterEach(() => vi.useRealTimers());

  it('repeats the change sound every 60 s while a change waits, and stops after Got it', () => {
    const sound = new FakeSound('on');
    const alerts = new AlertsController({
      storage: memoryCueStorage(),
      sound,
      timeZone: 'UTC',
      formatTime: (iso) => iso,
      announce: () => {},
    });
    const o = newOrder({ number: 45 });
    alerts.handleSnapshot({ prev: null, orders: [view(o)], kind: 'first', serverNow: +T0 });
    const c = customer(o, { type: 'cancel' });
    const orders = [view(c.order)];
    alerts.handleOrder(
      { prev: view(o), order: view(c.order), events: c.events, serverNow: +T0 },
      orders,
    );
    expect(sound.played).toEqual(['change']);
    vi.advanceTimersByTime(60_000);
    vi.advanceTimersByTime(60_000);
    expect(sound.played).toEqual(['change', 'change', 'change']);
    const acked = { ...c.order, changesToCheck: [], version: c.order.version + 1 };
    alerts.handleOrder({ prev: view(c.order), order: view(acked), events: [], serverNow: +T0 }, [
      view(acked),
    ]);
    vi.advanceTimersByTime(120_000);
    expect(sound.played).toHaveLength(3);
    alerts.dispose();
  });
});

describe('stabilise (nothing moves under a finger)', () => {
  it('returns the sort when nothing is held', () => {
    expect(stabilise(['a', 'b'], ['b', 'a'], new Set())).toEqual(['b', 'a']);
  });
  it('keeps a held order in its place while others re-sort and arrive', () => {
    expect(stabilise(['a', 'b', 'c'], ['n', 'a', 'c', 'b'], new Set(['b']))).toEqual([
      'n',
      'b',
      'a',
      'c',
    ]);
  });
  it('a held order new to the group takes its sorted place', () => {
    expect(stabilise(['a'], ['x', 'a'], new Set(['x']))).toEqual(['x', 'a']);
  });
});

describe('config', () => {
  it('uses the page host when the configured server is localhost but the app is opened over the LAN', () => {
    expect(
      resolveSyncUrl('ws://localhost:8787/ws', { hostname: '192.168.1.20', protocol: 'http:' }),
    ).toBe('ws://192.168.1.20:8787/ws');
    expect(
      resolveSyncUrl('ws://localhost:8787/ws', { hostname: 'localhost', protocol: 'http:' }),
    ).toBe('ws://localhost:8787/ws');
    expect(resolveSyncUrl(undefined, { hostname: 'tablet.local', protocol: 'http:' })).toBe(
      'ws://tablet.local:8787/ws',
    );
  });
  it('falls back to the server default for a time zone that is not an IANA name', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(resolveTimeZone('United States/New_York')).toBe(defaultConfig.timeZone);
    expect(resolveTimeZone('Europe/London')).toBe('Europe/London');
    expect(resolveTimeZone(undefined)).toBe(defaultConfig.timeZone);
    warn.mockRestore();
  });
});

describe('applied (requests whose reply never came, OC-34)', () => {
  it('reads the order to decide', () => {
    const o = newOrder({ number: 1 });
    const started = barista(o, 'start_making').order;
    expect(applied('start_making', view(o), view(started))).toBe(true);
    expect(applied('start_making', view(o), view(o))).toBe(false);
    expect(applied('undo', view(started), view(o))).toBe(true);
    const c = customer(o, { type: 'cancel' }).order;
    expect(applied('acknowledge', view(c), view(c))).toBe(false);
    expect(applied('acknowledge', view(c), view({ ...c, changesToCheck: [] }))).toBe(true);
  });
});

describe('TabletConnection: refused reconnects', () => {
  beforeEach(() => vi.useFakeTimers({ now: T0 }));
  afterEach(() => vi.useRealTimers());

  it('a reconnect dropped before its snapshot keeps "Reconnecting…" and the offline count', () => {
    const { conn, last } = connection();
    conn.start();
    last().open();
    last().receive(snapshotMsg([]));
    last().drop();
    vi.advanceTimersByTime(600);
    last().open(); // connected again (refreshing)...
    expect(conn.getState().phase).toBe('refreshing');
    last().drop(); // ...then refused before the snapshot (dev panel 4001)
    expect(conn.getState()).toMatchObject({ phase: 'offline', attempting: true });
    vi.advanceTimersByTime(min(2));
    expect(conn.getState().pausedLine).toBe(true);
  });
});

describe('US English formats (tablet flow rev 2026-12-07a and 2026-12-07b)', () => {
  it('money: en-US and USD, "$" before the number, never "US$"', () => {
    const money = (pence: number) => formatMoney(pence, { currency: CURRENCY, locale: APP_LOCALE });
    expect(money(1080)).toBe('$10.80');
    expect(money(50)).toBe('$0.50');
    expect(money(102000)).toBe('$1,020.00');
  });

  it('clock times: en-US 12-hour with AM/PM, whatever the device prefers', () => {
    const t = formatTime('2026-12-05T14:30:00.000Z', { timeZone: 'UTC', locale: APP_LOCALE });
    expect(t).toMatch(/^0?2:30\sPM$/);
  });
});
