/**
 * Tablet-local attention cues "Just in" (arrival) and "Time to start" (start-by), kept through a
 * reload in the tablet's own browser storage, for today only (tablet flow §2.5 rule 8, §2.2
 * entry 1, assumption TA9; Build gap 4). They are not stored on the server: ground rule 4 stores
 * only "Got it", and "Check this order" comes from the server's `changesToCheck`.
 *
 * Pure logic, no I/O. Storage sits behind `CueStorage` (the tablet passes `localStorage`).
 *
 * One function, `syncCues`, runs on every snapshot (first load, reload, reconnect) and every
 * `order_updated`. It compares the orders with the tablet's record and returns the alerts to raise:
 *  - an open order the record has never seen gets the arrival alert ("Just in" + sound): a new
 *    order, one that arrived while offline, or one that arrived while the tablet was reloading;
 *  - an order the record saw in Later today that has now reached its start-by time gets the
 *    start-by alert ("Time to start" + sound), also when that happened during a reload;
 *  - an order already seen keeps its cues exactly as recorded (shown or cleared), no sound;
 *  - with no record (browser data cleared, a replacement tablet, or a record from another day)
 *    every order already open is recorded silently with no cue, so a reload never floods the list.
 */
import type { Order, OrderStatus } from './types.ts';

export type LocalCue = 'arrival' | 'start_by';

/** What the record keeps per order the tablet has shown. */
export interface CueEntry {
  /** "Just in" is showing (not yet cleared by a first touch). */
  arrival: boolean;
  /** "Time to start" is showing (not yet cleared by a first touch). */
  startBy: boolean;
  /** The start-by moment has been handled (alerted, or already past when first seen). */
  startByHandled: boolean;
}

export interface CueRecord {
  version: 1;
  /** Business day (cafe time zone, `businessDay()`); a record from another day is ignored. */
  businessDay: string;
  orders: Record<string, CueEntry>;
}

export interface CueAlert {
  orderId: string;
  cue: LocalCue;
}

/** The order fields this needs; `Order` and `OrderView` both fit. */
export type CueOrder = Pick<Order, 'id' | 'status' | 'startByReached'>;

/** Storage behind an interface. `load` returns what `save` last stored, or null. */
export interface CueStorage {
  load(): string | null;
  save(value: string): void;
}

/** Key the tablet uses in `localStorage`. */
export const CUE_STORAGE_KEY = 'kirks.tablet.cues.v1';

/** Adapter for the Web Storage API (`window.localStorage`), or anything shaped like it. */
export function webCueStorage(
  storage: { getItem(key: string): string | null; setItem(key: string, value: string): void },
  key: string = CUE_STORAGE_KEY,
): CueStorage {
  return {
    load: () => {
      try {
        return storage.getItem(key);
      } catch {
        return null;
      }
    },
    save: (value) => {
      try {
        storage.setItem(key, value);
      } catch {
        // Storage full or blocked: cues still work for this session, only the reload loses them.
      }
    },
  };
}

const OPEN: ReadonlySet<OrderStatus> = new Set(['received', 'being_made', 'ready']);

export const emptyCueRecord = (businessDay: string): CueRecord => ({
  version: 1,
  businessDay,
  orders: {},
});

function isEntry(v: unknown): v is CueEntry {
  if (!v || typeof v !== 'object') return false;
  const e = v as Record<string, unknown>;
  return (
    typeof e.arrival === 'boolean' &&
    typeof e.startBy === 'boolean' &&
    typeof e.startByHandled === 'boolean'
  );
}

/**
 * The stored record for `businessDay`, or null when there is none, it can't be read, or it is
 * from another day (the record is cleared at the end of the day). Null means "no record".
 */
export function loadCueRecord(storage: CueStorage, businessDay: string): CueRecord | null {
  const raw = storage.load();
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as Partial<CueRecord>;
    if (v.version !== 1 || v.businessDay !== businessDay) return null;
    if (!v.orders || typeof v.orders !== 'object') return null;
    const orders: Record<string, CueEntry> = {};
    for (const [id, e] of Object.entries(v.orders)) {
      if (!isEntry(e)) return null;
      orders[id] = { arrival: e.arrival, startBy: e.startBy, startByHandled: e.startByHandled };
    }
    return { version: 1, businessDay, orders };
  } catch {
    return null;
  }
}

export function saveCueRecord(storage: CueStorage, record: CueRecord): void {
  storage.save(JSON.stringify(record));
}

export interface SyncCuesResult {
  record: CueRecord;
  /** Alerts to raise now (sound, announcement, cue). Empty for anything restored. */
  alerts: CueAlert[];
  /** True when `record` differs from the input: save it. */
  changed: boolean;
}

/**
 * Reconcile the record with the orders the tablet now holds (a snapshot or after an update).
 *
 * @param record   the record from `loadCueRecord` (null = no record) or from the previous call
 * @param orders   the orders to check: the whole snapshot, or the orders in an `order_updated`
 * @param businessDay today, from `businessDay(serverNow, config.timeZone)`
 */
export function syncCues(
  record: CueRecord | null,
  orders: readonly CueOrder[],
  businessDay: string,
): SyncCuesResult {
  const usable = record && record.businessDay === businessDay ? record : null;
  const baseline = usable === null;
  const prev = usable?.orders ?? {};
  // Entries for orders not passed in are kept (an update may carry one order), so pass what
  // you hold; the record is bounded by the business day.
  const next: Record<string, CueEntry> = { ...prev };
  const alerts: CueAlert[] = [];

  for (const o of orders) {
    const seen = prev[o.id];
    if (seen) {
      let entry = seen;
      // Reached start-by since the tablet last saw it (live, while offline or during a reload).
      if (!entry.startByHandled && o.startByReached) {
        entry = { ...entry, startByHandled: true };
        if (o.status === 'received') {
          entry = { ...entry, startBy: true };
          alerts.push({ orderId: o.id, cue: 'start_by' });
        }
      }
      next[o.id] = entry;
      continue;
    }
    if (!OPEN.has(o.status)) {
      // Finished before the tablet ever showed it: nothing to cue.
      next[o.id] = { arrival: false, startBy: false, startByHandled: true };
      continue;
    }
    if (baseline) {
      // No record: open orders get no arrival or start-by cue and no sound.
      next[o.id] = { arrival: false, startBy: false, startByHandled: o.startByReached };
      continue;
    }
    // Never shown before: the normal arrival alert. Placed after its start-by time already,
    // it goes straight to Received, and the arrival alert is its only alert.
    next[o.id] = { arrival: true, startBy: false, startByHandled: o.startByReached };
    alerts.push({ orderId: o.id, cue: 'arrival' });
  }

  const out: CueRecord = { version: 1, businessDay, orders: next };
  return { record: out, alerts, changed: !usable || !sameOrders(usable.orders, next) };
}

/** First touch (open the order or tap one of its actions): clears both cues on that order. */
export function touchOrder(record: CueRecord, orderId: string): CueRecord {
  const e = record.orders[orderId];
  if (!e || (!e.arrival && !e.startBy)) return record;
  return {
    ...record,
    orders: { ...record.orders, [orderId]: { ...e, arrival: false, startBy: false } },
  };
}

/** The tablet-local cues showing on an order. */
export function cuesFor(record: CueRecord | null, orderId: string): LocalCue[] {
  const e = record?.orders[orderId];
  if (!e) return [];
  const out: LocalCue[] = [];
  if (e.arrival) out.push('arrival');
  if (e.startBy) out.push('start_by');
  return out;
}

function sameOrders(a: Record<string, CueEntry>, b: Record<string, CueEntry>): boolean {
  const ka = Object.keys(a);
  if (ka.length !== Object.keys(b).length) return false;
  return ka.every((k) => {
    const x = a[k];
    const y = b[k];
    return (
      !!y &&
      x!.arrival === y.arrival &&
      x!.startBy === y.startBy &&
      x!.startByHandled === y.startByHandled
    );
  });
}
