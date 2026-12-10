import { describe, expect, expectTypeOf, it } from 'vitest';
import type { z } from 'zod';
import { toBaristaView, toCustomerView } from './derive.ts';
import { applyBarista } from './machine.ts';
import {
  CUSTOMER_ACTION_REFUSAL_KINDS,
  isCustomerActionRefusal,
  isCustomerChangeNotApplied,
  isTimeZone,
  normalizePasscode,
  PROTOCOL_VERSION,
  isAllowedPushEndpoint,
  parseClientMessage,
  parsePushHostSuffixes,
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

  describe('snapshot timeZone (Phase 5, 2026-12-07: optional, protocol 1 unchanged)', () => {
    const snap = (extra: Record<string, unknown>) =>
      parseServerMessage({
        type: 'snapshot',
        protocol: PROTOCOL_VERSION,
        seq: 0,
        serverTime: T0.toISOString(),
        orders: [],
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
        ...extra,
      });

    it('carries the cafe time zone when the server sends it', () => {
      const r = snap({ timeZone: 'America/New_York' });
      expect(r.ok && r.message.type === 'snapshot' && r.message.timeZone).toBe('America/New_York');
    });

    it('is optional, so an older server stays valid on protocol 1', () => {
      const r = snap({});
      expect(r.ok).toBe(true);
      expect(r.ok && r.message.type === 'snapshot' && r.message.timeZone).toBeUndefined();
      expect(PROTOCOL_VERSION).toBe(1);
    });

    it('refuses a value Intl does not know', () => {
      expect(snap({ timeZone: 'Mars/Olympus_Mons' }).ok).toBe(false);
      expect(snap({ timeZone: '' }).ok).toBe(false);
      expect(isTimeZone('UTC')).toBe(true);
      expect(isTimeZone('Europe/London')).toBe(true);
      expect(isTimeZone('nope')).toBe(false);
    });
  });

  describe('refusals typed for the phone (build notes §9.3; phone flow 4.9a)', () => {
    const result = (refusal: unknown) =>
      parseServerMessage({ type: 'result', requestId: 'r1', ok: false, refusal });

    it('invalid, failed and not_found parse, and are the "change didn\'t go through" kinds', () => {
      for (const refusal of [
        { kind: 'invalid', detail: 'swap target unavailable' },
        { kind: 'failed', detail: 'server error' },
        { kind: 'not_found' },
      ]) {
        const r = result(refusal);
        expect(r.ok).toBe(true);
        if (!r.ok || r.message.type !== 'result' || r.message.ok)
          throw new Error('expected a refusal');
        expect(isCustomerActionRefusal(r.message.refusal)).toBe(true);
        expect(isCustomerChangeNotApplied(r.message.refusal)).toBe(true);
      }
    });

    it('barista-only refusals are not customer-action refusals', () => {
      expect(isCustomerActionRefusal({ kind: 'conflict', status: 'ready' })).toBe(false);
      expect(isCustomerActionRefusal({ kind: 'undo_too_late', status: 'ready' })).toBe(false);
      expect(isCustomerChangeNotApplied({ kind: 'cancel_too_late', status: 'being_made' })).toBe(
        false,
      );
      expect(CUSTOMER_ACTION_REFUSAL_KINDS).toEqual([
        'duplicate',
        'cancel_too_late',
        'order_cancelled',
        'already_refunded',
        'invalid',
        'failed',
        'not_found',
      ]);
    });

    it('checkout invalid may carry lineIndexes (optional, additive)', () => {
      const parse = (refusal: unknown) =>
        parseServerMessage({
          type: 'checkout_result',
          requestId: 'r1',
          checkoutKey: 'k1',
          outcome: { kind: 'refused', refusal },
        }).ok;
      expect(parse({ code: 'invalid', detail: 'line 0: unknown_option', lineIndexes: [0] })).toBe(
        true,
      );
      expect(parse({ code: 'invalid', detail: 'empty cart' })).toBe(true);
      expect(parse({ code: 'invalid', detail: 'x', lineIndexes: [-1] })).toBe(false);
    });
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
        checkoutKey: '2b1f6c0e-5a52-4b8f-9d1e-0c4f7a9e3b21',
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

  it('refuses a checkout key under 16 characters (a repeat returns the access token)', () => {
    const checkout = (checkoutKey: string) =>
      parseClientMessage({
        type: 'checkout',
        requestId: 'r2',
        checkoutKey,
        customerFirstName: 'Sam',
        pickup: { kind: 'scheduled', time: '2026-12-05T10:15:00.000Z' },
        lines: [{ menuItemId: 'latte', optionIds: ['regular'], quantity: 1 }],
      }).ok;
    expect(checkout('k')).toBe(false);
    expect(checkout('123456789012345')).toBe(false);
    expect(checkout('1234567890123456')).toBe(true);
    expect(checkout('2b1f6c0e-5a52-4b8f-9d1e-0c4f7a9e3b21')).toBe(true);
    expect(
      parseClientMessage({ type: 'checkout_status', requestId: 'r', checkoutKey: 'short' }).ok,
    ).toBe(false);
  });

  it('accepts a push endpoint only on https and a public host name (review issue 2)', () => {
    const subscribe = (endpoint: string) =>
      parseClientMessage({
        type: 'push_subscribe',
        requestId: 'r',
        access: [{ orderId: 'o1', token: 'x'.repeat(32) }],
        subscription: { endpoint, keys: { p256dh: 'p', auth: 'a' } },
      }).ok;
    expect(subscribe('https://push.example.com/send/abc')).toBe(true);
    expect(subscribe('https://fcm.googleapis.com/fcm/send/abc:def')).toBe(true);
    expect(subscribe('https://push.example.invalid/sub/1')).toBe(true);
    for (const bad of [
      'http://push.example.com/send/abc',
      'http://127.0.0.1/send',
      'https://127.0.0.1/send',
      'https://10.0.0.5/send',
      'https://192.168.1.1/send',
      'https://169.254.169.254/latest',
      'https://2130706433/send',
      'https://0x7f.1/send',
      'https://[::1]/send',
      'https://[fd00::1]/send',
      'https://localhost/send',
      'https://LOCALHOST:8443/send',
      'https://localhost./send',
      'https://printer.local/send',
      'https://db.internal/send',
      'https://app.localhost/send',
      'https://intranet/send',
      'https://user:pw@push.example.com/send',
      'ftp://push.example.com/send',
      'not a url',
    ])
      expect(subscribe(bad), bad).toBe(false);
  });

  it('allows push endpoints only on a known push service host, or a suffix the server adds (review 1 issue 13)', () => {
    for (const ok of [
      'https://fcm.googleapis.com/fcm/send/abc:def',
      'https://fcm.googleapis.com/wp/abc',
      'https://jmt17.google.com/fcm/send/abc',
      'https://updates.push.services.mozilla.com/wpush/v2/abc',
      'https://web.push.apple.com/QGxyz',
      'https://push.apple.com/x',
      'https://wns2-par02p.notify.windows.com/w/?token=abc',
      'https://FCM.googleapis.com./fcm/send/abc',
    ])
      expect(isAllowedPushEndpoint(ok), ok).toBe(true);
    for (const bad of [
      'https://fcm.googleapis.com.evil.example/fcm/send/abc',
      'https://evilfcm.googleapis.com.example/x',
      'https://notfcm.googleapis.com/x',
      'https://googleapis.com/x',
      'https://google.com/fcm/send/abc',
      'https://www.google.com/fcm/send/abc',
      'https://jmt17.google.com.evil.example/x',
      'https://notpush.apple.com.evil.example/x',
      'https://evilpush.apple.com/x',
      'https://evilnotify.windows.com/x',
      'https://updates.evilpush.services.mozilla.com.example/x',
      'https://evil.example/https://fcm.googleapis.com/x',
      'https://fcm.googleapis.com@evil.example/x',
      'https://push.example.com/send/abc',
      'http://fcm.googleapis.com/fcm/send/abc',
      'https://127.0.0.1/send',
    ])
      expect(isAllowedPushEndpoint(bad), bad).toBe(false);
    expect(isAllowedPushEndpoint('https://push.example.com/send/abc', ['example.com'])).toBe(true);
    expect(isAllowedPushEndpoint('https://push.example.com.evil.example/x', ['example.com'])).toBe(
      false,
    );
    // An added suffix never makes an unsafe shape pass.
    expect(isAllowedPushEndpoint('https://localhost/x', ['localhost'])).toBe(false);
  });

  it('PUSH_ALLOWED_HOST_SUFFIXES: empty by default; host-name suffixes only', () => {
    expect(parsePushHostSuffixes(undefined)).toEqual([]);
    expect(parsePushHostSuffixes(' ')).toEqual([]);
    expect(parsePushHostSuffixes('push.example.com, other.example.org')).toEqual([
      'push.example.com',
      'other.example.org',
    ]);
    for (const bad of [
      '*.example.com',
      'https://push.example.com',
      'push.example.com/path',
      'push.example.com:443',
      'PUSH.example.com',
      'com',
      '10.0.0.1',
      'push..example.com',
      'push.example.com,',
    ])
      expect(() => parsePushHostSuffixes(bad), bad).toThrow(/PUSH_ALLOWED_HOST_SUFFIXES/);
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

describe('barista passcode messages (additive, protocol 1)', () => {
  const hello = {
    type: 'hello',
    protocol: PROTOCOL_VERSION,
    role: 'barista',
    clientId: 'tablet-1',
  };

  it('hello takes an optional deviceToken; a hello without one is still valid', () => {
    expect(parseClientMessage(hello).ok).toBe(true);
    expect(parseClientMessage({ ...hello, deviceToken: 'v1.a.b' }).ok).toBe(true);
    expect(parseClientMessage({ ...hello, deviceToken: '' }).ok).toBe(false);
    expect(parseClientMessage({ ...hello, deviceToken: 'x'.repeat(201) }).ok).toBe(false);
  });

  it('passcode_status and passcode_check are client messages with a requestId', () => {
    expect(parseClientMessage({ type: 'passcode_status', requestId: 'r1' }).ok).toBe(true);
    expect(parseClientMessage({ type: 'passcode_status' }).ok).toBe(false);
    expect(
      parseClientMessage({ type: 'passcode_check', requestId: 'r1', passcode: '482915' }).ok,
    ).toBe(true);
    expect(parseClientMessage({ type: 'passcode_check', requestId: 'r1' }).ok).toBe(false);
    expect(
      parseClientMessage({ type: 'passcode_check', requestId: 'r1', passcode: '1'.repeat(101) }).ok,
    ).toBe(false);
  });

  it('the three server messages parse; nothing else about the cafe fits in passcode_state', () => {
    expect(
      parseServerMessage({ type: 'passcode_state', requestId: 'r', required: true, lockedForMs: 0 })
        .ok,
    ).toBe(true);
    expect(
      parseServerMessage({
        type: 'passcode_state',
        requestId: 'r',
        required: true,
        lockedForMs: -1,
      }).ok,
    ).toBe(false);
    for (const outcome of [
      { kind: 'accepted', token: 'v1.a.b' },
      { kind: 'wrong', triesLeft: 4 },
      { kind: 'locked', lockedForMs: 60000 },
      { kind: 'invalid' },
      { kind: 'not_required' },
    ])
      expect(parseServerMessage({ type: 'passcode_result', requestId: 'r', outcome }).ok).toBe(
        true,
      );
    expect(
      parseServerMessage({
        type: 'passcode_result',
        requestId: 'r',
        outcome: { kind: 'wrong', triesLeft: 6 },
      }).ok,
    ).toBe(false);
    expect(parseServerMessage({ type: 'auth_required', reason: 'token_rejected' }).ok).toBe(true);
    expect(parseServerMessage({ type: 'auth_required', reason: 'passcode_required' }).ok).toBe(
      true,
    );
    expect(parseServerMessage({ type: 'auth_required', reason: 'other' }).ok).toBe(false);
  });

  it('normalizePasscode: 6 to 8 digits after removing spaces, nothing else', () => {
    expect(normalizePasscode('482915')).toBe('482915');
    expect(normalizePasscode(' 4829 1501 ')).toBe('48291501');
    for (const bad of ['', '12345', '123456789', '12a456', '12-3456', '１２３４５６'])
      expect(normalizePasscode(bad)).toBeNull();
  });
});
