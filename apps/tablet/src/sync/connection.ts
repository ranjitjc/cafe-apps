/**
 * The tablet's one connection to the order server (docs/build/order-ahead.md §4, §9.3).
 *
 * The server is the only source of truth: this class holds what the server last sent and never
 * changes an order locally. Every (re)connect sends `hello` and replaces everything with the
 * snapshot. No order action is ever queued while offline (contract §5.5): `request` refuses to
 * send unless the snapshot is in.
 *
 * Phases (tablet flow §2.14, state inventory T1-1, T1-2, T1-6, T1d-1 to T1d-5):
 *  - loading             first connection, nothing loaded yet (T1-1)
 *  - first_load_offline  the first connection failed; retrying (T1-2, no "Last updated")
 *  - online              snapshot in; live updates
 *  - offline             connection lost after a load (T1d-1); `attempting` = a retry is in
 *                        progress (T1d-2 "Reconnecting…"); `pausedLine` after 2 min by the
 *                        tablet's own count (T1d-3)
 *  - refreshing          connected again, waiting for the snapshot (T1-6)
 * Back online (T1d-4 / T1d-5) is `backOnline`, set from the snapshot's pause state, never on the
 * first load (tablet flow §2.14 step 6).
 *
 * Signed out (barista passcode, passcode.md 2.3 C): when the server answers `hello` with
 * `auth_required` (the device token no longer works), the connection stops for good (no retries,
 * no offline banner), pending requests are dropped, and `signedOut` is set. The held orders stay in
 * memory only so that signing in again is a normal reconnect (T0-16): nothing shows them while
 * `signedOut`. `start()` after a correct passcode connects again.
 */
import {
  defaultConfig,
  parseServerMessage,
  PING_INTERVAL_MS,
  PONG_TIMEOUT_MS,
  PROTOCOL_VERSION,
  reconnectDelay,
  type ClientMessage,
  type DomainEvent,
  type Menu,
  type OrderView,
  type ResultMessage,
  type SnapshotMessage,
} from '@levelbrew/orders';
import { timing } from '@levelbrew/design-system';
import { REQUEST_TIMEOUT_MS, newId } from '../config.ts';

export type Phase = 'idle' | 'loading' | 'first_load_offline' | 'online' | 'offline' | 'refreshing';

export type OrderingState = SnapshotMessage['ordering'];

export interface TabletState {
  phase: Phase;
  /** A connection attempt is in progress while offline (the "Reconnecting…" line, T1d-2). */
  attempting: boolean;
  /** A snapshot has been received at least once since the app started. */
  loaded: boolean;
  orders: Record<string, OrderView>;
  menu: Menu | null;
  ordering: OrderingState | null;
  /** Server time minus local time (every message's serverTime), for useNow. */
  offsetMs: number;
  devTools: boolean;
  /** Server-clock ms of the last message from the server ("Last updated {time}"). */
  lastUpdatedAt: number | null;
  /** Offline for longer than the pause threshold by the tablet's own count (T1d-3). */
  pausedLine: boolean;
  /** Back online message (T1d-4 resumed / T1d-5 plain); clears itself. */
  backOnline: null | 'resumed' | 'plain';
  /**
   * The cafe's IANA time zone from the snapshot (`SnapshotMessage['timeZone']`, build notes
   * §11.1); null until the first snapshot, or if a server leaves it out. Times on screen and the
   * cue record's business day use it (falling back to the shared default, `cafeTimeZone`).
   */
  timeZone: string | null;
  /** The server refused this tablet's device token: show the passcode step (T0-5), not the orders. */
  signedOut: boolean;
}

/** The cafe's time zone for `state`: the snapshot's, else the shared default. */
export function cafeTimeZone(state: Pick<TabletState, 'timeZone'>): string {
  return state.timeZone ?? defaultConfig.timeZone;
}

export type SnapshotKind = 'first' | 'reconnect' | 'recheck';

export interface SnapshotEvent {
  /** Orders held before this snapshot (null on the first load). */
  prev: Record<string, OrderView> | null;
  orders: OrderView[];
  kind: SnapshotKind;
  serverNow: number;
}

export interface OrderEvent {
  prev: OrderView | null;
  order: OrderView;
  events: DomainEvent[];
  serverNow: number;
}

export interface SignedOutEvent {
  /** `token_rejected`: a token was sent and refused. `passcode_required`: none was sent. */
  reason: 'token_rejected' | 'passcode_required';
  /** The order list had been loaded (so it was showing) before this. */
  wasLoaded: boolean;
}

export interface MenuEvent {
  menu: Menu;
  events: DomainEvent[];
}

export type Reply =
  | { kind: 'result'; message: ResultMessage }
  | { kind: 'error'; code: string; message: string }
  /** Connected, but no reply in time: the result is unknown (tablet flow §2.15). */
  | { kind: 'timeout' }
  /** The connection dropped before the reply arrived (OC-34). */
  | { kind: 'dropped' }
  /** Not sent: not connected, or the snapshot isn't in yet. */
  | { kind: 'offline' };

/** The parts of the browser WebSocket this uses (tests pass a fake). */
export interface WebSocketLike {
  readonly readyState: number;
  send(data: string): void;
  close(code?: number, reason?: string): void;
  onopen: ((ev: unknown) => void) | null;
  onclose: ((ev: unknown) => void) | null;
  onerror: ((ev: unknown) => void) | null;
  onmessage: ((ev: { data: unknown }) => void) | null;
}

/** A request without its requestId (added here). */
export type RequestMessage = ClientMessage extends infer M
  ? M extends { requestId: string }
    ? Omit<M, 'requestId'>
    : never
  : never;

interface Pending {
  resolve: (r: Reply) => void;
  timer: ReturnType<typeof setTimeout>;
}

export interface ConnectionOptions {
  url: string;
  clientId: string;
  createSocket?: (url: string) => WebSocketLike;
  /** Pause threshold for the tablet's own count (S5, OQ 8). */
  pauseAfterOfflineMs?: number;
  requestTimeoutMs?: number;
  backOnlineMs?: number;
  /** The device token to send in `hello` (read each time), or null when the tablet has none. */
  deviceToken?: () => string | null;
}

type Listener<T> = (event: T) => void;

const initialState: TabletState = {
  phase: 'idle',
  attempting: false,
  loaded: false,
  orders: {},
  menu: null,
  ordering: null,
  offsetMs: 0,
  devTools: false,
  lastUpdatedAt: null,
  pausedLine: false,
  backOnline: null,
  timeZone: null,
  signedOut: false,
};

export class TabletConnection {
  private state: TabletState = initialState;
  private readonly stateListeners = new Set<() => void>();
  private readonly snapshotListeners = new Set<Listener<SnapshotEvent>>();
  private readonly orderListeners = new Set<Listener<OrderEvent>>();
  private readonly menuListeners = new Set<Listener<MenuEvent>>();
  private readonly signedOutListeners = new Set<Listener<SignedOutEvent>>();
  private socket: WebSocketLike | null = null;
  private socketOpen = false;
  private attempt = 0;
  private stopped = true;
  private recheckPending = false;
  private offlineSince: number | null = null;
  private readonly pending = new Map<string, Pending>();
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private pingTimer: ReturnType<typeof setInterval> | null = null;
  private pongTimer: ReturnType<typeof setTimeout> | null = null;
  private pauseTimer: ReturnType<typeof setTimeout> | null = null;
  private backOnlineTimer: ReturnType<typeof setTimeout> | null = null;
  private readonly createSocket: (url: string) => WebSocketLike;
  private readonly pauseAfterOfflineMs: number;
  private readonly requestTimeoutMs: number;
  private readonly backOnlineMs: number;

  constructor(private readonly options: ConnectionOptions) {
    this.createSocket =
      options.createSocket ?? ((url) => new WebSocket(url) as unknown as WebSocketLike);
    this.pauseAfterOfflineMs = options.pauseAfterOfflineMs ?? defaultConfig.pauseAfterOfflineMs;
    this.requestTimeoutMs = options.requestTimeoutMs ?? REQUEST_TIMEOUT_MS;
    this.backOnlineMs = options.backOnlineMs ?? timing.bannerAutoClearDuration;
  }

  get clientId(): string {
    return this.options.clientId;
  }

  /* ------------------------------------------------------------------------------------ */
  /* Store                                                                                  */
  /* ------------------------------------------------------------------------------------ */

  getState = (): TabletState => this.state;

  subscribe = (listener: () => void): (() => void) => {
    this.stateListeners.add(listener);
    return () => this.stateListeners.delete(listener);
  };

  onSnapshot(listener: Listener<SnapshotEvent>): () => void {
    this.snapshotListeners.add(listener);
    return () => this.snapshotListeners.delete(listener);
  }

  onOrder(listener: Listener<OrderEvent>): () => void {
    this.orderListeners.add(listener);
    return () => this.orderListeners.delete(listener);
  }

  onMenu(listener: Listener<MenuEvent>): () => void {
    this.menuListeners.add(listener);
    return () => this.menuListeners.delete(listener);
  }

  onSignedOut(listener: Listener<SignedOutEvent>): () => void {
    this.signedOutListeners.add(listener);
    return () => this.signedOutListeners.delete(listener);
  }

  /** Server-clock now. */
  serverNow(): number {
    return Date.now() + this.state.offsetMs;
  }

  /** The cafe's time zone: the snapshot's, else the shared default (before the first snapshot). */
  timeZone(): string {
    return cafeTimeZone(this.state);
  }

  private set(patch: Partial<TabletState>) {
    this.state = { ...this.state, ...patch };
    for (const l of this.stateListeners) l();
  }

  /* ------------------------------------------------------------------------------------ */
  /* Lifecycle                                                                              */
  /* ------------------------------------------------------------------------------------ */

  /** Start connecting (after the T0 tap). Safe to call twice. */
  start(): void {
    if (!this.stopped) return;
    this.stopped = false;
    if (this.state.signedOut) {
      // Signing back in: a reconnect if the list had been loaded (T1-6, then T1d-4 or T1d-5),
      // else a normal first load (T1-1).
      this.set({ signedOut: false, phase: this.state.loaded ? 'refreshing' : 'loading' });
    } else if (this.state.phase === 'idle') this.set({ phase: 'loading' });
    this.connect();
  }

  /** The hello for this tablet, with its device token when it has one. */
  private hello(): ClientMessage {
    const deviceToken = this.options.deviceToken?.();
    return {
      type: 'hello',
      protocol: PROTOCOL_VERSION,
      role: 'barista',
      clientId: this.options.clientId,
      ...(deviceToken ? { deviceToken } : {}),
    };
  }

  /**
   * The server doesn't accept this tablet as the barista (passcode.md 2.3 C). Stop: no reconnect
   * loop, no offline banner. What the screens do about it is the app's (`onSignedOut`).
   */
  private handleAuthRequired(reason: SignedOutEvent['reason']) {
    const wasLoaded = this.state.loaded;
    this.stop();
    this.attempt = 0;
    this.offlineSince = null;
    this.recheckPending = false;
    this.set({
      signedOut: true,
      phase: wasLoaded ? 'offline' : 'idle',
      attempting: false,
      pausedLine: false,
      backOnline: null,
    });
    for (const l of this.signedOutListeners) l({ reason, wasLoaded });
  }

  stop(): void {
    this.stopped = true;
    this.clearTimers();
    const s = this.socket;
    this.socket = null;
    this.socketOpen = false;
    if (s) {
      s.onopen = s.onclose = s.onerror = s.onmessage = null;
      s.close(1000, 'stopped');
    }
    this.failPending('dropped');
  }

  /** Try to reconnect now instead of waiting for the backoff (the browser said it is online). */
  retryNow(): void {
    if (this.stopped || this.socket) return;
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    this.reconnectTimer = null;
    this.connect();
  }

  /**
   * Re-fetch everything without dropping the connection (a second `hello` gets a fresh
   * snapshot). Used when a request's result is unknown (tablet flow §2.15, T1f-3).
   */
  recheck(): boolean {
    if (!this.socket || !this.socketOpen) return false;
    this.recheckPending = true;
    this.sendRaw(this.hello());
    return true;
  }

  private connect() {
    if (this.stopped) return;
    let socket: WebSocketLike;
    try {
      socket = this.createSocket(this.options.url);
    } catch {
      this.handleClose(null);
      return;
    }
    this.socket = socket;
    this.socketOpen = false;
    if (this.state.phase === 'offline') this.set({ attempting: true });
    socket.onopen = () => {
      if (this.socket !== socket) return;
      this.socketOpen = true;
      if (this.state.loaded) this.set({ phase: 'refreshing', attempting: false });
      this.sendRaw(this.hello());
      this.startPing();
    };
    socket.onmessage = (ev) => {
      if (this.socket !== socket) return;
      this.handleMessage(ev.data);
    };
    socket.onerror = () => {
      // A close event always follows; handled there.
    };
    socket.onclose = () => {
      if (this.socket !== socket) return;
      this.handleClose(socket);
    };
  }

  private handleClose(socket: WebSocketLike | null) {
    if (socket) socket.onopen = socket.onclose = socket.onerror = socket.onmessage = null;
    this.socket = null;
    this.socketOpen = false;
    this.recheckPending = false;
    this.stopPing();
    this.failPending('dropped');
    if (this.stopped) return;
    if (!this.state.loaded) {
      this.set({ phase: 'first_load_offline', attempting: false });
    } else {
      // Once retrying has begun, "Reconnecting…" stays until the connection is back (T1d-2):
      // failed attempts (refused, or dropped before the snapshot) don't make it flicker.
      const alreadyOffline = this.offlineSince !== null;
      const attempting =
        alreadyOffline && (this.state.attempting || this.state.phase === 'refreshing');
      if (!alreadyOffline) {
        this.offlineSince = Date.now();
        this.schedulePausedLine();
      }
      if (this.backOnlineTimer) clearTimeout(this.backOnlineTimer);
      this.set({ phase: 'offline', attempting, backOnline: null });
    }
    const delay = reconnectDelay(this.attempt++);
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.connect();
    }, delay);
  }

  private schedulePausedLine() {
    if (this.pauseTimer) clearTimeout(this.pauseTimer);
    this.pauseTimer = setTimeout(() => {
      this.pauseTimer = null;
      if (this.state.phase === 'offline' || this.state.phase === 'refreshing')
        this.set({ pausedLine: true });
    }, this.pauseAfterOfflineMs);
  }

  private startPing() {
    this.stopPing();
    this.pingTimer = setInterval(() => {
      if (!this.socket || !this.socketOpen) return;
      this.sendRaw({ type: 'ping', at: Date.now() });
      if (this.pongTimer) return;
      this.pongTimer = setTimeout(() => {
        this.pongTimer = null;
        // No pong in time: the connection is dead (§4 Reconnection).
        const s = this.socket;
        if (s) {
          s.close(4002, 'no pong');
          this.handleClose(s);
        }
      }, PONG_TIMEOUT_MS);
    }, PING_INTERVAL_MS);
  }

  private stopPing() {
    if (this.pingTimer) clearInterval(this.pingTimer);
    if (this.pongTimer) clearTimeout(this.pongTimer);
    this.pingTimer = null;
    this.pongTimer = null;
  }

  private clearTimers() {
    this.stopPing();
    for (const t of [this.reconnectTimer, this.pauseTimer, this.backOnlineTimer])
      if (t) clearTimeout(t);
    this.reconnectTimer = this.pauseTimer = this.backOnlineTimer = null;
  }

  private failPending(kind: 'dropped') {
    for (const [, p] of this.pending) {
      clearTimeout(p.timer);
      p.resolve({ kind });
    }
    this.pending.clear();
  }

  /* ------------------------------------------------------------------------------------ */
  /* Messages                                                                               */
  /* ------------------------------------------------------------------------------------ */

  private sendRaw(message: ClientMessage) {
    try {
      this.socket?.send(JSON.stringify(message));
    } catch {
      // The close event follows.
    }
  }

  private noteServerTime(serverTime: string) {
    const offsetMs = Date.parse(serverTime) - Date.now();
    return { offsetMs, lastUpdatedAt: Date.now() + offsetMs };
  }

  private handleMessage(raw: unknown) {
    let data: unknown;
    try {
      data = typeof raw === 'string' ? JSON.parse(raw) : raw;
    } catch {
      return;
    }
    const parsed = parseServerMessage(data);
    if (!parsed.ok) {
      console.warn('[tablet] ignored a server message that failed validation', parsed.error);
      return;
    }
    const msg = parsed.message;
    switch (msg.type) {
      case 'snapshot':
        return this.handleSnapshot(msg);
      case 'order_updated': {
        const time = this.noteServerTime(msg.serverTime);
        const held = this.state.orders[msg.order.id] ?? null;
        if (held && held.version >= msg.order.version) {
          this.set(time);
          return;
        }
        this.set({ ...time, orders: { ...this.state.orders, [msg.order.id]: msg.order } });
        const event: OrderEvent = {
          prev: held,
          order: msg.order,
          events: msg.events as DomainEvent[],
          serverNow: time.lastUpdatedAt,
        };
        for (const l of this.orderListeners) l(event);
        return;
      }
      case 'menu_updated': {
        this.set({ ...this.noteServerTime(msg.serverTime), menu: msg.menu });
        for (const l of this.menuListeners)
          l({ menu: msg.menu, events: msg.events as DomainEvent[] });
        return;
      }
      case 'ordering_updated':
        this.set({ ...this.noteServerTime(msg.serverTime), ordering: msg.ordering });
        return;
      case 'auth_required':
        return this.handleAuthRequired(msg.reason);
      case 'pong':
        if (this.pongTimer) clearTimeout(this.pongTimer);
        this.pongTimer = null;
        this.set(this.noteServerTime(msg.serverTime));
        return;
      case 'result':
        return this.settle(msg.requestId, { kind: 'result', message: msg });
      case 'error':
        if (msg.requestId)
          this.settle(msg.requestId, { kind: 'error', code: msg.code, message: msg.message });
        else console.warn(`[tablet] server error ${msg.code}: ${msg.message}`);
        return;
      default:
        return;
    }
  }

  private handleSnapshot(msg: SnapshotMessage) {
    const time = this.noteServerTime(msg.serverTime);
    const wasLoaded = this.state.loaded;
    const kind: SnapshotKind = this.recheckPending ? 'recheck' : wasLoaded ? 'reconnect' : 'first';
    this.recheckPending = false;
    const prev = wasLoaded ? this.state.orders : null;
    const orders: Record<string, OrderView> = {};
    for (const o of msg.orders) orders[o.id] = o;
    this.attempt = 0;
    this.offlineSince = null;
    if (this.pauseTimer) clearTimeout(this.pauseTimer);
    this.pauseTimer = null;
    let backOnline = this.state.backOnline;
    if (kind === 'reconnect') {
      // Back online wording comes from the server's pause state, never the tablet's count (S6).
      backOnline = msg.ordering.paused ? 'resumed' : 'plain';
      if (this.backOnlineTimer) clearTimeout(this.backOnlineTimer);
      this.backOnlineTimer = setTimeout(() => {
        this.backOnlineTimer = null;
        this.set({ backOnline: null });
      }, this.backOnlineMs);
    }
    this.set({
      ...time,
      phase: 'online',
      attempting: false,
      loaded: true,
      orders,
      menu: msg.menu,
      ordering: msg.ordering,
      devTools: msg.devTools,
      pausedLine: false,
      backOnline,
      timeZone: msg.timeZone ?? this.state.timeZone,
    });
    const event: SnapshotEvent = { prev, orders: msg.orders, kind, serverNow: time.lastUpdatedAt };
    for (const l of this.snapshotListeners) l(event);
  }

  private settle(requestId: string, reply: Reply) {
    const p = this.pending.get(requestId);
    if (!p) return;
    clearTimeout(p.timer);
    this.pending.delete(requestId);
    p.resolve(reply);
  }

  /**
   * Send a request and wait for its one reply. Reuse `requestId` only to retry the same action
   * ("Try again"): the server answers a repeat with the stored reply and never applies it twice.
   */
  request(message: RequestMessage, requestId: string = newId()): Promise<Reply> {
    const ready = this.socket && this.socketOpen && this.state.phase === 'online';
    if (!ready) return Promise.resolve({ kind: 'offline' });
    return new Promise<Reply>((resolve) => {
      const timer = setTimeout(() => {
        this.pending.delete(requestId);
        resolve({ kind: 'timeout' });
      }, this.requestTimeoutMs);
      this.pending.set(requestId, { resolve, timer });
      this.sendRaw({ ...message, requestId } as ClientMessage);
    });
  }
}
