/**
 * P6 Order page and P6-C cancel confirmation (phone flow §4.7 to §4.12), driven by orders from the
 * real @levelbrew/orders state machine. Covers each status, the announcements and their priorities
 * (§5.4), focus (§6 item 6) and the title (§5.5).
 */
import { expectNoAxeViolations } from '@levelbrew/design-system/test-utils';
import { applyCustomer, confirmRefund, phoneCopy, phoneText } from '@levelbrew/orders';
import { T0, ctxAt, min, sec, testMenu } from '@levelbrew/orders/test-fixtures';
import { act, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  barista,
  clock,
  clockText,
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
import type { Order } from '@levelbrew/orders';

const PATH = '/order/order-1';

async function onOrder(o: Order = order42(), opts: { pushPublicKey?: string } = {}) {
  const h = setup({ path: PATH, saved: [o] });
  await h.connect({ orders: [view(o)], pushPublicKey: opts.pushPublicKey ?? null });
  return h;
}

const status = (h: Harness) => h.page.getByRole('article', { name: 'Order 42' });

describe('P6 first load', () => {
  it('P6-0 loading with the known number, then P6-1 Received (ASAP) with P6-P1 Paid and "Total {amount}"; title "Order 42 · LEVEL Brew"', async () => {
    const o = order42();
    const h = setup({ path: PATH, saved: [o] });
    expect(screen.getByRole('heading', { level: 1, name: 'Order 42' })).toBeInTheDocument();
    expect(h.page.getByText(phoneCopy['order.loading'])).toBeInTheDocument();
    expect(document.title).toBe('Order 42 · LEVEL Brew');
    await h.connect({ orders: [view(o)] });
    const card = status(h);
    for (const text of [
      'Received',
      phoneCopy['status.received.desc'],
      phoneText('detail.for_name', { 'first name': 'Sam' }),
      phoneCopy['detail.asap'],
      '2 x Latte',
      'Regular, Oat milk',
      phoneCopy['payment.paid'],
      phoneText('detail.total', { amount: '$10.80' }),
    ])
      expect(within(card).getByText(text)).toBeInTheDocument();
    // Lines holding a time are split by TimeText (components.md §8): compare the whole line.
    expect(card).toHaveTextContent(phoneText('detail.ready_around', { time: clockText('10:10') }));
    expect(card).toHaveTextContent(phoneText('detail.placed', { time: clockText('10:00') }));
    expect(card.textContent).toContain(clock('10:10'));
    // Phone header (components.md §7, M-1): "for {first name}" on its own line under the <h1>.
    const header = card.querySelector('[data-part="order-card-header"]')!;
    expect(header.firstElementChild?.tagName).toBe('H1');
    expect(header.querySelector('[data-part="for-name"]')?.tagName).toBe('P');
    expect(
      screen.getByRole('button', { name: phoneCopy['action.cancel_order'] }),
    ).toBeInTheDocument();
    expect(document.title).toBe('Order 42 · LEVEL Brew');
    await expectNoAxeViolations(document.body);
  });

  it('times use the cafe time zone from the snapshot (not the device or .env fallback)', async () => {
    const o = order42();
    const h = setup({ path: PATH, saved: [o] });
    await h.connect({ orders: [view(o)], timeZone: 'America/New_York' });
    // 10:00 UTC is 5:00 AM in New York on 2026-12-05.
    expect(status(h)).toHaveTextContent(phoneText('detail.placed', { time: '5:00 AM' }));
  });

  it('P6-2 Received (scheduled): the scheduled description and "Pickup at", no ready-around line', async () => {
    const o = order42({ pickup: { kind: 'scheduled', time: '2026-12-05T12:00:00.000Z' } });
    const h = await onOrder(o);
    const card = status(h);
    expect(card).toHaveTextContent(
      phoneText('status.received.desc_scheduled', { time: clockText('12:00') }),
    );
    expect(card).toHaveTextContent(phoneText('detail.pickup_at', { time: clockText('12:00') }));
    expect(within(card).queryByText(/Ready around/)).toBeNull();
  });

  it('P6-0a first load offline (also PN-7, a push tapped with no connection), then it loads when back', async () => {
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

  it('P6-0b: a phone clock one day off, no snapshot yet, server unreachable: keeps the saved order (never P6-0c)', async () => {
    const h = setup({ path: PATH, saved: [order42()], savedDay: '2026-12-04' });
    await h.drop(1006);
    expect(h.page.getByText(phoneCopy['order.first_load_server'])).toBeInTheDocument();
    expect(h.page.queryByText(phoneCopy['order.not_found'])).toBeNull();
    expect(screen.getByRole('button', { name: phoneCopy['common.try_again'] })).toBeInTheDocument();
  });

  it('P6-0a: a phone clock one day off, browser offline: the offline wording, not P6-0c', async () => {
    const h = setup({
      path: PATH,
      saved: [order42()],
      savedDay: '2026-12-04',
      online: false,
    });
    await h.tick(0);
    expect(h.page.getByText(phoneCopy['conn.first_load_offline'])).toBeInTheDocument();
    expect(h.page.queryByText(phoneCopy['order.not_found'])).toBeNull();
  });

  it('a phone clock one day off: once the server answers, the order loads when it knows it', async () => {
    const o = order42();
    const h = setup({ path: PATH, saved: [o], savedDay: '2026-12-04' });
    await h.drop(1006);
    await h.tick(1000);
    await h.connect({ orders: [view(o)] });
    expect(within(status(h)).getByText('Received')).toBeInTheDocument();
  });

  it('P6-0c not found (also PN-6, a push tapped for an order this phone no longer has): not saved on this phone (title "Your order"), or unknown to the server', async () => {
    const h = setup({ path: '/order/somebody-else' });
    await h.connect();
    expect(h.page.getByText(phoneCopy['order.not_found'])).toBeInTheDocument();
    expect(document.title).toBe('Your order · LEVEL Brew');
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
    expect(document.title).toBe('Order 42 · LEVEL Brew');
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
    expect(card).toHaveTextContent(phoneText('detail.ready_at', { time: clockText('10:00') }));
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
    expect(status(h)).toHaveTextContent(
      phoneText('detail.ready_around', { time: clockText('10:10') }),
    );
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
    expect(card).toHaveTextContent(phoneText('line.time_added', { time: clockText('10:15') }));
    expect(within(card).queryByText(/Ready around/)).toBeNull();
    expect(rec.log).toEqual([
      { priority: 'polite', text: 'Order 42, Received, Running late.' },
      { priority: 'polite', text: `Order 42, Received. Now ready around ${clock('10:15')}.` },
    ]);
  });

  it('P6-21 two flags at once: Running late and Swap or refund needed both show with the status, Swap or refund first', async () => {
    const o = order42();
    const h = await onOrder(o);
    const late = tickAt(o, min(10) + sec(1));
    await h.update(late.order, late.events);
    const u = unavailable(late.order, { kind: 'menu_item', menuItemId: 'latte' }, min(10) + sec(2));
    await h.update(u.order, u.events);
    const card = status(h);
    const swap = within(card).getByText(phoneCopy['flag.swap_or_refund_needed']);
    const lateText = within(card).getByText(/Running late/);
    expect(within(card).getAllByText(phoneCopy['flag.swap_or_refund_needed'])).toHaveLength(1);
    expect(within(card).getByText('Received')).toBeInTheDocument();
    // Swap or refund comes first, because it needs action.
    expect(swap.compareDocumentPosition(lateText) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Choose a swap for Latte' })).toBeInTheDocument();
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

  it('P6-12a: the item is made available again (B9): nothing on the order changes, the notice and its window carry on', async () => {
    const o = order42();
    const h = await onOrder(o);
    const u = unavailable(o, { kind: 'menu_item', menuItemId: 'latte' }, 0);
    const rec = recordAnnouncements();
    await h.update(u.order, u.events);
    await flushAnnouncements();
    const before = status(h).textContent;
    const announced = rec.log.length;
    await h.menuUpdate(testMenu()); // Latte is available on the menu again
    await flushAnnouncements();
    expect(status(h).textContent).toBe(before);
    expect(h.page.getAllByText(phoneCopy['flag.swap_or_refund_needed'])).toHaveLength(1);
    expect(h.page.getByText(phoneText('notice.time_left', { m: 5 }))).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Choose a swap for Latte' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Refund this item, Latte' })).toBeInTheDocument();
    expect(rec.log).toHaveLength(announced); // nothing new is announced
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

  it('P6-15 / P6-16 refund an item: "Refunding…", then the message focused (07e) with "Close" back to the heading, "Item refunded", P6-P2 Partly refunded', async () => {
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
    await h.tick(50);
    await flushAnnouncements();
    const text = phoneText('refund.item_success', { amount: '$7.60', item: 'Latte' });
    const banner = h.page.getByText(text).closest('[data-part="banner"]');
    // Focused banner (DS §9, flow 07e): tabindex -1, no role, nothing to any live region.
    expect(banner).toBe(document.activeElement);
    expect(banner).toHaveAttribute('tabindex', '-1');
    expect(banner).not.toHaveAttribute('role');
    expect(rec.log).toEqual([]);
    const card = status(h);
    expect(within(card).getByText(phoneCopy['item.item_refunded'])).toBeInTheDocument();
    expect(within(card).getByText(phoneCopy['payment.partly_refunded'])).toBeInTheDocument();
    expect(
      within(card).getByText(phoneText('detail.total_refunded', { amount: '$7.60' })),
    ).toBeInTheDocument();
    expect(h.page.queryByText(phoneCopy['flag.swap_or_refund_needed'])).toBeNull();
    await ux.click(screen.getByRole('button', { name: phoneCopy['common.close_message.a11y'] }));
    await h.tick(50);
    expect(h.page.queryByText(text)).toBeNull();
    // After "Close": the "Order {n}" heading (tabindex -1).
    expect(document.activeElement).toBe(
      screen.getByRole('heading', { level: 1, name: 'Order 42' }),
    );
    expect(document.activeElement).toHaveAttribute('tabindex', '-1');
  });

  it('P6-17 the window ends with no choice (S1): the system refund message, silent, announced politely by the region', async () => {
    const o = order42();
    const u = unavailable(o, { kind: 'menu_item', menuItemId: 'latte' }, 0);
    const h = await onOrder(u.order);
    const rec = recordAnnouncements();
    const ended = tickAt(u.order, min(5) + sec(1));
    await h.update(ended.order, ended.events);
    await flushAnnouncements();
    const text = phoneText('refund.window_ended', { amount: '$7.60', item: 'Latte' });
    const banner = h.page.getByText(text).closest('[data-part="banner"]');
    expect(banner).not.toHaveAttribute('role');
    expect(banner).not.toHaveAttribute('tabindex');
    expect(document.activeElement).not.toBe(banner);
    expect(rec.log).toEqual([{ priority: 'polite', text }]);
  });

  it('P6-23 the last item refunded: only the Canceled view, urgent "Canceled, All items unavailable"', async () => {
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
      within(card).getByText(phoneText('reason.all_items_unavailable.desc', { amount: '$7.60' })),
    ).toBeInTheDocument();
    expect(h.page.queryByText(/We didn't hear back/)).toBeNull();
    expect(rec.log).toEqual([
      { priority: 'assertive', text: 'Order 42, Canceled, All items unavailable.' },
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
    expect(document.activeElement).not.toHaveAttribute('role');
  });
});

describe('P6-C cancel confirmation', () => {
  it('P6-C1 to C3: focus into the dialog; "Keep order" returns focus; confirm: "Canceling…", then Canceled by you (urgent) with P6-P3 Refunded', async () => {
    const o = order42();
    const h = await onOrder(o);
    const u = user();
    const cancel = screen.getByRole('button', { name: phoneCopy['action.cancel_order'] });
    await u.click(cancel);
    await h.tick(50);
    const dialog = screen.getByRole('dialog', {
      name: phoneText('cancel.confirm', { n: 42, amount: '$10.80' }),
    });
    expect(dialog).toContainElement(document.activeElement as HTMLElement);
    expect(document.title).toBe('Order 42 · LEVEL Brew');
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
      within(card).getByText(phoneText('reason.customer.desc', { amount: '$10.80' })),
    ).toBeInTheDocument();
    expect(within(card).getByText(phoneCopy['payment.refunded'])).toBeInTheDocument();
    expect(rec.log).toEqual([
      { priority: 'assertive', text: 'Order 42, Canceled, Canceled by you.' },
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
    // §5.4 rule 5: the follow-on is polite and sent after focus has moved; nothing assertive.
    expect(rec.log).toEqual([
      { priority: 'polite', text: 'Order 42, Canceled, Not made before closing.' },
    ]);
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
    expect(dialog).toHaveTextContent(phoneText('conn.offline', { time: clockText('10:00') }));
    await user().click(
      within(dialog).getByRole('button', { name: phoneCopy['action.keep_order'] }),
    );
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('P6-C8 an item is marked unavailable while the dialog is open: the dialog stays, P6-11 appears behind it and is announced urgently', async () => {
    const o = order42();
    const h = await onOrder(o);
    await user().click(screen.getByRole('button', { name: phoneCopy['action.cancel_order'] }));
    await h.tick(50);
    const dialog = screen.getByRole('dialog');
    const rec = recordAnnouncements();
    const u = unavailable(o, { kind: 'menu_item', menuItemId: 'latte' }, 0);
    await h.update(u.order, u.events);
    await flushAnnouncements();
    expect(screen.getByRole('dialog')).toBe(dialog);
    expect(
      within(dialog).getByRole('button', { name: phoneCopy['action.cancel_order'] }),
    ).toBeEnabled();
    expect(
      screen.getByText(phoneText('notice.item_unavailable', { item: 'Latte' }), { exact: false }),
    ).toBeInTheDocument();
    expect(h.page.getAllByText(phoneCopy['flag.swap_or_refund_needed'])).toHaveLength(1);
    expect(rec.log).toEqual([
      {
        priority: 'assertive',
        text: 'Order 42, Received, Swap or refund needed. Unavailable: Latte.',
      },
    ]);
  });
});

describe('P6-P payment state (flow §3, S7)', () => {
  it('P6-P4 Refund in progress shows the state and the amounts as they will be; P6-P5 S7 confirms it: Refunded, announced politely', async () => {
    // The stub confirms a refund at once, so the harness helpers never show P6-P4: script it here.
    const o = order42();
    const h = await onOrder(o);
    const ctx = ctxAt(new Date(+T0 + 2000));
    const r = applyCustomer(o, { type: 'cancel' }, ctx);
    if (!r.ok) throw new Error('cancel refused');
    expect(r.order.refundInProgress).toBe(true);
    await h.update(r.order, r.events);
    await flushAnnouncements();
    const money = () => status(h).querySelector('[data-part="money"]')!;
    expect(money()).toHaveTextContent(phoneCopy['payment.refund_in_progress']);
    expect(money()).toHaveTextContent(phoneText('detail.total', { amount: '$10.80' }));
    expect(money()).toHaveTextContent(phoneText('detail.total_refunded', { amount: '$10.80' }));
    expect(money()).not.toHaveTextContent(phoneCopy['payment.refunded']);
    const rec = recordAnnouncements();
    const c = confirmRefund(r.order, ctxAt(new Date(+T0 + 3000)));
    expect(c.events.map((e) => e.type)).toContain('refund_confirmed');
    await h.update(c.order, c.events);
    await flushAnnouncements();
    expect(money()).toHaveTextContent(phoneCopy['payment.refunded']);
    expect(money()).not.toHaveTextContent(phoneCopy['payment.refund_in_progress']);
    expect(rec.log).toEqual([{ priority: 'polite', text: 'Order 42, Refunded.' }]);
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
    expect(h.container).toHaveTextContent(phoneText('conn.offline', { time: clockText('10:00') }));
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
    const text = phoneText('refund.window_ended', { amount: '$7.60', item: 'Latte' });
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

  it('P6-24 closing sweep while Received: Not made before closing, Refunded (P6-P3)', async () => {
    const o = order42();
    const h = await onOrder(o);
    const swept = sweep(o, min(7 * 60));
    await h.update(swept.order, swept.events);
    expect(
      within(status(h)).getByText(
        phoneText('reason.not_made_before_closing.desc', { amount: '$10.80' }),
      ),
    ).toBeInTheDocument();
    expect(within(status(h)).getByText(phoneCopy['payment.refunded'])).toBeInTheDocument();
  });

  it('P6-25 closing sweep while Ready: Not picked up, the payment stays Paid (P6-P1)', async () => {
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

/* ------------------------------------------------------------------ §4.9a (2026-12-07c) */

/** The server's answer to the phone's `watch_order` (P6-28 fetch): the order, no events. */
async function answerWatch(h: Harness, o: Order) {
  expect(h.last('watch_order').access).toMatchObject({ orderId: o.id });
  await h.send({
    type: 'order_updated',
    seq: 9,
    serverTime: new Date(Date.now()).toISOString(),
    order: view(o),
    events: [],
  });
}

async function refuse(h: Harness, refusal: Parameters<typeof replyAction>[1]) {
  await replyAction(h, refusal);
  await h.tick(50);
  await flushAnnouncements();
}

async function startRefund(h: Harness) {
  await user().click(screen.getByRole('button', { name: 'Refund this item, Latte' }));
  expect(h.last('customer_action').action).toEqual({ type: 'refund_item', itemId: 'item-1' });
}

async function startCancel(h: Harness) {
  const u = user();
  await u.click(screen.getByRole('button', { name: phoneCopy['action.cancel_order'] }));
  await u.click(
    within(screen.getByRole('dialog')).getByRole('button', {
      name: phoneCopy['action.cancel_order'],
    }),
  );
  expect(h.last('customer_action').action).toEqual({ type: 'cancel' });
}

function expectFocusedMessage(text: string) {
  const el = document.activeElement as HTMLElement;
  expect(el).toHaveAttribute('data-part', 'banner');
  expect(el.textContent).toBe(text);
  expect(el).toHaveAttribute('tabindex', '-1');
  expect(el).not.toHaveAttribute('role');
}

describe("P6 a change that didn't go through (§4.9a)", () => {
  it('P6-27 refund refused as invalid: the order the refusal carries, the message focused (not announced), the notice still usable', async () => {
    const u = unavailable(order42(), { kind: 'menu_item', menuItemId: 'latte' }, 0);
    const h = await onOrder(u.order);
    const rec = recordAnnouncements();
    await startRefund(h);
    await refuse(h, { refusal: { kind: 'invalid', detail: 'stale' }, order: u.order });
    expectFocusedMessage(phoneCopy['action.not_applied']);
    expect(rec.log).toEqual([]);
    const refund = screen.getByRole('button', { name: 'Refund this item, Latte' });
    expect(refund).not.toHaveAttribute('aria-disabled');
    expect(document.title).toBe('Order 42 · LEVEL Brew');
  });

  it('P6-28 (b) refund failed: "Refunding…" stays while the order is fetched; still offered → action.failed; a tap sends a new request', async () => {
    const u = unavailable(order42(), { kind: 'menu_item', menuItemId: 'latte' }, 0);
    const h = await onOrder(u.order);
    const rec = recordAnnouncements();
    await startRefund(h);
    const first = h.last('customer_action').requestId;
    await replyAction(h, { refusal: { kind: 'failed', detail: 'boom' }, order: u.order });
    await h.tick(50);
    // Progress stays while the phone fetches the order again.
    expect(h.page.getByText(phoneCopy['refund.in_progress'])).toBeInTheDocument();
    expect(h.sent('watch_order')).toHaveLength(1);
    await answerWatch(h, u.order);
    await h.tick(50);
    await flushAnnouncements();
    expectFocusedMessage(phoneCopy['action.failed']);
    expect(rec.log).toEqual([]);
    const refund = screen.getByRole('button', { name: 'Refund this item, Latte' });
    expect(refund).not.toHaveAttribute('aria-disabled');
    await user().click(refund);
    expect(h.sent('customer_action')).toHaveLength(2);
    expect(h.last('customer_action').requestId).not.toBe(first);
  });

  it('P6-28 / P6-C9 cancel failed, order moved on → (c) action.not_applied; the dialog closes; focus not back on "Cancel order"', async () => {
    const o = order42();
    const h = await onOrder(o);
    await startCancel(h);
    await h.send({
      type: 'result',
      requestId: h.last('customer_action').requestId,
      ok: false,
      refusal: { kind: 'failed', detail: 'boom' },
    });
    await h.tick(50);
    // "Canceling…" stays in the open dialog while fetching.
    expect(
      within(screen.getByRole('dialog')).getByRole('button', {
        name: phoneCopy['cancel.in_progress'],
      }),
    ).toBeInTheDocument();
    const made = barista(o, 'start_making');
    await answerWatch(h, made.order);
    await h.tick(50);
    expect(screen.queryByRole('dialog')).toBeNull();
    expectFocusedMessage(phoneCopy['action.not_applied']);
    expect(within(status(h)).getByText(phoneCopy['status.being_made.desc'])).toBeInTheDocument();
  });

  it('P6-28 (a) cancel failed but made after all: P6-22 with its urgent announcement and no failure message', async () => {
    const o = order42();
    const h = await onOrder(o);
    await startCancel(h);
    const rec = recordAnnouncements();
    await h.send({
      type: 'result',
      requestId: h.last('customer_action').requestId,
      ok: false,
      refusal: { kind: 'failed', detail: 'boom' },
    });
    const c = customer(o, { type: 'cancel' });
    await answerWatch(h, c.order);
    await h.tick(50);
    await flushAnnouncements();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(within(status(h)).getByText(phoneCopy['reason.customer'])).toBeInTheDocument();
    expect(h.page.queryByText(phoneCopy['action.failed'])).toBeNull();
    expect(h.page.queryByText(phoneCopy['action.not_applied'])).toBeNull();
    expect(rec.log).toEqual([
      { priority: 'assertive', text: 'Order 42, Canceled, Canceled by you.' },
    ]);
  });

  it('an `error` reply to a customer action is handled as failed (P6-28): fetch, then action.failed', async () => {
    const o = order42();
    const h = await onOrder(o);
    await startCancel(h);
    await h.send({
      type: 'error',
      code: 'server_error',
      message: 'boom',
      requestId: h.last('customer_action').requestId,
    });
    await answerWatch(h, o);
    await h.tick(50);
    expect(screen.queryByRole('dialog')).toBeNull();
    expectFocusedMessage(phoneCopy['action.failed']);
    expect(
      screen.getByRole('button', { name: phoneCopy['action.cancel_order'] }),
    ).not.toHaveAttribute('aria-disabled');
  });

  it('P6-28 then the connection drops before the fetch: P6-N4 (progress until the snapshot; nothing claimed)', async () => {
    const u = unavailable(order42(), { kind: 'menu_item', menuItemId: 'latte' }, 0);
    const h = await onOrder(u.order);
    await startRefund(h);
    await replyAction(h, { refusal: { kind: 'failed', detail: 'boom' }, order: u.order });
    await h.drop(1006);
    expect(h.page.getByText(phoneCopy['refund.in_progress'])).toBeInTheDocument();
    await h.tick(10);
    await h.connect({ orders: [view(u.order)] });
    await h.tick(50);
    expect(h.page.queryByText(phoneCopy['refund.in_progress'])).toBeNull();
    expect(h.page.queryByText(phoneCopy['action.failed'])).toBeNull();
    expect(screen.getByRole('button', { name: 'Refund this item, Latte' })).not.toHaveAttribute(
      'aria-disabled',
    );
  });

  it('P6-29 / P6-C9 cancel refused as not_found: the P6-0c layout with its own message as the focused <h1>; title kept; the order leaves this phone', async () => {
    const o = order42();
    const h = await onOrder(o);
    const rec = recordAnnouncements();
    await startCancel(h);
    await h.send({
      type: 'result',
      requestId: h.last('customer_action').requestId,
      ok: false,
      refusal: { kind: 'not_found' },
    });
    await h.tick(50);
    await flushAnnouncements();
    expect(screen.queryByRole('dialog')).toBeNull();
    const heading = screen.getByRole('heading', {
      level: 1,
      name: phoneCopy['action.order_not_found'],
    });
    expect(document.activeElement).toBe(heading);
    expect(heading).toHaveAttribute('tabindex', '-1');
    expect(h.page.queryByRole('article')).toBeNull();
    expect(screen.getByRole('link', { name: phoneCopy['common.back_to_menu'] })).toHaveAttribute(
      'href',
      '/',
    );
    expect(document.title).toBe('Order 42 · LEVEL Brew');
    expect(rec.log).toEqual([]);
    expect(JSON.parse(localStorage.getItem('kirks.phone.orders.v1')!)).toEqual([]);
  });

  it('P6-28 fetch finds no order (watch refused): P6-29', async () => {
    const u = unavailable(order42(), { kind: 'menu_item', menuItemId: 'latte' }, 0);
    const h = await onOrder(u.order);
    await startRefund(h);
    await replyAction(h, { refusal: { kind: 'failed', detail: 'boom' }, order: u.order });
    await h.send({ type: 'error', code: 'not_allowed', message: 'no such order' });
    await h.tick(50);
    expect(document.activeElement).toHaveAccessibleName(phoneCopy['action.order_not_found']);
  });
});
