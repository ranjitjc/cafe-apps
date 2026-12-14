/**
 * Test harness: the real app and the real SyncClient on a fake WebSocket, with a scripted
 * server. Orders are produced by the real @levelbrew/orders state machine, so events and order
 * shapes are what the server sends. Time: fake timers that advance with real time, starting at
 * T0 (10:00 UTC), so the device clock and the server clock agree.
 */
import {
  applyBarista,
  applyCustomer,
  closingSweep,
  confirmRefund,
  formatTime,
  markUnavailable,
  orderingState,
  toCustomerView,
  tick,
  type ClientMessage,
  type DomainEvent,
  type Menu,
  type Order,
  type OrderView,
  type ServerMessage,
  type UnavailableTarget,
} from '@levelbrew/orders';
import { T0, ctxAt, receivedOrder, testConfig, testMenu } from '@levelbrew/orders/test-fixtures';
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { App } from '../App.tsx';
import { saveOrder, type SavedOrder } from '../state/saved.ts';
import { SyncClient } from '../sync/SyncClient.ts';

export class FakeSocket {
  readyState: 0 | 1 | 2 | 3 = 0;
  onopen: ((ev: Event) => void) | null = null;
  onclose: ((ev: CloseEvent) => void) | null = null;
  onerror: ((ev: Event) => void) | null = null;
  onmessage: ((ev: MessageEvent) => void) | null = null;
  sent: ClientMessage[] = [];
  closed = false;
  constructor(readonly url: string) {}
  /** Answer pings like the server (on by default, so long timer advances keep the socket). */
  autoPong = true;
  send(data: string) {
    const msg = JSON.parse(data) as ClientMessage;
    this.sent.push(msg);
    if (msg.type === 'ping' && this.autoPong)
      queueMicrotask(() => {
        if (this.readyState === 1)
          this.receive({ type: 'pong', at: msg.at, serverTime: serverTimeNow() });
      });
  }
  close() {
    if (this.closed) return;
    this.closed = true;
    this.readyState = 3;
  }
  /** Server side: accept the connection. */
  accept() {
    this.readyState = 1;
    this.onopen?.(new Event('open'));
  }
  /** Server side: close (1001, 4000, 4001, ...). */
  serverClose(code = 1006) {
    this.closed = true;
    this.readyState = 3;
    this.onclose?.({ code } as CloseEvent);
  }
  receive(msg: ServerMessage) {
    this.onmessage?.({ data: JSON.stringify(msg) } as MessageEvent);
  }
}

export const SYNC_URL = 'ws://test.invalid/ws';
export const TOKEN = 'token-0123456789abcdef';

export function serverTimeNow(): string {
  return new Date(Date.now()).toISOString();
}

export function openOrdering(now: Date = new Date(Date.now()), paused = false) {
  return orderingState(now, testConfig, paused);
}

export interface Harness {
  client: SyncClient;
  /** The app's own element (for `toHaveTextContent` on lines split by TimeText). */
  container: HTMLElement;
  /** Queries inside the app only (not the live regions, which repeat announced text). */
  page: ReturnType<typeof within>;
  sockets: FakeSocket[];
  socket: () => FakeSocket;
  setOnline: (v: boolean) => void;
  /** Accept the latest socket and answer its hello with a snapshot. */
  connect: (snapshot?: Partial<Extract<ServerMessage, { type: 'snapshot' }>>) => Promise<void>;
  send: (msg: ServerMessage) => Promise<void>;
  sent: <T extends ClientMessage['type']>(type: T) => Extract<ClientMessage, { type: T }>[];
  last: <T extends ClientMessage['type']>(type: T) => Extract<ClientMessage, { type: T }>;
  /** Push an order update (customer view) with events. */
  update: (order: Order, events: DomainEvent[]) => Promise<void>;
  menuUpdate: (menu: Menu) => Promise<void>;
  drop: (code?: number) => Promise<void>;
  tick: (ms?: number) => Promise<void>;
}

export const view = (o: Order): OrderView => toCustomerView(o);

export function savedFor(order: Order, businessDay = '2026-12-05'): SavedOrder {
  return {
    orderId: order.id,
    token: TOKEN,
    orderNumber: order.orderNumber,
    businessDay,
    placedAt: order.placedAt,
  };
}

export function setup(
  opts: {
    path?: string;
    saved?: Order[];
    /** The business day stored with each saved order (default: the harness day). */
    savedDay?: string;
    online?: boolean;
    dev?: boolean;
    /**
     * Jitter for the reconnect delay. Default 0: every retry is due at once, when the test ticks.
     * A test that asserts the state right after a failed reconnect must pass `() => 1`: the
     * harness clock also follows real time (`shouldAdvanceTime`), so a retry due "now" can fire
     * between the drop and the assertion on a busy machine and move the banner to "Reconnecting…".
     */
    random?: () => number;
  } = {},
): Harness {
  vi.useFakeTimers({ shouldAdvanceTime: true, now: T0 });
  for (const o of opts.saved ?? []) saveOrder(savedFor(o, opts.savedDay));
  let online = opts.online ?? true;
  const sockets: FakeSocket[] = [];
  const client = new SyncClient({
    url: SYNC_URL,
    clientId: 'test-client',
    getAccesses: () => (opts.saved ?? []).map((o) => ({ orderId: o.id, token: TOKEN })),
    createSocket: (url) => {
      const s = new FakeSocket(url);
      sockets.push(s);
      return s;
    },
    isOnline: () => online,
    random: opts.random ?? (() => 0),
  });
  const rendered = render(
    <App
      client={client}
      config={{ syncUrl: SYNC_URL, timeZone: 'UTC', dev: !!opts.dev }}
      initialPath={opts.path ?? '/'}
    />,
  );
  const socket = () => sockets[sockets.length - 1]!;
  const h: Harness = {
    client,
    container: rendered.container,
    page: within(rendered.container),
    sockets,
    socket,
    setOnline: (v) => {
      online = v;
    },
    connect: async (snap = {}) => {
      await act(async () => {
        socket().accept();
        socket().receive({
          type: 'snapshot',
          protocol: 1,
          seq: 1,
          serverTime: serverTimeNow(),
          orders: [],
          menu: testMenu(),
          ordering: openOrdering(),
          pushPublicKey: null,
          devTools: false,
          ...snap,
        });
      });
    },
    send: async (msg) => {
      await act(async () => socket().receive(msg));
    },
    sent: (type) => sockets.flatMap((s) => s.sent).filter((m) => m.type === type) as never,
    last: (type) => {
      const all = h.sent(type);
      if (!all.length) throw new Error(`no ${type} sent`);
      return all[all.length - 1]!;
    },
    update: async (order, events) => {
      await h.send({
        type: 'order_updated',
        seq: 2,
        serverTime: serverTimeNow(),
        order: view(order),
        events,
      });
    },
    menuUpdate: async (menu) => {
      await h.send({ type: 'menu_updated', seq: 3, serverTime: serverTimeNow(), menu, events: [] });
    },
    drop: async (code = 4000) => {
      await act(async () => socket().serverClose(code));
    },
    tick: async (ms = 0) => {
      await act(async () => {
        await vi.advanceTimersByTimeAsync(ms);
      });
    },
  };
  return h;
}

/* ------------------------------------------------------------------ order helpers (real machine) */

export function order42(overrides: Parameters<typeof receivedOrder>[0] = {}): Order {
  return receivedOrder(overrides, { now: T0 });
}

const ctx = (ms = 0) => ctxAt(new Date(+T0 + ms));

export function barista(order: Order, action: Parameters<typeof applyBarista>[1], ms = 1000) {
  const r = applyBarista(order, action, ctx(ms));
  if (!r.ok) throw new Error(`barista ${action} refused: ${JSON.stringify(r.refusal)}`);
  return { order: r.order, events: r.events };
}

export function unavailable(order: Order, target: UnavailableTarget, ms = 1000) {
  const r = markUnavailable(testMenu(), [order], target, ctx(ms));
  return { order: r.orders[0] ?? order, events: r.events, menu: r.menu };
}

/** As the server does: a refund is confirmed straight away by the stub (S7). */
function confirmed(r: { order: Order; events: DomainEvent[] }, ms: number) {
  if (!r.order.refundInProgress) return r;
  const c = confirmRefund(r.order, ctx(ms));
  return { order: c.order, events: [...r.events, ...c.events] };
}

export function customer(order: Order, cmd: Parameters<typeof applyCustomer>[1], ms = 2000) {
  const r = applyCustomer(order, cmd, ctx(ms));
  const c = confirmed(r, ms);
  return { ...r, order: c.order, events: c.events };
}

export function tickAt(order: Order, ms: number) {
  return confirmed(tick(order, ctx(ms)), ms);
}

export function sweep(order: Order, ms: number) {
  return confirmed(closingSweep(order, ctx(ms)), ms);
}

/* ------------------------------------------------------------------ live regions */

export const polite = () => screen.getByTestId('live-polite').textContent ?? '';
export const assertive = () => screen.getByTestId('live-assertive').textContent ?? '';

/** Wait for the live region batch (150 ms) to flush. */
export async function flushAnnouncements() {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(200);
  });
}

/* ------------------------------------------------------------------ announcement log */

export interface Said {
  priority: 'polite' | 'assertive';
  text: string;
}

/**
 * Records every text the live regions show (polite and assertive), in order. Start it before
 * the change; read `log` after `flushAnnouncements()`.
 */
export function recordAnnouncements(): { log: Said[]; texts: () => string[]; stop: () => void } {
  const log: Said[] = [];
  const current = (p: string) =>
    document.querySelector(`[data-testid="live-${p}"]`)?.textContent ?? '';
  // Text already in a region was announced before recording started.
  const last = { polite: current('polite'), assertive: current('assertive') };
  const read = () => {
    for (const priority of ['polite', 'assertive'] as const) {
      const el = document.querySelector(`[data-testid="live-${priority}"]`);
      const text = el?.textContent ?? '';
      if (text !== last[priority]) {
        last[priority] = text;
        if (text) log.push({ priority, text });
      }
    }
  };
  const obs = new MutationObserver(read);
  obs.observe(document.body, { subtree: true, childList: true, characterData: true });
  return { log, texts: () => log.map((s) => s.text), stop: () => obs.disconnect() };
}

/** userEvent wired to the fake timers. */
export function user() {
  return userEvent.setup({ advanceTimers: (ms) => vi.advanceTimersByTime(ms) });
}

/* ------------------------------------------------------------------ this phone's saved data */

export const DAY = '2026-12-05';

export function seedBasket(lines: { menuItemId: string; optionIds: string[]; quantity: number }[]) {
  localStorage.setItem(
    'kirks.phone.basket.v1',
    JSON.stringify({
      businessDay: DAY,
      lines: lines.map((l, i) => ({ id: `line-${i + 1}`, ...l })),
    }),
  );
}

export function seedPickup(pickup: { kind: 'asap' } | { kind: 'later'; time: string | null }) {
  localStorage.setItem('kirks.phone.draft.v1', JSON.stringify({ businessDay: DAY, pickup }));
}

export const LATTE_OAT = { menuItemId: 'latte', optionIds: ['regular', 'oat'], quantity: 2 };
export const CROISSANT = { menuItemId: 'almond_croissant', optionIds: [], quantity: 1 };

export function menuWith(change: (m: Menu) => void): Menu {
  const m = testMenu();
  change(m);
  return m;
}

export const at = (hhmm: string) => new Date(`${DAY}T${hhmm}:00.000Z`).toISOString();

/**
 * A 24-hour test time as the app shows it: 12-hour en-US with U+202F before AM/PM ("10:05 AM").
 * Use it where text is compared raw (accessible names and descriptions, option labels).
 */
export const clock = (hhmm: string) => formatTime(at(hhmm), { timeZone: 'UTC' });

/**
 * The same with an ordinary space, for Testing Library text matchers and `toHaveTextContent`,
 * which normalize whitespace (U+202F included) to one space.
 */
export const clockText = (hhmm: string) => clock(hhmm).replace(/\s/gu, ' ');

/* ------------------------------------------------------------------ customer action replies */

type Refusal = Extract<ServerMessage, { type: 'result'; ok: false }>['refusal'];

/** Answer the last customer_action: broadcast first (if any), then the result (build notes §9.3 step 6). */
export async function replyAction(
  h: Harness,
  result: { order: Order; events?: DomainEvent[] } | { refusal: Refusal; order: Order },
) {
  const req = h.last('customer_action');
  if ('refusal' in result) {
    await h.send({
      type: 'result',
      requestId: req.requestId,
      ok: false,
      refusal: result.refusal,
      order: view(result.order),
    });
    return;
  }
  if (result.events) await h.update(result.order, result.events);
  await h.send({ type: 'result', requestId: req.requestId, ok: true, order: view(result.order) });
}
