/**
 * Test harness: a fake WebSocket the tests drive as the server, message builders, order
 * builders on top of the real state machine (@levelbrew/orders), and a render helper for the app.
 */
import {
  applyBarista,
  applyCustomer,
  markUnavailable,
  toBaristaView,
  tick,
  type BaristaAction,
  type CustomerCommand,
  type CueStorage,
  type DomainEvent,
  type Menu,
  type Order,
  type OrderView,
  type UnavailableTarget,
} from '@levelbrew/orders';
import { ctxAt, receivedOrder, T0, testMenu } from '@levelbrew/orders/test-fixtures';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Fragment, StrictMode } from 'react';
import { vi } from 'vitest';
import { App, type AppProps } from '../App.tsx';
import type { Services } from '../app/services.ts';
import type { SoundKind, SoundPlayer, SoundState } from '../device/sound.ts';
import { memoryTokenStore } from '../passcode/tokens.ts';
import type { WebSocketLike } from '../sync/connection.ts';

/* ---------------------------------------------------------------------------------------- */
/* Fake socket                                                                               */
/* ---------------------------------------------------------------------------------------- */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Sent = Record<string, any>;

export class FakeSocket implements WebSocketLike {
  readyState = 0;
  sent: Sent[] = [];
  closedByClient = false;
  onopen: ((ev: unknown) => void) | null = null;
  onclose: ((ev: unknown) => void) | null = null;
  onerror: ((ev: unknown) => void) | null = null;
  onmessage: ((ev: { data: unknown }) => void) | null = null;
  constructor(public url: string) {}
  send(data: string) {
    this.sent.push(JSON.parse(data) as Sent);
  }
  /** Client-initiated close: like the browser, the close event comes later (never here). */
  close() {
    this.readyState = 3;
    this.closedByClient = true;
  }
  /* server side */
  open() {
    this.readyState = 1;
    this.onopen?.({});
  }
  receive(message: unknown) {
    this.onmessage?.({ data: JSON.stringify(message) });
  }
  /** The server (or the network) closes the connection. */
  drop() {
    this.readyState = 3;
    this.onclose?.({});
  }
  last(type: string): Sent | undefined {
    return [...this.sent].reverse().find((m) => m.type === type);
  }
  all(type: string): Sent[] {
    return this.sent.filter((m) => m.type === type);
  }
}

/* ---------------------------------------------------------------------------------------- */
/* Server messages                                                                           */
/* ---------------------------------------------------------------------------------------- */

let seq = 0;
export const iso = (d: Date | number) => new Date(d).toISOString();

export function ordering(paused = false) {
  return {
    open: true,
    paused,
    opensAt: '2026-12-05T07:30:00.000Z',
    orderingEndsAt: '2026-12-05T16:30:00.000Z',
    closesAt: '2026-12-05T17:00:00.000Z',
  };
}

export function snapshotMsg(
  orders: OrderView[],
  opts: {
    now?: Date | number;
    menu?: Menu;
    paused?: boolean;
    devTools?: boolean;
    /** The cafe's time zone, as the server sends it (UTC in the tests). */
    timeZone?: string | null;
  } = {},
) {
  const timeZone = opts.timeZone === undefined ? 'UTC' : opts.timeZone;
  return {
    type: 'snapshot',
    ...(timeZone ? { timeZone } : {}),
    protocol: 1,
    seq: ++seq,
    serverTime: iso(opts.now ?? T0),
    orders,
    menu: opts.menu ?? testMenu(),
    ordering: ordering(opts.paused),
    pushPublicKey: null,
    devTools: opts.devTools ?? true,
  };
}

export function updatedMsg(order: OrderView, events: DomainEvent[] = [], now: Date | number = T0) {
  return { type: 'order_updated', seq: ++seq, serverTime: iso(now), order, events };
}

export function menuMsg(menu: Menu, now: Date | number = T0) {
  return { type: 'menu_updated', seq: ++seq, serverTime: iso(now), menu, events: [] };
}

export function okMsg(requestId: string, order?: OrderView) {
  return { type: 'result', requestId, ok: true, ...(order ? { order } : {}) };
}

export function refusedMsg(requestId: string, refusal: Record<string, unknown>, order?: OrderView) {
  return { type: 'result', requestId, ok: false, refusal, ...(order ? { order } : {}) };
}

/* ---------------------------------------------------------------------------------------- */
/* Orders (built with the real state machine)                                                */
/* ---------------------------------------------------------------------------------------- */

export interface Built {
  order: Order;
  events: DomainEvent[];
}

export const view = (o: Order): OrderView => toBaristaView(o);

let orderCounter = 0;
/** A Received order: 2 x Latte (Regular, Oat milk) + 1 x Almond croissant, ASAP, at T0. */
export function newOrder(
  over: { id?: string; number?: number; name?: string; at?: Date; scheduled?: Date } = {},
): Order {
  const n = over.number ?? 42 + orderCounter++;
  const base = receivedOrder(
    {
      customerFirstName: over.name ?? 'Sam',
      ...(over.scheduled ? { pickup: { kind: 'scheduled', time: iso(over.scheduled) } } : {}),
    },
    { now: over.at ?? T0 },
  );
  const id = over.id ?? `order-${n}`;
  return {
    ...base,
    id,
    orderNumber: n,
    items: base.items.map((i, k) => ({ ...i, id: `${id}-item-${k + 1}` })),
  };
}

export function barista(order: Order, action: BaristaAction, at: Date = T0): Built {
  const r = applyBarista(order, action, ctxAt(at));
  if (!r.ok) throw new Error(`refused ${action}: ${r.refusal.kind}`);
  return { order: r.order, events: r.events };
}

export function customer(order: Order, cmd: CustomerCommand, at: Date = T0): Built {
  const r = applyCustomer(order, cmd, ctxAt(at));
  if (!r.ok) throw new Error(`refused ${cmd.type}: ${r.refusal.kind}`);
  return { order: r.order, events: r.events };
}

export function unavailable(
  orders: Order[],
  target: UnavailableTarget,
  at: Date = T0,
  menu: Menu = testMenu(),
) {
  return markUnavailable(menu, orders, target, ctxAt(at));
}

export function ticked(order: Order, at: Date): Built {
  return tick(order, ctxAt(at));
}

/* ---------------------------------------------------------------------------------------- */
/* Devices                                                                                   */
/* ---------------------------------------------------------------------------------------- */

export class FakeSound implements SoundPlayer {
  played: SoundKind[] = [];
  unlocks = 0;
  private listeners = new Set<() => void>();
  constructor(
    private state: SoundState = 'locked',
    private afterUnlock: SoundState = 'on',
  ) {}
  getState = () => this.state;
  subscribe = (l: () => void) => {
    this.listeners.add(l);
    return () => this.listeners.delete(l);
  };
  unlock() {
    this.unlocks++;
    this.state = this.afterUnlock;
    for (const l of this.listeners) l();
  }
  play(kind: SoundKind) {
    this.played.push(kind);
  }
}

export interface Note {
  type: string;
  freq: number;
  start: number;
  stop: number;
  ramps: [string, number, number][];
}

/** A Web Audio context that records every note it is asked to play (patterns.md §12.1 tests). */
export class FakeAudioContext {
  static last: FakeAudioContext | null = null;
  state: AudioContextState = 'suspended';
  currentTime = 0;
  destination = {} as AudioDestinationNode;
  notes: Note[] = [];
  constructor() {
    FakeAudioContext.last = this;
  }
  addEventListener() {}
  resume() {
    this.state = 'running';
    return Promise.resolve();
  }
  createBuffer() {
    return {} as AudioBuffer;
  }
  createBufferSource() {
    return { buffer: null, connect: () => {}, start: () => {} } as unknown as AudioBufferSourceNode;
  }
  createGain() {
    const ramps: [string, number, number][] = [];
    const rec = (kind: string) => (v: number, t: number) => ramps.push([kind, v, t]);
    const node = {
      gain: {
        setValueAtTime: rec('set'),
        exponentialRampToValueAtTime: rec('exp'),
        linearRampToValueAtTime: rec('lin'),
      },
      connect: (x: unknown) => x,
      ramps,
    };
    return node as unknown as GainNode;
  }
  createOscillator() {
    const note: Note = { type: '', freq: 0, start: -1, stop: -1, ramps: [] };
    this.notes.push(note);
    const osc = {
      set type(v: string) {
        note.type = v;
      },
      frequency: {
        setValueAtTime: (v: number) => {
          note.freq = v;
        },
      },
      connect: (gain: { ramps: Note['ramps'] }) => {
        note.ramps = gain.ramps;
        return gain;
      },
      start: (t: number) => {
        note.start = t;
      },
      stop: (t: number) => {
        note.stop = t;
      },
    };
    return osc as unknown as OscillatorNode;
  }
}

export function memoryCueStorage(
  initial: string | null = null,
): CueStorage & { value: string | null } {
  return {
    value: initial,
    load() {
      return this.value;
    },
    save(v: string) {
      this.value = v;
    },
  };
}

/* ---------------------------------------------------------------------------------------- */
/* Render                                                                                    */
/* ---------------------------------------------------------------------------------------- */

export interface Harness {
  sockets: FakeSocket[];
  server: () => FakeSocket;
  sound: FakeSound;
  screenControl: { enter: ReturnType<typeof vi.fn> };
  storage: ReturnType<typeof memoryCueStorage>;
  services: () => Services;
  user: ReturnType<typeof userEvent.setup>;
  unmount: () => void;
}

export function renderApp(
  opts: {
    url?: string;
    storage?: ReturnType<typeof memoryCueStorage>;
    sound?: FakeSound;
    /** A real player instead of the FakeSound (e.g. WebAudioSoundPlayer on a FakeAudioContext). */
    player?: SoundPlayer;
    /**
     * The stored device token. By default the tablet already has one ('test-token'), so T0 is
     * T0-1 ("Show orders") at once, as the order tests expect; pass `tokens: memoryTokenStore()`
     * for a tablet with none (T0-2 and the passcode step).
     */
    /** Wrap in React.StrictMode like main.tsx does (mount, clean up, mount again). */
    strict?: boolean;
  } & Partial<AppProps> = {},
): Harness {
  window.history.replaceState(null, '', opts.url ?? '/');
  const sockets: FakeSocket[] = [];
  const sound = opts.sound ?? new FakeSound();
  const storage = opts.storage ?? memoryCueStorage();
  const screenControl = { enter: vi.fn() };
  let services: Services | null = null;
  const user = userEvent.setup();
  const Wrap = opts.strict ? StrictMode : Fragment;
  const r = render(
    <Wrap>
      <App
        syncUrl="ws://test.invalid/ws"
        clientId="tablet-test"
        createSocket={(url) => {
          const s = new FakeSocket(url);
          sockets.push(s);
          return s;
        }}
        cueStorage={storage}
        sound={opts.player ?? sound}
        screen={screenControl}
        requestTimeoutMs={opts.requestTimeoutMs ?? 3000}
        tokens={opts.tokens ?? memoryTokenStore('test-token')}
        {...(opts.passcodeApi ? { passcodeApi: opts.passcodeApi } : {})}
        onServices={(s) => {
          services = s;
        }}
      />
    </Wrap>,
  );
  return {
    sockets,
    server: () => sockets[sockets.length - 1]!,
    sound,
    screenControl,
    storage,
    services: () => services!,
    user,
    unmount: r.unmount,
  };
}

/** T0 tap, the socket opens and the server answers hello with this snapshot. */
export async function startWith(
  h: Harness,
  orders: OrderView[],
  opts: Parameters<typeof snapshotMsg>[1] = {},
) {
  await h.user.click(screen.getByRole('button', { name: 'Show orders' }));
  act(() => {
    h.server().open();
    h.server().receive(snapshotMsg(orders, opts));
  });
}

/** Answer the last request of `type` with these messages (order_updated first, then result). */
export async function reply(h: Harness, type: string, build: (req: Sent) => unknown[]) {
  const req = h.server().last(type);
  if (!req) throw new Error(`no ${type} sent`);
  await act(async () => {
    for (const m of build(req)) h.server().receive(m);
  });
  return req;
}
