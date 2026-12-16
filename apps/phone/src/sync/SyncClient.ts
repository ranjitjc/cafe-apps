/**
 * The phone's connection to the order server (build notes §4 and §9.3). Framework-free so it can
 * be tested with a fake WebSocket.
 *
 *  - One WebSocket per tab. `hello` first, with a stable clientId and every order access saved
 *    today; every (re)connect gets a full `snapshot` that replaces all local state.
 *  - `order_updated` is applied only when its `version` is higher than the one held (never `seq`).
 *  - Every request carries a fresh requestId and is settled by the one reply with that id,
 *    including `error` replies. If the socket closes first, the request is rejected with
 *    ConnectionLostError: callers keep their progress state and read the truth from the next
 *    snapshot (phone flow P6-N4, §5.6 Checking payment). Nothing is ever queued while offline.
 *  - Ping every PING_INTERVAL_MS; no pong within PONG_TIMEOUT_MS, a close (1001, 4000, 4001 or any
 *    other code) or a connect timeout means offline; retry with reconnectDelay(attempt).
 *  - Connection states for the P0 / P6 banners: online, offline (dropped, waiting to retry),
 *    reconnecting (a retry in progress), unreachable (the phone has a network but the server
 *    keeps failing: three attempts in a row that never reached a snapshot), and connecting
 *    (first load). The clock offset comes from every message's serverTime (§4 Clock).
 */
import {
  PING_INTERVAL_MS,
  PONG_TIMEOUT_MS,
  PROTOCOL_VERSION,
  parseServerMessage,
  reconnectDelay,
  type CheckoutResultMessage,
  type ClientMessage,
  type Menu,
  type OrderingState,
  type OrderView,
  type ResultMessage,
  type ServerMessage,
} from '@levelbrew/orders';

export type ConnStatus = 'connecting' | 'online' | 'offline' | 'reconnecting' | 'unreachable';

export interface OrderAccess {
  orderId: string;
  token: string;
}

export type ErrorMessage = Extract<ServerMessage, { type: 'error' }>;
export type Reply = ResultMessage | CheckoutResultMessage | ErrorMessage;
export type DomainEventLike = { type: string; [k: string]: unknown };

export interface SyncState {
  status: ConnStatus;
  /** A snapshot has arrived at least once in this page. */
  loaded: boolean;
  /** Before the first snapshot only: why it hasn't loaded (P1-7 / P1-8, P6-0a / P6-0b). */
  firstLoadError: 'offline' | 'server' | null;
  menu: Menu | null;
  ordering: OrderingState | null;
  orders: Record<string, OrderView>;
  pushPublicKey: string | null;
  devTools: boolean;
  /** The cafe's IANA time zone from the snapshot (build notes §9.3 step 3, §11.1), or null. */
  timeZone: string | null;
  /** serverTime − Date.now(), from the latest message. */
  offsetMs: number;
  /** Server time (ms) of the last message received: "Last updated {time}". */
  lastUpdated: number | null;
  /** Order ids whose access was sent in the hello that produced the current snapshot. */
  helloAccessIds: string[];
  /** Number of snapshots received (screens compare it to spot a refresh). */
  snapshotCount: number;
}

export type SyncEvent =
  | {
      type: 'snapshot';
      before: Record<string, OrderView>;
      after: Record<string, OrderView>;
      /** False for the first snapshot of the page. */
      reconnect: boolean;
    }
  | {
      type: 'order_updated';
      order: OrderView;
      before: OrderView | undefined;
      events: DomainEventLike[];
    }
  | { type: 'menu_updated'; before: Menu | null; menu: Menu }
  | { type: 'ordering_updated'; before: OrderingState | null; ordering: OrderingState }
  | { type: 'status'; from: ConnStatus; to: ConnStatus }
  | { type: 'watch_failed'; orderId: string };

/** What `fetchOrder` found: the order as the server has it now, or no order for this access. */
export type FetchResult = { kind: 'order'; order: OrderView } | { kind: 'not_found' };

type Timer = ReturnType<typeof setTimeout>;

/** How long `fetchOrder` waits for the server's `order_updated` before using what it holds. */
export const FETCH_TIMEOUT_MS = 10_000;

export class ConnectionLostError extends Error {
  constructor() {
    super('The connection closed before the reply arrived');
    this.name = 'ConnectionLostError';
  }
}

export class NotConnectedError extends Error {
  constructor() {
    super('Not connected to the order server');
    this.name = 'NotConnectedError';
  }
}

type WebSocketLike = Pick<WebSocket, 'send' | 'close' | 'readyState'> & {
  onopen: ((ev: Event) => void) | null;
  onclose: ((ev: CloseEvent) => void) | null;
  onerror: ((ev: Event) => void) | null;
  onmessage: ((ev: MessageEvent) => void) | null;
};
export type WebSocketFactory = (url: string) => WebSocketLike;

export interface SyncClientOptions {
  url: string;
  clientId: string;
  /** Today's saved order accesses (read at every hello). */
  getAccesses: () => OrderAccess[];
  createSocket?: WebSocketFactory;
  isOnline?: () => boolean;
  random?: () => number;
  /** Connect timeout: no snapshot this long after opening a socket counts as a failure. */
  connectTimeoutMs?: number;
}

const OPEN = 1;
export const UNREACHABLE_AFTER_FAILURES = 3;

type RequestMessage = Extract<ClientMessage, { requestId: string }>;

export class SyncClient {
  private opts: Required<Omit<SyncClientOptions, 'createSocket'>> & {
    createSocket: WebSocketFactory;
  };
  private ws: WebSocketLike | null = null;
  private state: SyncState = {
    status: 'connecting',
    loaded: false,
    firstLoadError: null,
    menu: null,
    ordering: null,
    orders: {},
    pushPublicKey: null,
    devTools: false,
    timeZone: null,
    offsetMs: 0,
    lastUpdated: null,
    helloAccessIds: [],
    snapshotCount: 0,
  };
  private stateListeners = new Set<() => void>();
  private eventListeners = new Set<(e: SyncEvent) => void>();
  private pending = new Map<string, { resolve: (r: Reply) => void; reject: (e: Error) => void }>();
  private fetches = new Map<
    string,
    { resolve: (r: FetchResult) => void; reject: (e: Error) => void; timer: Timer }[]
  >();
  private watching = new Set<string>();
  private attempt = 0;
  private failures = 0;
  private gotSnapshot = false;
  private retryTimer: ReturnType<typeof setTimeout> | null = null;
  private connectTimer: ReturnType<typeof setTimeout> | null = null;
  private pingTimer: ReturnType<typeof setInterval> | null = null;
  private pongTimer: ReturnType<typeof setTimeout> | null = null;
  private simulatedOffline = false;
  private started = false;
  private stopped = false;
  private sentAccessIds: string[] = [];
  private onOnline = () => this.retryNow();
  private onOffline = () => {
    if (this.ws) this.drop();
  };

  constructor(options: SyncClientOptions) {
    this.opts = {
      isOnline: () => (typeof navigator === 'undefined' ? true : navigator.onLine !== false),
      random: Math.random,
      connectTimeoutMs: 8000,
      createSocket: (url) => new WebSocket(url) as unknown as WebSocketLike,
      ...options,
    } as SyncClient['opts'];
  }

  /* ------------------------------------------------------------------ state & events */

  getState = (): SyncState => this.state;

  subscribe = (listener: () => void): (() => void) => {
    this.stateListeners.add(listener);
    return () => this.stateListeners.delete(listener);
  };

  onEvent(listener: (e: SyncEvent) => void): () => void {
    this.eventListeners.add(listener);
    return () => this.eventListeners.delete(listener);
  }

  /** Server-adjusted now (ms). */
  now(): number {
    return Date.now() + this.state.offsetMs;
  }

  private set(patch: Partial<SyncState>) {
    const from = this.state.status;
    this.state = { ...this.state, ...patch };
    for (const l of this.stateListeners) l();
    if (patch.status && patch.status !== from)
      this.emit({ type: 'status', from, to: patch.status });
  }

  private emit(e: SyncEvent) {
    for (const l of this.eventListeners) l(e);
  }

  /* ------------------------------------------------------------------ lifecycle */

  start(): void {
    if (this.started) return;
    this.started = true;
    if (typeof window !== 'undefined') {
      window.addEventListener('online', this.onOnline);
      window.addEventListener('offline', this.onOffline);
    }
    this.connect();
  }

  stop(): void {
    this.stopped = true;
    if (typeof window !== 'undefined') {
      window.removeEventListener('online', this.onOnline);
      window.removeEventListener('offline', this.onOffline);
    }
    this.clearTimers();
    const ws = this.ws;
    this.ws = null;
    if (ws) {
      ws.onopen = ws.onclose = ws.onerror = ws.onmessage = null;
      ws.close(1000, 'stopped');
    }
    this.rejectPending();
  }

  /** "Try again", the `online` event, or the tab shown again: reconnect now if not connected. */
  retryNow(): void {
    if (this.stopped || this.simulatedOffline) return;
    if (this.ws) {
      if (this.state.status === 'online') this.ping();
      return;
    }
    if (this.retryTimer) clearTimeout(this.retryTimer);
    this.retryTimer = null;
    this.attempt = 0;
    this.connect();
  }

  /** Dev panel: behave as if this phone lost its network (client side only). */
  setSimulatedOffline(on: boolean): void {
    this.simulatedOffline = on;
    if (on) {
      if (this.retryTimer) clearTimeout(this.retryTimer);
      this.retryTimer = null;
      if (this.ws) this.drop();
      else this.markDisconnected();
    } else {
      this.retryNow();
    }
  }

  isSimulatedOffline(): boolean {
    return this.simulatedOffline;
  }

  private online(): boolean {
    return !this.simulatedOffline && this.opts.isOnline();
  }

  private connect() {
    if (this.stopped || this.ws) return;
    if (!this.online()) {
      this.markDisconnected();
      return;
    }
    if (this.state.loaded) this.set({ status: 'reconnecting' });
    this.gotSnapshot = false;
    let ws: WebSocketLike;
    try {
      ws = this.opts.createSocket(this.opts.url);
    } catch {
      this.failed();
      return;
    }
    this.ws = ws;
    ws.onopen = () => this.hello();
    ws.onmessage = (ev) => this.receive(ev.data);
    ws.onerror = () => {
      // A close event always follows; nothing to do here.
    };
    ws.onclose = () => {
      if (this.ws === ws) this.drop();
    };
    this.connectTimer = setTimeout(() => {
      if (this.ws === ws && !this.gotSnapshot) this.drop();
    }, this.opts.connectTimeoutMs);
  }

  private hello() {
    const accesses = this.opts.getAccesses();
    this.sentAccessIds = accesses.map((a) => a.orderId);
    this.watching = new Set(this.sentAccessIds);
    this.rawSend({
      type: 'hello',
      protocol: PROTOCOL_VERSION,
      role: 'customer',
      clientId: this.opts.clientId,
      ...(accesses.length ? { orders: accesses.slice(0, 50) } : {}),
    });
  }

  /** The socket is gone (closed by either side, timed out, or no pong): offline, then retry. */
  private drop() {
    const ws = this.ws;
    this.ws = null;
    this.clearTimers();
    if (ws) {
      ws.onopen = ws.onclose = ws.onerror = ws.onmessage = null;
      try {
        ws.close();
      } catch {
        // already closed
      }
    }
    this.rejectPending();
    if (!this.gotSnapshot) this.failures += 1;
    this.markDisconnected();
    this.scheduleRetry();
  }

  private failed() {
    this.ws = null;
    this.failures += 1;
    this.markDisconnected();
    this.scheduleRetry();
  }

  private markDisconnected() {
    const online = this.online();
    if (!this.state.loaded) {
      if (this.failures > 0 || !online)
        this.set({ firstLoadError: online ? 'server' : 'offline', status: 'connecting' });
      return;
    }
    if (online && this.failures >= UNREACHABLE_AFTER_FAILURES) this.set({ status: 'unreachable' });
    else if (this.state.status !== 'unreachable' || !online) this.set({ status: 'offline' });
  }

  private scheduleRetry() {
    if (this.stopped || this.retryTimer || !this.online()) return;
    const delay = reconnectDelay(this.attempt, this.opts.random);
    this.attempt += 1;
    this.retryTimer = setTimeout(() => {
      this.retryTimer = null;
      this.connect();
    }, delay);
  }

  private clearTimers() {
    if (this.connectTimer) clearTimeout(this.connectTimer);
    if (this.pingTimer) clearInterval(this.pingTimer);
    if (this.pongTimer) clearTimeout(this.pongTimer);
    this.connectTimer = this.pingTimer = this.pongTimer = null;
  }

  private rejectPending() {
    const pending = [...this.pending.values()];
    this.pending.clear();
    for (const p of pending) p.reject(new ConnectionLostError());
    const fetches = [...this.fetches.values()].flat();
    this.fetches.clear();
    for (const f of fetches) {
      clearTimeout(f.timer);
      f.reject(new ConnectionLostError());
    }
  }

  private settleFetch(orderId: string, result: FetchResult) {
    const waiting = this.fetches.get(orderId);
    if (!waiting) return;
    this.fetches.delete(orderId);
    for (const f of waiting) {
      clearTimeout(f.timer);
      f.resolve(result);
    }
  }

  private ping() {
    if (!this.ws || this.ws.readyState !== OPEN) return;
    this.rawSend({ type: 'ping', at: Date.now() });
    if (this.pongTimer) return;
    this.pongTimer = setTimeout(() => {
      this.pongTimer = null;
      this.drop();
    }, PONG_TIMEOUT_MS);
  }

  /* ------------------------------------------------------------------ sending */

  private rawSend(msg: ClientMessage): boolean {
    if (!this.ws || this.ws.readyState !== OPEN) return false;
    this.ws.send(JSON.stringify(msg));
    return true;
  }

  /** True when requests can be sent (snapshot received on the current socket). */
  connected(): boolean {
    return !!this.ws && this.gotSnapshot && this.ws.readyState === OPEN;
  }

  /** Send a request and wait for the reply with the same requestId. */
  request(msg: RequestMessage): Promise<Reply> {
    if (!this.connected()) return Promise.reject(new NotConnectedError());
    return new Promise<Reply>((resolve, reject) => {
      this.pending.set(msg.requestId, { resolve, reject });
      if (!this.rawSend(msg)) {
        this.pending.delete(msg.requestId);
        reject(new NotConnectedError());
      }
    });
  }

  /** Watch an order whose access was saved after the last hello (another tab placed it). */
  watch(access: OrderAccess): void {
    if (this.watching.has(access.orderId) || !this.connected()) return;
    this.watching.add(access.orderId);
    this.lastWatch = access.orderId;
    this.rawSend({ type: 'watch_order', access });
  }
  private lastWatch: string | null = null;

  /**
   * Fetch one order again (phone P6-28: after a `failed` customer action, before deciding what
   * to show). Sends `watch_order` even if this socket already watches it; the server answers with
   * `order_updated` (`events: []`, applied only if newer) or `error not_allowed` (not found).
   * Rejects with ConnectionLostError if the socket closes first (P6-N4). If no answer comes in
   * FETCH_TIMEOUT_MS, resolves with the order this client holds.
   */
  fetchOrder(access: OrderAccess): Promise<FetchResult> {
    if (!this.connected()) return Promise.reject(new NotConnectedError());
    return new Promise<FetchResult>((resolve, reject) => {
      const timer = setTimeout(() => {
        const held = this.state.orders[access.orderId];
        this.settleFetch(
          access.orderId,
          held ? { kind: 'order', order: held } : { kind: 'not_found' },
        );
      }, FETCH_TIMEOUT_MS);
      const list = this.fetches.get(access.orderId) ?? [];
      list.push({ resolve, reject, timer });
      this.fetches.set(access.orderId, list);
      this.watching.add(access.orderId);
      this.lastWatch = access.orderId;
      if (!this.rawSend({ type: 'watch_order', access })) {
        clearTimeout(timer);
        this.fetches.delete(access.orderId);
        reject(new ConnectionLostError());
      }
    });
  }

  /* ------------------------------------------------------------------ receiving */

  private receive(data: unknown) {
    let raw: unknown;
    try {
      raw = JSON.parse(String(data));
    } catch {
      return;
    }
    const parsed = parseServerMessage(raw);
    if (!parsed.ok) {
      console.warn('[phone] ignored a server message that failed validation', parsed.error);
      return;
    }
    const msg = parsed.message;
    const serverTime = 'serverTime' in msg ? Date.parse(msg.serverTime) : null;
    const timePatch =
      serverTime !== null && !Number.isNaN(serverTime)
        ? { offsetMs: serverTime - Date.now(), lastUpdated: serverTime }
        : {};
    switch (msg.type) {
      case 'snapshot': {
        const before = this.state.orders;
        const after: Record<string, OrderView> = {};
        for (const o of msg.orders) after[o.id] = o;
        const reconnect = this.state.loaded;
        this.gotSnapshot = true;
        this.failures = 0;
        this.attempt = 0;
        if (this.connectTimer) clearTimeout(this.connectTimer);
        this.connectTimer = null;
        this.startPing();
        this.set({
          ...timePatch,
          status: 'online',
          loaded: true,
          firstLoadError: null,
          menu: msg.menu,
          ordering: msg.ordering,
          orders: after,
          pushPublicKey: msg.pushPublicKey,
          devTools: msg.devTools,
          timeZone: msg.timeZone ?? this.state.timeZone,
          helloAccessIds: this.sentAccessIds,
          snapshotCount: this.state.snapshotCount + 1,
        });
        this.emit({ type: 'snapshot', before, after, reconnect });
        return;
      }
      case 'order_updated': {
        const before = this.state.orders[msg.order.id];
        if (before && msg.order.version <= before.version) {
          this.set(timePatch);
          this.settleFetch(msg.order.id, { kind: 'order', order: before });
          return;
        }
        this.watching.add(msg.order.id);
        this.set({ ...timePatch, orders: { ...this.state.orders, [msg.order.id]: msg.order } });
        this.emit({ type: 'order_updated', order: msg.order, before, events: msg.events });
        this.settleFetch(msg.order.id, { kind: 'order', order: msg.order });
        return;
      }
      case 'menu_updated': {
        const before = this.state.menu;
        this.set({ ...timePatch, menu: msg.menu });
        this.emit({ type: 'menu_updated', before, menu: msg.menu });
        return;
      }
      case 'ordering_updated': {
        const before = this.state.ordering;
        this.set({ ...timePatch, ordering: msg.ordering });
        this.emit({ type: 'ordering_updated', before, ordering: msg.ordering });
        return;
      }
      case 'pong':
        if (this.pongTimer) clearTimeout(this.pongTimer);
        this.pongTimer = null;
        this.set(timePatch);
        return;
      case 'result':
      case 'checkout_result': {
        // The order in a reply is the current state: keep it if it is newer than what we hold.
        const order =
          msg.type === 'result'
            ? msg.order
            : msg.outcome.kind === 'created'
              ? msg.outcome.order
              : undefined;
        if (order) this.mergeOrder(order);
        this.settle(msg.requestId, msg);
        return;
      }
      case 'error':
        if (msg.requestId) this.settle(msg.requestId, msg);
        else if (msg.code === 'not_allowed' && this.lastWatch) {
          const orderId = this.lastWatch;
          this.lastWatch = null;
          if (this.fetches.has(orderId)) this.settleFetch(orderId, { kind: 'not_found' });
          else this.emit({ type: 'watch_failed', orderId });
        } else console.warn('[phone] server error', msg.code, msg.message);
        return;
    }
  }

  private mergeOrder(order: OrderView) {
    const held = this.state.orders[order.id];
    if (held && order.version <= held.version) return;
    this.watching.add(order.id);
    this.set({ orders: { ...this.state.orders, [order.id]: order } });
  }

  private settle(requestId: string, reply: Reply) {
    const p = this.pending.get(requestId);
    if (!p) return;
    this.pending.delete(requestId);
    p.resolve(reply);
  }

  private startPing() {
    if (this.pingTimer) clearInterval(this.pingTimer);
    this.pingTimer = setInterval(() => this.ping(), PING_INTERVAL_MS);
  }
}
