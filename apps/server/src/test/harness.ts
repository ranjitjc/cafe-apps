/**
 * Test harness: a real server on a random port with a temporary SQLite file, and a small
 * protocol client that validates every message it receives with the Zod schemas and keeps the
 * same local state an app would (snapshot, then order_updated by version).
 */
import { randomUUID } from 'node:crypto';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { WebSocket } from 'ws';
import {
  makeConfig,
  parseServerMessage,
  PROTOCOL_VERSION,
  type ClientMessage,
  type Menu,
  type OrderingState,
  type OrdersConfig,
  type OrderView,
  type ServerMessage,
} from '@levelbrew/orders';
import type { ServerConfig } from '../config.ts';
import { silentLogger } from '../logger.ts';
import { startServer, type RunningServer, type ServerDeps } from '../server.ts';

/** 10:00 UTC on a business day: inside ordering hours (07:30 to 16:30 for orders, closes 17:00). */
export const T0 = Date.parse('2026-12-05T10:00:00.000Z');
export const SEC = 1000;
export const MIN = 60_000;

export const testOrdersConfig: OrdersConfig = makeConfig({
  timeZone: 'UTC',
  openingHours: { open: '07:30', close: '17:00' },
});

/** A wall clock that starts at `start` and runs at real speed (so real timers line up). */
export function clockFrom(start: number): () => number {
  const real = Date.now();
  return () => start + (Date.now() - real);
}

export function tempDbPath(): string {
  return join(mkdtempSync(join(tmpdir(), 'levelbrew-server-')), 'orders.db');
}

export interface TestServerOptions {
  devTools?: boolean;
  allowedOrigins?: string[];
  /** Test push hosts only; production gets none unless PUSH_ALLOWED_HOST_SUFFIXES says so. */
  pushAllowedHostSuffixes?: string[];
  vapid?: ServerConfig['vapid'];
  /** The barista passcode (6 to 8 digits); none by default, as on a loopback `.env`-less run. */
  baristaPasscode?: string | null;
  orders?: Partial<OrdersConfig>;
  databasePath?: string;
  wallClock?: () => number;
  deps?: ServerDeps;
}

export async function startTestServer(opts: TestServerOptions = {}): Promise<RunningServer> {
  return startServer(
    {
      port: 0,
      host: '127.0.0.1',
      databasePath: opts.databasePath ?? tempDbPath(),
      vapid: opts.vapid ?? null,
      devTools: opts.devTools ?? true,
      allowedOrigins: opts.allowedOrigins ?? [],
      pushAllowedHostSuffixes: opts.pushAllowedHostSuffixes ?? ['example.com', 'example.invalid'],
      baristaPasscode: opts.baristaPasscode ?? null,
      orders: { ...testOrdersConfig, ...opts.orders },
    },
    { logger: silentLogger, wallClock: opts.wallClock ?? clockFrom(T0), ...opts.deps },
  );
}

let ids = 0;
export const rid = (prefix = 'r') => `${prefix}-${++ids}-${Math.random().toString(36).slice(2, 8)}`;

type Access = { orderId: string; token: string };

export class TestClient {
  readonly messages: ServerMessage[] = [];
  /** Messages that failed the server-message schema (must stay empty). */
  readonly invalid: { raw: unknown; error: string }[] = [];
  readonly orders = new Map<string, OrderView>();
  menu: Menu | null = null;
  ordering: OrderingState | null = null;
  snapshots = 0;
  readonly closed: Promise<{ code: number; reason: string }>;
  private waiters: { pred: (m: ServerMessage) => boolean; resolve: (m: ServerMessage) => void }[] =
    [];

  private constructor(
    readonly ws: WebSocket,
    readonly role: 'customer' | 'barista',
    readonly clientId: string,
  ) {
    this.closed = new Promise((resolve) =>
      ws.on('close', (code, reason) => resolve({ code, reason: reason.toString() })),
    );
    ws.on('message', (data) => {
      const raw = JSON.parse(data.toString()) as unknown;
      const parsed = parseServerMessage(raw);
      if (!parsed.ok) {
        this.invalid.push({ raw, error: parsed.error });
        return;
      }
      const m = parsed.message;
      this.messages.push(m);
      this.absorb(m);
      for (const w of [...this.waiters])
        if (w.pred(m)) {
          this.waiters.splice(this.waiters.indexOf(w), 1);
          w.resolve(m);
        }
    });
  }

  /** Open a socket only (no hello). */
  static async open(
    url: string,
    role: 'customer' | 'barista',
    clientId = rid(role),
    origin?: string,
  ): Promise<TestClient> {
    const ws = new WebSocket(url, origin ? { origin } : undefined);
    await new Promise<void>((resolve, reject) => {
      ws.once('open', () => resolve());
      ws.once('error', reject);
    });
    return new TestClient(ws, role, clientId);
  }

  /** Open, say hello, and wait for the snapshot (what each app does on every (re)connect). */
  static async connect(
    url: string,
    role: 'customer' | 'barista',
    opts: { clientId?: string; orders?: Access[]; origin?: string } = {},
  ): Promise<TestClient> {
    const c = await TestClient.open(url, role, opts.clientId, opts.origin);
    await c.hello(opts.orders);
    return c;
  }

  async hello(orders?: Access[]): Promise<ServerMessage> {
    const snap = this.next((m) => m.type === 'snapshot');
    this.send({
      type: 'hello',
      protocol: PROTOCOL_VERSION,
      role: this.role,
      clientId: this.clientId,
      ...(orders ? { orders } : {}),
    });
    return snap;
  }

  private absorb(m: ServerMessage): void {
    if (m.type === 'snapshot') {
      this.snapshots++;
      this.orders.clear();
      for (const o of m.orders) this.orders.set(o.id, o);
      this.menu = m.menu as Menu;
      this.ordering = m.ordering;
    } else if (m.type === 'order_updated') {
      const held = this.orders.get(m.order.id);
      if (!held || m.order.version > held.version) this.orders.set(m.order.id, m.order);
    } else if (m.type === 'checkout_result' && m.outcome.kind === 'created') {
      const o = m.outcome.order;
      const held = this.orders.get(o.id);
      if (!held || o.version > held.version) this.orders.set(o.id, o);
    } else if (m.type === 'menu_updated') this.menu = m.menu as Menu;
    else if (m.type === 'ordering_updated') this.ordering = m.ordering;
  }

  send(msg: ClientMessage | Record<string, unknown>): void {
    this.ws.send(JSON.stringify(msg));
  }

  sendRaw(text: string): void {
    this.ws.send(text);
  }

  /** The next message (from now on) matching `pred`. */
  next(pred: (m: ServerMessage) => boolean, timeoutMs = 3000): Promise<ServerMessage> {
    return new Promise((resolve, reject) => {
      const w = { pred, resolve };
      this.waiters.push(w);
      setTimeout(() => {
        const i = this.waiters.indexOf(w);
        if (i >= 0) {
          this.waiters.splice(i, 1);
          reject(new Error(`timed out waiting for a message (${this.role})`));
        }
      }, timeoutMs).unref();
    });
  }

  /** Send a request and wait for the reply (result, checkout_result or error) with its requestId. */
  async request(msg: ClientMessage): Promise<ServerMessage> {
    const requestId = (msg as { requestId: string }).requestId;
    const reply = this.next(
      (m) =>
        (m.type === 'result' || m.type === 'checkout_result' || m.type === 'error') &&
        'requestId' in m &&
        m.requestId === requestId,
    );
    this.send(msg);
    return reply;
  }

  /** Wait until this client holds `orderId` at `version` or later. */
  async hasVersion(orderId: string, version: number, timeoutMs = 3000): Promise<OrderView> {
    const held = this.orders.get(orderId);
    if (held && held.version >= version) return held;
    await this.next(
      (m) => m.type === 'order_updated' && m.order.id === orderId && m.order.version >= version,
      timeoutMs,
    );
    return this.orders.get(orderId)!;
  }

  /** Messages of a type received so far. */
  all<T extends ServerMessage['type']>(type: T): Extract<ServerMessage, { type: T }>[] {
    return this.messages.filter((m) => m.type === type) as Extract<ServerMessage, { type: T }>[];
  }

  async close(): Promise<void> {
    if (this.ws.readyState === WebSocket.CLOSED) return;
    this.ws.close();
    await this.closed;
  }
}

/* --------------------------------------------------------------- request builders */

export const DEFAULT_LINES = [
  { menuItemId: 'latte', optionIds: ['regular', 'oat'], quantity: 2 },
  { menuItemId: 'almond_croissant', optionIds: [], quantity: 1 },
];

export function checkoutMsg(
  over: Partial<Extract<ClientMessage, { type: 'checkout' }>> = {},
): Extract<ClientMessage, { type: 'checkout' }> {
  return {
    type: 'checkout',
    requestId: rid('co'),
    checkoutKey: randomUUID(),
    customerFirstName: 'Sam',
    pickup: { kind: 'asap' },
    lines: DEFAULT_LINES,
    ...over,
  };
}

/** Place an order from the phone; returns its access and the customer view. */
export async function placeOrder(
  phone: TestClient,
  over: Partial<Extract<ClientMessage, { type: 'checkout' }>> = {},
): Promise<{ access: Access; order: OrderView }> {
  const r = await phone.request(checkoutMsg(over));
  if (r.type !== 'checkout_result' || r.outcome.kind !== 'created')
    throw new Error(`checkout not created: ${JSON.stringify(r)}`);
  return { access: r.outcome.access, order: r.outcome.order };
}

export function barista(
  orderId: string,
  action: Extract<ClientMessage, { type: 'barista_action' }>['action'],
  expectedStatus: OrderView['status'],
): Extract<ClientMessage, { type: 'barista_action' }> {
  return { type: 'barista_action', requestId: rid('ba'), orderId, action, expectedStatus };
}

export function customer(
  access: Access,
  action: Extract<ClientMessage, { type: 'customer_action' }>['action'],
): Extract<ClientMessage, { type: 'customer_action' }> {
  return { type: 'customer_action', requestId: rid('ca'), access, action };
}

export function dev(
  action: Extract<ClientMessage, { type: 'dev' }>['action'],
): Extract<ClientMessage, { type: 'dev' }> {
  return { type: 'dev', requestId: rid('dev'), action };
}

/** Move the server clock forward through the dev tools and wait for the server to apply it. */
export async function advance(client: TestClient, ms: number): Promise<void> {
  const r = await client.request(dev({ type: 'advance_clock', ms }));
  if (r.type !== 'result' || !r.ok) throw new Error(`advance_clock refused: ${JSON.stringify(r)}`);
}

/** The customer projection of a barista view: what the phone must hold for the same order. */
export function asCustomer(v: OrderView): OrderView {
  return { ...v, changesToCheck: [], startBy: null };
}

/**
 * Both apps agree: wait until the phone and the tablet both hold the server's current version
 * of the order, then check the phone's copy equals the tablet's copy (customer projection) and
 * the server's own record. Returns the tablet's view.
 */
export async function agree(
  server: RunningServer,
  phone: TestClient,
  tablet: TestClient,
  orderId: string,
): Promise<OrderView> {
  const current = server.service.order(orderId);
  if (!current) throw new Error('no such order on the server');
  const p = await phone.hasVersion(orderId, current.version);
  const t = await tablet.hasVersion(orderId, current.version);
  if (p.version !== current.version || t.version !== current.version)
    throw new Error(
      `version mismatch: server ${current.version}, phone ${p.version}, tablet ${t.version}`,
    );
  const server_ = server.service.view(current, 'barista');
  if (!isDeepStrictEqual(t, server_)) throw new Error('tablet copy differs from the server record');
  if (!isDeepStrictEqual(p, asCustomer(t)))
    throw new Error(
      `phone and tablet disagree:\n${JSON.stringify(p)}\n${JSON.stringify(asCustomer(t))}`,
    );
  return t;
}
