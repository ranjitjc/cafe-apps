/**
 * Inline order messages and focus (tablet flow §2.15 rev 2026-12-07e "what clears them" and
 * "Focus when an inline order message appears", rules 1 to 5; DS patterns.md §18, components.md
 * §9), and order sounds through a reload on a fake Web Audio context (patterns.md §12.1, flow
 * §2.5 rule 8), through the app against a fake server.
 */
import { closingSweep } from '@levelbrew/orders';
import { ctxAt, min, sec, T0 } from '@levelbrew/orders/test-fixtures';
import { act, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { WebAudioSoundPlayer, type AudioContextLike } from './device/sound.ts';
import {
  barista,
  customer,
  FakeAudioContext,
  memoryCueStorage,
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
  type Harness,
} from './test/harness.tsx';

const card = (n: number) =>
  screen.getByRole('article', { name: new RegExp(`^Order ${n}\\b`) }) as HTMLElement;
const openLink = (n: number) => screen.getByRole('link', { name: `Order ${n}` });

/** Ready orders, readyAt T0 + `at` minutes (the Ready group sorts by readyAt). */
function readyOrder(n: number, at: number) {
  const made = barista(newOrder({ number: n }), 'start_making', new Date(+T0 + min(at) - sec(5)));
  return ticked(
    barista(made.order, 'mark_ready', new Date(+T0 + min(at))).order,
    new Date(+T0 + min(at) + sec(11)),
  ).order;
}

async function pickUp(h: Harness, o: ReturnType<typeof readyOrder>, at = T0) {
  await h.user.click(
    screen.getByRole('button', { name: `Mark picked up, Order ${o.orderNumber}` }),
  );
  const picked = barista(o, 'mark_picked_up', at);
  await reply(h, 'barista_action', (r) => [
    updatedMsg(view(picked.order), picked.events, at),
    okMsg(r.requestId),
  ]);
}

describe('inline order messages: what clears them (§2.15)', () => {
  it('OC-48: kept by changes that leave it true; both lines clear when a swap unblocks Mark ready', async () => {
    const h = renderApp();
    const made = barista(newOrder({ number: 40, name: 'Priya' }), 'start_making').order;
    await startWith(h, [view(made)]);
    await h.user.click(screen.getByRole('button', { name: 'Mark ready, Order 40' }));
    const result = unavailable([made], { kind: 'option', optionId: 'oat' });
    const flagged = result.orders[0]!;
    await reply(h, 'barista_action', (r) => [
      updatedMsg(view(flagged), result.events),
      refusedMsg(
        r.requestId,
        { kind: 'conflict', status: 'being_made', blocked: 'mark_ready' },
        view(flagged),
      ),
    ]);
    const alert = within(card(40)).getByRole('alert');
    expect(alert.querySelectorAll('p')).toHaveLength(2);
    // Opening T2 shows the same message there, in the side column; closing keeps it.
    await h.user.click(openLink(40));
    expect(screen.getByRole('alert')).toHaveTextContent(
      "Order 40 changed before your tap went through. It's now Being made.Can't mark ready until Priya chooses a swap or refund.",
    );
    await h.user.click(screen.getByRole('link', { name: 'Close' }));
    expect(within(card(40)).getByRole('alert')).toBeInTheDocument();
    // A swap (C5) unblocks Mark ready: the message is no longer true, both lines go.
    const latte = flagged.items.find((i) => i.name === 'Latte')!;
    const swapped = customer(flagged, {
      type: 'choose_swap',
      itemId: latte.id,
      menuItemId: 'flat_white',
      optionIds: ['regular', 'whole'],
    });
    act(() => h.server().receive(updatedMsg(view(swapped.order), swapped.events)));
    expect(within(card(40)).queryByRole('alert')).toBeNull();
    expect(screen.queryByText(/changed before your tap/)).toBeNull();
    expect(h.sound.played).toEqual(['change']); // the swap's own alert
  });

  it('"Couldn\'t update…" stays until the status changes or the next action succeeds; never a timer', async () => {
    const h = renderApp();
    const o = newOrder({ number: 42 });
    const other = newOrder({ number: 43 });
    await startWith(h, [view(o), view(other)]);
    const start = screen.getByRole('button', { name: 'Start making, Order 42' });
    await h.user.click(start);
    await reply(h, 'barista_action', (r) => [
      refusedMsg(r.requestId, { kind: 'failed', detail: 'test' }),
    ]);
    expect(within(card(42)).getByRole('alert')).toHaveTextContent(
      "Couldn't update Order 42. Try again.",
    );
    // Rule 1: focus stays on the tapped control.
    expect(screen.getByRole('button', { name: 'Start making, Order 42' })).toHaveFocus();
    // Another order's action, and an update that leaves the status as it was, keep it.
    await h.user.click(screen.getByRole('button', { name: 'Start making, Order 43' }));
    const started43 = barista(other, 'start_making');
    await reply(h, 'barista_action', (r) => [
      updatedMsg(view(started43.order), started43.events),
      okMsg(r.requestId),
    ]);
    act(() => h.server().receive(updatedMsg(view({ ...o, version: o.version + 1 }))));
    expect(within(card(42)).getByRole('alert')).toBeInTheDocument();
    // The customer cancels: the status changed, so the retry no longer applies (rule 5).
    const cancelled = customer(o, { type: 'cancel' });
    const newer = { ...cancelled.order, version: o.version + 2 };
    act(() => h.server().receive(updatedMsg(view(newer), cancelled.events)));
    expect(within(card(42)).getByText('Canceled by customer')).toBeVisible();
    expect(within(card(42)).queryByRole('alert')).toBeNull();
  });

  it('"Try again" succeeds: the message and its button go; focus to the order\'s main action (rule 2)', async () => {
    const h = renderApp();
    const o = newOrder({ number: 42 });
    await startWith(h, [view(o), view(newOrder({ number: 44 }))]);
    await h.user.click(screen.getByRole('button', { name: 'Start making, Order 42' }));
    await reply(h, 'barista_action', (r) => [
      refusedMsg(r.requestId, { kind: 'failed', detail: 'test' }),
    ]);
    const tryAgain = within(card(42)).getByRole('button', { name: 'Try again' });
    await h.user.click(tryAgain);
    // In progress: the message keeps its place and shows progress.
    expect(within(card(42)).getByRole('alert')).toBeInTheDocument();
    expect(within(card(42)).getByRole('button', { name: /^Try again/ })).toHaveAttribute(
      'aria-busy',
      'true',
    );
    const started = barista(o, 'start_making');
    await reply(h, 'barista_action', (r) => [
      updatedMsg(view(started.order), started.events),
      okMsg(r.requestId),
    ]);
    expect(within(card(42)).queryByRole('alert')).toBeNull();
    expect(screen.getByRole('button', { name: 'Mark ready, Order 42' })).toHaveFocus();
  });

  it('a reload clears every message (kept in memory only)', async () => {
    const storage = memoryCueStorage();
    const o = newOrder({ number: 42 });
    const first = renderApp({ storage });
    await startWith(first, [view(o)]);
    await first.user.click(screen.getByRole('button', { name: 'Start making, Order 42' }));
    await reply(first, 'barista_action', (r) => [
      refusedMsg(r.requestId, { kind: 'failed', detail: 'test' }),
    ]);
    expect(screen.getByRole('alert')).toBeInTheDocument();
    first.unmount();
    const second = renderApp({ storage });
    await startWith(second, [view(o)]);
    expect(screen.queryByRole('alert')).toBeNull();
  });
});

describe('page-level messages (OC-31, OC-34): mode chosen when they appear', () => {
  async function pickUpThenDrop() {
    const h = renderApp();
    const ready = readyOrder(42, 1);
    const other = newOrder({ number: 43 });
    await startWith(h, [view(ready), view(other)], { now: new Date(+T0 + min(2)) });
    await h.user.click(screen.getByRole('button', { name: 'Mark picked up, Order 42' }));
    act(() => h.server().drop());
    await waitFor(() => expect(h.sockets).toHaveLength(2), { timeout: 2000 });
    const swept = closingSweep(ready, ctxAt(new Date('2026-12-05T17:00:01.000Z'))).order;
    return { h, swept, other };
  }

  it('OC-34, focus still on that card: the message is focused (tabindex -1, no role)', async () => {
    const { h, swept, other } = await pickUpThenDrop();
    // Offline, the tapped button stays (blocked) and keeps focus.
    expect(screen.getByRole('button', { name: 'Mark picked up, Order 42' })).toHaveFocus();
    act(() => {
      h.server().open();
      h.server().receive(snapshotMsg([view(swept), view(other)]));
    });
    const banner = screen
      .getByText(/^Order 42 changed before your tap went through/)
      .closest<HTMLElement>('[data-part="banner"]')!;
    expect(banner).toHaveTextContent("It's now Canceled.");
    expect(banner).toHaveAttribute('tabindex', '-1');
    expect(banner).not.toHaveAttribute('role');
    await waitFor(() => expect(banner).toHaveFocus());
  });

  it('OC-34, the barista moved on: role="alert", never focused; focus stays where it is', async () => {
    const { h, swept, other } = await pickUpThenDrop();
    const elsewhere = screen.getByRole('button', { name: 'Start making, Order 43' });
    await h.user.click(elsewhere); // blocked while offline: sends nothing, takes focus
    expect(elsewhere).toHaveFocus();
    act(() => {
      h.server().open();
      h.server().receive(snapshotMsg([view(swept), view(other)]));
    });
    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent(
      "Order 42 changed before your tap went through. It's now Canceled.",
    );
    expect(alert).not.toHaveAttribute('tabindex');
    expect(screen.getByRole('button', { name: 'Start making, Order 43' })).toHaveFocus();
  });
});

describe('focus rule 5: a card leaves the board with focus in it', () => {
  it('next card in the group, else the previous card, else the group heading', async () => {
    const h = renderApp();
    const [a, b, c] = [readyOrder(1, 1), readyOrder(2, 2), readyOrder(3, 3)];
    await startWith(h, [view(c), view(a), view(b), view(newOrder({ number: 9 }))], {
      now: new Date(+T0 + min(4)),
    });
    const ready = screen.getByRole('region', { name: 'Ready' });
    expect(
      within(ready)
        .getAllByRole('article')
        .map((el) => el.textContent?.slice(0, 7)),
    ).toEqual(['Order 1', 'Order 2', 'Order 3']);
    await pickUp(h, b); // OC-18: the next card in the group
    expect(screen.getByText('Order 2 moved to Finished today.')).toBeInTheDocument();
    expect(openLink(3)).toHaveFocus();
    await pickUp(h, c); // the last one: the previous card
    expect(openLink(1)).toHaveFocus();
    await pickUp(h, a); // none left: the group heading (kept when empty, T1-9)
    const heading = screen.getByRole('heading', { level: 2, name: 'Ready' });
    expect(heading).toHaveFocus();
    expect(heading).toHaveAttribute('tabindex', '-1');
  });

  it('the board now empty: the T1 heading; focus not in the card: left alone', async () => {
    const h = renderApp();
    const [a, b] = [readyOrder(1, 1), readyOrder(2, 2)];
    await startWith(h, [view(a), view(b)], { now: new Date(+T0 + min(4)) });
    // A card leaving while focus is elsewhere (the Menu link): focus stays there.
    act(() => screen.getByRole('link', { name: 'Menu' }).focus());
    const swept = closingSweep(a, ctxAt(new Date('2026-12-05T17:00:01.000Z')));
    act(() => h.server().receive(updatedMsg(view(swept.order), swept.events)));
    expect(screen.getByRole('link', { name: 'Menu' })).toHaveFocus();
    await pickUp(h, b);
    expect(screen.getByText('No orders right now.')).toBeVisible();
    expect(screen.getByRole('heading', { level: 1, name: 'Orders' })).toHaveFocus();
  });

  it('in T2 the order leaving keeps T2 open with focus on its heading; "Close" then places focus from the card\'s old place', async () => {
    const h = renderApp();
    const [a, b] = [readyOrder(1, 1), readyOrder(2, 2)];
    await startWith(h, [view(a), view(b)], { now: new Date(+T0 + min(4)) });
    await h.user.click(openLink(2));
    await pickUp(h, b);
    const heading = screen.getByRole('heading', { level: 1, name: 'Order 2, Sam' });
    expect(heading).toHaveFocus(); // rule 2, preference 5: no action left
    expect(screen.queryAllByRole('button')).toHaveLength(0);
    await h.user.click(screen.getByRole('link', { name: 'Close' }));
    expect(openLink(1)).toHaveFocus(); // Order 2 was last in Ready: the previous card
  });

  it('a late result moves focus only if focus is still on that order (OC-34 applied, rule 5)', async () => {
    const h = renderApp();
    const [a, b] = [readyOrder(1, 1), readyOrder(2, 2)];
    await startWith(h, [view(a), view(b)], { now: new Date(+T0 + min(4)) });
    await h.user.click(screen.getByRole('button', { name: 'Mark picked up, Order 1' }));
    act(() => h.server().drop());
    await waitFor(() => expect(h.sockets).toHaveLength(2), { timeout: 2000 });
    const picked = barista(a, 'mark_picked_up').order;
    act(() => {
      h.server().open();
      h.server().receive(snapshotMsg([view(picked), view(b)]));
    });
    // It applied and the card left: no message; focus to the next card in the group.
    expect(screen.queryByText(/changed before your tap/)).toBeNull();
    expect(openLink(2)).toHaveFocus();
  });
});

describe('order sounds through a reload, on a fake Web Audio context (§2.5 rule 8)', () => {
  const player = () =>
    new WebAudioSoundPlayer(FakeAudioContext as unknown as new () => AudioContextLike);

  it('restored cues and changes already waiting play nothing; an order new since the reload plays Sound A once', async () => {
    const storage = memoryCueStorage();
    const a = newOrder({ number: 1, name: 'Ann' });
    const b = newOrder({ number: 2, name: 'Tom' });
    const first = renderApp({ storage, player: player() });
    await startWith(first, [view(a)]);
    const ctx1 = FakeAudioContext.last!;
    expect(ctx1.notes).toHaveLength(0); // no record: nothing open alerts
    act(() =>
      first.server().receive(updatedMsg(view(b), [{ type: 'order_created', orderId: b.id }])),
    );
    expect(ctx1.notes.map((n) => [n.type, n.freq])).toEqual([
      ['sine', 660],
      ['sine', 990],
    ]);
    first.unmount();

    // Reload: B keeps "Just in" silently; a change waiting for Got it is shown, not sounded.
    const cancelledA = customer(a, { type: 'cancel' }).order;
    const second = renderApp({ storage, player: player() });
    await startWith(second, [view(cancelledA), view(b)]);
    const ctx2 = FakeAudioContext.last!;
    expect(within(card(2)).getByText('Just in')).toBeVisible();
    expect(within(card(1)).getByText('Check this order')).toBeVisible();
    expect(ctx2.notes).toHaveLength(0);
    // Something new after the reload alerts as normal.
    const c = newOrder({ number: 3, name: 'Kim' });
    act(() =>
      second.server().receive(updatedMsg(view(c), [{ type: 'order_created', orderId: c.id }])),
    );
    expect(ctx2.notes).toHaveLength(2);
  });
});
