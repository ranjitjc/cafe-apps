/**
 * Order card states not covered by actions.test.tsx, through the app against a fake server:
 * Mark ready, its Undo and ready confirmed (OC-11 to OC-14), Pickup overdue (OC-28), the swap or
 * refund flag and its outcomes (OC-36, OC-37, OC-40 to OC-46, OC-32), the sweep of a Ready order
 * (OC-30), the paused line while offline (T1d-3) and the "{s} s left" countdown on the card.
 */
import { expectNoAxeViolations } from '@levelbrew/design-system/test-utils';
import { closingSweep, confirmRefund } from '@levelbrew/orders';
import { ctxAt, min, sec, T0, testMenu } from '@levelbrew/orders/test-fixtures';
import { act, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  barista,
  customer,
  menuMsg,
  newOrder,
  okMsg,
  renderApp,
  reply,
  startWith,
  ticked,
  unavailable,
  updatedMsg,
  view,
} from './test/harness.tsx';

const card = (n: number) =>
  screen.getByRole('article', { name: new RegExp(`^Order ${n}\\b`) }) as HTMLElement;
const groupOf = (name: string) =>
  screen.getByRole('heading', { level: 2, name: new RegExp(`^${name}`) }).closest('section')!;

afterEach(() => {
  vi.useRealTimers();
});

describe('Mark ready, Undo and ready confirmed (OC-11 to OC-14)', () => {
  it('B3: in progress, then Ready with Undo; B4 Undo brings back Being made with Running late', async () => {
    const h = renderApp();
    const made = barista(newOrder({ number: 42 }), 'start_making').order;
    // 11 min later: past its ready-by time (10 min), so Running late.
    const at = new Date(+T0 + min(11));
    const late = ticked(made, at).order;
    await startWith(h, [view(late)], { now: at });
    expect(within(card(42)).getByText('Running late')).toBeVisible();

    await h.user.click(screen.getByRole('button', { name: 'Mark ready, Order 42' }));
    expect(h.server().last('barista_action')).toMatchObject({
      action: 'mark_ready',
      expectedStatus: 'being_made',
    });
    // OC-11
    expect(screen.getByRole('button', { name: 'Mark ready, Order 42' })).toHaveAttribute(
      'aria-busy',
      'true',
    );
    const ready = barista(late, 'mark_ready', at);
    await reply(h, 'barista_action', (r) => [
      updatedMsg(view(ready.order), ready.events, at),
      okMsg(r.requestId),
    ]);
    // OC-12: Ready, "Ready {time}", Mark picked up and Undo; the ready-by line goes.
    const c = card(42);
    expect(within(groupOf('Ready')).getByRole('article')).toBe(c);
    expect(c.querySelector('[data-part="status-badge"]')).toHaveTextContent(/^Ready$/);
    expect(c).toHaveTextContent('Ready 10:11 AM');
    expect(within(c).queryByText(/^Ready around/)).toBeNull();
    expect(within(c).queryByText('Running late')).toBeNull();
    expect(within(c).getByRole('button', { name: 'Mark picked up, Order 42' })).toBeVisible();
    const undo = within(c).getByRole('button', { name: /^Undo, Order 42, (10|9) seconds left$/ });
    await expectNoAxeViolations(document.body);

    // OC-13: Undo within the window.
    await h.user.click(undo);
    expect(h.server().last('barista_action')).toMatchObject({
      action: 'undo_mark_ready',
      expectedStatus: 'ready',
    });
    const back = barista(ready.order, 'undo_mark_ready', new Date(+at + sec(3)));
    await reply(h, 'barista_action', (r) => [
      updatedMsg(view(back.order), back.events, at),
      okMsg(r.requestId),
    ]);
    const c2 = card(42);
    expect(within(groupOf('Being made')).getByRole('article')).toBe(c2);
    expect(c2).not.toHaveTextContent('Ready 10:11 AM');
    expect(within(c2).getByText('Running late')).toBeVisible();
    expect(within(c2).getByText(/^Ready around/)).toHaveTextContent('Ready around 10:10 AM');
    expect(within(c2).getByRole('button', { name: 'Mark ready, Order 42' })).toBeVisible();
    expect(within(c2).getByRole('button', { name: 'Add 5 min, Order 42' })).toBeVisible();
  });

  it('OC-14: ready confirmed (S10) removes Undo; Mark picked up stays', async () => {
    const h = renderApp();
    const made = barista(newOrder({ number: 42 }), 'start_making').order;
    const ready = barista(made, 'mark_ready', new Date(+T0 + min(3)));
    await startWith(h, [view(ready.order)], { now: new Date(+T0 + min(3)) });
    expect(within(card(42)).getByRole('button', { name: /^Undo, Order 42/ })).toBeVisible();
    const confirmed = ticked(ready.order, new Date(+T0 + min(3) + sec(11)));
    expect(confirmed.events.map((e) => e.type)).toContain('ready_confirmed');
    act(() =>
      h
        .server()
        .receive(
          updatedMsg(view(confirmed.order), confirmed.events, new Date(+T0 + min(3) + sec(11))),
        ),
    );
    expect(within(card(42)).queryByRole('button', { name: /^Undo/ })).toBeNull();
    expect(within(card(42)).queryByText(/s left$/)).toBeNull();
    expect(
      within(card(42)).getByRole('button', { name: 'Mark picked up, Order 42' }),
    ).toBeVisible();
  });
});

describe('Pickup overdue (OC-28)', () => {
  it('flag on the Ready card, oldest first, Mark picked up still there, no alert', async () => {
    const h = renderApp();
    const readyAt = new Date(+T0 + min(5));
    const a = barista(
      barista(newOrder({ number: 42 }), 'start_making').order,
      'mark_ready',
      readyAt,
    ).order;
    const b = barista(
      barista(newOrder({ number: 43 }), 'start_making').order,
      'mark_ready',
      new Date(+T0 + min(20)),
    ).order;
    const at = new Date(+T0 + min(21));
    const overdue = ticked(a, at);
    expect(overdue.events.map((e) => e.type)).toContain('pickup_overdue_started');
    await startWith(h, [view(ticked(b, at).order), view(a)], { now: at });
    act(() => h.server().receive(updatedMsg(view(overdue.order), overdue.events, at)));
    const c = card(42);
    expect(within(c).getByText('Pickup overdue')).toBeVisible();
    expect(within(c).getByRole('button', { name: 'Mark picked up, Order 42' })).toBeVisible();
    const cards = within(groupOf('Ready')).getAllByRole('article');
    expect(cards[0]).toBe(c);
    expect(h.sound.played).toEqual([]);
  });
});

describe('swap or refund needed and its outcomes (OC-36 to OC-46)', () => {
  function flagged(name = 'Priya') {
    const made = barista(newOrder({ number: 40, name }), 'start_making').order;
    return unavailable([made], { kind: 'option', optionId: 'oat' }).orders[0]!;
  }

  it('OC-36, OC-37: one flag, the item named Unavailable, Mark ready blocked with the reason; minutes count down', async () => {
    const h = renderApp();
    const o = flagged();
    await startWith(h, [view(o)]);
    const c = card(40);
    expect(within(c).getByText(/^Swap or refund needed/)).toBeVisible();
    expect(within(c).getByText(/Waiting for Priya/)).toHaveTextContent(
      'Waiting for Priya (5 min left).',
    );
    expect(within(c).getAllByText('Unavailable')).toHaveLength(1);
    const markReady = within(c).getByRole('button', { name: 'Mark ready, Order 40' });
    expect(markReady).toHaveAttribute('aria-disabled', 'true');
    expect(markReady).toHaveAccessibleDescription(
      "Can't mark ready until Priya chooses a swap or refund.",
    );
    await h.user.click(markReady);
    expect(h.server().all('barista_action')).toHaveLength(0);
    // The barista caused it: no alert.
    expect(h.sound.played).toEqual([]);
    await expectNoAxeViolations(document.body);
  });

  it('OC-47: an item made available again (B9) changes nothing on open orders: the item stays Unavailable, the window carries on, no alert', async () => {
    const h = renderApp();
    const o = flagged();
    await startWith(h, [view(o)]);
    const before = card(40).textContent;
    act(() => h.server().receive(menuMsg(testMenu())));
    const c = card(40);
    expect(c.textContent).toBe(before);
    expect(within(c).getAllByText('Unavailable')).toHaveLength(1);
    expect(within(c).getByText(/^Swap or refund needed/)).toBeVisible();
    expect(within(c).getByRole('button', { name: 'Mark ready, Order 40' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    expect(h.sound.played).toEqual([]);
  });

  it('OC-40: a swap plays the change sound, marks the item, and Mark ready can be used again', async () => {
    const h = renderApp();
    const o = flagged();
    await startWith(h, [view(o)]);
    const latte = o.items.find((i) => i.name === 'Latte')!;
    const swapped = customer(o, {
      type: 'choose_swap',
      itemId: latte.id,
      menuItemId: 'flat_white',
      optionIds: ['regular', 'whole'],
    });
    act(() => h.server().receive(updatedMsg(view(swapped.order), swapped.events)));
    const c = card(40);
    expect(h.sound.played).toContain('change');
    expect(within(c).getByText('Check this order')).toBeVisible();
    expect(within(c).getByText('Swapped')).toBeVisible();
    expect(within(c).getByText('Swapped from Latte')).toBeVisible();
    expect(within(c).queryByText(/^Swap or refund needed/)).toBeNull();
    expect(within(c).getByRole('button', { name: 'Mark ready, Order 40' })).not.toHaveAttribute(
      'aria-disabled',
    );
    expect(within(c).getByRole('button', { name: 'Got it, Order 40' })).toBeVisible();
    expect(screen.getByRole('button', { name: '1 order to check' })).toBeVisible();
    await waitFor(() => expect(screen.getByTestId('live-polite')).toHaveTextContent(/Order 40/));
  });

  it('OC-41, OC-46, OC-32: an item refund marks it not to be made; T2 shows Partly refunded and the refunded total', async () => {
    const h = renderApp();
    const o = flagged();
    await startWith(h, [view(o)]);
    const latte = o.items.find((i) => i.name === 'Latte')!;
    const refunded = customer(o, { type: 'refund_item', itemId: latte.id });
    act(() => h.server().receive(updatedMsg(view(refunded.order), refunded.events)));
    const c = card(40);
    expect(within(c).getByText('Item refunded')).toBeVisible();
    expect(within(c).getByText('Check this order')).toBeVisible();
    expect(within(c).queryByText(/^Swap or refund needed/)).toBeNull();
    expect(h.sound.played).toContain('change');
    // Money never shows on the board card.
    expect(within(c).queryByText(/refund in progress|Partly refunded/i)).toBeNull();
    await h.user.click(screen.getByRole('link', { name: 'Order 40' }));
    // Before S7: "Refund in progress" with the total as it will be.
    expect(screen.getByText('Refund in progress')).toBeVisible();
    expect(screen.getByText('Total refunded $7.60')).toBeVisible();
    // S7 changes only the payment label.
    const confirmed = confirmRefund(refunded.order, ctxAt(T0));
    act(() => h.server().receive(updatedMsg(view(confirmed.order), confirmed.events)));
    expect(screen.getByText('Partly refunded')).toBeVisible();
    expect(screen.getByText('Total refunded $7.60')).toBeVisible();
    // Got it from T2 sends the acknowledgement for every change marked.
    await h.user.click(screen.getByRole('button', { name: 'Got it, Order 40' }));
    expect(h.server().last('acknowledge')).toMatchObject({
      orderId: o.id,
      changeIds: confirmed.order.changesToCheck.map((x) => x.id),
    });
  });

  it('OC-45: several changes waiting on one order: every changed item marked, one Got it clears them all', async () => {
    const h = renderApp();
    const made = barista(newOrder({ number: 40, name: 'Priya' }), 'start_making').order;
    const both = unavailable([made], { kind: 'option', optionId: 'oat' }).orders[0]!;
    const two = unavailable([both], { kind: 'menu_item', menuItemId: 'almond_croissant' })
      .orders[0]!;
    const latte = two.items.find((i) => i.name === 'Latte')!;
    const croissant = two.items.find((i) => i.name === 'Almond croissant')!;
    const swapped = customer(two, {
      type: 'choose_swap',
      itemId: latte.id,
      menuItemId: 'flat_white',
      optionIds: ['regular', 'whole'],
    });
    const refunded = customer(swapped.order, { type: 'refund_item', itemId: croissant.id });
    expect(refunded.order.changesToCheck.length).toBeGreaterThan(1);
    await startWith(h, [view(refunded.order)]);
    const c = card(40);
    expect(within(c).getByText('Swapped')).toBeVisible();
    expect(within(c).getByText('Item refunded')).toBeVisible();
    expect(within(c).getAllByRole('button', { name: 'Got it, Order 40' })).toHaveLength(1);
    expect(screen.getByRole('button', { name: '1 order to check' })).toBeVisible();
    await h.user.click(within(c).getByRole('button', { name: 'Got it, Order 40' }));
    expect(h.server().last('acknowledge')).toMatchObject({
      orderId: refunded.order.id,
      changeIds: refunded.order.changesToCheck.map((x) => x.id),
    });
  });

  it('OC-42: no answer when the window ends (S1) refunds the item, with the change alert', async () => {
    const h = renderApp();
    const o = flagged();
    await startWith(h, [view(o)]);
    const at = new Date(+T0 + min(5) + sec(1));
    const s1 = ticked(o, at);
    act(() => h.server().receive(updatedMsg(view(s1.order), s1.events, at)));
    expect(within(card(40)).getByText('Item refunded')).toBeVisible();
    expect(within(card(40)).getByText('Check this order')).toBeVisible();
    expect(h.sound.played).toContain('change');
  });

  it('OC-43: the last item refunded cancels the order, which stays in place until Got it, then moves to Finished today', async () => {
    const h = renderApp();
    const made = barista(newOrder({ number: 40, name: 'Priya' }), 'start_making').order;
    const both = unavailable([made], { kind: 'option', optionId: 'oat' }).orders[0]!;
    const all = unavailable([both], { kind: 'menu_item', menuItemId: 'almond_croissant' })
      .orders[0]!;
    await startWith(h, [view(all), view(newOrder({ number: 41 }))]);
    let o = all;
    let events: Parameters<typeof updatedMsg>[1] = [];
    for (const item of all.items) {
      const r = customer(o, { type: 'refund_item', itemId: item.id });
      o = r.order;
      events = r.events;
    }
    act(() => h.server().receive(updatedMsg(view(o), events)));
    const c = card(40);
    expect(within(groupOf('Being made')).getByRole('article')).toBe(c);
    expect(c.querySelector('[data-part="status-badge"]')).toHaveTextContent(/^Canceled$/);
    expect(within(c).getByText('All items unavailable')).toBeVisible();
    expect(within(c).getByText('Check this order')).toBeVisible();
    await h.user.click(within(c).getByRole('button', { name: 'Got it, Order 40' }));
    const acked = { ...o, changesToCheck: [], version: o.version + 1 };
    await reply(h, 'acknowledge', (r) => [updatedMsg(view(acked)), okMsg(r.requestId)]);
    expect(screen.queryByRole('article', { name: /^Order 40\b/ })).toBeNull();
    await h.user.click(screen.getByRole('link', { name: 'Finished today' }));
    expect(screen.getByRole('article', { name: /^Order 40\b/ })).toHaveTextContent(
      'All items unavailable',
    );
  });

  it('OC-44: a customer cancel during swap or refund keeps the Unavailable item state; the flag goes', async () => {
    const h = renderApp();
    const o = unavailable([newOrder({ number: 40, name: 'Priya' })], {
      kind: 'option',
      optionId: 'oat',
    }).orders[0]!;
    await startWith(h, [view(o)]);
    const cancelled = customer(o, { type: 'cancel' });
    act(() => h.server().receive(updatedMsg(view(cancelled.order), cancelled.events)));
    const c = card(40);
    expect(within(c).getByText('Canceled by customer')).toBeVisible();
    expect(within(c).getByText('Unavailable')).toBeVisible();
    expect(within(c).queryByText(/^Swap or refund needed/)).toBeNull();
    expect(within(c).getByRole('button', { name: 'Got it, Order 40' })).toBeVisible();
  });
});

describe('closing sweep of a Ready order (OC-30)', () => {
  it('goes straight to Finished today with "Not picked up" and no alert', async () => {
    const h = renderApp();
    const ready = barista(
      barista(newOrder({ number: 42 }), 'start_making').order,
      'mark_ready',
    ).order;
    await startWith(h, [view(ready)]);
    const at = new Date('2026-12-05T17:00:01.000Z');
    const swept = closingSweep(ready, ctxAt(at));
    act(() => h.server().receive(updatedMsg(view(swept.order), swept.events, at)));
    expect(screen.queryByRole('article', { name: /^Order 42\b/ })).toBeNull();
    expect(screen.getByText('No orders right now.')).toBeVisible();
    expect(h.sound.played).toEqual([]);
    await h.user.click(screen.getByRole('link', { name: 'Finished today' }));
    const c = screen.getByRole('article', { name: /^Order 42\b/ });
    expect(c).toHaveTextContent('Not picked up');
    expect(c).toHaveTextContent('Canceled 5:00 PM');
  });
});

describe('offline banner always has a time (QA review issue 9)', () => {
  it('the \'offline\' phase needs a loaded snapshot, which sets the time: never "Last updated ."', async () => {
    const h = renderApp();
    await startWith(h, [view(newOrder({ number: 42 }))]);
    act(() => h.server().drop());
    const banner = screen.getByText(/^Tablet offline\./);
    expect(banner).toHaveTextContent(/^Tablet offline\. Last updated \d{1,2}:\d{2} [AP]M\. Orders/);
    expect(banner.textContent).not.toMatch(/Last updated \./);
  });

  it('before any snapshot the tablet is in first-load offline, which never says "Last updated"', async () => {
    const h = renderApp();
    await h.user.click(screen.getByRole('button', { name: 'Show orders' }));
    act(() => h.server().drop());
    expect(await screen.findByText("Can't load orders. The tablet is offline.")).toBeVisible();
    expect(screen.queryByText(/Tablet offline/)).toBeNull();
    expect(screen.queryByText(/Last updated/)).toBeNull();
  });
});

describe('offline, ordering paused (T1d-3)', () => {
  it("adds the paused line after 2 minutes offline by the tablet's own count", async () => {
    const h = renderApp();
    await startWith(h, [view(newOrder({ number: 42 }))]);
    vi.useFakeTimers();
    act(() => h.server().drop());
    expect(
      screen.queryByText("Customers can't order ahead until the tablet is back online."),
    ).toBeNull();
    act(() => {
      vi.advanceTimersByTime(min(2) + sec(1));
    });
    expect(
      screen.getByText("Customers can't order ahead until the tablet is back online."),
    ).toBeVisible();
    expect(screen.getByText(/^Tablet offline/)).toBeVisible();
  });
});
