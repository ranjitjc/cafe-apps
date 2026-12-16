/**
 * Barista actions (contract B rows) and their refusals (tablet flow §2.12, §2.15; OC-7 to
 * OC-34, OC-48, T1f-1 to T1f-3), through the app against a fake server.
 */
import { expectNoAxeViolations } from '@levelbrew/design-system/test-utils';
import { min, sec, T0 } from '@levelbrew/orders/test-fixtures';
import { act, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import {
  barista,
  customer,
  newOrder,
  okMsg,
  refusedMsg,
  renderApp,
  reply,
  snapshotMsg,
  startWith,
  ticked,
  unavailable,
  updatedMsg,
  view,
} from './test/harness.tsx';

const card = (n: number) =>
  screen.getByRole('article', { name: new RegExp(`^Order ${n}\\b`) }) as HTMLElement;

describe('order actions', () => {
  it('B1 Start making: in progress, then Being made with Undo on the card; announced once', async () => {
    const h = renderApp();
    const o = newOrder({ number: 42 });
    await startWith(h, [view(o)]);
    await h.user.click(screen.getByRole('button', { name: 'Start making, Order 42' }));
    const req = h.server().last('barista_action')!;
    expect(req).toMatchObject({
      orderId: o.id,
      action: 'start_making',
      expectedStatus: 'received',
    });
    // OC-7: loading, "Updating…" for screen readers, can't be tapped again.
    const button = screen.getByRole('button', { name: 'Start making, Order 42' });
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(within(button).getByText('Updating…')).toBeInTheDocument();
    await h.user.click(button);
    expect(h.server().all('barista_action')).toHaveLength(1);

    const started = barista(o, 'start_making');
    await reply(h, 'barista_action', (r) => [
      updatedMsg(view(started.order), started.events),
      okMsg(r.requestId, view(started.order)),
    ]);
    // OC-8
    const c = card(42);
    expect(within(c).getByText('Being made', { selector: 'span' })).toBeInTheDocument();
    // Times are 12-hour en-US; only the time value is in its own span (DS "Times on one line").
    expect(within(c).getByText(/^Started/)).toHaveTextContent('Started 10:00 AM');
    expect(within(c).getByRole('button', { name: 'Mark ready, Order 42' })).toBeInTheDocument();
    expect(
      within(c).getByRole('button', { name: /^Undo, Order 42, (10|9) seconds left$/ }),
    ).toBeInTheDocument();
    expect(within(c).getByText(/^(10|9) s left$/)).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByTestId('live-polite')).toHaveTextContent(
        'Order 42, Being made. Undo for 10 seconds.',
      ),
    );
    await expectNoAxeViolations(document.body);
  });

  it('OC-10: Being made once the Undo countdown is over: the status and "Mark ready" stay, Undo and its countdown go', async () => {
    const h = renderApp();
    const started = barista(newOrder({ number: 42 }), 'start_making');
    await startWith(h, [view(started.order)]);
    expect(within(card(42)).getByRole('button', { name: /^Undo, Order 42/ })).toBeVisible();
    const at = new Date(+T0 + sec(11));
    const confirmed = ticked(started.order, at);
    act(() => h.server().receive(updatedMsg(view(confirmed.order), confirmed.events, at)));
    const c = card(42);
    expect(within(c).getByText('Being made', { selector: 'span' })).toBeInTheDocument();
    expect(within(c).getByText(/^Started/)).toHaveTextContent('Started 10:00 AM');
    expect(within(c).getByRole('button', { name: 'Mark ready, Order 42' })).toBeVisible();
    expect(within(c).queryByRole('button', { name: /^Undo/ })).toBeNull();
    expect(within(c).queryByText(/s left$/)).toBeNull();
  });

  it('B2 Undo sends the undo the order is in, then shows Received again (OC-9)', async () => {
    const h = renderApp();
    const started = barista(newOrder({ number: 42 }), 'start_making');
    await startWith(h, [view(started.order)]);
    await h.user.click(screen.getByRole('button', { name: /^Undo, Order 42/ }));
    expect(h.server().last('barista_action')).toMatchObject({
      action: 'undo_start_making',
      expectedStatus: 'being_made',
    });
    const back = barista(started.order, 'undo_start_making', new Date(+T0 + sec(2)));
    await reply(h, 'barista_action', (r) => [
      updatedMsg(view(back.order), back.events),
      okMsg(r.requestId),
    ]);
    expect(within(card(42)).getByRole('button', { name: 'Start making, Order 42' })).toBeVisible();
    expect(within(card(42)).queryByText(/^Started/)).toBeNull();
  });

  it('OC-15: Undo too late shows "Too late to undo. Order {n} is {status}." on the card', async () => {
    const h = renderApp();
    const started = barista(newOrder({ number: 42 }), 'start_making');
    await startWith(h, [view(started.order)]);
    await h.user.click(screen.getByRole('button', { name: /^Undo, Order 42/ }));
    const confirmed = ticked(started.order, new Date(+T0 + sec(11))).order;
    await reply(h, 'barista_action', (r) => [
      refusedMsg(r.requestId, { kind: 'undo_too_late', status: 'being_made' }, view(confirmed)),
    ]);
    const alert = within(card(42)).getByRole('alert');
    expect(alert).toHaveTextContent('Too late to undo. Order 42 is Being made.');
  });

  it('OC-16: Undo refused because the order moved on first (crossed with the closing sweep): "Order {n} changed before your tap went through. It\'s now {status}."', async () => {
    const h = renderApp();
    const started = barista(newOrder({ number: 42 }), 'start_making');
    await startWith(h, [view(started.order)]);
    await h.user.click(screen.getByRole('button', { name: /^Undo, Order 42/ }));
    const swept = {
      ...started.order,
      status: 'cancelled' as const,
      cancellationReason: 'not_made_before_closing' as const,
      cancelledAt: new Date(+T0 + sec(5)).toISOString(),
      undo: null,
      version: started.order.version + 1,
    };
    await reply(h, 'barista_action', (r) => [
      updatedMsg(view(swept), [
        {
          type: 'order_cancelled',
          orderId: swept.id,
          reason: 'not_made_before_closing',
          refunded: 0,
          sweep: true,
        },
      ]),
      refusedMsg(r.requestId, { kind: 'conflict', status: 'cancelled' }, view(swept)),
    ]);
    expect(
      screen
        .getByText(/^Order 42 changed before your tap went through/)
        .closest<HTMLElement>('[data-part="banner"]'),
    ).toHaveTextContent("Order 42 changed before your tap went through. It's now Canceled.");
    // The current state is shown: the order is no longer on the board.
    expect(screen.queryByRole('article', { name: /^Order 42/ })).toBeNull();
  });

  it('T1f-1 / OC-20: Start making lost to a cancel: refusal on the card until the next action there', async () => {
    const h = renderApp();
    const o = newOrder({ number: 45, name: 'Kofi' });
    await startWith(h, [view(o), view(newOrder({ number: 46 }))]);
    await h.user.click(screen.getByRole('button', { name: 'Start making, Order 45' }));
    const cancelled = customer(o, { type: 'cancel' });
    await reply(h, 'barista_action', (r) => [
      updatedMsg(view(cancelled.order), cancelled.events),
      refusedMsg(r.requestId, { kind: 'conflict', status: 'cancelled' }, view(cancelled.order)),
    ]);
    const message = "Order 45 changed before your tap went through. It's now Canceled.";
    const alert = within(card(45)).getByRole('alert');
    expect(alert).toHaveTextContent(message);
    expect(alert).not.toHaveAttribute('tabindex');
    // Focus rule 2: "Start making" is gone, so focus goes to "Got it" (preference 2).
    expect(screen.getByRole('button', { name: 'Got it, Order 45' })).toHaveFocus();
    // An action on another card doesn't clear it; neither does time passing.
    await h.user.click(screen.getByRole('button', { name: 'Start making, Order 46' }));
    expect(within(card(45)).getByRole('alert')).toHaveTextContent(message);
    // The next action on that card (OC-22: Got it in progress, "Updating…", not tappable twice): the message stays while it runs...

    await h.user.click(screen.getByRole('button', { name: 'Got it, Order 45' }));
    expect(screen.getByRole('button', { name: 'Got it, Order 45' })).toHaveAttribute(
      'aria-busy',
      'true',
    );
    expect(
      within(screen.getByRole('button', { name: 'Got it, Order 45' })).getByText('Updating…'),
    ).toBeInTheDocument();
    await h.user.click(screen.getByRole('button', { name: 'Got it, Order 45' }));
    expect(h.server().all('acknowledge')).toHaveLength(1);
    expect(within(card(45)).getByRole('alert')).toHaveTextContent(message);
    expect(h.server().last('acknowledge')).toMatchObject({
      orderId: o.id,
      changeIds: cancelled.order.changesToCheck.map((c) => c.id),
    });
    // ...and goes when it succeeds (the Canceled card leaves the board with it).
    const acked = { ...cancelled.order, changesToCheck: [], version: cancelled.order.version + 1 };
    await reply(h, 'acknowledge', (r) => [updatedMsg(view(acked)), okMsg(r.requestId)]);
    expect(screen.queryByRole('article', { name: /^Order 45\b/ })).toBeNull();
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('OC-48: Mark ready lost to Mark unavailable: refusal plus blocked.mark_ready as its second line', async () => {
    const h = renderApp();
    const late = newOrder({ number: 40, name: 'Priya' });
    const made = barista(late, 'start_making').order;
    const at = new Date(+T0 + min(11));
    await startWith(h, [view(ticked(made, at).order)], { now: at });
    await h.user.click(screen.getByRole('button', { name: 'Mark ready, Order 40' }));
    expect(h.sound.played).toEqual([]);
    const shown = ticked(made, at).order;
    const result = unavailable([shown], { kind: 'option', optionId: 'oat' }, at);
    const now = result.orders[0]!;
    await reply(h, 'barista_action', (r) => [
      updatedMsg(view(now), result.events, at),
      refusedMsg(
        r.requestId,
        { kind: 'conflict', status: 'being_made', blocked: 'mark_ready' },
        view(now),
      ),
    ]);
    const alert = within(card(40)).getByRole('alert');
    expect(alert).toHaveTextContent(
      "Order 40 changed before your tap went through. It's now Being made.",
    );
    expect(alert).toHaveTextContent("Can't mark ready until Priya chooses a swap or refund.");
    // OC-36: Mark ready blocked with its reason beside it.
    const markReady = within(card(40)).getByRole('button', { name: 'Mark ready, Order 40' });
    expect(markReady).toHaveAttribute('aria-disabled', 'true');
    expect(markReady).toHaveAccessibleDescription(
      "Can't mark ready until Priya chooses a swap or refund.",
    );
    // Focus rule 1: focus stays on the tapped "Mark ready", now aria-disabled.
    expect(markReady).toHaveFocus();
    // Still there after an update that leaves it true, and after a tap on the blocked button.
    act(() => h.server().receive(updatedMsg(view({ ...now, version: now.version + 1 }), [], at)));
    expect(within(card(40)).getByRole('alert')).toBeInTheDocument();
    await h.user.click(markReady);
    expect(h.server().all('barista_action')).toHaveLength(1);
    expect(within(card(40)).getByRole('alert')).toHaveTextContent(/swap or refund\.$/);
    // Cleared, both lines together, when the next action on the card (Add 5 min) succeeds.
    await h.user.click(screen.getByRole('button', { name: 'Add 5 min, Order 40' }));
    expect(within(card(40)).getByRole('alert')).toBeInTheDocument(); // in progress: kept
    const added = barista({ ...now, version: now.version + 1 }, 'add_time', at);
    await reply(h, 'barista_action', (r) => [
      updatedMsg(view(added.order), added.events, at),
      okMsg(r.requestId),
    ]);
    expect(within(card(40)).queryByRole('alert')).toBeNull();
    expect(within(card(40)).queryByText(/changed before your tap/)).toBeNull();
    expect(within(card(40)).getAllByText(/Can't mark ready until Priya/)).toHaveLength(1); // the reason
  });

  it('T1f-2: a duplicate tap is refused quietly', async () => {
    const h = renderApp();
    const o = newOrder({ number: 42 });
    await startWith(h, [view(o)]);
    await h.user.click(screen.getByRole('button', { name: 'Start making, Order 42' }));
    const started = barista(o, 'start_making');
    await reply(h, 'barista_action', (r) => [
      updatedMsg(view(started.order), started.events),
      refusedMsg(r.requestId, { kind: 'duplicate' }, view(started.order)),
    ]);
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('T1f-3 / OC-24: a failure offers "Try again", which repeats the same request and clears on success', async () => {
    const h = renderApp();
    const cancelled = customer(newOrder({ number: 45 }), { type: 'cancel' }).order;
    await startWith(h, [view(cancelled)]);
    await h.user.click(screen.getByRole('button', { name: 'Got it, Order 45' }));
    const first = await reply(h, 'acknowledge', (r) => [
      refusedMsg(r.requestId, { kind: 'failed', detail: 'test' }),
    ]);
    expect(within(card(45)).getByRole('alert')).toHaveTextContent(
      "Couldn't update Order 45. Try again.",
    );
    // The card's own "Got it" does the same as "Try again" (same requestId).
    await h.user.click(screen.getByRole('button', { name: 'Got it, Order 45' }));
    const second = h.server().last('acknowledge')!;
    expect(second.requestId).toBe(first.requestId);
    await reply(h, 'acknowledge', (r) => [
      refusedMsg(r.requestId, { kind: 'failed', detail: 'test' }),
    ]);
    await h.user.click(within(card(45)).getByRole('button', { name: 'Try again' }));
    expect(h.server().last('acknowledge')!.requestId).toBe(first.requestId);
    const acked = { ...cancelled, changesToCheck: [], version: cancelled.version + 1 };
    await reply(h, 'acknowledge', (r) => [updatedMsg(view(acked)), okMsg(r.requestId)]);
    // OC-23: the Canceled order moves to Finished today.
    expect(screen.queryByRole('article', { name: /^Order 45/ })).toBeNull();
    expect(screen.getByText('No orders right now.')).toBeVisible();
  });

  it('no reply while connected: failure shown and the tablet re-fetches before another tap', async () => {
    const h = renderApp({ requestTimeoutMs: 50 });
    const o = newOrder({ number: 42 });
    await startWith(h, [view(o)]);
    await h.user.click(screen.getByRole('button', { name: 'Start making, Order 42' }));
    await screen.findByText("Couldn't update Order 42. Try again.");
    expect(h.server().all('hello')).toHaveLength(2); // the re-check
    const button = screen.getByRole('button', { name: 'Start making, Order 42' });
    expect(button).toHaveAttribute('aria-disabled', 'true');
    act(() => h.server().receive(snapshotMsg([view(o)])));
    expect(screen.getByRole('button', { name: 'Start making, Order 42' })).not.toHaveAttribute(
      'aria-busy',
    );
    expect(screen.queryByText(/Back online/)).toBeNull(); // a re-check is not a reconnect
  });

  it('B5 Mark picked up (OC-17 in progress): the card leaves the board with a toast; it is in Finished today (OC-18)', async () => {
    const h = renderApp();
    const ready = ticked(
      barista(barista(newOrder({ number: 42 }), 'start_making').order, 'mark_ready').order,
      new Date(+T0 + sec(11)),
    ).order;
    await startWith(h, [view(ready)], { now: new Date(+T0 + sec(11)) });
    await h.user.click(screen.getByRole('button', { name: 'Mark picked up, Order 42' }));
    // OC-17: in progress, "Updating…" for screen readers, can't be tapped again.
    const busy = screen.getByRole('button', { name: 'Mark picked up, Order 42' });
    expect(busy).toHaveAttribute('aria-busy', 'true');
    expect(within(busy).getByText('Updating…')).toBeInTheDocument();
    await h.user.click(busy);
    expect(h.server().all('barista_action')).toHaveLength(1);
    const picked = barista(ready, 'mark_picked_up', new Date(+T0 + sec(12)));
    await reply(h, 'barista_action', (r) => [
      updatedMsg(view(picked.order), picked.events),
      okMsg(r.requestId),
    ]);
    expect(screen.queryByRole('article', { name: /^Order 42/ })).toBeNull();
    expect(screen.getByText('Order 42 moved to Finished today.')).toBeInTheDocument();
    await h.user.click(screen.getByRole('link', { name: 'Finished today' }));
    expect(screen.getByRole('link', { name: /Order 42/ })).toHaveTextContent('Picked up');
  });

  it('OC-31: when the sweep wins, the refusal is page-level and clears on the next action anywhere', async () => {
    const h = renderApp();
    const ready = barista(
      barista(newOrder({ number: 42 }), 'start_making').order,
      'mark_ready',
    ).order;
    await startWith(h, [view(ready), view(newOrder({ number: 50 }))]);
    await h.user.click(screen.getByRole('button', { name: 'Mark picked up, Order 42' }));
    const swept = {
      ...ready,
      status: 'cancelled' as const,
      cancellationReason: 'not_picked_up' as const,
      cancelledAt: new Date(+T0 + sec(5)).toISOString(),
      undo: null,
      version: ready.version + 1,
    };
    await reply(h, 'barista_action', (r) => [
      updatedMsg(view(swept), [
        {
          type: 'order_cancelled',
          orderId: ready.id,
          reason: 'not_picked_up',
          refunded: 0,
          sweep: true,
        },
      ]),
      refusedMsg(r.requestId, { kind: 'conflict', status: 'cancelled' }, view(swept)),
    ]);
    // Page-level, focused (focus rule 3): tabindex="-1", no role, not sent to the live region.
    const banner = screen
      .getByText(/^Order 42 changed before your tap went through/)
      .closest<HTMLElement>('[data-part="banner"]')!;
    expect(banner).toHaveTextContent(
      "Order 42 changed before your tap went through. It's now Canceled.",
    );
    expect(banner).toHaveAttribute('tabindex', '-1');
    expect(banner).not.toHaveAttribute('role');
    expect(banner.closest('[data-part="page-banners"]')).not.toBeNull();
    await waitFor(() => expect(banner).toHaveFocus());
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByTestId('live-polite')).not.toHaveTextContent(/changed before your tap/);
    expect(screen.queryByRole('article', { name: /^Order 42/ })).toBeNull();
    // Cleared by the next action anywhere.
    await h.user.click(screen.getByRole('button', { name: 'Start making, Order 50' }));
    expect(screen.queryByText(/^Order 42 changed before your tap/)).toBeNull();
  });

  it('B7 Add 5 min (OC-26 in progress): the time-added line replaces the ready-by line (OC-27)', async () => {
    const h = renderApp();
    const at = new Date(+T0 + min(11));
    const late = ticked(newOrder({ number: 43 }), at).order;
    await startWith(h, [view(late)], { now: at });
    await h.user.click(screen.getByRole('button', { name: 'Add 5 min, Order 43' }));
    expect(h.server().last('barista_action')).toMatchObject({
      action: 'add_time',
      expectedStatus: 'received',
    });
    // OC-26: in progress, "Updating…" for screen readers, can't be tapped again.
    const busy = screen.getByRole('button', { name: 'Add 5 min, Order 43' });
    expect(busy).toHaveAttribute('aria-busy', 'true');
    expect(within(busy).getByText('Updating…')).toBeInTheDocument();
    await h.user.click(busy);
    expect(h.server().all('barista_action')).toHaveLength(1);
    const added = barista(late, 'add_time', at);
    await reply(h, 'barista_action', (r) => [
      updatedMsg(view(added.order), added.events, at),
      okMsg(r.requestId),
    ]);
    expect(within(card(43)).getByText(/^Now ready around/)).toHaveTextContent(
      'Now ready around 10:15 AM.',
    );
    expect(within(card(43)).queryByText(/^Ready around/)).toBeNull();
    expect(within(card(43)).queryByText('Running late')).toBeNull();
  });
});

describe('offline, reconnecting and back online (§2.14)', () => {
  it('T1d-1, OC-33: offline banner with Last updated; every action blocked with the reason; Undo removed', async () => {
    const h = renderApp();
    const started = barista(newOrder({ number: 42 }), 'start_making');
    const cancelled = customer(newOrder({ number: 45 }), { type: 'cancel' }).order;
    await startWith(h, [view(started.order), view(cancelled)]);
    act(() => h.server().drop());
    expect(screen.getByText(/^Tablet offline\. Last updated/)).toHaveTextContent(
      'Tablet offline. Last updated 10:00 AM. Orders may be out of date.',
    );
    const markReady = screen.getByRole('button', { name: 'Mark ready, Order 42' });
    expect(markReady).toHaveAttribute('aria-disabled', 'true');
    expect(markReady).toHaveAccessibleDescription("Can't be used while the tablet is offline.");
    expect(screen.getByRole('button', { name: 'Got it, Order 45' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    expect(screen.queryByRole('button', { name: /^Undo/ })).toBeNull();
    // Cards still open.
    expect(screen.getByRole('link', { name: 'Order 42' })).toHaveAttribute(
      'href',
      '/orders/order-42',
    );
    await h.user.click(markReady);
    expect(h.server().all('barista_action')).toHaveLength(0); // nothing queued
    await expectNoAxeViolations(document.body);
  });

  it('T1d-2, T1-6, T1d-4: reconnecting, refreshing (blocked.refreshing), then back online after a pause', async () => {
    const h = renderApp();
    const o = newOrder({ number: 42 });
    await startWith(h, [view(o)]);
    act(() => h.server().drop());
    await waitFor(() => expect(h.sockets).toHaveLength(2), { timeout: 2000 });
    expect(screen.getByText('Reconnecting…')).toBeVisible(); // T1d-2, with the offline line
    expect(screen.getByText(/^Tablet offline/)).toBeVisible();
    act(() => h.server().open());
    // T1-6: connected, fetching.
    expect(screen.queryByText(/^Tablet offline/)).toBeNull();
    expect(screen.getByText('Reconnecting…')).toBeVisible();
    expect(
      screen.getByRole('button', { name: 'Start making, Order 42' }),
    ).toHaveAccessibleDescription("Can't be used until the tablet is back online.");
    // A new order arrived while offline: the arrival alert on reconnect.
    const arrived = newOrder({ number: 49, name: 'Leo' });
    act(() => h.server().receive(snapshotMsg([view(o), view(arrived)], { paused: true })));
    expect(screen.getByText('Back online. Customers can order again.')).toBeVisible();
    expect(within(card(49)).getByText('Just in')).toBeVisible();
    expect(h.sound.played).toContain('arrival');
    expect(screen.getByRole('button', { name: 'Start making, Order 42' })).not.toHaveAttribute(
      'aria-disabled',
    );
  });

  it('T1d-5: back online without a pause says "Back online."', async () => {
    const h = renderApp();
    await startWith(h, [view(newOrder({ number: 42 }))]);
    act(() => h.server().drop());
    await waitFor(() => expect(h.sockets).toHaveLength(2), { timeout: 2000 });
    act(() => {
      h.server().open();
      h.server().receive(snapshotMsg([view(newOrder({ number: 42 }))], { paused: false }));
    });
    expect(screen.getByText('Back online.')).toBeVisible();
  });

  it('OC-38: a choice window ending while offline reads "Time\'s up. Waiting to reconnect."', async () => {
    const h = renderApp();
    const made = barista(newOrder({ number: 40, name: 'Priya' }), 'start_making').order;
    // Marked unavailable 5 min minus 1 s before "now", so its window ends 1 s from now.
    const result = unavailable(
      [made],
      { kind: 'option', optionId: 'oat' },
      new Date(+T0 - min(5) + sec(1)),
    );
    await startWith(h, [view(result.orders[0]!)]);
    expect(screen.getByText(/Waiting for Priya/)).toHaveTextContent(
      'Waiting for Priya (1 min left).',
    );
    act(() => h.server().drop());
    await screen.findByText("Time's up. Waiting to reconnect.", {}, { timeout: 3000 });
    // The flag line: the label tag, then the detail without minutes or a full stop.
    expect(screen.getByText('Waiting for Priya').parentElement).toHaveTextContent(
      /^Swap or refund needed\. Waiting for Priya$/,
    );
  });

  it('OC-34: an action whose reply never came is settled from the reconnect snapshot', async () => {
    const h = renderApp();
    const a = newOrder({ number: 42 });
    const b = newOrder({ number: 43 });
    await startWith(h, [view(a), view(b)]);
    await h.user.click(screen.getByRole('button', { name: 'Start making, Order 42' }));
    await h.user.click(screen.getByRole('button', { name: 'Start making, Order 43' }));
    act(() => h.server().drop());
    await waitFor(() => expect(h.sockets).toHaveLength(2), { timeout: 2000 });
    // 42 never reached the server; 43 did.
    const started = barista(b, 'start_making').order;
    act(() => {
      h.server().open();
      h.server().receive(snapshotMsg([view(a), view(started)]));
    });
    expect(within(card(42)).getByRole('alert')).toHaveTextContent(
      "Order 42 changed before your tap went through. It's now Received.",
    );
    expect(within(card(43)).queryByRole('alert')).toBeNull();
  });
});
