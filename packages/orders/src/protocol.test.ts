import { describe, expect, expectTypeOf, it } from 'vitest';
import type { z } from 'zod';
import { toBaristaView, toCustomerView } from './derive.ts';
import { applyBarista } from './machine.ts';
import {
  PROTOCOL_VERSION,
  parseClientMessage,
  parseServerMessage,
  reconnectDelay,
  type orderViewSchema,
} from './protocol.ts';
import { ctxAt, receivedOrder, T0, testMenu } from './test-fixtures.ts';
import type { OrderView } from './types.ts';

describe('sync protocol schemas', () => {
  it('the wire schema and the OrderView type agree', () => {
    expectTypeOf<z.infer<typeof orderViewSchema>>().toEqualTypeOf<OrderView>();
  });

  it('accepts a snapshot and an order update built from real orders', () => {
    const order = receivedOrder();
    const snapshot = parseServerMessage({
      type: 'snapshot',
      protocol: PROTOCOL_VERSION,
      seq: 0,
      serverTime: T0.toISOString(),
      orders: [toBaristaView(order)],
      menu: testMenu(),
      ordering: {
        open: true,
        paused: false,
        opensAt: T0.toISOString(),
        orderingEndsAt: T0.toISOString(),
        closesAt: T0.toISOString(),
      },
      pushPublicKey: null,
      devTools: false,
    });
    expect(snapshot.ok).toBe(true);
    const r = applyBarista(order, 'start_making', ctxAt(T0));
    const update = parseServerMessage({
      type: 'order_updated',
      seq: 1,
      serverTime: T0.toISOString(),
      order: toCustomerView(r.order),
      events: r.events,
    });
    expect(update.ok).toBe(true);
  });

  it('customer views never carry tablet-only data', () => {
    const v = toCustomerView({
      ...receivedOrder(),
      changesToCheck: [
        { id: 'c', kind: 'cancelled_by_customer', itemId: null, at: T0.toISOString() },
      ],
    });
    expect(v.changesToCheck).toEqual([]);
    expect(v.startBy).toBeNull();
  });

  it('validates client requests', () => {
    expect(
      parseClientMessage({
        type: 'hello',
        protocol: PROTOCOL_VERSION,
        role: 'barista',
        clientId: 'tablet-1',
      }).ok,
    ).toBe(true);
    expect(
      parseClientMessage({
        type: 'barista_action',
        requestId: 'r1',
        orderId: 'o1',
        action: 'start_making',
        expectedStatus: 'received',
      }).ok,
    ).toBe(true);
    expect(
      parseClientMessage({
        type: 'checkout',
        requestId: 'r2',
        checkoutKey: 'k1',
        customerFirstName: 'Sam',
        pickup: { kind: 'scheduled', time: '2026-12-05T10:15:00.000Z' },
        lines: [{ menuItemId: 'latte', optionIds: ['regular'], quantity: 1 }],
      }).ok,
    ).toBe(true);
    expect(
      parseClientMessage({
        type: 'customer_action',
        requestId: 'r3',
        access: { orderId: 'o1', token: 'x'.repeat(32) },
        action: { type: 'cancel' },
      }).ok,
    ).toBe(true);
  });

  it('rejects malformed requests and wrong protocol versions', () => {
    expect(
      parseClientMessage({ type: 'hello', protocol: 999, role: 'barista', clientId: 'x' }).ok,
    ).toBe(false);
    expect(
      parseClientMessage({
        type: 'barista_action',
        requestId: 'r1',
        orderId: 'o1',
        action: 'cancel',
        expectedStatus: 'received',
      }).ok,
    ).toBe(false);
    expect(parseClientMessage({ type: 'nope' }).ok).toBe(false);
    expect(
      parseClientMessage({
        type: 'customer_action',
        requestId: 'r',
        access: { orderId: 'o', token: 'short' },
        action: { type: 'cancel' },
      }).ok,
    ).toBe(false);
  });

  it('accepts the dev connection actions and an error that names its request', () => {
    const dev = (action: unknown) =>
      parseClientMessage({ type: 'dev', requestId: 'd1', action }).ok;
    expect(dev({ type: 'drop_connections', target: 'baristas', refuseReconnectMs: 30_000 })).toBe(
      true,
    );
    expect(dev({ type: 'drop_connections', target: 'self' })).toBe(true);
    expect(dev({ type: 'restore_connections' })).toBe(true);
    expect(dev({ type: 'drop_connections', target: 'everyone' })).toBe(false);
    expect(
      parseServerMessage({ type: 'error', code: 'not_allowed', message: 'x', requestId: 'd1' }).ok,
    ).toBe(true);
    expect(parseServerMessage({ type: 'error', code: 'not_allowed', message: 'x' }).ok).toBe(true);
  });

  it('a conflict refusal may carry blocked: mark_ready (OC-48), and nothing else', () => {
    const result = (refusal: unknown) =>
      parseServerMessage({ type: 'result', requestId: 'r1', ok: false, refusal });
    expect(result({ kind: 'conflict', status: 'being_made', blocked: 'mark_ready' })).toMatchObject(
      {
        ok: true,
        message: { refusal: { blocked: 'mark_ready' } },
      },
    );
    expect(result({ kind: 'conflict', status: 'ready' })).toMatchObject({ ok: true });
    expect(result({ kind: 'conflict', status: 'ready', blocked: 'start_making' })).toMatchObject({
      ok: false,
    });
  });

  it('reconnectDelay backs off with jitter and a cap', () => {
    expect(reconnectDelay(0, () => 1)).toBe(500);
    expect(reconnectDelay(3, () => 1)).toBe(4000);
    expect(reconnectDelay(10, () => 1)).toBe(10_000);
    expect(reconnectDelay(10, () => 0)).toBe(0);
  });
});
