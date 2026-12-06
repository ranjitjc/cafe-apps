import { describe, expect, it } from 'vitest';
import {
  CUE_STORAGE_KEY,
  cuesFor,
  emptyCueRecord,
  loadCueRecord,
  saveCueRecord,
  syncCues,
  touchOrder,
  webCueStorage,
  type CueOrder,
  type CueRecord,
  type CueStorage,
} from './cues.ts';

const DAY = '2026-12-05';

const asap = (id: string, status: CueOrder['status'] = 'received'): CueOrder => ({
  id,
  status,
  startByReached: false,
});
const later = (id: string, reached = false): CueOrder => ({
  id,
  status: 'received',
  startByReached: reached,
});

function memoryStorage(initial: string | null = null): CueStorage & { value: string | null } {
  const s = {
    value: initial,
    load: () => s.value,
    save: (v: string) => {
      s.value = v;
    },
  };
  return s;
}

/** A tablet session: holds the record in memory and in storage, like the app will. */
function session(storage: CueStorage, day = DAY) {
  let record: CueRecord | null = loadCueRecord(storage, day);
  return {
    sync(orders: CueOrder[]) {
      const r = syncCues(record, orders, day);
      record = r.record;
      if (r.changed) saveCueRecord(storage, record);
      return r.alerts;
    },
    touch(id: string) {
      record = touchOrder(record!, id);
      saveCueRecord(storage, record);
    },
    cues: (id: string) => cuesFor(record, id),
  };
}

describe('tablet cues through a reload (tablet flow §2.5 rule 8, TA9)', () => {
  it('live: a new order gets the arrival alert and "Just in"; first touch clears it', () => {
    const storage = memoryStorage();
    const s = session(storage);
    expect(s.sync([])).toEqual([]);
    expect(s.sync([asap('a')])).toEqual([{ orderId: 'a', cue: 'arrival' }]);
    expect(s.cues('a')).toEqual(['arrival']);
    // The same order again (another update) is not a new arrival.
    expect(s.sync([asap('a', 'being_made')])).toEqual([]);
    s.touch('a');
    expect(s.cues('a')).toEqual([]);
  });

  it('after a reload, cues come back exactly as they were, with no sound', () => {
    const storage = memoryStorage();
    const before = session(storage);
    before.sync([]);
    before.sync([asap('a'), asap('b'), later('c')]);
    before.touch('b');
    expect(before.cues('a')).toEqual(['arrival']);
    expect(before.cues('b')).toEqual([]);

    const after = session(storage); // reload: a fresh session from storage
    expect(after.sync([asap('a'), asap('b'), later('c')])).toEqual([]);
    expect(after.cues('a')).toEqual(['arrival']); // not yet cleared: shows again
    expect(after.cues('b')).toEqual([]); // cleared: stays cleared
    expect(after.cues('c')).toEqual(['arrival']);
  });

  it('an order that arrived during the reload gets the normal arrival alert', () => {
    const storage = memoryStorage();
    const before = session(storage);
    before.sync([]);
    before.sync([asap('a')]);
    before.touch('a');
    const after = session(storage);
    expect(after.sync([asap('a'), asap('new')])).toEqual([{ orderId: 'new', cue: 'arrival' }]);
    expect(after.cues('new')).toEqual(['arrival']);
    expect(after.cues('a')).toEqual([]);
  });

  it('an order seen in Later today that reached start-by during the reload gets the start-by alert', () => {
    const storage = memoryStorage();
    const before = session(storage);
    before.sync([]);
    before.sync([later('c')]);
    before.touch('c'); // "Just in" cleared
    const after = session(storage);
    expect(after.sync([later('c', true)])).toEqual([{ orderId: 'c', cue: 'start_by' }]);
    expect(after.cues('c')).toEqual(['start_by']);
    // Restored again on a second reload, without another alert.
    const again = session(storage);
    expect(again.sync([later('c', true)])).toEqual([]);
    expect(again.cues('c')).toEqual(['start_by']);
    again.touch('c');
    expect(again.cues('c')).toEqual([]);
    expect(session(storage).sync([later('c', true)])).toEqual([]);
  });

  it('live start-by (S8) alerts once; an order placed after its start-by gets the arrival alert only', () => {
    const s = session(memoryStorage());
    s.sync([]);
    s.sync([later('c')]);
    expect(s.sync([later('c', true)])).toEqual([{ orderId: 'c', cue: 'start_by' }]);
    expect(s.sync([later('c', true)])).toEqual([]);
    expect(s.sync([later('late', true)])).toEqual([{ orderId: 'late', cue: 'arrival' }]);
    expect(s.cues('late')).toEqual(['arrival']);
  });

  it('started early from Later today: no start-by alert when the time comes', () => {
    const s = session(memoryStorage());
    s.sync([]);
    s.sync([later('c')]);
    expect(s.sync([{ id: 'c', status: 'being_made', startByReached: true }])).toEqual([]);
  });

  it('no record (data cleared, replacement tablet): no cues and no sound on open orders; later arrivals as normal', () => {
    const s = session(memoryStorage());
    expect(s.sync([asap('a'), later('c'), asap('d', 'ready')])).toEqual([]);
    expect(s.cues('a')).toEqual([]);
    expect(s.cues('c')).toEqual([]);
    expect(s.cues('d')).toEqual([]);
    expect(s.sync([asap('a'), later('c'), asap('new')])).toEqual([
      { orderId: 'new', cue: 'arrival' },
    ]);
    // A Later today order already open still gets its start-by alert when S8 comes.
    expect(s.sync([later('c', true)])).toEqual([{ orderId: 'c', cue: 'start_by' }]);
  });

  it('never marks every unseen order "Just in" after a reload without a record', () => {
    const s = session(memoryStorage());
    const orders = Array.from({ length: 8 }, (_, i) => asap(`o${i}`));
    expect(s.sync(orders)).toEqual([]);
    expect(orders.flatMap((o) => s.cues(o.id))).toEqual([]);
  });

  it('a record from another day is ignored (cleared at the end of the day)', () => {
    const storage = memoryStorage();
    const yesterday = session(storage, '2026-12-04');
    yesterday.sync([]);
    yesterday.sync([asap('a')]);
    expect(loadCueRecord(storage, DAY)).toBeNull();
    const today = session(storage, DAY);
    expect(today.sync([asap('a')])).toEqual([]);
    expect(today.cues('a')).toEqual([]);
    expect(JSON.parse(storage.value!).businessDay).toBe(DAY);
  });

  it('orders already finished or cancelled before they were ever shown get no cue', () => {
    const s = session(memoryStorage());
    s.sync([]);
    expect(
      s.sync([asap('x', 'picked_up'), { id: 'y', status: 'cancelled', startByReached: false }]),
    ).toEqual([]);
  });

  it('an update carrying one order keeps the other entries', () => {
    const s = session(memoryStorage());
    s.sync([]);
    s.sync([asap('a'), asap('b')]);
    s.sync([asap('a', 'being_made')]);
    expect(s.cues('b')).toEqual(['arrival']);
  });

  it('reports `changed` only when the record changes', () => {
    const first = syncCues(null, [], DAY);
    expect(first.changed).toBe(true);
    expect(syncCues(first.record, [], DAY).changed).toBe(false);
    expect(syncCues(first.record, [asap('a')], DAY).changed).toBe(true);
    const r = emptyCueRecord(DAY);
    expect(touchOrder(r, 'missing')).toBe(r);
  });

  it('unreadable or malformed storage counts as no record', () => {
    for (const raw of [
      'not json',
      '{}',
      JSON.stringify({ version: 2, businessDay: DAY, orders: {} }),
      JSON.stringify({ version: 1, businessDay: DAY, orders: { a: { arrival: 'yes' } } }),
    ])
      expect(loadCueRecord(memoryStorage(raw), DAY)).toBeNull();
  });

  it('webCueStorage wraps localStorage under one key and survives a throwing store', () => {
    const map = new Map<string, string>();
    const storage = webCueStorage({
      getItem: (k) => map.get(k) ?? null,
      setItem: (k, v) => void map.set(k, v),
    });
    saveCueRecord(storage, emptyCueRecord(DAY));
    expect(map.has(CUE_STORAGE_KEY)).toBe(true);
    expect(loadCueRecord(storage, DAY)).toEqual(emptyCueRecord(DAY));
    const broken = webCueStorage({
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('full');
      },
    });
    expect(broken.load()).toBeNull();
    expect(() => broken.save('x')).not.toThrow();
  });
});
