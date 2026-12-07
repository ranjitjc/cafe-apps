/**
 * P6-S Swap picker and P2 in swap mode (phone flow §4.8 P6-S1 to P6-S5, §4.3 P2-8 to P2-12),
 * and the swap result on P6 (P6-14).
 */
import { expectNoAxeViolations } from '@kirks/design-system/test-utils';
import { phoneCopy, phoneText } from '@kirks/orders';
import { min, sec } from '@kirks/orders/test-fixtures';
import { act, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import {
  barista,
  customer,
  flushAnnouncements,
  menuWith,
  order42,
  recordAnnouncements,
  replyAction,
  setup,
  sweep,
  tickAt,
  unavailable,
  user,
  view,
} from '../test/harness.tsx';

const PICKER = '/order/order-1/swap/item-1';

/** Latte (Regular, Oat milk) x 2 at £3.80 each, Unavailable from T0 (window ends 10:05). */
function flagged() {
  return unavailable(order42(), { kind: 'menu_item', menuItemId: 'latte' }, 0);
}

async function onPicker(path = PICKER) {
  const u = flagged();
  const h = setup({ path, saved: [u.order] });
  await h.connect({ orders: [view(u.order)], menu: u.menu });
  return { h, order: u.order, menu: u.menu };
}

describe('P6-S Swap picker', () => {
  it('P6-S1: heading, hint, time left, available items at or under £3.80 (not the unavailable Latte); title; Back to Order 42', async () => {
    const { h } = await onPicker();
    expect(
      screen.getByRole('heading', { level: 1, name: 'Choose a swap for Latte' }),
    ).toBeInTheDocument();
    expect(document.title).toBe("Choose a swap for Latte · Kirk's Cafe");
    expect(h.page.getByText(phoneCopy['swap.picker_hint'])).toBeInTheDocument();
    expect(h.page.getByText(phoneText('notice.time_left', { m: 5 }))).toBeInTheDocument();
    const names = screen
      .getAllByRole('link')
      .map((l) => l.getAttribute('href'))
      .filter((href) => href?.startsWith(`${PICKER}/`));
    expect(names).toContain(`${PICKER}/flat_white`);
    expect(names).not.toContain(`${PICKER}/latte`);
    expect(screen.getByRole('link', { name: 'Back to Order 42' })).toHaveAttribute(
      'href',
      '/order/order-1',
    );
    await expectNoAxeViolations(document.body);
  });

  it('P6-S2: nothing to swap at this price: the message and "Refund this item, Latte", which refunds on P6 (P6-15)', async () => {
    const u = flagged();
    const menu = menuWith((m) => {
      for (const i of m.items) i.available = false;
    });
    const h = setup({ path: PICKER, saved: [u.order] });
    await h.connect({ orders: [view(u.order)], menu });
    expect(h.page.getByText(phoneCopy['swap.none'])).toBeInTheDocument();
    await user().click(screen.getByRole('button', { name: 'Refund this item, Latte' }));
    await h.tick(10);
    expect(screen.getByRole('heading', { level: 1, name: 'Order 42' })).toBeInTheDocument();
    expect(h.last('customer_action').action).toEqual({ type: 'refund_item', itemId: 'item-1' });
  });

  it('P6-S4: the window ends while the picker is open: back to P6 with the message focused (not announced)', async () => {
    const { h, order } = await onPicker();
    const rec = recordAnnouncements();
    const ended = tickAt(order, min(5) + sec(1));
    await h.update(ended.order, ended.events);
    await h.tick(50);
    await flushAnnouncements();
    const text = phoneText('refund.window_ended', { amount: '£7.60', item: 'Latte' });
    expect(screen.getByRole('heading', { level: 1, name: 'Order 42' })).toBeInTheDocument();
    expect(h.page.getByText(text).closest('[data-part="banner"]')).toBe(document.activeElement);
    expect(rec.texts()).not.toContain(text);
  });

  it('P6-S4 / P6-26: the order is cancelled by the closing sweep while open: the conflict message, then a11y.cancelled', async () => {
    const { h, order } = await onPicker();
    const rec = recordAnnouncements();
    const swept = sweep(order, min(7 * 60));
    await h.update(swept.order, swept.events);
    await h.tick(50);
    await flushAnnouncements();
    expect(
      h.page.getByText(phoneCopy['conflict.system_cancelled']).closest('[data-part="banner"]'),
    ).toBe(document.activeElement);
    expect(rec.texts()).toEqual(['Order 42, Cancelled, Not made before closing.']);
  });

  it('P6-S5 offline: the list stays, every row blocked with the reason; time left keeps counting with the note; back online keeps focus on the row', async () => {
    const { h } = await onPicker();
    const flat = screen.getByRole('link', { name: /Flat white/ });
    flat.focus();
    h.setOnline(false);
    await h.drop(1006);
    const blocked = screen.getByRole('link', { name: /Flat white/ });
    expect(blocked).toHaveAttribute('aria-disabled', 'true');
    expect(blocked).not.toHaveAttribute('href');
    expect(blocked).toHaveAccessibleDescription(phoneCopy['blocked.swap_offline']);
    expect(h.page.getByText(phoneText('conn.offline', { time: '10:00' }))).toBeInTheDocument();
    expect(h.page.getByText(phoneCopy['countdown.offline'])).toBeInTheDocument();
    blocked.focus();
    h.setOnline(true);
    await act(async () => {
      window.dispatchEvent(new Event('online'));
    });
    await h.connect({ orders: [view(flagged().order)], menu: flagged().menu });
    await h.tick(50);
    expect(document.activeElement).toHaveAccessibleName(/Flat white/);
    expect(document.activeElement).toHaveAttribute('href', `${PICKER}/flat_white`);
  });

  it('P6-S5 offline on P6-S2: "Refund this item" blocked with its own reason', async () => {
    const u = flagged();
    const h = setup({ path: PICKER, saved: [u.order] });
    await h.connect({
      orders: [view(u.order)],
      menu: menuWith((m) => {
        for (const i of m.items) i.available = false;
      }),
    });
    h.setOnline(false);
    await h.drop(1006);
    const refund = screen.getByRole('button', { name: 'Refund this item, Latte' });
    expect(refund).toHaveAttribute('aria-disabled', 'true');
    expect(refund).toHaveAccessibleDescription(phoneCopy['blocked.refund_offline']);
  });
});

describe('P2 swap mode', () => {
  it('P2-8: heading and title "Swap for Flat white", fixed quantity, refund difference, a pricier option blocked with its reason; Back to swaps', async () => {
    const { h } = await onPicker(`${PICKER}/flat_white`);
    expect(
      screen.getByRole('heading', { level: 1, name: 'Swap for Flat white' }),
    ).toBeInTheDocument();
    expect(document.title).toBe("Swap for Flat white · Kirk's Cafe");
    expect(h.page.getByText(phoneText('swap.quantity', { quantity: 2 }))).toBeInTheDocument();
    expect(h.page.getByText(phoneText('swap.difference', { amount: '£1.00' }))).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: phoneCopy['item.increase'] })).toBeNull();
    expect(screen.getByRole('link', { name: phoneCopy['common.back.to_swaps'] })).toHaveAttribute(
      'href',
      PICKER,
    );
    const u = user();
    await u.click(screen.getByRole('radio', { name: /Oat milk/ }));
    const large = screen.getByRole('radio', { name: /Large/ });
    expect(large).toHaveAccessibleDescription(`+£0.50 ${phoneCopy['blocked.swap_option_price']}`);
    await u.click(large);
    expect(screen.getByRole('radio', { name: /Regular/ })).toBeChecked();
    expect(h.page.getByText(phoneText('swap.difference', { amount: '£0.20' }))).toBeInTheDocument();
  });

  it('P2-9 then P6-14: "Swapping…", then P6 with "Swapped", "Swapped from Latte", the polite thanks with "Close", Partly refunded', async () => {
    const { h, order } = await onPicker(`${PICKER}/flat_white`);
    const rec = recordAnnouncements();
    const u = user();
    await u.click(screen.getByRole('button', { name: 'Swap for Flat white' }));
    expect(h.last('customer_action').action).toEqual({
      type: 'choose_swap',
      itemId: 'item-1',
      menuItemId: 'flat_white',
      optionIds: ['regular', 'whole'],
    });
    expect(screen.getByRole('button', { name: phoneCopy['swap.in_progress'] })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    const r = customer(order, {
      type: 'choose_swap',
      itemId: 'item-1',
      menuItemId: 'flat_white',
      optionIds: ['regular', 'whole'],
    });
    await replyAction(h, { order: r.order, events: r.events });
    await h.tick(50);
    await flushAnnouncements();
    expect(screen.getByRole('heading', { level: 1, name: 'Order 42' })).toBeInTheDocument();
    const text = phoneText('swap.success', { 'new item': 'Flat white' });
    expect(h.page.getByText(text)).toBeInTheDocument();
    expect(rec.log).toEqual([{ priority: 'polite', text }]);
    const card = h.page.getByRole('article', { name: 'Order 42' });
    expect(within(card).getByText(phoneCopy['item.swapped'])).toBeInTheDocument();
    expect(
      within(card).getByText(phoneText('item.swapped_from', { 'old item': 'Latte' })),
    ).toBeInTheDocument();
    expect(within(card).getByText(phoneCopy['payment.partly_refunded'])).toBeInTheDocument();
    await u.click(screen.getByRole('button', { name: phoneCopy['common.close_message.a11y'] }));
    expect(h.page.queryByText(text)).toBeNull();
  });

  it('P2-10: the window ends while swap mode is open: closes back to P6 with the message focused', async () => {
    const { h, order } = await onPicker(`${PICKER}/flat_white`);
    const ended = tickAt(order, min(5) + sec(1));
    await h.update(ended.order, ended.events);
    await h.tick(50);
    expect(screen.getByRole('heading', { level: 1, name: 'Order 42' })).toBeInTheDocument();
    expect(document.activeElement).toHaveTextContent(
      phoneText('refund.window_ended', { amount: '£7.60', item: 'Latte' }),
    );
  });

  it('P2-11 offline: "Swap for…" blocked with the reason; the offline notice shows', async () => {
    const { h } = await onPicker(`${PICKER}/flat_white`);
    h.setOnline(false);
    await h.drop(1006);
    const swap = screen.getByRole('button', { name: 'Swap for Flat white' });
    expect(swap).toHaveAttribute('aria-disabled', 'true');
    expect(swap).toHaveAccessibleDescription(phoneCopy['blocked.swap_offline']);
    expect(h.page.getByText(phoneText('conn.offline', { time: '10:00' }))).toBeInTheDocument();
  });

  it('P2-12: refused because a system cancellation got there first: P6 with the conflict message focused', async () => {
    const { h, order } = await onPicker(`${PICKER}/flat_white`);
    await user().click(screen.getByRole('button', { name: 'Swap for Flat white' }));
    const swept = sweep(order, min(7 * 60));
    await h.update(swept.order, swept.events);
    await replyAction(h, {
      refusal: { kind: 'order_cancelled', reason: 'not_made_before_closing' },
      order: swept.order,
    });
    await h.tick(50);
    expect(screen.getByRole('heading', { level: 1, name: 'Order 42' })).toBeInTheDocument();
    expect(
      h.page.getByText(phoneCopy['conflict.system_cancelled']).closest('[data-part="banner"]'),
    ).toBe(document.activeElement);
  });

  it('P6-12: a swapped item becomes unavailable again: a new notice for it, "Swapped from Latte" stays', async () => {
    const { h, order } = await onPicker('/order/order-1');
    const r = customer(order, {
      type: 'choose_swap',
      itemId: 'item-1',
      menuItemId: 'flat_white',
      optionIds: ['regular', 'whole'],
    });
    await h.update(r.order, r.events);
    await flushAnnouncements();
    const rec = recordAnnouncements();
    const again = unavailable(r.order, { kind: 'menu_item', menuItemId: 'flat_white' }, sec(30));
    await h.update(again.order, again.events);
    await flushAnnouncements();
    expect(
      h.page.getByText(phoneText('notice.item_unavailable', { item: 'Flat white' })),
    ).toBeInTheDocument();
    expect(
      h.page.getByText(phoneText('item.swapped_from', { 'old item': 'Latte' })),
    ).toBeInTheDocument();
    expect(rec.log).toEqual([
      {
        priority: 'assertive',
        text: 'Order 42, Received, Swap or refund needed. Unavailable: Flat white.',
      },
    ]);
  });

  it('a swap that lands while Being made keeps the order page actions to the notices (no cancel)', async () => {
    const made = barista(order42(), 'start_making');
    const u = unavailable(made.order, { kind: 'menu_item', menuItemId: 'latte' }, 0);
    const h = setup({ path: '/order/order-1', saved: [u.order] });
    await h.connect({ orders: [view(u.order)], menu: u.menu });
    expect(screen.queryByRole('button', { name: phoneCopy['action.cancel_order'] })).toBeNull();
    expect(screen.getByRole('link', { name: 'Choose a swap for Latte' })).toBeInTheDocument();
  });
});
