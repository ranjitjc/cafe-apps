/**
 * T2 order detail, T3 mark unavailable from an order, T4 Finished today, T5 Menu screen and T6
 * mark unavailable from the menu: states, actions, focus, titles, accessibility.
 */
import { setTargetAvailability } from '@levelbrew/orders';
import { expectNoAxeViolations } from '@levelbrew/design-system/test-utils';
import { testMenu } from '@levelbrew/orders/test-fixtures';
import { act, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import {
  barista,
  customer,
  menuMsg,
  newOrder,
  okMsg,
  refusedMsg,
  renderApp,
  reply,
  snapshotMsg,
  startWith,
  unavailable,
  updatedMsg,
  view,
} from './test/harness.tsx';

describe('T2 order detail', () => {
  it('opens from the open link: title, focus on the heading, money, Mark unavailable per item (T2-1)', async () => {
    const h = renderApp();
    const o = newOrder({ number: 40, name: 'Priya' });
    await startWith(h, [view(o)]);
    await h.user.click(screen.getByRole('link', { name: 'Order 40' }));
    const heading = screen.getByRole('heading', { level: 1, name: 'Order 40, Priya' });
    expect(heading).toHaveFocus();
    expect(document.title).toBe('Order 40, Priya · LEVEL Brew counter');
    expect(screen.getByText('Paid')).toBeVisible();
    expect(screen.getByText('Total $10.80')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Mark unavailable, Latte' })).toBeVisible();
    expect(
      screen.getByRole('button', { name: 'Mark unavailable, Almond croissant' }),
    ).toBeVisible();
    expect(screen.getByRole('button', { name: 'Start making, Order 40' })).toBeVisible();
    await expectNoAxeViolations(document.body);
    // Close returns to T1 with focus on this order's open link.
    await h.user.click(screen.getByRole('link', { name: 'Close' }));
    expect(screen.getByRole('link', { name: 'Order 40' })).toHaveFocus();
    expect(document.title).toBe('Orders · LEVEL Brew counter');
  });

  it('T2-2: no Mark unavailable on Unavailable items, or on a Ready or Canceled order', async () => {
    const h = renderApp();
    const made = barista(newOrder({ number: 40 }), 'start_making').order;
    const marked = unavailable([made], { kind: 'option', optionId: 'oat' }).orders[0]!;
    const cancelled = customer(newOrder({ number: 41 }), { type: 'cancel' }).order;
    await startWith(h, [view(marked), view(cancelled)]);
    await h.user.click(screen.getByRole('link', { name: 'Order 40' }));
    expect(screen.queryByRole('button', { name: 'Mark unavailable, Latte' })).toBeNull();
    expect(
      screen.getByRole('button', { name: 'Mark unavailable, Almond croissant' }),
    ).toBeVisible();
    await h.user.click(screen.getByRole('link', { name: 'Close' }));
    await h.user.click(screen.getByRole('link', { name: 'Order 41' }));
    expect(screen.queryByRole('button', { name: /^Mark unavailable/ })).toBeNull();
  });

  it('offline: every action incl. Mark unavailable blocked, with the reason shown', async () => {
    const h = renderApp();
    await startWith(h, [view(newOrder({ number: 40 }))]);
    await h.user.click(screen.getByRole('link', { name: 'Order 40' }));
    act(() => h.server().drop());
    const mark = screen.getByRole('button', { name: 'Mark unavailable, Latte' });
    expect(mark).toHaveAttribute('aria-disabled', 'true');
    expect(mark).toHaveAccessibleDescription("Can't be used while the tablet is offline.");
    await h.user.click(mark);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('stays open showing the final state when the order leaves the board', async () => {
    const h = renderApp();
    const ready = barista(
      barista(newOrder({ number: 40 }), 'start_making').order,
      'mark_ready',
    ).order;
    await startWith(h, [view(ready)]);
    await h.user.click(screen.getByRole('link', { name: 'Order 40' }));
    const picked = barista(ready, 'mark_picked_up');
    act(() => h.server().receive(updatedMsg(view(picked.order), picked.events)));
    expect(screen.getByRole('heading', { level: 1, name: /Order 40/ })).toBeInTheDocument();
    expect(screen.getAllByText('Picked up').length).toBeGreaterThan(0);
  });
});

describe('T3 mark unavailable from an order', () => {
  async function openT3() {
    const h = renderApp();
    const mine = barista(newOrder({ number: 40, name: 'Priya' }), 'start_making').order;
    const other = newOrder({ number: 41, name: 'Ben' });
    await startWith(h, [view(mine), view(other)]);
    await h.user.click(screen.getByRole('link', { name: 'Order 40' }));
    await h.user.click(screen.getByRole('button', { name: 'Mark unavailable, Latte' }));
    return { h, mine, other };
  }

  it('T3-1 to T3-3: choices, blocked confirm until a choice, then the effect; title unchanged', async () => {
    const { h } = await openT3();
    const dialog = screen.getByRole('dialog', { name: "What can't you make?" });
    expect(document.title).toBe('Order 40, Priya · LEVEL Brew counter');
    expect(within(dialog).getByRole('radio', { name: 'Latte, whole item' })).toHaveFocus();
    expect(within(dialog).getByRole('radio', { name: 'Regular only' })).toBeInTheDocument();
    expect(within(dialog).getByRole('radio', { name: 'Oat milk only' })).toBeInTheDocument();
    const confirm = within(dialog).getByRole('button', { name: 'Mark unavailable' });
    expect(confirm).toHaveAttribute('aria-disabled', 'true');
    expect(confirm).toHaveAccessibleDescription("Choose what can't be made first.");
    await expectNoAxeViolations(document.body);

    await h.user.click(within(dialog).getByRole('radio', { name: 'Oat milk only' }));
    expect(
      within(dialog).getByText(
        "On this order: 2 x Latte. We'll ask Priya to choose a swap or a refund.",
      ),
    ).toBeVisible();
    expect(
      within(dialog).getByText(
        "Affects Order 41 (Ben). We'll ask each customer to choose a swap or a refund.",
      ),
    ).toBeVisible();
    expect(
      within(dialog).getByText(
        "Customers can't order it until you make it available again on the Menu screen.",
      ),
    ).toBeVisible();
    // Keep item changes nothing.
    await h.user.click(within(dialog).getByRole('button', { name: 'Keep item' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(h.server().all('mark_unavailable')).toHaveLength(0);
  });

  it('T3-4, T1f-4: confirm sends B6 with the order; the toast offers Make available; focus to Close', async () => {
    const { h, mine, other } = await openT3();
    const dialog = screen.getByRole('dialog');
    await h.user.click(within(dialog).getByRole('radio', { name: 'Oat milk only' }));
    await h.user.click(within(dialog).getByRole('button', { name: 'Mark unavailable' }));
    const req = h.server().last('mark_unavailable')!;
    expect(req).toMatchObject({
      target: { kind: 'option', optionId: 'oat' },
      fromOrder: { orderId: mine.id, itemId: mine.items[0]!.id },
    });
    // T3-4: loading; its name gains the "Updating…" busy text.
    expect(within(dialog).getByRole('button', { name: /^Mark unavailable/ })).toHaveAttribute(
      'aria-busy',
      'true',
    );
    const result = unavailable([mine, other], { kind: 'option', optionId: 'oat' });
    await reply(h, 'mark_unavailable', (r) => [
      ...result.orders.map((o) =>
        updatedMsg(
          view(o),
          result.events.filter((e) => 'orderId' in e && e.orderId === o.id),
        ),
      ),
      menuMsg(result.menu),
      okMsg(r.requestId, view(result.orders.find((o) => o.id === mine.id)!)),
    ]);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByText("Oat milk is unavailable. Customers can't choose it.")).toBeVisible();
    const shortcut = screen.getByRole('button', { name: 'Make available, Oat milk' });
    await waitFor(() => expect(screen.getByRole('link', { name: 'Close' })).toHaveFocus());
    expect(screen.getByText(/Waiting for Priya/)).toBeVisible();
    await h.user.click(shortcut);
    expect(h.server().last('make_available')).toMatchObject({
      target: { kind: 'option', optionId: 'oat' },
    });
  });

  it('T3-5: an error keeps the dialog open; "Try again" and the confirm both retry the same request', async () => {
    const { h } = await openT3();
    const dialog = screen.getByRole('dialog');
    await h.user.click(within(dialog).getByRole('radio', { name: 'Latte, whole item' }));
    await h.user.click(within(dialog).getByRole('button', { name: 'Mark unavailable' }));
    const first = await reply(h, 'mark_unavailable', (r) => [
      refusedMsg(r.requestId, { kind: 'failed', detail: 'test' }),
    ]);
    expect(within(dialog).getByRole('alert')).toHaveTextContent(
      "Couldn't update Order 40. Try again.",
    );
    await h.user.click(within(dialog).getByRole('button', { name: 'Try again' }));
    expect(h.server().last('mark_unavailable')!.requestId).toBe(first.requestId);
  });

  it('T3-6: refused because the order changed: dialog closes; inline message in T2, focus to the main action', async () => {
    const { h, mine } = await openT3();
    const dialog = screen.getByRole('dialog');
    await h.user.click(within(dialog).getByRole('radio', { name: 'Latte, whole item' }));
    await h.user.click(within(dialog).getByRole('button', { name: 'Mark unavailable' }));
    const ready = barista(mine, 'mark_ready');
    await reply(h, 'mark_unavailable', (r) => [
      updatedMsg(view(ready.order), ready.events),
      refusedMsg(r.requestId, { kind: 'conflict', status: 'ready' }, view(ready.order)),
    ]);
    expect(screen.queryByRole('dialog')).toBeNull();
    // An inline order message in T2, above the actions: role="alert", never focused.
    const message = "Order 40 changed before your tap went through. It's now Ready.";
    const article = screen.getByRole('article', { name: 'Order 40, Priya' });
    const alert = within(article).getByRole('alert');
    expect(alert).toHaveTextContent(message);
    expect(alert).not.toHaveAttribute('tabindex');
    expect(alert.closest('[data-part="detail-side"]')).not.toBeNull();
    // "Mark unavailable" is gone (T2-2: Ready), so focus rule 2: the usable primary.
    expect(screen.queryByRole('button', { name: /^Mark unavailable/ })).toBeNull();
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Mark picked up, Order 40' })).toHaveFocus(),
    );
    await expectNoAxeViolations(document.body);
    // One message per order: "Close" keeps it, and the board card shows the same message.
    await h.user.click(screen.getByRole('link', { name: 'Close' }));
    const card = screen.getByRole('article', { name: /^Order 40\b/ });
    expect(within(card).getByRole('alert')).toHaveTextContent(message);
    // Opening T2 again doesn't clear it either.
    await h.user.click(screen.getByRole('link', { name: 'Order 40' }));
    expect(screen.getByRole('alert')).toHaveTextContent(message);
  });

  it('T3-6 on an order canceled meanwhile: focus goes to "Got it" (rule 2, preference 2)', async () => {
    const h = renderApp();
    const mine = newOrder({ number: 40, name: 'Priya' });
    await startWith(h, [view(mine)]);
    await h.user.click(screen.getByRole('link', { name: 'Order 40' }));
    await h.user.click(screen.getByRole('button', { name: 'Mark unavailable, Latte' }));
    const dialog = screen.getByRole('dialog');
    await h.user.click(within(dialog).getByRole('radio', { name: 'Oat milk only' }));
    await h.user.click(within(dialog).getByRole('button', { name: 'Mark unavailable' }));
    const cancelled = customer(mine, { type: 'cancel' });
    await reply(h, 'mark_unavailable', (r) => [
      updatedMsg(view(cancelled.order), cancelled.events),
      refusedMsg(r.requestId, { kind: 'conflict', status: 'cancelled' }, view(cancelled.order)),
    ]);
    expect(screen.getByRole('alert')).toHaveTextContent(
      "Order 40 changed before your tap went through. It's now Canceled.",
    );
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Got it, Order 40' })).toHaveFocus(),
    );
  });

  it('T3-6 when the real server answers "invalid" for an order it no longer holds open', async () => {
    const h = renderApp();
    const mine = newOrder({ number: 40, name: 'Priya' });
    await startWith(h, [view(mine)]);
    await h.user.click(screen.getByRole('link', { name: 'Order 40' }));
    await h.user.click(screen.getByRole('button', { name: 'Mark unavailable, Latte' }));
    const dialog = screen.getByRole('dialog');
    await h.user.click(within(dialog).getByRole('radio', { name: 'Oat milk only' }));
    await h.user.click(within(dialog).getByRole('button', { name: 'Mark unavailable' }));
    const cancelled = customer(mine, { type: 'cancel' });
    await reply(h, 'mark_unavailable', (r) => [
      updatedMsg(view(cancelled.order), cancelled.events),
      refusedMsg(r.requestId, { kind: 'invalid', detail: 'unknown order' }, view(cancelled.order)),
    ]);
    expect(screen.getByRole('alert')).toHaveTextContent(
      "Order 40 changed before your tap went through. It's now Canceled.",
    );
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('T3-6 when the item still has "Mark unavailable": focus returns to it (rule 1)', async () => {
    const h = renderApp();
    const mine = newOrder({ number: 40, name: 'Priya' });
    await startWith(h, [view(mine)]);
    await h.user.click(screen.getByRole('link', { name: 'Order 40' }));
    await h.user.click(screen.getByRole('button', { name: 'Mark unavailable, Latte' }));
    const dialog = screen.getByRole('dialog');
    await h.user.click(within(dialog).getByRole('radio', { name: 'Latte, whole item' }));
    await h.user.click(within(dialog).getByRole('button', { name: 'Mark unavailable' }));
    // Started meanwhile (another tablet): the item can still be marked unavailable.
    const started = barista(mine, 'start_making');
    await reply(h, 'mark_unavailable', (r) => [
      updatedMsg(view(started.order), started.events),
      refusedMsg(r.requestId, { kind: 'conflict', status: 'being_made' }, view(started.order)),
    ]);
    expect(screen.getByRole('alert')).toHaveTextContent("It's now Being made.");
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Mark unavailable, Latte' })).toHaveFocus(),
    );
  });

  it('T3-2: an item with no options has the whole item chosen already; focus on the confirm', async () => {
    const h = renderApp();
    await startWith(h, [view(newOrder({ number: 40 }))]);
    await h.user.click(screen.getByRole('link', { name: 'Order 40' }));
    await h.user.click(screen.getByRole('button', { name: 'Mark unavailable, Almond croissant' }));
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).queryByRole('radio')).toBeNull();
    expect(within(dialog).getByText('No other open orders include it.')).toBeVisible();
    expect(within(dialog).getByRole('button', { name: 'Mark unavailable' })).toHaveFocus();
  });
});

describe('T4 Finished today', () => {
  it('T4-1: empty', async () => {
    const h = renderApp();
    await startWith(h, []);
    await h.user.click(screen.getByRole('link', { name: 'Finished today' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Finished today' })).toHaveFocus();
    expect(document.title).toBe('Finished today · LEVEL Brew counter');
    expect(screen.getByText('No finished orders yet today.')).toBeVisible();
    await expectNoAxeViolations(document.body);
  });

  it('T4-2: most recent first; each card opens a read-only T2', async () => {
    const h = renderApp();
    const ready = (n: number, at: number) =>
      barista(
        barista(barista(newOrder({ number: n }), 'start_making').order, 'mark_ready').order,
        'mark_picked_up',
        new Date(Date.parse('2026-12-05T10:00:00Z') + at * 60_000),
      ).order;
    await startWith(h, [view(ready(30, 1)), view(ready(31, 5))]);
    await h.user.click(screen.getByRole('link', { name: 'Finished today' }));
    const links = screen.getAllByRole('link', { name: /^Order 3/ });
    expect(links.map((l) => l.textContent)).toEqual([
      expect.stringContaining('Order 31'),
      expect.stringContaining('Order 30'),
    ]);
    expect(links[0]).toHaveTextContent('Picked up 10:05 AM');
    await h.user.click(links[0]!);
    expect(screen.getByRole('heading', { level: 1, name: 'Order 31, Sam' })).toHaveFocus();
    expect(screen.queryAllByRole('button')).toHaveLength(0);
  });
});

describe('T5 Menu screen and T6', () => {
  it('T5-1 Loading: "Loading menu…" until the snapshot brings the menu, with Back to orders', async () => {
    const h = renderApp();
    await h.user.click(screen.getByRole('button', { name: 'Show orders' }));
    await act(async () => {
      window.history.pushState(null, '', '/menu');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    expect(screen.getByRole('heading', { level: 1, name: 'Menu' })).toBeInTheDocument();
    expect(screen.getByText('Loading menu…')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Back to orders' })).toBeVisible();
    act(() => {
      h.server().open();
      h.server().receive(snapshotMsg([]));
    });
    expect(screen.queryByText('Loading menu…')).toBeNull();
    expect(screen.getByRole('button', { name: 'Mark unavailable, Latte' })).toBeVisible();
  });

  it('T5-2 Load error: the first load fails while connecting: "Couldn\'t load the menu. Try again." with Try again (polite status) and Back to orders', async () => {
    const h = renderApp();
    await h.user.click(screen.getByRole('button', { name: 'Show orders' }));
    await act(async () => {
      window.history.pushState(null, '', '/menu');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    act(() => h.server().drop());
    const msg = await screen.findByText("Couldn't load the menu. Try again.");
    expect(msg.closest('[role="status"]')).not.toBeNull();
    expect(screen.getByRole('button', { name: 'Try again' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Back to orders' })).toBeVisible();
    expect(screen.queryByText('Loading menu…')).toBeNull();
  });

  it('T5-3: every item and its options, each with Mark unavailable; title; focus', async () => {
    const h = renderApp();
    await startWith(h, []);
    await h.user.click(screen.getByRole('link', { name: 'Menu' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Menu' })).toHaveFocus();
    expect(document.title).toBe('Menu · LEVEL Brew counter');
    expect(
      screen.getByText(
        "Mark anything you can't make right now. Customers can't order it until you make it available again.",
      ),
    ).toBeVisible();
    expect(screen.getByRole('button', { name: 'Mark unavailable, Latte' })).toBeVisible();
    // A shared option is one entry, shown under every item that offers it.
    expect(screen.getAllByRole('button', { name: 'Mark unavailable, Oat milk' })).toHaveLength(4);
    expect(
      screen.queryByText("Making something available again doesn't change open orders."),
    ).toBeNull();
    await expectNoAxeViolations(document.body);
  });

  it('T5-4 to T5-6: Make available shows progress on every appearance, then the toast', async () => {
    const h = renderApp();
    const menu = setTargetAvailability(testMenu(), { kind: 'option', optionId: 'oat' }, false);
    await startWith(h, [], { menu });
    expect(screen.getByRole('link', { name: 'Menu (1 unavailable)' })).toBeInTheDocument();
    await h.user.click(screen.getByRole('link', { name: 'Menu (1 unavailable)' }));
    expect(
      screen.getByText("Making something available again doesn't change open orders."),
    ).toBeVisible();
    const buttons = screen.getAllByRole('button', { name: 'Make available, Oat milk' });
    expect(buttons).toHaveLength(4);
    await h.user.click(buttons[1]!);
    for (const b of screen.getAllByRole('button', { name: 'Make available, Oat milk' }))
      expect(b).toHaveAttribute('aria-busy', 'true');
    expect(buttons[1]).toHaveFocus();
    await reply(h, 'make_available', (r) => [menuMsg(testMenu()), okMsg(r.requestId)]);
    expect(screen.getByText('Oat milk is available again.')).toBeInTheDocument();
    expect(buttons[1]).toHaveAccessibleName('Mark unavailable, Oat milk');
  });

  it('T5-7: a failed menu action shows the error with Try again (same request)', async () => {
    const h = renderApp();
    const menu = setTargetAvailability(
      testMenu(),
      { kind: 'menu_item', menuItemId: 'banana_bread' },
      false,
    );
    await startWith(h, [], { menu });
    await h.user.click(screen.getByRole('link', { name: 'Menu (1 unavailable)' }));
    await h.user.click(screen.getByRole('button', { name: 'Make available, Banana bread' }));
    const first = await reply(h, 'make_available', (r) => [
      refusedMsg(r.requestId, { kind: 'failed', detail: 'test' }),
    ]);
    expect(screen.getByRole('alert')).toHaveTextContent("Couldn't update the menu. Try again.");
    await h.user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(h.server().last('make_available')!.requestId).toBe(first.requestId);
    await reply(h, 'make_available', (r) => [menuMsg(testMenu()), okMsg(r.requestId)]);
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('T5-8: offline, every row button blocked with one reason', async () => {
    const h = renderApp();
    await startWith(h, []);
    await h.user.click(screen.getByRole('link', { name: 'Menu' }));
    act(() => h.server().drop());
    const latte = screen.getByRole('button', { name: 'Mark unavailable, Latte' });
    expect(latte).toHaveAttribute('aria-disabled', 'true');
    expect(latte).toHaveAccessibleDescription("Can't be used while the tablet is offline.");
    expect(screen.getAllByText("Can't be used while the tablet is offline.")).toHaveLength(1);
  });

  it('T6-1, T6-3, T6-4: names the affected orders; confirm; toast; focus back to the row', async () => {
    const h = renderApp();
    const a = newOrder({ number: 40, name: 'Priya' });
    const b = newOrder({ number: 41, name: 'Ben' });
    await startWith(h, [view(a), view(b)]);
    await h.user.click(screen.getByRole('link', { name: 'Menu' }));
    const trigger = screen.getAllByRole('button', { name: 'Mark unavailable, Oat milk' })[0]!;
    await h.user.click(trigger);
    const dialog = screen.getByRole('dialog', { name: 'Mark Oat milk unavailable?' });
    expect(
      within(dialog).getByText(
        "Affects Order 40 (Priya), Order 41 (Ben). We'll ask each customer to choose a swap or a refund.",
      ),
    ).toBeVisible();
    expect(
      within(dialog).getByText("Customers can't order it until you make it available again."),
    ).toBeVisible();
    expect(within(dialog).getByRole('button', { name: 'Mark unavailable' })).toHaveFocus();
    expect(document.title).toBe('Menu · LEVEL Brew counter');
    await expectNoAxeViolations(document.body);
    await h.user.click(within(dialog).getByRole('button', { name: 'Mark unavailable' }));
    expect(h.server().last('mark_unavailable')).not.toHaveProperty('fromOrder');
    const result = unavailable([a, b], { kind: 'option', optionId: 'oat' });
    await reply(h, 'mark_unavailable', (r) => [menuMsg(result.menu), okMsg(r.requestId)]);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(
      screen.getByText("Oat milk is unavailable. Customers can't choose it."),
    ).toBeInTheDocument();
    expect(trigger).toHaveFocus();
    expect(trigger).toHaveAccessibleName('Make available, Oat milk');
  });

  it('T6-2 and T6-5: no open orders; an error keeps the dialog with Try again; Keep available backs out', async () => {
    const h = renderApp();
    await startWith(h, []);
    await h.user.click(screen.getByRole('link', { name: 'Menu' }));
    await h.user.click(screen.getByRole('button', { name: 'Mark unavailable, Banana bread' }));
    const dialog = screen.getByRole('dialog', { name: 'Mark Banana bread unavailable?' });
    expect(within(dialog).getByText('No open orders include it.')).toBeVisible();
    await h.user.click(within(dialog).getByRole('button', { name: 'Mark unavailable' }));
    await reply(h, 'mark_unavailable', (r) => [
      refusedMsg(r.requestId, { kind: 'failed', detail: 'x' }),
    ]);
    expect(within(dialog).getByRole('alert')).toHaveTextContent(
      "Couldn't update the menu. Try again.",
    );
    await h.user.click(within(dialog).getByRole('button', { name: 'Keep available' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
