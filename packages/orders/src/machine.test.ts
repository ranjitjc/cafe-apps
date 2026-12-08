import { describe, expect, it } from 'vitest';
import {
  acknowledge,
  affectedByUnavailable,
  applyBarista,
  applyCustomer,
  closingSweep,
  confirmRefund,
  makeAvailable,
  markUnavailable,
  nextTimerAt,
  tick,
  type BaristaAction,
  type CommandResult,
} from './machine.ts';
import { paymentState } from './money.ts';
import { at, ctxAt, min, receivedOrder, sec, T0, testConfig, testMenu } from './test-fixtures.ts';
import type { Order, OrderStatus } from './types.ts';

function ok(r: CommandResult): Order {
  if (!r.ok) throw new Error(`expected ok, got ${JSON.stringify(r.refusal)}`);
  return r.order;
}

function refused(r: CommandResult) {
  if (r.ok) throw new Error('expected a refusal');
  return r.refusal;
}

/** Drive an order to a status through the real transitions. */
function orderIn(status: OrderStatus, now = T0): Order {
  let o = receivedOrder();
  if (status === 'received') return o;
  if (status === 'cancelled') return ok(applyCustomer(o, { type: 'cancel' }, ctxAt(now)));
  o = ok(applyBarista(o, 'start_making', ctxAt(now)));
  if (status === 'being_made') return o;
  o = ok(applyBarista(o, 'mark_ready', ctxAt(now)));
  if (status === 'ready') return o;
  return ok(applyBarista(o, 'mark_picked_up', ctxAt(now)));
}

describe('lifecycle: barista transitions (contract §2.1, §4.1)', () => {
  it('B1 Start making: Received -> Being made, startedAt set, 10 s Undo opens', () => {
    const r = applyBarista(receivedOrder(), 'start_making', ctxAt(at(sec(5))));
    const o = ok(r);
    expect(o.status).toBe('being_made');
    expect(o.startedAt).toBe(at(sec(5)).toISOString());
    expect(o.undo).toEqual({ action: 'start_making', expiresAt: at(sec(15)).toISOString() });
    expect(o.version).toBe(2);
    expect(r.events).toContainEqual(
      expect.objectContaining({
        type: 'status_changed',
        from: 'received',
        to: 'being_made',
        undo: false,
      }),
    );
  });

  it('B2 Undo Start making within 10 s: back to Received, startedAt cleared', () => {
    const started = orderIn('being_made');
    const o = ok(applyBarista(started, 'undo_start_making', ctxAt(at(sec(9)))));
    expect(o.status).toBe('received');
    expect(o.startedAt).toBeNull();
    expect(o.undo).toBeNull();
  });

  it('B3 Mark ready: Being made -> Ready, readyAt set, Undo opens, no ready confirmed yet', () => {
    const r = applyBarista(orderIn('being_made'), 'mark_ready', ctxAt(at(min(3))));
    const o = ok(r);
    expect(o.status).toBe('ready');
    expect(o.readyAt).toBe(at(min(3)).toISOString());
    expect(o.undo?.action).toBe('mark_ready');
    expect(o.readyConfirmed).toBe(false);
    expect(r.events.map((e) => e.type)).not.toContain('ready_confirmed');
  });

  it('S10 ready confirmed: emitted when the Undo window ends and the order is still Ready', () => {
    const ready = ok(applyBarista(orderIn('being_made'), 'mark_ready', ctxAt(at(min(3)))));
    const early = tick(ready, ctxAt(at(min(3) + sec(9))));
    expect(early.events.map((e) => e.type)).not.toContain('ready_confirmed');
    const r = tick(ready, ctxAt(at(min(3) + sec(10))));
    expect(r.order.readyConfirmed).toBe(true);
    expect(r.order.undo).toBeNull();
    expect(r.events.map((e) => e.type)).toEqual(
      expect.arrayContaining(['ready_confirmed', 'undo_closed']),
    );
    // Only once.
    expect(tick(r.order, ctxAt(at(min(4)))).events.map((e) => e.type)).not.toContain(
      'ready_confirmed',
    );
  });

  it('B4 Undo Mark ready within 10 s: back to Being made, readyAt cleared, no ready confirmed ever', () => {
    const ready = ok(applyBarista(orderIn('being_made'), 'mark_ready', ctxAt(at(min(3)))));
    const r = applyBarista(ready, 'undo_mark_ready', ctxAt(at(min(3) + sec(4))));
    const o = ok(r);
    expect(o.status).toBe('being_made');
    expect(o.readyAt).toBeNull();
    expect(o.undo).toBeNull();
    expect(tick(o, ctxAt(at(min(4)))).events.map((e) => e.type)).not.toContain('ready_confirmed');
  });

  it('B4 brings Running late back when the ready-by time has passed (ground rule 8)', () => {
    const ready = ok(applyBarista(orderIn('being_made'), 'mark_ready', ctxAt(at(min(11)))));
    expect(ready.flags).not.toContain('running_late');
    const back = ok(applyBarista(ready, 'undo_mark_ready', ctxAt(at(min(11) + sec(2)))));
    expect(back.flags).toContain('running_late');
  });

  it('B5 Mark picked up: Ready -> Picked up, pickedUpAt set', () => {
    const o = ok(applyBarista(orderIn('ready'), 'mark_picked_up', ctxAt(at(min(1)))));
    expect(o.status).toBe('picked_up');
    expect(o.pickedUpAt).toBe(at(min(1)).toISOString());
  });

  it('B5 inside the Mark ready undo window: no ready confirmed is ever emitted (no late push)', () => {
    const ready = ok(applyBarista(orderIn('being_made'), 'mark_ready', ctxAt(at(min(3)))));
    const picked = ok(applyBarista(ready, 'mark_picked_up', ctxAt(at(min(3) + sec(3)))));
    expect(picked.undo).toBeNull();
    const later = tick(picked, ctxAt(at(min(4))));
    expect(later.events.map((e) => e.type)).not.toContain('ready_confirmed');
    expect(later.order.readyConfirmed).toBe(false);
  });

  it('Picked up and Cancelled are terminal: no barista action applies', () => {
    for (const status of ['picked_up', 'cancelled'] as const) {
      for (const action of [
        'start_making',
        'mark_ready',
        'mark_picked_up',
        'add_time',
      ] as BaristaAction[]) {
        const r = applyBarista(orderIn(status), action, ctxAt(at(min(1))));
        expect(r.ok).toBe(false);
      }
    }
  });
});

describe('every barista action against every status (§5.7 duplicates, §5.8 conflicts)', () => {
  // Outcome per (status the order is really in, action). "ok" = applied.
  const table: Record<OrderStatus, Record<BaristaAction, string>> = {
    received: {
      start_making: 'ok',
      undo_start_making: 'duplicate',
      mark_ready: 'conflict',
      undo_mark_ready: 'conflict',
      mark_picked_up: 'conflict',
      add_time: 'duplicate', // not Running late
    },
    being_made: {
      start_making: 'duplicate',
      undo_start_making: 'ok', // inside the window
      mark_ready: 'ok',
      undo_mark_ready: 'duplicate',
      mark_picked_up: 'conflict',
      add_time: 'duplicate',
    },
    ready: {
      start_making: 'conflict',
      undo_start_making: 'conflict',
      mark_ready: 'duplicate',
      undo_mark_ready: 'ok',
      mark_picked_up: 'ok',
      add_time: 'conflict',
    },
    picked_up: {
      start_making: 'conflict',
      undo_start_making: 'conflict',
      mark_ready: 'conflict',
      undo_mark_ready: 'conflict',
      mark_picked_up: 'duplicate',
      add_time: 'conflict',
    },
    cancelled: {
      start_making: 'conflict',
      undo_start_making: 'conflict',
      mark_ready: 'conflict',
      undo_mark_ready: 'conflict',
      mark_picked_up: 'conflict',
      add_time: 'conflict',
    },
  };
  for (const [status, row] of Object.entries(table) as [
    OrderStatus,
    Record<BaristaAction, string>,
  ][]) {
    for (const [action, expected] of Object.entries(row) as [BaristaAction, string][]) {
      it(`${action} on ${status}: ${expected}`, () => {
        const o = orderIn(status);
        const r = applyBarista(o, action, ctxAt(T0));
        if (expected === 'ok') expect(r.ok).toBe(true);
        else {
          const refusal = refused(r);
          expect(refusal.kind).toBe(expected);
          if (refusal.kind === 'conflict') expect(refusal.status).toBe(status);
          // A refused request never changes the order.
          expect(r.order).toBe(o);
        }
      });
    }
  }
});

describe('Undo window (OQ 1, §5.8)', () => {
  it('late Undo of Start making gets undo_too_late with the current status', () => {
    const started = orderIn('being_made');
    const refusal = refused(applyBarista(started, 'undo_start_making', ctxAt(at(sec(10)))));
    expect(refusal).toEqual({ kind: 'undo_too_late', status: 'being_made' });
  });

  it('late Undo of Mark ready gets undo_too_late; the order stays Ready and ready confirmed is emitted', () => {
    const ready = ok(applyBarista(orderIn('being_made'), 'mark_ready', ctxAt(T0)));
    const r = applyBarista(ready, 'undo_mark_ready', ctxAt(at(sec(11))));
    expect(refused(r)).toEqual({ kind: 'undo_too_late', status: 'ready' });
    expect(r.order.status).toBe('ready');
    expect(r.order.readyConfirmed).toBe(true);
    expect(r.events.map((e) => e.type)).toContain('ready_confirmed');
  });

  it('Undo refused because the order moved on another way gets the general refusal (conflict)', () => {
    // Being made with an Unavailable last item; S1 cancels it inside the Undo window.
    let o = ok(
      applyBarista(
        receivedOrder({ lines: [{ menuItemId: 'tea', optionIds: [], quantity: 1 }] }),
        'start_making',
        ctxAt(T0),
      ),
    );
    const marked = markUnavailable(
      testMenu(),
      [o],
      { kind: 'menu_item', menuItemId: 'tea' },
      ctxAt(at(sec(-1) + sec(1))),
    );
    o = marked.orders[0]!;
    // Re-open an Undo window to cross with S1 at the window end.
    o = { ...o, undo: { action: 'start_making', expiresAt: at(min(10)).toISOString() } };
    const r = applyBarista(o, 'undo_start_making', ctxAt(at(min(5))));
    expect(refused(r)).toEqual({ kind: 'conflict', status: 'cancelled' });
    expect(r.order.cancellationReason).toBe('all_items_unavailable');
  });

  it('Start making again after an Undo opens a new window', () => {
    let o = orderIn('being_made');
    o = ok(applyBarista(o, 'undo_start_making', ctxAt(at(sec(2)))));
    o = ok(applyBarista(o, 'start_making', ctxAt(at(sec(30)))));
    expect(o.undo?.expiresAt).toBe(at(sec(40)).toISOString());
  });
});

describe('customer cancel (brief decision 6, §5.2, C3, C4)', () => {
  it('C3 while Received: Cancelled, reason customer, full refund, change to check for the tablet', () => {
    const o = receivedOrder();
    const r = applyCustomer(o, { type: 'cancel' }, ctxAt(at(min(1))));
    const c = ok(r);
    expect(c.status).toBe('cancelled');
    expect(c.cancellationReason).toBe('customer');
    expect(c.cancelledFromStatus).toBe('received');
    expect(c.cancelledAt).toBe(at(min(1)).toISOString());
    expect(c.totalRefunded).toBe(c.totalPaid);
    expect(paymentState(c)).toBe('refund_in_progress');
    expect(paymentState(confirmRefund(c, ctxAt(at(min(1)))).order)).toBe('refunded');
    expect(c.changesToCheck.map((x) => x.kind)).toEqual(['cancelled_by_customer']);
    expect(r.events).toContainEqual(
      expect.objectContaining({ type: 'order_cancelled', reason: 'customer', sweep: false }),
    );
  });

  it('C3 allowed on a scheduled order still in Later today', () => {
    const o = receivedOrder({ pickup: { kind: 'scheduled', time: at(min(120)).toISOString() } });
    expect(ok(applyCustomer(o, { type: 'cancel' }, ctxAt(at(min(1))))).status).toBe('cancelled');
  });

  it('C3 allowed with Swap or refund needed; items keep their states, flag and windows go', () => {
    const marked = markUnavailable(
      testMenu(),
      [receivedOrder()],
      { kind: 'option', optionId: 'oat' },
      ctxAt(T0),
    );
    const c = ok(applyCustomer(marked.orders[0]!, { type: 'cancel' }, ctxAt(at(min(1)))));
    expect(c.items[0]!.state).toBe('unavailable');
    expect(c.items[0]!.choiceWindowEndsAt).toBeNull();
    expect(c.flags).toEqual([]);
  });

  it.each(['being_made', 'ready', 'picked_up'] as const)(
    'C4 cancel while %s: refused with the too-late message, order unchanged',
    (status) => {
      const o = orderIn(status);
      const r = applyCustomer(o, { type: 'cancel' }, ctxAt(T0));
      expect(refused(r)).toEqual({ kind: 'cancel_too_late', status });
      expect(r.order).toBe(o);
    },
  );

  it('first request wins: Start making first, then the crossed cancel is too late', () => {
    const started = orderIn('being_made');
    expect(refused(applyCustomer(started, { type: 'cancel' }, ctxAt(T0))).kind).toBe(
      'cancel_too_late',
    );
  });

  it('first request wins: cancel first, then Start making is refused with Cancelled', () => {
    const c = orderIn('cancelled');
    expect(refused(applyBarista(c, 'start_making', ctxAt(T0)))).toEqual({
      kind: 'conflict',
      status: 'cancelled',
    });
  });

  it('a repeated cancel shows the existing result (duplicate)', () => {
    expect(refused(applyCustomer(orderIn('cancelled'), { type: 'cancel' }, ctxAt(T0))).kind).toBe(
      'duplicate',
    );
  });

  it('after Undo of Start making the customer can cancel again', () => {
    let o = orderIn('being_made');
    o = ok(applyBarista(o, 'undo_start_making', ctxAt(at(sec(3)))));
    expect(ok(applyCustomer(o, { type: 'cancel' }, ctxAt(at(sec(4))))).status).toBe('cancelled');
  });

  it('cancel after a system cancellation is told the order was cancelled (order_cancelled)', () => {
    const swept = closingSweep(receivedOrder(), ctxAt(T0)).order;
    expect(refused(applyCustomer(swept, { type: 'cancel' }, ctxAt(T0)))).toEqual({
      kind: 'order_cancelled',
      reason: 'not_made_before_closing',
    });
  });
});

describe('item unavailable, swap or refund (§2.5, §5.1, B6, B8, C5, C6, S1)', () => {
  const oat = { kind: 'option', optionId: 'oat' } as const;

  it('B8 marks every matching item in Received and Being made orders; Ready orders untouched', () => {
    const a = receivedOrder();
    const b = { ...orderIn('being_made'), id: 'order-2', orderNumber: 43 };
    const c = { ...orderIn('ready'), id: 'order-3', orderNumber: 44 };
    const r = markUnavailable(testMenu(), [a, b, c], oat, ctxAt(at(min(1))));
    expect(r.ok).toBe(true);
    expect(r.menu.options.oat!.available).toBe(false);
    const affected = r.orders.filter((o) => o.items.some((i) => i.state === 'unavailable'));
    expect(affected.map((o) => o.id).sort()).toEqual(['order-1', 'order-2']);
    // The Ready order is only ticked (ready confirmed), never marked.
    expect(r.orders.find((o) => o.id === 'order-3')?.items.every((i) => i.state === 'normal')).toBe(
      true,
    );
    for (const o of affected) {
      expect(o.items[0]!.state).toBe('unavailable');
      expect(o.items[0]!.choiceWindowEndsAt).toBe(at(min(6)).toISOString());
      expect(o.items[1]!.state).toBe('normal');
      expect(o.flags).toContain('swap_or_refund_needed');
    }
    expect(r.events.filter((e) => e.type === 'item_unavailable')).toHaveLength(2);
  });

  it('B8 on something already unavailable is a duplicate', () => {
    const menu = markUnavailable(testMenu(), [], oat, ctxAt(T0)).menu;
    const r = markUnavailable(menu, [], oat, ctxAt(T0));
    expect(r.ok).toBe(false);
    expect(r.refusal?.kind).toBe('duplicate');
  });

  it('B6 from an order applies exactly as B8 (OQ 3, tablet flow §2.7) and changes the menu', () => {
    const a = receivedOrder();
    const b = { ...receivedOrder(), id: 'order-2', orderNumber: 43 };
    const r = markUnavailable(
      testMenu(),
      [a, b],
      { kind: 'menu_item', menuItemId: 'latte' },
      ctxAt(T0),
      { orderId: 'order-1', itemId: 'item-1' },
    );
    expect(r.ok).toBe(true);
    expect(r.menu.items.find((i) => i.id === 'latte')!.available).toBe(false);
    expect(r.orders).toHaveLength(2);
  });

  it('B6 refused when the order moved on (Ready) or the item is no longer Normal or Swapped', () => {
    const ready = orderIn('ready');
    const r1 = markUnavailable(testMenu(), [ready], oat, ctxAt(T0), {
      orderId: 'order-1',
      itemId: 'item-1',
    });
    expect(r1.refusal).toEqual({ kind: 'conflict', status: 'ready' });
    const marked = markUnavailable(testMenu(), [receivedOrder()], oat, ctxAt(T0)).orders[0]!;
    const r2 = markUnavailable(
      testMenu(),
      [marked],
      { kind: 'menu_item', menuItemId: 'latte' },
      ctxAt(T0),
      { orderId: 'order-1', itemId: 'item-1' },
    );
    expect(r2.refusal).toEqual({ kind: 'conflict', status: 'received' });
  });

  it('B6 refused as a conflict when the order is already Canceled or Picked up (not "unknown order")', () => {
    for (const status of ['cancelled', 'picked_up'] as const) {
      const r = markUnavailable(testMenu(), [orderIn(status)], oat, ctxAt(T0), {
        orderId: 'order-1',
        itemId: 'item-1',
      });
      expect(r.refusal).toEqual({ kind: 'conflict', status });
      expect(r.menu).toEqual(testMenu());
    }
  });

  it('B6 with a target that does not match the item is invalid', () => {
    const r = markUnavailable(
      testMenu(),
      [receivedOrder()],
      { kind: 'option', optionId: 'soya' },
      ctxAt(T0),
      { orderId: 'order-1', itemId: 'item-1' },
    );
    expect(r.refusal?.kind).toBe('invalid');
  });

  it('Mark ready is blocked while Swap or refund needed (refused as a conflict with blocked: mark_ready, OC-48)', () => {
    const started = orderIn('being_made');
    const marked = markUnavailable(testMenu(), [started], oat, ctxAt(T0)).orders[0]!;
    expect(refused(applyBarista(marked, 'mark_ready', ctxAt(T0)))).toEqual({
      kind: 'conflict',
      status: 'being_made',
      blocked: 'mark_ready',
    });
  });

  it('a plain conflict (status already moved on) carries no blocked reason', () => {
    const r = refused(applyBarista(orderIn('cancelled'), 'mark_ready', ctxAt(T0)));
    expect(r).toMatchObject({ kind: 'conflict' });
    expect(r).not.toHaveProperty('blocked');
  });

  it('B9 Make available changes the menu only; open Unavailable items stay Unavailable', () => {
    const marked = markUnavailable(testMenu(), [receivedOrder()], oat, ctxAt(T0));
    const r = makeAvailable(marked.menu, oat);
    expect(r.ok).toBe(true);
    expect(r.menu.options.oat!.available).toBe(true);
    expect(r.orders).toEqual([]);
    expect(marked.orders[0]!.items[0]!.state).toBe('unavailable');
    expect(makeAvailable(r.menu, oat).refusal?.kind).toBe('duplicate');
  });

  it('C5 swap: same quantity, Swapped, "Swapped from" set, difference x quantity refunded, flag goes', () => {
    const marked = markUnavailable(testMenu(), [receivedOrder()], oat, ctxAt(T0)).orders[0]!;
    // 2 x Latte (Regular, Oat) paid 380 each -> Flat white (Regular, Whole) 330: refund (380-330) x 2 = 100.
    const r = applyCustomer(
      marked,
      {
        type: 'choose_swap',
        itemId: 'item-1',
        menuItemId: 'flat_white',
        optionIds: ['regular', 'whole'],
      },
      ctxAt(at(min(1))),
    );
    const o = ok(r);
    const item = o.items[0]!;
    expect(item.state).toBe('swapped');
    expect(item.name).toBe('Flat white');
    expect(item.quantity).toBe(2);
    expect(item.unitPricePaid).toBe(330);
    expect(item.swappedFrom).toEqual({ menuItemId: 'latte', name: 'Latte' });
    expect(o.totalRefunded).toBe(100);
    expect(o.flags).not.toContain('swap_or_refund_needed');
    expect(paymentState(confirmRefund(o, ctxAt(at(min(1)))).order)).toBe('partly_refunded');
    expect(o.changesToCheck.map((c) => c.kind)).toEqual(['item_swapped']);
    expect(r.events).toContainEqual(
      expect.objectContaining({
        type: 'item_swapped',
        newItemName: 'Flat white',
        oldItemName: 'Latte',
        refunded: 100,
      }),
    );
  });

  it('C5 swap to a dearer item or an unavailable one is invalid (the phone never offers it)', () => {
    const result = markUnavailable(testMenu(), [receivedOrder()], oat, ctxAt(T0));
    const marked = result.orders[0]!;
    const ctx = { ...ctxAt(T0), menu: result.menu };
    const dearer = applyCustomer(
      marked,
      { type: 'choose_swap', itemId: 'item-1', menuItemId: 'latte', optionIds: ['large', 'soya'] },
      ctx,
    );
    expect(refused(dearer)).toEqual({ kind: 'invalid', detail: 'swap costs more' });
    const unavailable = applyCustomer(
      marked,
      { type: 'choose_swap', itemId: 'item-1', menuItemId: 'latte', optionIds: ['regular', 'oat'] },
      ctx,
    );
    expect(refused(unavailable).kind).toBe('invalid');
  });

  it('C5 swap at the same price refunds nothing and stays Paid', () => {
    const marked = markUnavailable(testMenu(), [receivedOrder()], oat, ctxAt(T0)).orders[0]!;
    const o = ok(
      applyCustomer(
        marked,
        {
          type: 'choose_swap',
          itemId: 'item-1',
          menuItemId: 'latte',
          optionIds: ['regular', 'soya'],
        },
        ctxAt(T0),
      ),
    );
    expect(o.totalRefunded).toBe(0);
    expect(paymentState(o)).toBe('paid');
  });

  it('C6 refund this item: Item refunded, amount actually paid, Partly refunded, change to check', () => {
    const marked = markUnavailable(testMenu(), [receivedOrder()], oat, ctxAt(T0)).orders[0]!;
    const r = applyCustomer(marked, { type: 'refund_item', itemId: 'item-1' }, ctxAt(at(min(1))));
    const o = ok(r);
    expect(o.items[0]!.state).toBe('item_refunded');
    expect(o.items[0]!.refundedBy).toBe('customer');
    expect(o.totalRefunded).toBe(760);
    expect(o.status).toBe('received');
    expect(paymentState(confirmRefund(o, ctxAt(T0)).order)).toBe('partly_refunded');
    expect(r.events).toContainEqual(
      expect.objectContaining({ type: 'item_refunded', amount: 760, by: 'customer' }),
    );
  });

  it('C6 on the last item to make: Cancelled, All items unavailable, Refunded', () => {
    const one = receivedOrder({
      lines: [{ menuItemId: 'latte', optionIds: ['regular', 'oat'], quantity: 1 }],
    });
    const marked = markUnavailable(testMenu(), [one], oat, ctxAt(T0)).orders[0]!;
    const r = applyCustomer(marked, { type: 'refund_item', itemId: 'item-1' }, ctxAt(at(min(1))));
    const o = ok(r);
    expect(o.status).toBe('cancelled');
    expect(o.cancellationReason).toBe('all_items_unavailable');
    expect(o.totalRefunded).toBe(o.totalPaid);
    expect(paymentState(confirmRefund(o, ctxAt(T0)).order)).toBe('refunded');
    expect(o.changesToCheck.map((c) => c.kind)).toEqual(['item_refunded', 'all_items_unavailable']);
  });

  it('S1 window ends with no choice: system refund, item refunded by system, flag goes', () => {
    const marked = markUnavailable(testMenu(), [receivedOrder()], oat, ctxAt(T0)).orders[0]!;
    expect(tick(marked, ctxAt(at(min(5) - 1))).order.items[0]!.state).toBe('unavailable');
    const r = tick(marked, ctxAt(at(min(5))));
    expect(r.order.items[0]!.state).toBe('item_refunded');
    expect(r.order.items[0]!.refundedBy).toBe('system');
    expect(r.order.flags).not.toContain('swap_or_refund_needed');
    expect(r.events).toContainEqual(
      expect.objectContaining({ type: 'item_refunded', by: 'system', amount: 760 }),
    );
  });

  it('S1 on the last item: Cancelled, All items unavailable', () => {
    const one = receivedOrder({ lines: [{ menuItemId: 'tea', optionIds: [], quantity: 1 }] });
    const marked = markUnavailable(
      testMenu(),
      [one],
      { kind: 'menu_item', menuItemId: 'tea' },
      ctxAt(T0),
    ).orders[0]!;
    const r = tick(marked, ctxAt(at(min(6))));
    expect(r.order.status).toBe('cancelled');
    expect(r.order.cancellationReason).toBe('all_items_unavailable');
  });

  it('several Unavailable items: one flag, one window each, windows end one by one', () => {
    let o = receivedOrder();
    o = markUnavailable(testMenu(), [o], oat, ctxAt(T0)).orders[0]!;
    o = markUnavailable(
      testMenu(),
      [o],
      { kind: 'menu_item', menuItemId: 'almond_croissant' },
      ctxAt(at(min(2))),
    ).orders[0]!;
    expect(o.flags.filter((f) => f === 'swap_or_refund_needed')).toHaveLength(1);
    const first = tick(o, ctxAt(at(min(5)))).order;
    expect(first.items.map((i) => i.state)).toEqual(['item_refunded', 'unavailable']);
    expect(first.flags).toContain('swap_or_refund_needed');
    const second = tick(first, ctxAt(at(min(7)))).order;
    expect(second.status).toBe('cancelled');
  });

  it('conflict: choice crosses the window end -> "already refunded" (§5.1, §5.8)', () => {
    const marked = markUnavailable(testMenu(), [receivedOrder()], oat, ctxAt(T0)).orders[0]!;
    const r = applyCustomer(
      marked,
      {
        type: 'choose_swap',
        itemId: 'item-1',
        menuItemId: 'flat_white',
        optionIds: ['regular', 'whole'],
      },
      ctxAt(at(min(5))),
    );
    expect(refused(r)).toEqual({ kind: 'already_refunded', itemId: 'item-1', itemName: 'Latte' });
    // The ticked order (with the system refund) must still be saved by the caller.
    expect(r.order.items[0]!.state).toBe('item_refunded');
    expect(r.order.version).toBe(marked.version + 1);
  });

  it('a repeated "Refund this item" shows the existing result (duplicate)', () => {
    const marked = markUnavailable(testMenu(), [receivedOrder()], oat, ctxAt(T0)).orders[0]!;
    const once = ok(applyCustomer(marked, { type: 'refund_item', itemId: 'item-1' }, ctxAt(T0)));
    expect(
      refused(applyCustomer(once, { type: 'refund_item', itemId: 'item-1' }, ctxAt(T0))).kind,
    ).toBe('duplicate');
  });

  it('swap or refund after a system cancellation: order_cancelled (customer told it was cancelled first)', () => {
    const marked = markUnavailable(testMenu(), [receivedOrder()], oat, ctxAt(T0)).orders[0]!;
    const swept = closingSweep(marked, ctxAt(at(min(1)))).order;
    expect(
      refused(applyCustomer(swept, { type: 'refund_item', itemId: 'item-1' }, ctxAt(at(min(1))))),
    ).toEqual({
      kind: 'order_cancelled',
      reason: 'not_made_before_closing',
    });
  });

  it('swap or refund on an item that was never unavailable is invalid', () => {
    expect(
      refused(applyCustomer(receivedOrder(), { type: 'refund_item', itemId: 'item-2' }, ctxAt(T0)))
        .kind,
    ).toBe('invalid');
  });

  it('OQ 11: a Swapped item can be marked unavailable again; "Swapped from" never chains; refund = amount actually paid', () => {
    let o = markUnavailable(testMenu(), [receivedOrder()], oat, ctxAt(T0)).orders[0]!;
    o = ok(
      applyCustomer(
        o,
        {
          type: 'choose_swap',
          itemId: 'item-1',
          menuItemId: 'flat_white',
          optionIds: ['regular', 'whole'],
        },
        ctxAt(T0),
      ),
    );
    o = markUnavailable(
      testMenu(),
      [o],
      { kind: 'menu_item', menuItemId: 'flat_white' },
      ctxAt(at(min(1))),
    ).orders[0]!;
    expect(o.items[0]!.state).toBe('unavailable');
    expect(o.items[0]!.swappedFrom?.name).toBe('Latte');
    expect(o.items[0]!.choiceWindowEndsAt).toBe(at(min(6)).toISOString());
    // Swap again: still "Swapped from Latte".
    const again = ok(
      applyCustomer(
        o,
        {
          type: 'choose_swap',
          itemId: 'item-1',
          menuItemId: 'americano',
          optionIds: ['regular', 'whole'],
        },
        ctxAt(at(min(2))),
      ),
    );
    expect(again.items[0]!.swappedFrom?.name).toBe('Latte');
    expect(again.totalRefunded).toBe(100 + (330 - 290) * 2);
    // Or let the window end: refund the 330 x 2 actually paid now, not the original 380 x 2.
    const refundedLater = tick(o, ctxAt(at(min(6))));
    expect(refundedLater.events).toContainEqual(
      expect.objectContaining({ type: 'item_refunded', amount: 660 }),
    );
    expect(refundedLater.order.items[0]!.swappedFrom?.name).toBe('Latte');
    expect(refundedLater.order.totalRefunded).toBe(100 + 660);
  });

  it('affectedByUnavailable lists open orders and items for the T3 and T6 preview', () => {
    const a = receivedOrder();
    const b = { ...orderIn('ready'), id: 'order-2', orderNumber: 43 };
    expect(affectedByUnavailable([a, b], oat)).toEqual([
      { orderId: 'order-1', orderNumber: 42, customerFirstName: 'Sam', itemIds: ['item-1'] },
    ]);
  });
});

describe('Running late and Add 5 min (§5.3, S2, B7)', () => {
  it('Running late starts after the ready-by time while Received or Being made', () => {
    const o = receivedOrder(); // ready by T0 + 10 min
    expect(tick(o, ctxAt(at(min(10)))).order.flags).not.toContain('running_late');
    const late = tick(o, ctxAt(at(min(10) + 1)));
    expect(late.order.flags).toContain('running_late');
    expect(late.events).toContainEqual(
      expect.objectContaining({ type: 'flag_started', flag: 'running_late' }),
    );
  });

  it('B7 Add 5 min: readyBy +5 min, flag stops, time-added line applies; when the new time passes it is late again', () => {
    const late = tick(receivedOrder(), ctxAt(at(min(11)))).order;
    const r = applyBarista(late, 'add_time', ctxAt(at(min(11))));
    const o = ok(r);
    expect(o.readyBy).toBe(at(min(15)).toISOString());
    expect(o.flags).not.toContain('running_late');
    expect(o.timeAdded).toBe(true);
    const lateAgain = tick(o, ctxAt(at(min(15) + 1))).order;
    expect(lateAgain.flags).toContain('running_late');
    expect(lateAgain.timeAdded).toBe(false);
    // Another tap works again (no limit).
    expect(ok(applyBarista(lateAgain, 'add_time', ctxAt(at(min(16))))).readyBy).toBe(
      at(min(20)).toISOString(),
    );
  });

  it('a second Add 5 min while not late is a duplicate', () => {
    const late = tick(receivedOrder(), ctxAt(at(min(11)))).order;
    const once = ok(applyBarista(late, 'add_time', ctxAt(at(min(11)))));
    expect(refused(applyBarista(once, 'add_time', ctxAt(at(min(11))))).kind).toBe('duplicate');
  });

  it('Mark ready ends Running late and the time-added line', () => {
    let o = ok(applyBarista(receivedOrder(), 'start_making', ctxAt(T0)));
    o = tick(o, ctxAt(at(min(11)))).order;
    o = ok(applyBarista(o, 'mark_ready', ctxAt(at(min(12)))));
    expect(o.flags).toEqual([]);
    expect(o.timeAdded).toBe(false);
  });
});

describe('Pickup overdue (§5.4, S3, OQ 13)', () => {
  it('starts 15 min after Ready, with one push only', () => {
    const ready = ok(applyBarista(orderIn('being_made'), 'mark_ready', ctxAt(T0)));
    expect(tick(ready, ctxAt(at(min(15)))).order.flags).not.toContain('pickup_overdue');
    const r = tick(ready, ctxAt(at(min(15) + 1)));
    expect(r.order.flags).toContain('pickup_overdue');
    expect(r.events.filter((e) => e.type === 'pickup_overdue_started')).toHaveLength(1);
    expect(
      tick(r.order, ctxAt(at(min(30)))).events.filter((e) => e.type === 'pickup_overdue_started'),
    ).toHaveLength(0);
  });

  it('for a scheduled order, uses the later of Ready + 15 min and pickup time + 15 min', () => {
    let o = receivedOrder({ pickup: { kind: 'scheduled', time: at(min(60)).toISOString() } });
    o = ok(applyBarista(o, 'start_making', ctxAt(T0)));
    o = ok(applyBarista(o, 'mark_ready', ctxAt(at(min(5)))));
    expect(tick(o, ctxAt(at(min(21)))).order.flags).not.toContain('pickup_overdue');
    expect(tick(o, ctxAt(at(min(75) + 1))).order.flags).toContain('pickup_overdue');
  });

  it('stops when Picked up', () => {
    const ready = ok(applyBarista(orderIn('being_made'), 'mark_ready', ctxAt(T0)));
    const overdue = tick(ready, ctxAt(at(min(16)))).order;
    expect(ok(applyBarista(overdue, 'mark_picked_up', ctxAt(at(min(17))))).flags).toEqual([]);
  });
});

describe('scheduled orders and start-by (§2.2 Later today rule, S8)', () => {
  it('start-by = pickup - 10 min; S8 fires once at the start-by time', () => {
    const o = receivedOrder({ pickup: { kind: 'scheduled', time: at(min(60)).toISOString() } });
    expect(o.readyBy).toBe(at(min(60)).toISOString());
    expect(o.startBy).toBe(at(min(50)).toISOString());
    expect(o.startByReached).toBe(false);
    const r = tick(o, ctxAt(at(min(50))));
    expect(r.order.startByReached).toBe(true);
    expect(r.order.status).toBe('received');
    expect(r.events.map((e) => e.type)).toContain('start_by_reached');
    expect(tick(r.order, ctxAt(at(min(51)))).events.map((e) => e.type)).not.toContain(
      'start_by_reached',
    );
  });

  it('placed after its start-by time: straight into Received, no S8', () => {
    const o = receivedOrder({ pickup: { kind: 'scheduled', time: at(min(5)).toISOString() } });
    expect(o.startByReached).toBe(true);
    expect(tick(o, ctxAt(at(min(1)))).events.map((e) => e.type)).not.toContain('start_by_reached');
  });

  it('can be started early from Later today', () => {
    const o = receivedOrder({ pickup: { kind: 'scheduled', time: at(min(60)).toISOString() } });
    expect(ok(applyBarista(o, 'start_making', ctxAt(T0))).status).toBe('being_made');
  });
});

describe('closing sweep (S4, confirmed OQ 4, §5.4)', () => {
  it.each(['received', 'being_made'] as const)(
    '%s -> Cancelled, Not made before closing, full refund, no Got it',
    (status) => {
      const r = closingSweep(orderIn(status), ctxAt(at(min(1))));
      expect(r.order.status).toBe('cancelled');
      expect(r.order.cancellationReason).toBe('not_made_before_closing');
      expect(r.order.totalRefunded).toBe(r.order.totalPaid);
      expect(r.order.changesToCheck).toEqual([]);
      expect(r.events).toContainEqual(
        expect.objectContaining({ type: 'order_cancelled', sweep: true }),
      );
    },
  );

  it('Ready -> Cancelled, Not picked up, NO automatic refund (Paid)', () => {
    const r = closingSweep(orderIn('ready'), ctxAt(at(min(1))));
    expect(r.order.cancellationReason).toBe('not_picked_up');
    expect(r.order.totalRefunded).toBe(0);
    expect(paymentState(r.order)).toBe('paid');
  });

  it('skips Picked up and Cancelled orders (a customer who cancelled first keeps "Cancelled by you")', () => {
    for (const status of ['picked_up', 'cancelled'] as const) {
      const o = orderIn(status);
      const r = closingSweep(o, ctxAt(at(min(1))));
      expect(r.order).toBe(o);
      expect(r.events).toEqual([]);
    }
  });

  it('sweep first, then Mark picked up is refused with Cancelled', () => {
    const swept = closingSweep(orderIn('ready'), ctxAt(T0)).order;
    expect(refused(applyBarista(swept, 'mark_picked_up', ctxAt(T0)))).toEqual({
      kind: 'conflict',
      status: 'cancelled',
    });
  });

  it('clears pending changes so the order goes straight to Finished today', () => {
    const marked = markUnavailable(
      testMenu(),
      [receivedOrder()],
      { kind: 'option', optionId: 'oat' },
      ctxAt(T0),
    ).orders[0]!;
    const swapped = ok(applyCustomer(marked, { type: 'refund_item', itemId: 'item-1' }, ctxAt(T0)));
    expect(swapped.changesToCheck).toHaveLength(1);
    expect(closingSweep(swapped, ctxAt(at(min(1)))).order.changesToCheck).toEqual([]);
  });
});

describe('closing sweep and "Got it" (contract §5.4, Phase 5 clarification 2026-12-05)', () => {
  it('an order Cancelled before closing and still waiting for "Got it" is not swept and stays marked', () => {
    const c = orderIn('cancelled');
    expect(c.changesToCheck.length).toBeGreaterThan(0);
    const r = closingSweep(c, ctxAt(at(min(1))));
    expect(r.order).toBe(c);
    expect(r.order.changesToCheck).toEqual(c.changesToCheck);
    expect(r.events).toEqual([]);
    expect(
      ok(
        acknowledge(
          c,
          c.changesToCheck.map((x) => x.id),
          ctxAt(T0),
        ),
      ).changesToCheck,
    ).toEqual([]);
  });
});

describe('"Got it" acknowledgements (ground rule 4, §5.2)', () => {
  it('clears exactly the changes shown at the tap; a later change marks the order again', () => {
    const c = orderIn('cancelled');
    const ids = c.changesToCheck.map((x) => x.id);
    const r = acknowledge(c, ids, ctxAt(T0));
    const o = ok(r);
    expect(o.changesToCheck).toEqual([]);
    expect(r.events).toContainEqual({ type: 'acknowledged', orderId: 'order-1', changeIds: ids });
    expect(refused(acknowledge(o, ids, ctxAt(T0))).kind).toBe('duplicate');
  });

  it('keeps changes that arrived after the tablet showed the card', () => {
    let o = receivedOrder();
    o = markUnavailable(testMenu(), [o], { kind: 'option', optionId: 'oat' }, ctxAt(T0)).orders[0]!;
    o = markUnavailable(
      testMenu(),
      [o],
      { kind: 'menu_item', menuItemId: 'almond_croissant' },
      ctxAt(T0),
    ).orders[0]!;
    o = ok(applyCustomer(o, { type: 'refund_item', itemId: 'item-1' }, ctxAt(T0)));
    const seen = o.changesToCheck.map((c) => c.id);
    o = ok(
      applyCustomer(
        o,
        { type: 'choose_swap', itemId: 'item-2', menuItemId: 'banana_bread', optionIds: [] },
        ctxAt(T0),
      ),
    );
    o = ok(acknowledge(o, seen, ctxAt(T0)));
    expect(o.changesToCheck.map((c) => c.kind)).toEqual(['item_swapped']);
  });
});

describe('versions, timers and refunds', () => {
  it('every change bumps the version by one; nothing due means the same object', () => {
    const o = receivedOrder();
    expect(o.version).toBe(1);
    expect(tick(o, ctxAt(at(sec(1)))).order).toBe(o);
    expect(ok(applyBarista(o, 'start_making', ctxAt(T0))).version).toBe(2);
  });

  it('S7 refund confirmed changes only the payment state, not Total refunded', () => {
    const c = orderIn('cancelled');
    const r = confirmRefund(c, ctxAt(T0));
    expect(r.order.totalRefunded).toBe(c.totalRefunded);
    expect(r.order.refundInProgress).toBe(false);
    expect(r.events).toEqual([{ type: 'refund_confirmed', orderId: 'order-1' }]);
    expect(confirmRefund(r.order, ctxAt(T0)).events).toEqual([]);
  });

  it('nextTimerAt returns the soonest moment something changes by itself', () => {
    const o = receivedOrder();
    expect(nextTimerAt(o, testConfig)).toBe(+at(min(10)) + 1);
    const started = orderIn('being_made');
    expect(nextTimerAt(started, testConfig)).toBe(+at(sec(10)));
    const marked = markUnavailable(testMenu(), [o], { kind: 'option', optionId: 'oat' }, ctxAt(T0))
      .orders[0]!;
    expect(nextTimerAt(marked, testConfig)).toBe(+at(min(5)));
    expect(nextTimerAt(orderIn('picked_up'), testConfig)).toBeNull();
  });
});
