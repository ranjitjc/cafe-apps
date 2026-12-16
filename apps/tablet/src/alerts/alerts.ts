/**
 * Tablet alerts and attention (tablet flow §2.5, copy deck §4.3).
 *
 *  - "Just in" / "Time to start": tablet-local cues kept through a reload with the shared cue
 *    helper (@levelbrew/orders cues.ts; build notes §10.2). `syncCues` runs on every snapshot and
 *    every order update; its `alerts` are the only ones that sound. Restored cues are silent;
 *    with no stored record, nothing already open gets a cue.
 *  - "Check this order": from the server's `changesToCheck`. A change id the tablet hasn't seen
 *    before (live, or made while offline and seen in the reconnect snapshot) plays the change
 *    sound once; while any order has a change waiting, the change sound repeats 60 s after the
 *    last one (patterns.md §12.1: the reminder timer restarts from the last Sound B).
 *  - Sounds (patterns.md §12.1): one per kind per update; if both are due, Sound B (change)
 *    first, then Sound A (arrival / start-by), which the player starts 250 ms after B ends.
 *  - Announcements through the polite live region, starting with "Order {n}", batched by the
 *    live region when several arrive together. Running late and Pickup overdue are announced
 *    (a11y.flag) but have no sound or cue (rule 7). Countdowns are never announced.
 */
import {
  businessDay,
  cuesFor,
  fill,
  flagLabel,
  loadCueRecord,
  reasonLabel,
  saveCueRecord,
  statusLabel,
  syncCues,
  tabletCopy,
  touchOrder,
  type CueAlert,
  type CueRecord,
  type CueStorage,
  type DomainEvent,
  type LocalCue,
  type OrderView,
} from '@levelbrew/orders';
import type { OrderEvent, SnapshotEvent } from '../sync/connection.ts';
import type { SoundPlayer } from '../device/sound.ts';

export const REMINDER_INTERVAL_MS = 60_000;

export interface AlertsOptions {
  storage: CueStorage;
  sound: SoundPlayer;
  /** The cafe's time zone (the snapshot's), read when the business day is needed. */
  timeZone: () => string;
  /** A `{time}` in the cafe's zone, 12-hour en-US (the shared `formatTime`). */
  formatTime: (iso: string) => string;
  announce: (message: string) => void;
  reminderIntervalMs?: number;
}

export class AlertsController {
  private record: CueRecord | null;
  private loadedDay: string | null = null;
  private seenChanges = new Set<string>();
  private reminder: ReturnType<typeof setTimeout> | null = null;
  private waiting = false;
  private readonly listeners = new Set<() => void>();
  private version = 0;

  constructor(private readonly opts: AlertsOptions) {
    this.record = null;
  }

  /** Re-render signal for cue changes. */
  getVersion = () => this.version;
  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };
  private changed() {
    this.version++;
    for (const l of this.listeners) l();
  }

  /** The tablet-local cue showing on an order ("Time to start" wins over "Just in"). */
  localCue(orderId: string): LocalCue | null {
    const cues = cuesFor(this.record, orderId);
    return cues.includes('start_by') ? 'start_by' : (cues[0] ?? null);
  }

  /** First touch of an order (opened, or any of its actions tapped): clears its local cues. */
  touch(orderId: string): void {
    if (!this.record) return;
    const next = touchOrder(this.record, orderId);
    if (next === this.record) return;
    this.record = next;
    saveCueRecord(this.opts.storage, next);
    this.changed();
  }

  dispose(): void {
    if (this.reminder) clearTimeout(this.reminder);
    this.reminder = null;
  }

  /**
   * Signed out (passcode.md 2.3 C.3): the tablet is no longer receiving orders, so the "Check this
   * order" reminder sound stops. The cue record stays (order IDs only, 2.3 C.4); the next snapshot
   * after signing in works out what is waiting again.
   */
  pause(): void {
    this.dispose();
    this.waiting = false;
  }

  private day(serverNow: number) {
    return businessDay(serverNow, this.opts.timeZone());
  }

  private sync(orders: readonly OrderView[], serverNow: number): CueAlert[] {
    const day = this.day(serverNow);
    if (this.loadedDay !== day) {
      // On start (and at a new business day) read what was stored: null = no record.
      this.record = loadCueRecord(this.opts.storage, day);
      this.loadedDay = day;
    }
    const result = syncCues(this.record, orders, day);
    this.record = result.record;
    if (result.changed) {
      saveCueRecord(this.opts.storage, result.record);
      this.changed();
    }
    return result.alerts;
  }

  /* ------------------------------------------------------------------------------------ */

  handleSnapshot(e: SnapshotEvent): void {
    const byId = new Map(e.orders.map((o) => [o.id, o]));
    const cueAlerts = this.sync(e.orders, e.serverNow);
    const messages: string[] = [];
    for (const a of cueAlerts) {
      const o = byId.get(a.orderId);
      if (o) messages.push(this.cueMessage(a.cue, o));
    }
    // Changes made while the tablet couldn't hear the server (§5.5): a change id it hasn't
    // seen gets the change alert. On the first load every waiting change is simply shown
    // (marked, counted, reminded every 60 s) without an immediate sound.
    let newChange = false;
    for (const o of e.orders) {
      const prev = e.prev?.[o.id];
      for (const c of o.changesToCheck) {
        if (this.seenChanges.has(c.id)) continue;
        this.seenChanges.add(c.id);
        if (e.prev && e.kind !== 'first') {
          newChange = true;
          const m = this.changeMessage(c.kind, c.itemId, o, prev ?? null);
          if (m) messages.push(m);
        }
      }
    }
    this.playSounds(cueAlerts.length > 0, newChange, e.orders);
    for (const m of messages) this.opts.announce(m);
  }

  handleOrder(e: OrderEvent, allOrders: readonly OrderView[]): void {
    const o = e.order;
    const cueAlerts = this.sync([o], e.serverNow);
    const messages: string[] = [];
    for (const a of cueAlerts) messages.push(this.cueMessage(a.cue, o));
    let newChange = false;
    for (const c of o.changesToCheck) {
      if (this.seenChanges.has(c.id)) continue;
      this.seenChanges.add(c.id);
      newChange = true;
    }
    messages.push(...this.eventMessages(e.events, o, cueAlerts.length > 0));
    this.playSounds(cueAlerts.length > 0, newChange, allOrders);
    for (const m of messages) this.opts.announce(m);
  }

  /**
   * One update's sounds: each kind once; B (change) before A (arrival), never overlapping (the
   * player queues A 250 ms after B ends). Then the 60-second reminder: it runs while any change
   * waits for "Got it" and restarts from the last B, so it never follows a fresh B within 60 s.
   */
  private playSounds(arrival: boolean, change: boolean, orders: readonly OrderView[]) {
    if (change) this.opts.sound.play('change');
    if (arrival) this.opts.sound.play('arrival');
    this.waiting = orders.some((o) => o.changesToCheck.length > 0);
    if (!this.waiting) {
      if (this.reminder) clearTimeout(this.reminder);
      this.reminder = null;
    } else if (change || !this.reminder) {
      this.scheduleReminder();
    }
  }

  private scheduleReminder() {
    if (this.reminder) clearTimeout(this.reminder);
    this.reminder = setTimeout(() => {
      this.reminder = null;
      if (!this.waiting) return;
      this.opts.sound.play('change');
      this.scheduleReminder();
    }, this.opts.reminderIntervalMs ?? REMINDER_INTERVAL_MS);
  }

  /* ------------------------------------------------------------------------------------ */
  /* Announcement wording (copy deck §4.3)                                                  */
  /* ------------------------------------------------------------------------------------ */

  private pickupText(o: OrderView) {
    return o.pickup.kind === 'asap'
      ? tabletCopy['order.pickup.asap']
      : fill(tabletCopy['order.pickup.scheduled'], { time: this.opts.formatTime(o.pickup.time) });
  }

  private cueMessage(cue: LocalCue, o: OrderView): string {
    const values = { n: o.orderNumber, 'first name': o.customerFirstName };
    return cue === 'arrival'
      ? fill(tabletCopy['a11y.arrived'], { ...values, 'pickup time': this.pickupText(o) })
      : fill(tabletCopy['a11y.start_by'], {
          ...values,
          time: o.startBy ? this.opts.formatTime(o.startBy) : '',
        });
  }

  private cancelledMessage(o: OrderView) {
    return fill(tabletCopy['a11y.cancelled'], {
      n: o.orderNumber,
      'first name': o.customerFirstName,
      'barista reason label': o.cancellationReason
        ? reasonLabel(o.cancellationReason, 'barista')
        : '',
    });
  }

  private changeMessage(
    kind: string,
    itemId: string | null,
    o: OrderView,
    _prev: OrderView | null,
  ): string | null {
    const n = o.orderNumber;
    const status = statusLabel(o.status);
    const item = itemId ? o.items.find((i) => i.id === itemId) : undefined;
    switch (kind) {
      case 'cancelled_by_customer':
      case 'all_items_unavailable':
        return this.cancelledMessage(o);
      case 'item_swapped':
        return item
          ? fill(tabletCopy['a11y.swapped'], {
              n,
              status,
              'new item': item.name,
              'old item': item.swappedFrom?.name ?? '',
            })
          : null;
      case 'item_refunded':
        return item ? fill(tabletCopy['a11y.item_refunded'], { n, status, item: item.name }) : null;
      default:
        return null;
    }
  }

  private eventMessages(events: DomainEvent[], o: OrderView, arrived: boolean): string[] {
    const n = o.orderNumber;
    const status = statusLabel(o.status);
    const out: string[] = [];
    const cancelled = events.some((e) => e.type === 'order_cancelled');
    let unavailableSaid = false;
    for (const e of events) {
      switch (e.type) {
        case 'status_changed':
          out.push(
            !e.undo && (e.to === 'being_made' || e.to === 'ready')
              ? fill(tabletCopy['a11y.undo_open'], { n, status: statusLabel(e.to) })
              : fill(tabletCopy['a11y.status'], { n, status: statusLabel(e.to) }),
          );
          break;
        case 'order_cancelled':
          out.push(this.cancelledMessage(o));
          break;
        case 'item_swapped':
          out.push(
            fill(tabletCopy['a11y.swapped'], {
              n,
              status,
              'new item': e.newItemName,
              'old item': e.oldItemName,
            }),
          );
          break;
        case 'item_refunded':
          // The last item refunded cancels the order: announced as the cancellation.
          if (!cancelled)
            out.push(fill(tabletCopy['a11y.item_refunded'], { n, status, item: e.itemName }));
          break;
        case 'item_unavailable':
          // Once per affected order (B6, B8). Not for a new order paid with it (its arrival says it).
          if (!unavailableSaid && !arrived) {
            unavailableSaid = true;
            out.push(fill(tabletCopy['a11y.unavailable'], { n, status }));
          }
          break;
        case 'flag_started':
          if (e.flag === 'running_late' || e.flag === 'pickup_overdue')
            out.push(fill(tabletCopy['a11y.flag'], { n, status, 'flag label': flagLabel(e.flag) }));
          break;
        case 'time_added':
          out.push(
            fill(tabletCopy['a11y.time_added'], {
              n,
              status,
              time: this.opts.formatTime(e.readyBy),
            }),
          );
          break;
        default:
          break;
      }
    }
    return out;
  }
}
