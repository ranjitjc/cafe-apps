/**
 * P5 Check and pay and every checkout outcome (phone flow §4.6, §3.3 F9 to F18; contract §5.6,
 * §5.7): Paying, Payment failed, Checking payment (drop and reopen, E2), R1 to R4, G1, the blocked
 * states, and the created order landing on P6.
 */
import { expectNoAxeViolations } from '@kirks/design-system/test-utils';
import { orderingState, phoneCopy, phoneText, type ServerMessage } from '@kirks/orders';
import { T0, testConfig } from '@kirks/orders/test-fixtures';
import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import {
  CROISSANT,
  LATTE_OAT,
  at,
  flushAnnouncements,
  menuWith,
  openOrdering,
  order42,
  recordAnnouncements,
  seedBasket,
  seedPickup,
  setup,
  user,
  view,
  type Harness,
} from '../test/harness.tsx';

type Outcome = Extract<ServerMessage, { type: 'checkout_result' }>['outcome'];

async function answer(
  h: Harness,
  outcome: Outcome,
  type: 'checkout' | 'checkout_status' = 'checkout',
) {
  const req = h.last(type);
  await h.send({
    type: 'checkout_result',
    requestId: req.requestId,
    checkoutKey: req.checkoutKey,
    outcome,
  });
}

const PENDING = 'kirks.phone.pending-checkout.v1';

async function onPay(opts: { name?: string } = {}) {
  seedBasket([LATTE_OAT, CROISSANT]);
  if (opts.name !== undefined) localStorage.setItem('kirks.phone.first-name.v1', opts.name);
  const h = setup({ path: '/pay' });
  await h.connect();
  return h;
}

const payButton = () => screen.getByRole('button', { name: phoneCopy['checkout.pay_button'] });

async function typeAndPay(name = 'Sam') {
  const u = user();
  const field = screen.getByRole('textbox', { name: phoneCopy['pay.name_label'] });
  await u.clear(field);
  await u.type(field, name);
  await u.click(payButton());
  return u;
}

describe('P5 Check and pay', () => {
  it('P5-1: the name with its hint, the summary, the two "Change" links, test payment, total; title', async () => {
    const h = await onPay({ name: 'Sam' });
    expect(document.title).toBe("Check and pay · Kirk's Cafe");
    const field = screen.getByRole('textbox', { name: phoneCopy['pay.name_label'] });
    expect(field).toHaveValue('Sam'); // remembered on this phone (CoS Q4)
    expect(field).toHaveAccessibleDescription(phoneCopy['pay.name_hint']);
    expect(h.page.getByText('2 x Latte')).toBeInTheDocument();
    expect(h.page.getByText(phoneCopy['detail.asap'])).toBeInTheDocument();
    expect(h.page.getByText(phoneCopy['pay.test_payment'])).toBeInTheDocument();
    expect(h.page.getByText(phoneText('detail.total', { amount: '£10.80' }))).toBeInTheDocument();
    expect(screen.getByRole('link', { name: phoneCopy['pay.change.items.a11y'] })).toHaveAttribute(
      'href',
      '/basket',
    );
    expect(screen.getByRole('link', { name: phoneCopy['pay.change.pickup.a11y'] })).toHaveAttribute(
      'href',
      '/pickup',
    );
    expect(
      screen.getByRole('link', { name: phoneCopy['common.back.to_pickup_time'] }),
    ).toBeInTheDocument();
    await expectNoAxeViolations(document.body);
  });

  it('P5-2: an empty name gets the inline error with focus, and nothing is sent; 20 characters is the limit', async () => {
    const h = await onPay();
    await user().click(payButton());
    await h.tick(50);
    const field = screen.getByRole('textbox', { name: phoneCopy['pay.name_label'] });
    expect(field).toHaveAccessibleDescription(
      expect.stringContaining(phoneCopy['pay.name_missing']),
    );
    expect(document.activeElement).toBe(field);
    expect(h.sent('checkout')).toHaveLength(0);
    await user().type(field, 'Bartholomew-Alexander-James');
    expect(field).toHaveValue('Bartholomew-Alexande');
    expect(field).toHaveAccessibleDescription(
      expect.stringContaining(phoneCopy['pay.name_too_long']),
    );
  });

  it('P5-3: a scheduled time that has passed is caught on pay, with "Change pickup time"', async () => {
    seedPickup({ kind: 'later', time: at('10:05') });
    const h = await onPay();
    await typeAndPay();
    await h.tick(50);
    expect(
      h.page.getByText(phoneText('pickup.no_longer_valid', { time: '10:05' })),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: phoneCopy['pay.change_pickup'] })).toHaveAttribute(
      'href',
      '/pickup',
    );
    expect(h.sent('checkout')).toHaveLength(0);
  });

  it('P5-4 Paying then P5-5 created: one request with a new key, "Paying…" blocked, no Back; P6 with focus on "Order 42"', async () => {
    const h = await onPay();
    const rec = recordAnnouncements();
    const u = await typeAndPay('Sam');
    await flushAnnouncements();
    const req = h.last('checkout');
    expect(req).toMatchObject({
      customerFirstName: 'Sam',
      pickup: { kind: 'asap' },
      lines: [
        { menuItemId: 'latte', optionIds: ['regular', 'oat'], quantity: 2 },
        { menuItemId: 'almond_croissant', optionIds: [], quantity: 1 },
      ],
    });
    expect(req.checkoutKey).not.toBe(req.requestId);
    const paying = screen.getByRole('button', { name: phoneCopy['pay.paying'] });
    expect(paying).toHaveAttribute('aria-disabled', 'true');
    expect(rec.log).toContainEqual({ priority: 'polite', text: phoneCopy['pay.paying'] });
    expect(
      screen.queryByRole('link', { name: phoneCopy['common.back.to_pickup_time'] }),
    ).toBeNull();
    await u.click(paying); // F14: never twice
    expect(h.sent('checkout')).toHaveLength(1);
    expect(localStorage.getItem(PENDING)).toContain(req.checkoutKey);

    const o = order42();
    await answer(h, {
      kind: 'created',
      access: { orderId: o.id, token: 'tok-1234567890abcdef' },
      order: view(o),
    });
    await h.tick(50);
    expect(screen.getByRole('heading', { level: 1, name: 'Order 42' })).toBeInTheDocument();
    expect(document.activeElement).toHaveAccessibleName('Order 42');
    expect(document.title).toBe("Order 42 · Kirk's Cafe");
    expect(localStorage.getItem('kirks.phone.basket.v1')).toBeNull();
    expect(localStorage.getItem(PENDING)).toBeNull();
    expect(localStorage.getItem('kirks.phone.first-name.v1')).toBe('Sam');
    expect(JSON.parse(localStorage.getItem('kirks.phone.orders.v1')!)).toEqual([
      expect.objectContaining({ orderId: o.id, token: 'tok-1234567890abcdef', orderNumber: 42 }),
    ]);
    // P6-N9 once, after placing.
    expect(
      h.page.getByText(phoneText('order.saved_here', { 'cafe site': window.location.host })),
    ).toBeInTheDocument();
  });

  it('P5-12 Payment failed: the message takes focus; "Try again" uses a new key; "Back to basket" keeps everything (P3-6)', async () => {
    const h = await onPay();
    await typeAndPay();
    const first = h.last('checkout').checkoutKey;
    await answer(h, { kind: 'payment_failed' });
    await h.tick(50);
    const msg = h.page.getByText(phoneCopy['checkout.failed']);
    expect(msg.closest('[data-part="banner"]')).toBe(document.activeElement);
    expect(screen.getByRole('textbox', { name: phoneCopy['pay.name_label'] })).toHaveValue('Sam');
    const u = user();
    await u.click(screen.getByRole('button', { name: phoneCopy['checkout.try_again'] }));
    expect(h.sent('checkout')).toHaveLength(2);
    expect(h.last('checkout').checkoutKey).not.toBe(first);
    await answer(h, { kind: 'payment_failed' });
    await u.click(screen.getByRole('link', { name: phoneCopy['checkout.back_to_basket'] }));
    expect(
      screen.getByRole('heading', { level: 1, name: phoneCopy['basket.heading'] }),
    ).toBeInTheDocument();
    expect(h.page.getByText('2 x Latte')).toBeInTheDocument();
  });

  it('P5-6 / P5-7 Checking payment: the connection drops during Paying; offline banner; same key asked on reconnect; created → P6', async () => {
    const h = await onPay();
    const rec = recordAnnouncements();
    await typeAndPay();
    const key = h.last('checkout').checkoutKey;
    h.setOnline(false);
    await h.drop(1006);
    await flushAnnouncements();
    expect(h.page.getByText(phoneCopy['checkout.checking'])).toBeInTheDocument();
    expect(h.page.getByText(phoneText('conn.offline', { time: '10:00' }))).toBeInTheDocument();
    expect(rec.texts().join(' ')).toContain(phoneCopy['checkout.checking']);
    expect(document.title).toBe("Check and pay · Kirk's Cafe");
    expect(
      screen.queryByRole('link', { name: phoneCopy['common.back.to_pickup_time'] }),
    ).toBeNull();
    h.setOnline(true);
    window.dispatchEvent(new Event('online'));
    await h.connect();
    expect(h.last('checkout_status').checkoutKey).toBe(key);
    const o = order42();
    await answer(
      h,
      { kind: 'created', access: { orderId: o.id, token: 'tok-1234567890abcdef' }, order: view(o) },
      'checkout_status',
    );
    await h.tick(50);
    expect(screen.getByRole('heading', { level: 1, name: 'Order 42' })).toBeInTheDocument();
  });

  it('E2: reopening with an unfinished checkout lands on Checking payment and asks with the same key; unknown → P3-7', async () => {
    seedBasket([LATTE_OAT]);
    localStorage.setItem(
      PENDING,
      JSON.stringify({
        checkoutKey: 'key-reopen',
        businessDay: '2026-12-05',
        request: {
          checkoutKey: 'key-reopen',
          customerFirstName: 'Sam',
          pickup: { kind: 'asap' },
          lines: [LATTE_OAT],
        },
      }),
    );
    const h = setup({ path: '/' });
    await h.tick(10);
    expect(h.page.getByText(phoneCopy['checkout.checking'])).toBeInTheDocument();
    await h.connect();
    expect(h.last('checkout_status').checkoutKey).toBe('key-reopen');
    await answer(h, { kind: 'unknown' }, 'checkout_status');
    await h.tick(50);
    const msg = h.page.getByText(phoneCopy['checkout.connection_dropped']);
    expect(
      screen.getByRole('heading', { level: 1, name: phoneCopy['basket.heading'] }),
    ).toBeInTheDocument();
    expect(msg.closest('[data-part="banner"]')).toBe(document.activeElement);
    expect(localStorage.getItem(PENDING)).toBeNull();
  });

  it('a server error on checkout means Checking payment (never assumed); payment_failed from the status → P5-12', async () => {
    const h = await onPay();
    await typeAndPay();
    const req = h.last('checkout');
    await h.send({
      type: 'error',
      code: 'server_error',
      message: 'boom',
      requestId: req.requestId,
    });
    expect(h.page.getByText(phoneCopy['checkout.checking'])).toBeInTheDocument();
    expect(h.last('checkout_status').checkoutKey).toBe(req.checkoutKey);
    await answer(h, { kind: 'payment_failed' }, 'checkout_status');
    await h.tick(50);
    expect(h.page.getByText(phoneCopy['checkout.failed'])).toBeInTheDocument();
  });

  it('R1 closed → P3-8 with the message focused (announced by focus, not the live region)', async () => {
    const h = await onPay();
    const rec = recordAnnouncements();
    await typeAndPay();
    await answer(h, { kind: 'refused', refusal: { code: 'R1', opensAt: at('07:30') } });
    await h.tick(50);
    await flushAnnouncements();
    const text = phoneText('refusal.r1_closed', { time: '07:30' });
    expect(h.page.getByText(text).closest('[data-part="banner"]')).toBe(document.activeElement);
    expect(rec.texts()).not.toContain(text);
  });

  it('R2 paused → P3-9: "Choose pickup time" still works', async () => {
    const h = await onPay();
    await typeAndPay();
    await answer(h, { kind: 'refused', refusal: { code: 'R2' } });
    await h.tick(50);
    expect(h.page.getByText(phoneCopy['refusal.r2_paused'])).toBeInTheDocument();
    expect(screen.getByRole('button', { name: phoneCopy['basket.continue'] })).not.toHaveAttribute(
      'aria-disabled',
    );
  });

  it('R3 → P3-10: every affected line marked Unavailable, "Choose pickup time" blocked until changed', async () => {
    const h = await onPay();
    await typeAndPay();
    await answer(h, {
      kind: 'refused',
      refusal: { code: 'R3', first: { kind: 'option', name: 'Oat milk' }, lineIndexes: [0] },
    });
    await h.tick(50);
    expect(
      h.page.getByText(phoneText('refusal.r3_option', { option: 'Oat milk' })),
    ).toBeInTheDocument();
    const row = h.page.getByText('2 x Latte').closest('[data-part="item-row"]') as HTMLElement;
    expect(within(row).getByText(phoneCopy['item.unavailable'])).toBeInTheDocument();
    expect(screen.getByRole('button', { name: phoneCopy['basket.continue'] })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });

  it('R4 → P4-6: back on pickup time with the time cleared and the message focused; the next pay uses a new key', async () => {
    seedPickup({ kind: 'later', time: at('11:00') });
    const h = await onPay();
    await typeAndPay();
    const first = h.last('checkout').checkoutKey;
    await answer(h, { kind: 'refused', refusal: { code: 'R4', time: at('11:00') } });
    await h.tick(50);
    const text = phoneText('refusal.r4_pickup', { time: '11:00' });
    expect(
      screen.getByRole('heading', { level: 1, name: phoneCopy['pickup.heading'] }),
    ).toBeInTheDocument();
    expect(h.page.getByText(text).closest('[data-part="banner"]')).toBe(document.activeElement);
    const u = user();
    await u.selectOptions(
      screen.getByRole('combobox', { name: phoneCopy['pickup.time_label'] }),
      at('11:15'),
    );
    await u.click(screen.getByRole('button', { name: phoneCopy['pickup.continue'] }));
    await u.click(payButton());
    expect(h.last('checkout').checkoutKey).not.toBe(first);
    expect(h.last('checkout').pickup).toEqual({ kind: 'scheduled', time: at('11:15') });
  });

  it('P5-13a G1: the server-only guard shows the field message with focus', async () => {
    const h = await onPay();
    await typeAndPay();
    await answer(h, {
      kind: 'refused',
      refusal: { code: 'G1', problems: [{ field: 'quantity', lineIndex: 0, problem: 'too_high' }] },
    });
    await h.tick(50);
    expect(document.activeElement).toHaveTextContent(phoneCopy['blocked.qty_max']);
  });

  it.each([
    [
      'P5-8 closed',
      { ordering: orderingState(new Date(at('16:45')), testConfig, false) },
      phoneText('blocked.pay_closed', { time: '07:30' }),
    ],
    [
      'P5-9 paused',
      { ordering: openOrdering(new Date(T0), true) },
      phoneCopy['blocked.pay_paused'],
    ],
    [
      'P5-11a unavailable item',
      {
        menu: menuWith((m) => {
          m.options.oat!.available = false;
        }),
      },
      phoneCopy['blocked.basket_unavailable'],
    ],
  ])('%s: "Pay and place order" blocked with its reason', async (_name, snap, reason) => {
    seedBasket([LATTE_OAT, CROISSANT]);
    const h = setup({ path: '/pay' });
    await h.connect(snap);
    expect(payButton()).toHaveAttribute('aria-disabled', 'true');
    expect(payButton()).toHaveAccessibleDescription(reason);
    await typeAndPay();
    expect(h.sent('checkout')).toHaveLength(0);
  });

  it('P5-10 offline and P5-11 server unreachable: blocked with their reasons', async () => {
    const h = await onPay();
    h.setOnline(false);
    await h.drop(1006);
    expect(payButton()).toHaveAccessibleDescription(phoneCopy['blocked.pay_offline']);
    h.setOnline(true);
    window.dispatchEvent(new Event('online'));
    for (let i = 0; i < 3; i++) {
      await h.tick(40_000);
      await h.drop(4001);
    }
    expect(h.page.getByText(phoneCopy['conn.server_unreachable'])).toBeInTheDocument();
    expect(payButton()).toHaveAccessibleDescription(phoneCopy['blocked.pay_server']);
  });
});
