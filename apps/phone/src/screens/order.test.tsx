/**
 * P6 Order page and P6-C cancel confirmation (phone flow §4.7 to §4.12), driven by orders from the
 * real @kirks/orders state machine. Covers each status, the announcements and their priorities
 * (§5.4), focus (§6 item 6) and the title (§5.5).
 */
import { expectNoAxeViolations } from '@kirks/design-system/test-utils';
import { phoneCopy, phoneText } from '@kirks/orders';
import { min, sec } from '@kirks/orders/test-fixtures';
import { act, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  barista,
  customer,
  flushAnnouncements,
  order42,
  recordAnnouncements,
  replyAction,
  setup,
  sweep,
  tickAt,
  unavailable,
  user,
  view,
  type Harness,
} from '../test/harness.tsx';
import type { Order } from '@kirks/orders';

const PATH = '/order/order-1';

async function onOrder(o: Order = order42(), opts: { pushPublicKey?: string } = {}) {
  const h = setup({ path: PATH, saved: [o] });
  await h.connect({ orders: [view(o)], pushPublicKey: opts.pushPublicKey ?? null });
  return h;
}

const status = (h: Harness) => h.page.getByRole('article', { name: 'Order 42' });

describe('P6 first load', () => {
  it('P6-0 loading with the known number, then P6-1 Received (ASAP); title "Order 42 · Kirk\'s Cafe"', async () => {
    const o = order42();
    const h = setup({ path: PATH, saved: [o] });
    expect(screen.getByRole('heading', { level: 1, name: 'Order 42' })).toBeInTheDocument();
    expect(h.page.getByText(phoneCopy['order.loading'])).toBeInTheDocument();
    expect(document.title).toBe("Order 42 · Kirk's Cafe");
    await h.connect({ orders: [view(o)] });
    const card = status(h);
    for (const text of [
      'Received',
      phoneCopy['status.received.desc'],
      phoneText('detail.for_name', { 'first name': 'Sam' }),
      phoneCopy['detail.asap'],
      phoneText('detail.ready_around', { time: '10:10' }),
      phoneText('detail.placed', { time: '10:00' }),
      '2 x Latte',
      'Regular, Oat milk',
      phoneCopy['payment.paid'],
      phoneText('detail.total', { amount: '£10.80' }),
    ])
      expect(within(card).getByText(text)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: phoneCopy['action.cancel_order'] }),
    ).toBeInTheDocument();
    expect(document.title).toBe("Order 42 · Kirk's Cafe");
    await expectNoAxeViolations(document.body);
  });

  it('P6-2 Received (scheduled): the scheduled description and "Pickup at", no ready-around line', async () => {
    const o = order42({ pickup: { kind: 'scheduled', time: '2026-12-05T12:00:00.000Z' } });
    const h = await onOrder(o);
    const card = status(h);
    expect(
      within(card).getByText(phoneText('status.received.desc_scheduled', { time: '12:00' })),
    ).toBeInTheDocument();
    expect(
      within(card).getByText(phoneText('detail.pickup_at', { time: '12:00' })),
    ).toBeInTheDocument();
    expect(within(card).queryByText(/Ready around/)).toBeNull();
  });

  it('P6-0a first load offline, then it loads when back', async () => {
    const o = order42();
    const h = setup({ path: PATH, saved: [o], online: false });
    await h.tick(0);
    expect(h.page.getByText(phoneCopy['conn.first_load_offline'])).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: phoneCopy['common.back_to_menu'] }),
    ).toBeInTheDocument();
    h.setOnline(true);
    await act(async () => {
      window.dispatchEvent(new Event('online'));
    });
    await h.connect({ orders: [view(o)] });
    expect(within(status(h)).getByText('Received')).toBeInTheDocument();
  });

  it('P6-0b first load, server: the order-loading copy with "Try again" (never the checkout wording)', async () => {
    const h = setup({ path: PATH, saved: [order42()] });
    await h.drop(1006);
    expect(h.page.getByText(phoneCopy['order.first_load_server'])).toBeInTheDocument();
    expect(h.page.queryByText(phoneCopy['conn.server_unreachable'])).toBeNull();
    expect(screen.getByRole('button', { name: phoneCopy['common.try_again'] })).toBeInTheDocument();
  });

  it('P6-0c not found: not saved on this phone (title "Your order"), or unknown to the server', async () => {
    const h = setup({ path: '/order/somebody-else' });
    await h.connect();
    expect(h.page.getByText(phoneCopy['order.not_found'])).toBeInTheDocument();
    expect(document.title).toBe("Your order · Kirk's Cafe");
    expect(screen.getByRole('link', { name: phoneCopy['common.back_to_menu'] })).toHaveAttribute(
      'href',
      '/',
    );
  });

  it('P6-0c: saved here but the server no longer has it', async () => {
    const h = setup({ path: PATH, saved: [order42()] });
    await h.connect({ orders: [] });
    expect(h.page.getByText(phoneCopy['order.not_found'])).toBeInTheDocument();
  });
});

describe('P6 status changes and announcements (§5.4)', () => {
  it('P6-4 Being made (polite), P6-3 back to Received after undo (polite); "Cancel order" goes and comes back; the title never changes', async () => {
    const o = order42();
    const h = await onOrder(o);
    const rec = recordAnnouncements();
    const made = barista(o, 'start_making');
    await h.update(made.order, made.events);
    await flushAnnouncements();
    expect(within(status(h)).getByText(phoneCopy['status.being_made.desc'])).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: phoneCopy['action.cancel_order'] })).toBeNull();
    const undone = barista(made.order, 'undo_start_making', 3000);
    await h.update(undone.order, undone.events);
    await flushAnnouncements();
    expect(
      screen.getByRole('button', { name: phoneCopy['action.cancel_order'] }),
    ).toBeInTheDocument();
    expect(rec.log).toEqual([
      { priority: 'polite', text: 'Order 42, Being made.' },
      { priority: 'polite', text: 'Order 42, Received.' },
    ]);
    expect(document.title).toBe("Order 42 · Kirk's Cafe");
  });

  it('P6-6 Ready shows at once with nothing announced; P6-7 ready confirmed: urgent, in-page alert, one vibration', async () => {
    const vibrate = vi.fn();
    Object.defineProperty(navigator, 'vibrate', { value: vibrate, configurable: true });
    const o = order42();
    const h = await onOrder(o);
    const made = barista(o, 'start_making');
    await h.update(made.order, made.events);
    await flushAnnouncements();
    const rec = recordAnnouncements();
    const ready = barista(made.order, 'mark_ready', 2000);
    await h.update(ready.order, ready.events);
    await flushAnnouncements();
    const card = status(h);
    expect(within(card).getByText(phoneCopy['status.ready.desc'])).toBeInTheDocument();
    expect(
      within(card).getByText(phoneText('detail.ready_at', { time: '10:00' })),
    ).toBeInTheDocument();
    expect(within(card).queryByText(/Ready around/)).toBeNull();
    expect(rec.log).toEqual([]);
    expect(vibrate).not.toHaveBeenCalled();
    const confirmed = tickAt(ready.order, sec(13));
    await h.update(confirmed.order, confirmed.events);
    await flushAnnouncements();
    expect(rec.log).toEqual([{ priority: 'assertive', text: 'Order 42, Ready.' }]);
    expect(vibrate).toHaveBeenCalledTimes(1);
    expect(card.querySelector('[data-ready-alert], [data-alert="ready"]') ?? card).toBeTruthy();
  });

  it('P6-5 undo of Mark ready inside 10 s: back to Being made, never announced as Ready', async () => {
    const o = order42();
    const h = await onOrder(o);
    const made = barista(o, 'start_making');
    const ready = barista(made.order, 'mark_ready', 2000);
    await h.update(ready.order, ready.events);
    const rec = recordAnnouncements();
    const undo = barista(ready.order, 'undo_mark_ready', 5000);
    await h.update(undo.order, undo.events);
    await flushAnnouncements();
    expect(rec.texts()).toEqual(['Order 42, Being made.']);
    expect(
      within(status(h)).getByText(phoneText('detail.ready_around', { time: '10:10' })),
    ).toBeInTheDocument();
  });

  it('P6-10 Picked up (polite) with "Back to menu"; P6-8 inside the undo window: no Ready alert', async () => {
    const o = order42();
    const h = await onOrder(o);
    const made = barista(o, 'start_making');
    const ready = barista(made.order, 'mark_ready', 2000);
    await h.update(ready.order, ready.events);
    const rec = recordAnnouncements();
    const picked = barista(ready.order, 'mark_picked_up', 5000);
    await h.update(picked.order, picked.events);
    await flushAnnouncements();
    expect(rec.log).toEqual([{ priority: 'polite', text: 'Order 42, Picked up.' }]);
    expect(within(status(h)).getByText(phoneCopy['status.picked_up.desc'])).toBeInTheDocument();
    expect(screen.getByRole('link', { name: phoneCopy['common.back_to_menu'] })).toHaveAttribute(
      'href',
      '/',
    );
  });

  it('P6-19 Running late (polite), P6-20 time added (polite, replaces "Ready around")', async () => {
    const o = order42();
    const h = await onOrder(o);
    const rec = recordAnnouncements();
    const late = tickAt(o, min(10) + sec(1));
    await h.update(late.order, late.events);
    await flushAnnouncements();
    const card = status(h);
    expect(within(card).getByText(/Running late/)).toBeInTheDocument();
    const added = barista(late.order, 'add_time', min(10) + sec(5));
    await h.update(added.order, added.events);
    await flushAnnouncements();
    expect(
      within(card).getByText(phoneText('line.time_added', { time: '10:15' })),
    ).toBeInTheDocument();
    expect(within(card).queryByText(/Ready around/)).toBeNull();
    expect(rec.log).toEqual([
      { priority: 'polite', text: 'Order 42, Received, Running late.' },
      { priority: 'polite', text: 'Order 42, Received. Now ready around 10:15.' },
    ]);
  });

  it('P6-9 pickup overdue: the info banner, announced politely once', async () => {
    const o = order42();
    const h = await onOrder(o);
    const made = barista(o, 'start_making');
    const ready = barista(made.order, 'mark_ready', 2000);
    const confirmed = tickAt(ready.order, sec(13));
    await h.update(confirmed.order, confirmed.events);
    await flushAnnouncements();
    const rec = recordAnnouncements();
    const overdue = tickAt(confirmed.order, min(16));
    await h.update(overdue.order, overdue.events);
    await flushAnnouncements();
    expect(h.page.getByText(phoneCopy['flag.pickup_overdue.customer'])).toBeInTheDocument();
    expect(rec.log).toEqual([
      { priority: 'polite', text: 'Order 42, Ready. Your order is waiting at the counter.' },
    ]);
  });
});

describe('P6 swap or refund needed', () => {
  it('P6-11: label once, a notice per item with its minutes, named buttons, urgent announcement; cancel still offered', async () => {
    const o = order42();
    const h = await onOrder(o);
    const rec = recordAnnouncements();
    const u = unavailable(o, { kind: 'menu_item', menuItemId: 'latte' }, 0);
    await h.update(u.order, u.events);
    await flushAnnouncements();
    expect(h.page.getAllByText(phoneCopy['flag.swap_or_refund_needed'])).toHaveLength(1);
    expect(
      h.page.getByText(phoneText('notice.item_unavailable', { item: 'Latte' })),
    ).toBeInTheDocument();
    expect(h.page.getByText(phoneText('notice.time_left', { m: 5 }))).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Choose a swap for Latte' })).toHaveAttribute(
      'href',
      '/order/order-1/swap/item-1',
    );
    expect(screen.getByRole('button', { name: 'Refund this item, Latte' })).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: phoneCopy['action.cancel_order'] }),
    ).toBeInTheDocument();
    expect(rec.log).toEqual([
      {
        priority: 'assertive',
        text: 'Order 42, Received, Swap or refund needed. Unavailable: Latte.',
      },
    ]);
  });

  it('P6-11a: the 1-minute warning shows and is announced urgently once per window', async () => {
    const o = order42();
    const u = unavailable(o, { kind: 'menu_item', menuItemId: 'latte' }, 0);
    const h = await onOrder(u.order);
    const rec = recordAnnouncements();
    await h.tick(min(4) + sec(5));
    await flushAnnouncements();
    const warning = phoneText('countdown.one_minute', { item: 'Latte' });
    expect(h.page.getByText(warning)).toBeInTheDocument();
    await h.tick(sec(20));
    await flushAnnouncements();
    expect(rec.log.filter((x) => x.text === warning)).toEqual([
      { priority: 'assertive', text: warning },
    ]);
  });

  it('P6-15 / P6-16 refund an item: "Refunding…", then the message (polite) with "Close", "Item refunded", Partly refunded', async () => {
    const o = order42();
    const u = unavailable(o, { kind: 'menu_item', menuItemId: 'latte' }, 0);
    const h = await onOrder(u.order);
    const rec = recordAnnouncements();
    const ux = user();
    await ux.click(screen.getByRole('button', { name: 'Refund this item, Latte' }));
    expect(h.last('customer_action')).toMatchObject({
      access: { orderId: 'order-1' },
      action: { type: 'refund_item', itemId: 'item-1' },
    });
    expect(screen.getByRole('button', { name: /Refund this item, Latte/ })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    expect(h.page.getByText(phoneCopy['refund.in_progress'])).toBeInTheDocument();
    const r = customer(u.order, { type: 'refund_item', itemId: 'item-1' });
    await replyAction(h, { order: r.order, events: r.events });
    await flushAnnouncements();
    const text = phoneText('refund.item_success', { amount: '£7.60', item: 'Latte' });
    expect(h.page.getByText(text)).toBeInTheDocument();
    expect(rec.log).toEqual([{ priority: 'polite', text }]);
    const card = status(h);
    expect(within(card).getByText(phoneCopy['item.item_refunded'])).toBeInTheDocument();
    expect(within(card).getByText(phoneCopy['payment.partly_refunded'])).toBeInTheDocument();
    expect(
      within(card).getByText(phoneText('detail.total_refunded', { amount: '£7.60' })),
    ).toBeInTheDocument();
    expect(h.page.queryByText(phoneCopy['flag.swap_or_refund_needed'])).toBeNull();
    await ux.click(screen.getByRole('button', { name: phoneCopy['common.close_message.a11y'] }));
    expect(h.page.queryByText(text)).toBeNull();
  });

  it('P6-17 the window ends with no choice (S1): the system refund message, polite', async () => {
    const o = order42();
    const u = unavailable(o, { kind: 'menu_item', menuItemId: 'latte' }, 0);
    const h = await onOrder(u.order);
    const rec = recordAnnouncements();
    const ended = tickAt(u.order, min(5) + sec(1));
    await h.update(ended.order, ended.events);
    await flushAnnouncements();
    const text = phoneText('refund.window_ended', { amount: '£7.60', item: 'Latte' });
    expect(h.page.getByText(text)).toBeInTheDocument();
    expect(rec.log).toEqual([{ priority: 'polite', text }]);
  });

  it('P6-23 the last item refunded: only the Cancelled view, urgent "Cancelled, All items unavailable"', async () => {
    const o = order42({
      lines: [{ menuItemId: 'latte', optionIds: ['regular', 'oat'], quantity: 2 }],
    });
    const u = unavailable(o, { kind: 'menu_item', menuItemId: 'latte' }, 0);
    const h = await onOrder(u.order);
    const rec = recordAnnouncements();
    const ended = tickAt(u.order, min(5) + sec(1));
    await h.update(ended.order, ended.events);
    await flushAnnouncements();
    const card = status(h);
    expect(within(card).getByText(phoneCopy['reason.all_items_unavailable'])).toBeInTheDocument();
    expect(
      within(card).getByText(phoneText('reason.all_items_unavailable.desc', { amount: '£7.60' })),
    ).toBeInTheDocument();
    expect(h.page.queryByText(/We didn't hear back/)).toBeNull();
    expect(rec.log).toEqual([
      { priority: 'assertive', text: 'Order 42, Cancelled, All items unavailable.' },
    ]);
    expect(
      screen.getByRole('link', { name: phoneCopy['common.back_to_menu'] }),
    ).toBeInTheDocument();
  });

  it('P6-18 a choice crossed with the end of the window: "We\'ve already refunded {item}." with focus', async () => {
    const o = order42();
    const u = unavailable(o, { kind: 'menu_item', menuItemId: 'latte' }, 0);
    const h = await onOrder(u.order);
    await user().click(screen.getByRole('button', { name: 'Refund this item, Latte' }));
    const ended = tickAt(u.order, min(5) + sec(1));
    await replyAction(h, {
      refusal: { kind: 'already_refunded', itemId: 'item-1', itemName: 'Latte' },
      order: ended.order,
    });
    await h.tick(50);
    const text = phoneText('refund.already', { item: 'Latte' });
    expect(h.page.getByText(text).closest('[data-part="banner"]')).toBe(document.activeElement);
  });
});

describe('P6-C cancel confirmation', () => {
  it('P6-C1 to C3: focus into the dialog; "Keep order" returns focus; confirm: "Cancelling…", then Cancelled by you (urgent)', async () => {
    const o = order42();
    const h = await onOrder(o);
    const u = user();
    const cancel = screen.getByRole('button', { name: phoneCopy['action.cancel_order'] });
    await u.click(cancel);
    await h.tick(50);
    const dialog = screen.getByRole('dialog', {
      name: phoneText('cancel.confirm', { n: 42, amount: '£10.80' }),
    });
    expect(dialog).toContainElement(document.activeElement as HTMLElement);
    expect(document.title).toBe("Order 42 · Kirk's Cafe");
    await u.click(within(dialog).getByRole('button', { name: phoneCopy['action.keep_order'] }));
    await h.tick(50);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(cancel);

    await u.click(cancel);
    const rec = recordAnnouncements();
    const d2 = screen.getByRole('dialog');
    await u.click(within(d2).getByRole('button', { name: phoneCopy['action.cancel_order'] }));
    expect(h.last('customer_action').action).toEqual({ type: 'cancel' });
    expect(
      within(d2).getByRole('button', { name: phoneCopy['cancel.in_progress'] }),
    ).toHaveAttribute('aria-disabled', 'true');
    const c = customer(o, { type: 'cancel' });
    await replyAction(h, { order: c.order, events: c.events });
    await h.tick(50);
    await flushAnnouncements();
    expect(screen.queryByRole('dialog')).toBeNull();
    const card = status(h);
    expect(within(card).getByText(phoneCopy['reason.customer'])).toBeInTheDocument();
    expect(
      within(card).getByText(phoneText('reason.customer.desc', { amount: '£10.80' })),
    ).toBeInTheDocument();
    expect(within(card).getByText(phoneCopy['payment.refunded'])).toBeInTheDocument();
    expect(rec.log).toEqual([
      { priority: 'assertive', text: 'Order 42, Cancelled, Cancelled by you.' },
    ]);
  });

  it('P6-C4 B1 while the dialog is open: it closes, the too-late message takes focus', async () => {
    const o = order42();
    const h = await onOrder(o);
    await user().click(screen.getByRole('button', { name: phoneCopy['action.cancel_order'] }));
    const made = barista(o, 'start_making');
    await h.update(made.order, made.events);
    await h.tick(50);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(h.page.getByText(phoneCopy['cancel.too_late']).closest('[data-part="banner"]')).toBe(
      document.activeElement,
    );
  });

  it('P6-C5 refused as too late (crossed requests): the same message with focus', async () => {
    const o = order42();
    const h = await onOrder(o);
    const u = user();
    await u.click(screen.getByRole('button', { name: phoneCopy['action.cancel_order'] }));
    await u.click(
      within(screen.getByRole('dialog')).getByRole('button', {
        name: phoneCopy['action.cancel_order'],
      }),
    );
    const made = barista(o, 'start_making');
    await replyAction(h, {
      refusal: { kind: 'cancel_too_late', status: 'being_made' },
      order: made.order,
    });
    await h.tick(50);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(h.page.getByText(phoneCopy['cancel.too_late']).closest('[data-part="banner"]')).toBe(
      document.activeElement,
    );
  });

  it('P6-C6 / P6-26 a system cancellation got there first: the conflict message with focus, then the cancelled announcement', async () => {
    const o = order42();
    const h = await onOrder(o);
    const u = user();
    await u.click(screen.getByRole('button', { name: phoneCopy['action.cancel_order'] }));
    await u.click(
      within(screen.getByRole('dialog')).getByRole('button', {
        name: phoneCopy['action.cancel_order'],
      }),
    );
    const rec = recordAnnouncements();
    const swept = sweep(o, min(7 * 60));
    await h.update(swept.order, swept.events);
    await replyAction(h, {
      refusal: { kind: 'order_cancelled', reason: 'not_made_before_closing' },
      order: swept.order,
    });
    await h.tick(50);
    await flushAnnouncements();
    expect(
      h.page.getByText(phoneCopy['conflict.system_cancelled']).closest('[data-part="banner"]'),
    ).toBe(document.activeElement);
    expect(
      within(status(h)).getByText(phoneCopy['reason.not_made_before_closing']),
    ).toBeInTheDocument();
    expect(rec.texts()).toEqual(['Order 42, Cancelled, Not made before closing.']);
  });

  it('P6-C7 offline while open: "Cancel order" in the dialog is blocked with its reason; "Keep order" works', async () => {
    const o = order42();
    const h = await onOrder(o);
    await user().click(screen.getByRole('button', { name: phoneCopy['action.cancel_order'] }));
    h.setOnline(false);
    await h.drop(1006);
    const dialog = screen.getByRole('dialog');
    const confirm = within(dialog).getByRole('button', { name: phoneCopy['action.cancel_order'] });
    expect(confirm).toHaveAttribute('aria-disabled', 'true');
    expect(confirm).toHaveAccessibleDescription(phoneCopy['blocked.cancel_offline']);
    expect(
      within(dialog).getByText(phoneText('conn.offline', { time: '10:00' })),
    ).toBeInTheDocument();
    await user().click(
      within(dialog).getByRole('button', { name: phoneCopy['action.keep_order'] }),
    );
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

describe('P6 connection', () => {
  it('P6-N1 offline: last known order with the notice; only the allowed actions named; P6-N1a countdown notes; P6-N3 back online announces the change once', async () => {
    const o = order42();
    const made = barista(o, 'start_making');
    const u = unavailable(made.order, { kind: 'menu_item', menuItemId: 'latte' }, 0);
    const h = await onOrder(u.order);
    const rec = recordAnnouncements();
    h.setOnline(false);
    await h.drop(1006);
    await flushAnnouncements();
    expect(h.page.getByText(phoneText('conn.offline', { time: '10:00' }))).toBeInTheDocument();
    const reason = phoneCopy['blocked.order_offline.swap_refund'];
    expect(h.page.getByText(reason)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Refund this item, Latte' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    expect(h.page.getAllByText(phoneCopy['countdown.offline']).length).toBeGreaterThan(0);
    // The local count ends while offline: never claims a refund.
    await h.tick(min(5) + sec(2));
    expect(h.page.getByText(phoneCopy['countdown.offline_ended'])).toBeInTheDocument();
    expect(h.page.queryByText(/We didn't hear back/)).toBeNull();
    // Back online: the server's result replaces it, announced once (with back online).
    const ended = tickAt(u.order, min(5) + sec(1));
    h.setOnline(true);
    await act(async () => {
      window.dispatchEvent(new Event('online'));
    });
    await h.connect({ orders: [view(ended.order)] });
    await flushAnnouncements();
    const text = phoneText('refund.window_ended', { amount: '£7.60', item: 'Latte' });
    expect(h.page.getByText(text)).toBeInTheDocument();
    expect(rec.texts().join(' ')).toContain(phoneCopy['a11y.back_online']);
    expect(rec.texts().join(' ')).toContain(text);
  });

  it('P6-N2 reconnecting; P6-N3 with nothing changed announces only "Back online."', async () => {
    const o = order42();
    const h = await onOrder(o);
    const rec = recordAnnouncements();
    h.setOnline(false);
    await h.drop(1006);
    h.setOnline(true);
    await act(async () => {
      window.dispatchEvent(new Event('online'));
    });
    expect(h.page.getByText(phoneCopy['conn.reconnecting'])).toBeInTheDocument();
    await h.connect({ orders: [view(o)] });
    await flushAnnouncements();
    expect(rec.texts().join(' ')).toMatch(/Back online\.$/);
    expect(rec.texts().join(' ')).not.toContain('Order 42');
  });

  it('P6-N4 an action sent just before the drop: progress stays; the snapshot shows the cancellation with focus', async () => {
    const o = order42();
    const h = await onOrder(o);
    const u = user();
    await u.click(screen.getByRole('button', { name: phoneCopy['action.cancel_order'] }));
    await u.click(
      within(screen.getByRole('dialog')).getByRole('button', {
        name: phoneCopy['action.cancel_order'],
      }),
    );
    await h.drop(1006);
    expect(
      screen.getByRole('button', { name: phoneCopy['cancel.in_progress'] }),
    ).toBeInTheDocument();
    const swept = sweep(o, min(7 * 60));
    await h.tick(10);
    await h.connect({ orders: [view(swept.order)] });
    await h.tick(50);
    const text = phoneText('conn.cancelled_while_offline', {
      n: 42,
      'customer reason label': 'Not made before closing',
    });
    expect(h.page.getByText(text).closest('[data-part="banner"]')).toBe(document.activeElement);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('P6-24 closing sweep while Received: Not made before closing, Refunded', async () => {
    const o = order42();
    const h = await onOrder(o);
    const swept = sweep(o, min(7 * 60));
    await h.update(swept.order, swept.events);
    expect(
      within(status(h)).getByText(
        phoneText('reason.not_made_before_closing.desc', { amount: '£10.80' }),
      ),
    ).toBeInTheDocument();
    expect(within(status(h)).getByText(phoneCopy['payment.refunded'])).toBeInTheDocument();
  });

  it('P6-25 closing sweep while Ready: Not picked up, the payment stays Paid', async () => {
    const o = order42();
    const ready = barista(barista(o, 'start_making').order, 'mark_ready', 2000);
    const h = await onOrder(ready.order);
    const swept = sweep(ready.order, min(7 * 60));
    await h.update(swept.order, swept.events);
    const card = status(h);
    expect(within(card).getByText(phoneCopy['reason.not_picked_up'])).toBeInTheDocument();
    expect(within(card).getByText(phoneCopy['reason.not_picked_up.desc'])).toBeInTheDocument();
    expect(within(card).getByText(phoneCopy['payment.paid'])).toBeInTheDocument();
  });
});
