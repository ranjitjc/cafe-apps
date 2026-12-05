import { describe, expect, it } from 'vitest';
import { boardGroup, groupBoard, ordersWithChanges } from './board.ts';
import { acknowledge, applyBarista, applyCustomer, closingSweep } from './machine.ts';
import { at, ctxAt, min, receivedOrder, T0 } from './test-fixtures.ts';
import type { Order } from './types.ts';

const ok = (r: { ok: boolean; order: Order }) => r.order;

describe('tablet board grouping (tablet flow §2.3, contract §2.2)', () => {
  it('scheduled orders wait in Later today until start-by, then Received', () => {
    const o = receivedOrder({ pickup: { kind: 'scheduled', time: at(min(60)).toISOString() } });
    expect(boardGroup(o, T0)).toBe('later_today');
    expect(boardGroup({ ...o, startByReached: true }, at(min(50)))).toBe('received');
  });

  it('a cancelled order waiting for "Got it" stays in its group; after Got it it is Finished today', () => {
    const c = ok(applyCustomer(receivedOrder(), { type: 'cancel' }, ctxAt(T0)));
    expect(boardGroup(c, T0)).toBe('received');
    const acked = ok(
      acknowledge(
        c,
        c.changesToCheck.map((x) => x.id),
        ctxAt(T0),
      ),
    );
    expect(boardGroup(acked, T0)).toBe('finished_today');
  });

  it('Picked up and closing-sweep cancellations go straight to Finished today', () => {
    let o = ok(applyBarista(receivedOrder(), 'start_making', ctxAt(T0)));
    o = ok(applyBarista(o, 'mark_ready', ctxAt(T0)));
    expect(boardGroup(o, T0)).toBe('ready');
    expect(boardGroup(ok(applyBarista(o, 'mark_picked_up', ctxAt(T0))), T0)).toBe('finished_today');
    expect(boardGroup(closingSweep(o, ctxAt(T0)).order, T0)).toBe('finished_today');
  });

  it('sorts Received by ready-by then placed, Ready by ready time, Finished today most recent first', () => {
    const a = { ...receivedOrder({}, { activeOrders: 2 }), id: 'a' }; // ready by +14
    const b = { ...receivedOrder({}, { now: at(min(1)) }), id: 'b' }; // ready by +11
    const g = groupBoard([a, b], T0);
    expect(g.received.map((o) => o.id)).toEqual(['b', 'a']);
    const r1 = {
      ...ok(
        applyBarista(
          ok(applyBarista(a, 'start_making', ctxAt(T0))),
          'mark_ready',
          ctxAt(at(min(2))),
        ),
      ),
      id: 'r1',
    };
    const r2 = {
      ...ok(
        applyBarista(
          ok(applyBarista(b, 'start_making', ctxAt(T0))),
          'mark_ready',
          ctxAt(at(min(1))),
        ),
      ),
      id: 'r2',
    };
    expect(groupBoard([r1, r2], at(min(3))).ready.map((o) => o.id)).toEqual(['r2', 'r1']);
    const f1 = { ...ok(applyBarista(r1, 'mark_picked_up', ctxAt(at(min(4))))), id: 'f1' };
    const f2 = { ...ok(applyBarista(r2, 'mark_picked_up', ctxAt(at(min(5))))), id: 'f2' };
    expect(groupBoard([f1, f2], at(min(6))).finished_today.map((o) => o.id)).toEqual(['f2', 'f1']);
  });

  it('counts orders with changes waiting for "Got it"', () => {
    const c = ok(applyCustomer(receivedOrder(), { type: 'cancel' }, ctxAt(T0)));
    expect(ordersWithChanges([c, receivedOrder()])).toBe(1);
  });
});
