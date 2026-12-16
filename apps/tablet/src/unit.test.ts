/**
 * Unit tests: the connection's phases and timers (fake timers), the cafe time zone from the
 * snapshot, the 60-second reminder, the order sounds (a fake Web Audio context), the board
 * stabiliser, configuration, and how unanswered actions are settled.
 */
import {
  defaultConfig,
  formatMoney,
  formatTime,
  PING_INTERVAL_MS,
  PONG_TIMEOUT_MS,
  TIME_SPACE,
} from '@levelbrew/orders';
import { min, T0 } from '@levelbrew/orders/test-fixtures';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { applied } from './actions/actions.ts';
import { AlertsController } from './alerts/alerts.ts';
import { stabilise } from './board/stable.ts';
import { createPasscodeApi, PasscodeError } from './passcode/api.ts';
import { newId, resolveSyncUrl, stableClientId } from './config.ts';
import {
  ATTACK_S,
  BETWEEN_SOUNDS_S,
  SOUNDS,
  soundLength,
  WebAudioSoundPlayer,
  type AudioContextLike,
} from './device/sound.ts';
import type { Note } from './test/harness.tsx';
import { TabletConnection } from './sync/connection.ts';
import {
  barista,
  customer,
  FakeAudioContext,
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

  it("the cafe's time zone comes from the snapshot (the shared default until then)", () => {
    const { conn, last } = connection();
    expect(conn.timeZone()).toBe(defaultConfig.timeZone);
    expect(defaultConfig.timeZone).toBe('America/New_York');
    conn.start();
    last().open();
    last().receive(snapshotMsg([], { timeZone: 'America/Chicago' }));
    expect(conn.getState().timeZone).toBe('America/Chicago');
    expect(conn.timeZone()).toBe('America/Chicago');
    // A snapshot without one (an older server) keeps the zone already known.
    last().receive(snapshotMsg([], { timeZone: null }));
    expect(conn.timeZone()).toBe('America/Chicago');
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
      timeZone: () => 'UTC',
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

  it('restarts from the last B: a new change resets the 60 s; B plays before A when both are due', () => {
    const sound = new FakeSound('on');
    const alerts = new AlertsController({
      storage: memoryCueStorage(),
      sound,
      timeZone: () => 'UTC',
      formatTime: (iso) => iso,
      announce: () => {},
    });
    const a = newOrder({ number: 45 });
    const b = newOrder({ number: 46 });
    alerts.handleSnapshot({
      prev: null,
      orders: [view(a), view(b)],
      kind: 'first',
      serverNow: +T0,
    });
    const ca = customer(a, { type: 'cancel' });
    alerts.handleOrder(
      { prev: view(a), order: view(ca.order), events: ca.events, serverNow: +T0 },
      [view(ca.order), view(b)],
    );
    expect(sound.played).toEqual(['change']);
    vi.advanceTimersByTime(40_000);
    const cb = customer(b, { type: 'cancel' });
    alerts.handleOrder(
      { prev: view(b), order: view(cb.order), events: cb.events, serverNow: +T0 },
      [view(ca.order), view(cb.order)],
    );
    expect(sound.played).toEqual(['change', 'change']);
    // 60 s after the first B the reminder doesn't play: it restarted from the second B.
    vi.advanceTimersByTime(20_000);
    expect(sound.played).toHaveLength(2);
    vi.advanceTimersByTime(40_000);
    expect(sound.played).toHaveLength(3);
    // A reconnect snapshot with a new change and a new arrival: B, then A.
    sound.played = [];
    const c = newOrder({ number: 47 });
    const prev = { [a.id]: view(ca.order), [b.id]: view(cb.order) };
    const d = customer(newOrder({ id: 'order-x', number: 48 }), { type: 'cancel' }).order;
    alerts.handleSnapshot({
      prev,
      orders: [view(ca.order), view(cb.order), view(c), view(d)],
      kind: 'reconnect',
      serverNow: +T0,
    });
    expect(sound.played).toEqual(['change', 'arrival']);
    alerts.dispose();
  });
});

/* ---------------------------------------------------------------------------------------- */
/* Order sounds through a fake Web Audio context (patterns.md §12.1)                         */
/* ---------------------------------------------------------------------------------------- */

function unlockedPlayer() {
  const player = new WebAudioSoundPlayer(FakeAudioContext as unknown as new () => AudioContextLike);
  player.unlock();
  const ctx = FakeAudioContext.last!;
  ctx.state = 'running';
  return { player, ctx };
}

const close = (a: number, b: number) => Math.abs(a - b) < 1e-9;

describe('order sounds (patterns.md §12.1, placeholder until the rebrand)', () => {
  it('Sound A: sine, 660 Hz 180 ms, 20 ms gap, 990 Hz 280 ms; peak 0.4; 15 ms attack, exponential fall', () => {
    const { player, ctx } = unlockedPlayer();
    player.play('arrival');
    expect(ctx.notes.map((n) => [n.type, n.freq])).toEqual([
      ['sine', 660],
      ['sine', 990],
    ]);
    const [first, second] = ctx.notes as [Note, Note];
    expect(close(first.stop - first.start, 0.18)).toBe(true);
    expect(close(second.start - first.stop, 0.02)).toBe(true);
    expect(close(second.stop - second.start, 0.28)).toBe(true);
    for (const n of ctx.notes) {
      const [attack, fall] = n.ramps.filter((r) => r[0] === 'exp');
      expect(attack![1]).toBe(0.4);
      expect(close(attack![2] - n.start, ATTACK_S)).toBe(true);
      expect(fall![1]).toBeLessThan(0.001);
      expect(close(fall![2], n.stop)).toBe(true);
    }
    expect(close(soundLength('arrival'), 0.48)).toBe(true);
  });

  it('Sound B: triangle, 880 / 660 / 440 Hz for 160 / 160 / 300 ms, 30 ms gaps; peak 0.3', () => {
    const { player, ctx } = unlockedPlayer();
    player.play('change');
    expect(ctx.notes.map((n) => [n.type, n.freq])).toEqual([
      ['triangle', 880],
      ['triangle', 660],
      ['triangle', 440],
    ]);
    const lengths = ctx.notes.map((n) => Math.round((n.stop - n.start) * 1000));
    expect(lengths).toEqual([160, 160, 300]);
    const gaps = ctx.notes
      .slice(1)
      .map((n, i) => Math.round((n.start - ctx.notes[i]!.stop) * 1000));
    expect(gaps).toEqual([30, 30]);
    expect(ctx.notes.every((n) => n.ramps.some((r) => r[0] === 'exp' && r[1] === 0.3))).toBe(true);
    expect(SOUNDS.change.peak).toBe(0.3);
  });

  it('never overlaps: B then A starts 250 ms after B ends', () => {
    const { player, ctx } = unlockedPlayer();
    player.play('change');
    player.play('arrival');
    const bEnd = Math.max(...ctx.notes.slice(0, 3).map((n) => n.stop));
    const aStart = ctx.notes[3]!.start;
    expect(close(aStart - bEnd, BETWEEN_SOUNDS_S)).toBe(true);
    // Later, with nothing playing, a sound starts at once.
    ctx.currentTime = 10;
    player.play('arrival');
    expect(ctx.notes[5]!.start).toBeLessThan(10.1);
  });

  it('plays nothing while sound is off (T1-8)', () => {
    const player = new WebAudioSoundPlayer(
      FakeAudioContext as unknown as new () => AudioContextLike,
    );
    player.play('change');
    player.unlock();
    const ctx = FakeAudioContext.last!;
    ctx.state = 'suspended';
    player.play('change');
    expect(ctx.notes).toHaveLength(0);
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

describe('US English formats (contract revision 5; the shared defaults, no app overrides)', () => {
  it('money: "$" before the number, never "US$"', () => {
    expect(formatMoney(1080)).toBe('$10.80');
    expect(formatMoney(50)).toBe('$0.50');
    expect(formatMoney(102000)).toBe('$1,020.00');
  });

  it('times: 12-hour en-US, no leading zero, U+202F before AM/PM', () => {
    expect(formatTime('2026-12-05T14:30:00.000Z', { timeZone: 'UTC' })).toBe(`2:30${TIME_SPACE}PM`);
    expect(formatTime('2026-12-05T07:05:00.000Z', { timeZone: 'UTC' })).toBe(`7:05${TIME_SPACE}AM`);
  });
});

describe('ids on plain http (insecure context, an iPad on pnpm dev:lan)', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('newId works when crypto.randomUUID is missing, and ids differ', () => {
    vi.stubGlobal('crypto', { getRandomValues: crypto.getRandomValues.bind(crypto) });
    const a = newId();
    expect(a).toMatch(/^[0-9a-f]{32}$/);
    expect(newId()).not.toBe(a);
  });

  it('newId works with no crypto at all, and is long enough for a request id', () => {
    vi.stubGlobal('crypto', undefined);
    expect(newId().length).toBeGreaterThanOrEqual(8);
  });

  it('stableClientId does not throw without crypto.randomUUID, with or without storage', () => {
    vi.stubGlobal('crypto', { getRandomValues: crypto.getRandomValues.bind(crypto) });
    expect(stableClientId(undefined)).toMatch(/^tablet-/);
    const store = new Map<string, string>();
    const storage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
    } as unknown as Storage;
    const id = stableClientId(storage);
    expect(stableClientId(storage)).toBe(id);
  });
});

describe('passcode api: why a check failed (the reason goes to the console, never the passcode)', () => {
  function fakeSocket() {
    const s = {
      readyState: 0,
      sent: [] as string[],
      send(d: string) {
        s.sent.push(d);
      },
      close() {},
      onopen: null as ((e: unknown) => void) | null,
      onclose: null as ((e: unknown) => void) | null,
      onerror: null as ((e: unknown) => void) | null,
      onmessage: null as ((e: { data: unknown }) => void) | null,
    };
    return s;
  }

  it('a close before the reply is offline and says the close code', async () => {
    const s = fakeSocket();
    const api = createPasscodeApi('ws://x/ws', () => s);
    const p = api.check('482915');
    s.onopen?.({});
    s.onclose?.({ code: 1006, reason: '' });
    const e = (await p.catch((x: unknown) => x)) as PasscodeError;
    expect(e).toBeInstanceOf(PasscodeError);
    expect(e.kind).toBe('offline');
    expect(e.detail).toContain('1006');
    expect(e.detail).not.toContain('482915');
  });

  it("the request id the tablet sends passes the server's schema with every fallback id", async () => {
    const { parseClientMessage } = await import('@levelbrew/orders');
    for (const id of [
      '3f2c9a4e-0b6a-4b9e-8d1a-5c7e2a9b1d34',
      'a'.repeat(32),
      `${Date.now().toString(36)}-abcdefghij`,
    ]) {
      expect(
        parseClientMessage({ type: 'passcode_check', requestId: id, passcode: '482915' }).ok,
      ).toBe(true);
      expect(parseClientMessage({ type: 'passcode_status', requestId: id }).ok).toBe(true);
    }
  });

  it('a throw while reading the reply fails at once (T0-14), not after the timeout', async () => {
    const s = fakeSocket();
    const api = createPasscodeApi('ws://x/ws', () => s);
    const p = api.check('482915');
    s.onopen?.({});
    s.onmessage?.({
      get data(): unknown {
        throw new Error('boom');
      },
    });
    const e = (await p.catch((x: unknown) => x)) as PasscodeError;
    expect(e.kind).toBe('failed');
  });
});
