/**
 * The order server: HTTP (health, VAPID public key) and the WebSocket sync hub on SYNC_PATH,
 * speaking the protocol in @levelbrew/orders (docs/build/order-ahead.md §4 and §9).
 *
 * - Every message is validated with the Zod schemas; bad ones get `error bad_message`.
 * - `hello` gets a full snapshot, on first connect and on every reconnect.
 * - Changes go to every barista connection (the tablet sees everything) and to the customer
 *   connections watching that order (a phone sees only its own orders).
 * - Repeated requestIds get the stored reply; checkout keys make payment happen at most once.
 * - `dev` messages only when DEV_TOOLS=1 (and, with a barista passcode, only from a signed-in tablet).
 * - With a barista passcode (passcode.ts) the barista role needs a device token in `hello`; the
 *   passcode is checked before `hello` with `passcode_status` and `passcode_check`.
 */
import { createServer as createHttpServer, type IncomingMessage, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import type { Duplex } from 'node:stream';
import { WebSocket, WebSocketServer, type RawData } from 'ws';
import {
  isAllowedPushEndpoint,
  parseClientMessage,
  PROTOCOL_VERSION,
  SYNC_PATH,
  toIso,
  type ClientMessage,
  type DomainEvent,
  type Order,
  type ServerMessage,
} from '@levelbrew/orders';
import { createClock, type Clock } from './clock.ts';
import { isLocalOrigin, type ServerConfig } from './config.ts';
import { consoleLogger, logSafe, type Logger } from './logger.ts';
import { loadMenuSeed } from './menu-seed.ts';
import { PasscodeGate } from './passcode.ts';
import { PaymentStub } from './payment.ts';
import { PushService, type WebPushLike } from './push.ts';
import { Scheduler } from './scheduler.ts';
import { OrderService, type Effects, type Outcome, type Role } from './service.ts';
import { SCHEMA_VERSION, Store } from './store.ts';

const META_PASSCODE_SECRET = 'barista_token_secret';

/** How often the server pings sockets; a socket that misses one ping is closed. */
export const HEARTBEAT_MS = 30_000;
/** Close codes the apps can show as a dropped connection. */
export const CLOSE_DEV_DROPPED = 4000;
export const CLOSE_DEV_REFUSED = 4001;
/** A barista `hello` without a valid device token: `auth_required` is sent, then this close. */
export const CLOSE_AUTH_REQUIRED = 4003;
export const MAX_MESSAGE_BYTES = 64 * 1024;
/** Closes a socket that sent too much before its `hello` (policy violation). */
export const CLOSE_TOO_MANY_MESSAGES = 1008;
/** Closes a socket that never sent a `hello`. */
export const CLOSE_NO_HELLO = 4004;

/**
 * Limits on a socket that is not in a role yet (no accepted `hello`), docs/build/order-ahead.md
 * §9.3a. Normal use is one `hello`, or on the tablet's passcode step one `passcode_status` or
 * `passcode_check` on a socket of its own, so these are far above anything an app does.
 */
export interface PreHelloLimits {
  /** A socket with no accepted `hello` after this long is closed. */
  helloTimeoutMs: number;
  /** More than this many messages in `windowMs` from a socket not in a role closes it. */
  maxMessages: number;
  windowMs: number;
}
export const DEFAULT_PRE_HELLO_LIMITS: PreHelloLimits = {
  helloTimeoutMs: 30_000,
  maxMessages: 20,
  windowMs: 10_000,
};

const CUSTOMER_TYPES = new Set<ClientMessage['type']>([
  'watch_order',
  'checkout',
  'checkout_status',
  'customer_action',
  'push_subscribe',
  'push_unsubscribe',
]);
const BARISTA_TYPES = new Set<ClientMessage['type']>([
  'barista_action',
  'acknowledge',
  'mark_unavailable',
  'make_available',
]);
/** Events only the tablet needs; customers get the order without them. */
const TABLET_ONLY_EVENTS = new Set(['acknowledged', 'start_by_reached']);

interface Conn {
  id: number;
  ws: WebSocket;
  role: Role | null;
  clientId: string | null;
  watched: Set<string>;
  /** Has had its snapshot. */
  ready: boolean;
  alive: boolean;
  /** Messages received while not in a role, in the current window. */
  preHelloCount: number;
  preHelloWindowStart: number;
  helloTimer: ReturnType<typeof setTimeout> | null;
}

interface Refusal {
  target: 'self' | 'customers' | 'baristas' | 'all';
  clientId: string | null;
  /** Wall-clock ms (the dev clock offset doesn't shorten a refusal). */
  until: number;
}

export interface ServerDeps {
  /** Wall clock (tests pass a fixed or controllable one). */
  wallClock?: () => number;
  logger?: Logger;
  /** Replace the web-push library (normally tests mock the module instead). */
  webPush?: WebPushLike;
  /** Replace the limits on sockets with no role yet (tests make them short). */
  preHello?: Partial<PreHelloLimits>;
}

export interface RunningServer {
  /** ws://host:port/ws */
  url: string;
  httpUrl: string;
  port: number;
  service: OrderService;
  payment: PaymentStub;
  push: PushService;
  clock: Clock;
  scheduler: Scheduler;
  /** Number of open sockets. */
  connections(): number;
  stop(): Promise<void>;
}

export async function startServer(
  config: ServerConfig,
  deps: ServerDeps = {},
): Promise<RunningServer> {
  const log = deps.logger ?? consoleLogger;
  const store = new Store(config.databasePath);
  const storedOffset = OrderService.storedClockOffset(store);
  // The dev clock offset only applies while dev tools are on.
  const clock = createClock(deps.wallClock, config.devTools ? storedOffset : 0);
  if (!config.devTools && storedOffset)
    log.warn(`ignoring the stored dev clock offset (${storedOffset} ms): DEV_TOOLS is off`);
  const payment = new PaymentStub();
  const service = new OrderService({
    store,
    clock,
    config: config.orders,
    payment,
    log,
    seedMenu: loadMenuSeed(),
  });
  const push = new PushService(config.vapid, store, log, deps.webPush, (endpoint) =>
    isAllowedPushEndpoint(endpoint, config.pushAllowedHostSuffixes),
  );

  // The secret that signs device tokens is made once and kept, so a restart with the same
  // passcode keeps every tablet signed in (passcode.ts). Only needed when there is a passcode.
  let secretHex = store.getMeta(META_PASSCODE_SECRET);
  if (config.baristaPasscode !== null && !secretHex) {
    secretHex = PasscodeGate.newSecret().toString('hex');
    store.setMeta(META_PASSCODE_SECRET, secretHex);
  }
  const gate = new PasscodeGate({
    passcode: config.baristaPasscode,
    secret: Buffer.from(secretHex ?? '', 'hex'),
    now: clock.wall,
    log,
  });

  const conns = new Set<Conn>();
  let nextConnId = 1;
  let seq = 0;
  let refusal: Refusal | null = null;

  const serverTime = () => toIso(clock.now());
  const send = (conn: Conn, msg: ServerMessage | Record<string, unknown>) => {
    if (conn.ws.readyState === WebSocket.OPEN) conn.ws.send(JSON.stringify(msg));
  };
  const error = (
    conn: Conn,
    code: 'bad_message' | 'protocol_mismatch' | 'not_allowed' | 'server_error',
    message: string,
    requestId?: string,
  ) => send(conn, { type: 'error', code, message, ...(requestId ? { requestId } : {}) });

  /* --------------------------------------------------------------- broadcast */

  const broadcast = (effects: Effects) => {
    for (const { order, events } of effects.orders) {
      seq++;
      const customerEvents = events.filter((e) => !TABLET_ONLY_EVENTS.has(e.type));
      for (const c of conns) {
        if (!c.ready) continue;
        if (c.role === 'barista') send(c, update(order, 'barista', events));
        else if (c.watched.has(order.id)) send(c, update(order, 'customer', customerEvents));
      }
    }
    if (effects.menu) {
      seq++;
      const msg = {
        type: 'menu_updated',
        seq,
        serverTime: serverTime(),
        menu: effects.menu.menu,
        events: effects.menu.events,
      } satisfies ServerMessage;
      for (const c of conns) if (c.ready) send(c, msg);
    }
    if (effects.ordering) broadcastOrdering();
    push.notify(effects.orders);
  };

  const update = (order: Order, role: Role, events: DomainEvent[]): ServerMessage => ({
    type: 'order_updated',
    seq,
    serverTime: serverTime(),
    order: service.view(order, role),
    events,
  });

  const broadcastOrdering = () => {
    seq++;
    const msg = {
      type: 'ordering_updated',
      seq,
      serverTime: serverTime(),
      ordering: service.ordering(),
    } satisfies ServerMessage;
    service.orderingSent();
    for (const c of conns) if (c.ready) send(c, msg);
  };

  const scheduler = new Scheduler(service, clock, broadcast, log);

  const apply = (conn: Conn, outcome: Outcome) => {
    broadcast(outcome.effects);
    for (const id of outcome.watch ?? []) conn.watched.add(id);
    send(conn, outcome.reply);
    // A change may move the next timer (e.g. a new Undo window): re-arm.
    if (outcome.effects.orders.length || outcome.effects.menu) scheduler.run();
  };

  /* --------------------------------------------------------------- messages */

  const snapshot = (conn: Conn): ServerMessage => ({
    type: 'snapshot',
    protocol: PROTOCOL_VERSION,
    seq,
    serverTime: serverTime(),
    orders: service.snapshotOrders(conn.role!, conn.watched),
    menu: service.menu,
    ordering: service.ordering(),
    pushPublicKey: push.publicKey,
    // With a passcode, dev messages are for the signed-in tablet only, so the phone isn't offered them.
    devTools: config.devTools && (!gate.required || conn.role === 'barista'),
    timeZone: config.orders.timeZone,
  });

  const refused = (role: Role, clientId: string) => {
    if (!refusal || clock.wall() >= refusal.until) return false;
    switch (refusal.target) {
      case 'all':
        return true;
      case 'self':
        return refusal.clientId === clientId;
      case 'customers':
        return role === 'customer';
      case 'baristas':
        return role === 'barista';
    }
  };

  const handleHello = (conn: Conn, msg: Extract<ClientMessage, { type: 'hello' }>) => {
    if (refused(msg.role, msg.clientId)) {
      conn.ws.close(CLOSE_DEV_REFUSED, 'dev: reconnect refused');
      return;
    }
    if (msg.role === 'barista' && !gate.verifyToken(msg.deviceToken)) {
      // Not signed in (no token, or the passcode changed since it was issued). Never become a
      // barista: the tablet shows the passcode step (T0-5) and does not retry.
      const hadToken = msg.deviceToken !== undefined;
      log.warn(
        `refused a tablet connection: ${hadToken ? 'its device token is no longer valid' : 'it sent no device token'} (client ${logSafe(msg.clientId, 8)})`,
      );
      if (conn.ready && conn.role === 'barista') {
        // A second hello on a live barista connection (a re-check) that fails: it is a barista no more.
        service.baristaLeft();
        scheduler.run();
      }
      conn.role = null;
      conn.ready = false;
      conn.watched = new Set();
      send(conn, {
        type: 'auth_required',
        reason: hadToken ? 'token_rejected' : 'passcode_required',
      });
      conn.ws.close(CLOSE_AUTH_REQUIRED, 'barista passcode needed');
      return;
    }
    const wasBarista = conn.ready && conn.role === 'barista';
    conn.role = msg.role;
    conn.clientId = msg.clientId;
    conn.watched = new Set();
    if (msg.role === 'customer')
      for (const a of msg.orders ?? []) {
        const order = service.verifyAccess(a);
        if (order) conn.watched.add(order.id);
      }
    send(conn, snapshot(conn));
    conn.ready = true;
    log.info(
      `${msg.role === 'barista' ? 'tablet' : 'phone'} connected (client ${logSafe(msg.clientId, 8)}, ${conn.watched.size} watched)`,
    );
    if (msg.role === 'barista' && !wasBarista) {
      if (service.baristaJoined()) broadcastOrdering();
      scheduler.run();
    } else if (msg.role === 'customer' && wasBarista) {
      service.baristaLeft();
      scheduler.run();
    }
  };

  const handleDev = (conn: Conn, msg: Extract<ClientMessage, { type: 'dev' }>, key: string) => {
    const a = msg.action;
    const ok = { type: 'result', requestId: msg.requestId, ok: true } satisfies ServerMessage;
    service.cacheReply(key, ok);
    switch (a.type) {
      case 'fail_next_payment':
        payment.failNextPayment();
        log.info('dev: the next payment will fail');
        break;
      case 'advance_clock':
      case 'reset_clock': {
        service.setClockOffset(a.type === 'reset_clock' ? 0 : clock.offsetMs() + a.ms);
        log.info(`dev: server clock now ${serverTime()} (offset ${clock.offsetMs()} ms)`);
        scheduler.run();
        // Every client re-reads serverTime from this, so countdowns follow the moved clock.
        broadcastOrdering();
        break;
      }
      case 'drop_connections': {
        send(conn, ok);
        refusal = a.refuseReconnectMs
          ? { target: a.target, clientId: conn.clientId, until: clock.wall() + a.refuseReconnectMs }
          : null;
        let dropped = 0;
        for (const c of conns) {
          const match =
            a.target === 'all' ||
            (a.target === 'self' && c.clientId === conn.clientId) ||
            (a.target === 'customers' && c.role === 'customer') ||
            (a.target === 'baristas' && c.role === 'barista');
          if (match) {
            c.ws.close(CLOSE_DEV_DROPPED, 'dev: connection dropped');
            dropped++;
          }
        }
        log.info(
          `dev: dropped ${dropped} connection(s) (${a.target})${a.refuseReconnectMs ? `, refusing reconnects for ${a.refuseReconnectMs} ms` : ''}`,
        );
        return;
      }
      case 'restore_connections':
        refusal = null;
        log.info('dev: reconnects allowed again');
        break;
    }
    send(conn, ok);
  };

  const dispatch = (conn: Conn, msg: ClientMessage) => {
    if (msg.type === 'ping') {
      send(conn, { type: 'pong', at: msg.at, serverTime: serverTime() });
      return;
    }
    if (msg.type === 'hello') return handleHello(conn, msg);
    // The passcode questions come before hello: the tablet asks them while it has no token.
    if (msg.type === 'passcode_status')
      return send(conn, { type: 'passcode_state', requestId: msg.requestId, ...gate.status() });
    if (msg.type === 'passcode_check')
      return send(conn, {
        type: 'passcode_result',
        requestId: msg.requestId,
        outcome: gate.check(msg.passcode),
      });
    const requestId = 'requestId' in msg ? msg.requestId : undefined;
    if (!conn.ready || !conn.role) return error(conn, 'bad_message', 'Send hello first', requestId);
    if (msg.type === 'dev' && !config.devTools)
      return error(conn, 'not_allowed', 'Dev tools are off (DEV_TOOLS=1 turns them on)', requestId);
    if (msg.type === 'dev' && gate.required && conn.role !== 'barista')
      return error(conn, 'not_allowed', 'Dev tools need a signed-in tablet', requestId);
    if (
      (CUSTOMER_TYPES.has(msg.type) && conn.role !== 'customer') ||
      (BARISTA_TYPES.has(msg.type) && conn.role !== 'barista')
    )
      return error(conn, 'not_allowed', `${msg.type} is not allowed for ${conn.role}`, requestId);

    if (msg.type === 'watch_order') {
      const order = service.verifyAccess(msg.access);
      if (!order) return error(conn, 'not_allowed', 'Unknown order or wrong token');
      conn.watched.add(order.id);
      send(conn, {
        type: 'order_updated',
        seq,
        serverTime: serverTime(),
        order: service.view(order, 'customer'),
        events: [],
      });
      return;
    }
    // Checkouts are idempotent by checkout key (5.7) and always answer with the current order.
    if (msg.type === 'checkout') return apply(conn, service.checkout(msg));
    if (msg.type === 'checkout_status') return apply(conn, service.checkoutStatus(msg));

    const key = `${conn.clientId}:${msg.requestId}`;
    const cached = service.cachedReply(key);
    if (cached !== undefined) {
      send(conn, cached as ServerMessage);
      return;
    }
    switch (msg.type) {
      case 'dev':
        return handleDev(conn, msg, key);
      case 'customer_action':
        return apply(conn, service.customerAction(msg, key));
      case 'push_subscribe':
        return apply(conn, service.pushSubscribe(msg, key));
      case 'push_unsubscribe':
        return apply(conn, service.pushUnsubscribe(msg, key));
      case 'barista_action':
        return apply(conn, service.baristaAction(msg, key));
      case 'acknowledge':
        return apply(conn, service.acknowledge(msg, key));
      case 'mark_unavailable':
        return apply(conn, service.markUnavailable(msg, key));
      case 'make_available':
        return apply(conn, service.makeAvailable(msg, key));
    }
  };

  const preHello = { ...DEFAULT_PRE_HELLO_LIMITS, ...deps.preHello };

  const onMessage = (conn: Conn, data: RawData, isBinary: boolean) => {
    conn.alive = true;
    if (conn.role === null) {
      // Not signed in as anything yet: a modest message-rate cap (§9.3a).
      const t = Date.now();
      if (t - conn.preHelloWindowStart >= preHello.windowMs) {
        conn.preHelloWindowStart = t;
        conn.preHelloCount = 0;
      }
      if (++conn.preHelloCount > preHello.maxMessages) {
        if (conn.preHelloCount === preHello.maxMessages + 1)
          log.warn(`closed socket ${conn.id}: too many messages before hello`);
        conn.ws.close(CLOSE_TOO_MANY_MESSAGES, 'too many messages');
        return;
      }
    }
    let raw: unknown;
    try {
      if (isBinary) throw new Error('binary');
      raw = JSON.parse(data.toString());
    } catch {
      return error(conn, 'bad_message', 'Messages must be JSON text');
    }
    const obj = (raw ?? {}) as Record<string, unknown>;
    const requestId = typeof obj.requestId === 'string' ? obj.requestId : undefined;
    if (obj.type === 'hello' && obj.protocol !== PROTOCOL_VERSION)
      return error(
        conn,
        'protocol_mismatch',
        `Server speaks protocol ${PROTOCOL_VERSION}; reload the app`,
      );
    const parsed = parseClientMessage(raw);
    if (!parsed.ok) return error(conn, 'bad_message', parsed.error, requestId);
    if (
      parsed.message.type === 'push_subscribe' &&
      !isAllowedPushEndpoint(parsed.message.subscription.endpoint, config.pushAllowedHostSuffixes)
    )
      return error(
        conn,
        'bad_message',
        'Push endpoint must be on a known push service host',
        requestId,
      );
    try {
      dispatch(conn, parsed.message);
    } catch (e) {
      log.error(`failed to handle ${parsed.message.type}`, e);
      const m = parsed.message;
      if (requestId && m.type !== 'checkout' && m.type !== 'checkout_status' && m.type !== 'dev')
        send(conn, {
          type: 'result',
          requestId,
          ok: false,
          refusal: { kind: 'failed', detail: 'server error' },
        });
      else error(conn, 'server_error', 'Something went wrong on the server', requestId);
    }
  };

  /* --------------------------------------------------------------- HTTP + upgrade */

  const http: Server = createHttpServer((req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Cache-Control', 'no-store');
    const path = new URL(req.url ?? '/', 'http://x').pathname;
    const json = (status: number, body: unknown) => {
      res.writeHead(status, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(body));
    };
    if (req.method === 'OPTIONS') {
      res.writeHead(204, { 'Access-Control-Allow-Methods': 'GET' });
      res.end();
    } else if (req.method === 'GET' && path === '/health')
      json(200, {
        ok: true,
        protocol: PROTOCOL_VERSION,
        serverTime: serverTime(),
        push: push.enabled,
        devTools: config.devTools,
      });
    else if (req.method === 'GET' && path === '/push/public-key')
      json(200, { publicKey: push.publicKey });
    else json(404, { error: 'not_found' });
  });

  const extraOrigins = new Set(config.allowedOrigins);
  const originAllowed = (origin: string) => isLocalOrigin(origin) || extraOrigins.has(origin);

  const wss = new WebSocketServer({ noServer: true, maxPayload: MAX_MESSAGE_BYTES });
  http.on('upgrade', (req: IncomingMessage, socket: Duplex, head: Buffer) => {
    const path = new URL(req.url ?? '/', 'http://x').pathname;
    if (path !== SYNC_PATH) {
      socket.end('HTTP/1.1 404 Not Found\r\n\r\n');
      return;
    }
    // Browsers always send Origin on a WebSocket upgrade and a page can't change it, so this
    // stops other web pages from using the visitor's browser to reach the server. Clients that
    // are not browsers send no Origin and are not constrained by it.
    const origin = req.headers.origin;
    if (origin !== undefined && !originAllowed(origin)) {
      log.warn(
        `refused a WebSocket from origin ${logSafe(origin, 100)} (to allow this page, add its full address to ALLOWED_ORIGINS and restart the server)`,
      );
      socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');
      return;
    }
    if (refusal?.target === 'all' && clock.wall() < refusal.until) {
      socket.end('HTTP/1.1 503 Service Unavailable\r\n\r\n');
      return;
    }
    wss.handleUpgrade(req, socket, head, (ws) => wss.emit('connection', ws, req));
  });

  wss.on('connection', (ws: WebSocket) => {
    const conn: Conn = {
      id: nextConnId++,
      ws,
      role: null,
      clientId: null,
      watched: new Set(),
      ready: false,
      alive: true,
      preHelloCount: 0,
      preHelloWindowStart: Date.now(),
      helloTimer: null,
    };
    conns.add(conn);
    conn.helloTimer = setTimeout(() => {
      conn.helloTimer = null;
      if (conn.role !== null) return;
      log.info(`closed socket ${conn.id}: no hello`);
      conn.ws.close(CLOSE_NO_HELLO, 'no hello');
    }, preHello.helloTimeoutMs);
    conn.helloTimer.unref();
    ws.on('message', (data, isBinary) => onMessage(conn, data, isBinary));
    ws.on('pong', () => (conn.alive = true));
    ws.on('error', (e) => log.warn(`socket ${conn.id}: ${e.message}`));
    ws.on('close', () => {
      if (conn.helloTimer) clearTimeout(conn.helloTimer);
      conns.delete(conn);
      if (conn.ready && conn.role === 'barista') {
        service.baristaLeft();
        log.info('tablet disconnected');
        scheduler.run();
      }
    });
  });

  const heartbeat = setInterval(() => {
    for (const c of conns) {
      if (!c.alive) {
        c.ws.terminate();
        continue;
      }
      c.alive = false;
      c.ws.ping();
    }
  }, HEARTBEAT_MS);
  heartbeat.unref();

  await new Promise<void>((resolve, reject) => {
    http.once('error', reject);
    http.listen(config.port, config.host, () => {
      http.off('error', reject);
      resolve();
    });
  });
  const port = (http.address() as AddressInfo).port;
  const shownHost = config.host === '0.0.0.0' ? 'localhost' : config.host;
  scheduler.start();

  log.info(`LEVEL Brew order server, protocol v${PROTOCOL_VERSION}`);
  log.info(
    `database ${config.databasePath} (schema v${SCHEMA_VERSION}, ${service.orderCount} order(s), menu ${service.menu.items.length} items)`,
  );
  log.info(
    push.enabled
      ? 'push: on'
      : 'push: off (set VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY and VAPID_SUBJECT to turn it on)',
  );
  log.info(
    gate.required
      ? 'barista passcode: on (tablets enter it once; a changed passcode signs every tablet out)'
      : `barista passcode: off (BARISTA_PASSCODE is not set; this server is reachable only from this computer, HOST=${config.host})`,
  );
  log.info(
    config.devTools
      ? `dev tools: on (DEV_TOOLS=1), server clock ${serverTime()}, offset ${clock.offsetMs()} ms`
      : 'dev tools: off',
  );
  log.info(
    config.allowedOrigins.length
      ? `browser origins: localhost, 127.0.0.1 and ${config.allowedOrigins.join(', ')}`
      : 'browser origins: localhost and 127.0.0.1 only (ALLOWED_ORIGINS adds more)',
  );
  const o = config.orders;
  log.info(
    `cafe hours ${o.openingHours.open}-${o.openingHours.close} ${o.timeZone}; ordering ${service.ordering().open ? 'open' : 'closed'} now`,
  );
  log.info(
    `listening on ws://${shownHost}:${port}${SYNC_PATH} (health http://${shownHost}:${port}/health)`,
  );

  let stopped = false;
  return {
    url: `ws://${shownHost}:${port}${SYNC_PATH}`,
    httpUrl: `http://${shownHost}:${port}`,
    port,
    service,
    payment,
    push,
    clock,
    scheduler,
    connections: () => conns.size,
    async stop() {
      if (stopped) return;
      stopped = true;
      scheduler.stop();
      clearInterval(heartbeat);
      for (const c of conns) c.ws.close(1001, 'server shutting down');
      await Promise.race([push.idle(), new Promise((r) => setTimeout(r, 2000))]);
      await new Promise<void>((resolve) => {
        wss.close(() => resolve());
        for (const c of conns) c.ws.terminate();
      });
      await new Promise<void>((resolve) => {
        http.close(() => resolve());
        http.closeAllConnections();
      });
      store.close();
      log.info('stopped');
    },
  };
}
