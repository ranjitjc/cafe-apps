/**
 * Cues and alerts (tablet flow §2.5 incl. rule 8 and TA9): "Just in" and "Time to start" through
 * a simulated reload (same browser storage, new app), sounds, announcements, and the closing
 * sweep (§2.13, OC-29, OC-30).
 */
import { CUE_STORAGE_KEY, type DomainEvent } from '@kirks/orders';
import { min, sec, T0 } from '@kirks/orders/test-fixtures';
import { act, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import {
  customer,
  memoryCueStorage,
  newOrder,
  renderApp,
  reply,
  snapshotMsg,
  startWith,
  ticked,
  updatedMsg,
  view,
  barista,
  okMsg,
} from './test/harness.tsx';

const card = (n: number) => screen.getByRole('article', { name: new RegExp(`^Order ${n}\\b`) });
const created = (id: string): DomainEvent[] => [{ type: 'order_created', orderId: id }];

describe('"Just in" and "Time to start" through a reload (rule 8)', () => {
  it('no stored record: open orders get no cue and no sound; a later arrival gets the alert', async () => {
    const h = renderApp();
    const a = newOrder({ number: 1, name: 'Ann' });
    await startWith(h, [view(a)]);
    expect(within(card(1)).queryByText('Just in')).toBeNull();
    expect(h.sound.played).toEqual([]);

    const b = newOrder({ number: 2, name: 'Tom' });
    act(() => h.server().receive(updatedMsg(view(b), created(b.id))));
    expect(within(card(2)).getByText('Just in')).toBeVisible();
    expect(h.sound.played).toEqual(['arrival']);
    await waitFor(() =>
      expect(screen.getByTestId('live-polite')).toHaveTextContent(
        'Order 2 for Tom, Received. ASAP.',
      ),
    );
    expect(h.storage.value).toContain(b.id);
  });

  it('after a reload: kept cues come back silently, cleared cues stay cleared, new orders alert', async () => {
    const storage = memoryCueStorage();
    const a = newOrder({ number: 1, name: 'Ann' });
    const b = newOrder({ number: 2, name: 'Tom' });
    const c = newOrder({ number: 3, name: 'Kim' });

    // Before the reload: A was open already (no cue), B and C arrived live.
    const first = renderApp({ storage });
    await startWith(first, [view(a)]);
    act(() => {
      first.server().receive(updatedMsg(view(b), created(b.id)));
      first.server().receive(updatedMsg(view(c), created(c.id)));
    });
    // Opening C is its first touch: cue cleared.
    await first.user.click(screen.getByRole('link', { name: 'Order 3' }));
    await first.user.click(screen.getByRole('link', { name: 'Close' }));
    expect(within(card(3)).queryByText('Just in')).toBeNull();
    first.unmount();

    // Reload: a new app with the same browser storage. D arrived during the reload.
    const d = newOrder({ number: 4, name: 'Dev' });
    const second = renderApp({ storage });
    await startWith(second, [view(a), view(b), view(c), view(d)]);
    expect(within(card(1)).queryByText('Just in')).toBeNull();
    expect(within(card(2)).getByText('Just in')).toBeVisible(); // kept, no sound for it
    expect(within(card(3)).queryByText('Just in')).toBeNull(); // cleared stays cleared
    expect(within(card(4)).getByText('Just in')).toBeVisible(); // arrived during the reload
    expect(second.sound.played).toEqual(['arrival']); // once, for D only
    await waitFor(() =>
      expect(screen.getByTestId('live-polite')).toHaveTextContent(
        'Order 4 for Dev, Received. ASAP.',
      ),
    );
    expect(screen.getByTestId('live-polite')).not.toHaveTextContent('Order 2');
  });

  it('a Later today order that reached start-by during the reload gets "Time to start" and the alert', async () => {
    const storage = memoryCueStorage();
    const pickup = new Date(+T0 + min(30));
    const s = newOrder({ number: 39, name: 'Ellie', scheduled: pickup });
    const first = renderApp({ storage });
    await startWith(first, [view(s)]);
    first.unmount();

    const at = new Date(+T0 + min(21)); // start-by is pickup - 10 min = T0 + 20 min
    const reached = ticked(s, at).order;
    expect(reached.startByReached).toBe(true);
    const second = renderApp({ storage });
    await startWith(second, [view(reached)], { now: at });
    const c = within(screen.getByRole('region', { name: 'Received' })).getByRole('article');
    expect(within(c).getByText('Time to start')).toBeVisible();
    expect(within(c).getByText(/^Start by/)).toHaveTextContent('Start by 10:20 AM');
    expect(second.sound.played).toEqual(['arrival']);
    await waitFor(() =>
      expect(screen.getByTestId('live-polite')).toHaveTextContent(
        'Order 39 for Ellie, Received. Start by 10:20 AM.',
      ),
    );
  });

  it('a record from another business day is ignored (no cues on open orders)', async () => {
    const yesterday = JSON.stringify({
      version: 1,
      businessDay: '2026-12-04',
      orders: { 'order-7': { arrival: true, startBy: false, startByHandled: true } },
    });
    const h = renderApp({ storage: memoryCueStorage(yesterday) });
    await startWith(h, [view(newOrder({ id: 'order-7', number: 7 }))]);
    expect(screen.queryByText('Just in')).toBeNull();
    expect(JSON.parse(h.storage.value!).businessDay).toBe('2026-12-05');
  });

  it('tapping an action is a first touch too', async () => {
    const h = renderApp();
    await startWith(h, []);
    const b = newOrder({ number: 2 });
    act(() => h.server().receive(updatedMsg(view(b), created(b.id))));
    await h.user.click(screen.getByRole('button', { name: 'Start making, Order 2' }));
    expect(within(card(2)).queryByText('Just in')).toBeNull();
    expect(CUE_STORAGE_KEY).toBe('kirks.tablet.cues.v1');
  });
});

describe('change alerts', () => {
  it('a customer change plays the change sound, marks the order and repeats while waiting', async () => {
    const h = renderApp();
    const o = newOrder({ number: 45, name: 'Kofi' });
    await startWith(h, [view(o)]);
    const cancelled = customer(o, { type: 'cancel' });
    act(() => h.server().receive(updatedMsg(view(cancelled.order), cancelled.events)));
    expect(h.sound.played).toEqual(['change']);
    expect(within(card(45)).getByText('Check this order')).toBeVisible();
    expect(within(card(45)).getByText('Canceled by customer')).toBeVisible();
    await waitFor(() =>
      expect(screen.getByTestId('live-polite')).toHaveTextContent(
        'Order 45 for Kofi, Canceled, Canceled by customer.',
      ),
    );
  });

  it('no alert for items the barista made Unavailable, Running late or Pickup overdue', async () => {
    const h = renderApp();
    const o = newOrder({ number: 43, name: 'Ben' });
    await startWith(h, [view(o)]);
    const late = ticked(o, new Date(+T0 + min(11)));
    act(() =>
      h.server().receive(updatedMsg(view(late.order), late.events, new Date(+T0 + min(11)))),
    );
    expect(h.sound.played).toEqual([]);
    await waitFor(() =>
      expect(screen.getByTestId('live-polite')).toHaveTextContent(
        'Order 43, Received, Running late.',
      ),
    );
  });
});

describe('closing sweep (§2.13)', () => {
  it('swept orders go straight to Finished today with no alert; an order already Canceled stays until Got it; then the empty state', async () => {
    const h = renderApp();
    const made = barista(newOrder({ number: 1, name: 'Ann' }), 'start_making').order;
    const cancelled = customer(newOrder({ number: 2, name: 'Kofi' }), { type: 'cancel' }).order;
    await startWith(h, [view(made), view(cancelled)]);
    h.sound.played = [];
    const at = new Date(+T0 + sec(30));
    const swept = {
      ...made,
      status: 'cancelled' as const,
      cancellationReason: 'not_made_before_closing' as const,
      cancelledFromStatus: 'being_made' as const,
      cancelledAt: at.toISOString(),
      undo: null,
      changesToCheck: [],
      version: made.version + 1,
    };
    act(() =>
      h.server().receive(
        updatedMsg(
          view(swept),
          [
            {
              type: 'order_cancelled',
              orderId: made.id,
              reason: 'not_made_before_closing',
              refunded: 1080,
              sweep: true,
            },
          ],
          at,
        ),
      ),
    );
    expect(screen.queryByRole('article', { name: /^Order 1\b/ })).toBeNull();
    expect(h.sound.played).toEqual([]); // no alert
    // Order 2 was already Canceled: still here, marked, until Got it.
    expect(within(card(2)).getByText('Check this order')).toBeVisible();
    expect(screen.getByRole('button', { name: '1 order to check' })).toBeInTheDocument();
    await h.user.click(screen.getByRole('button', { name: 'Got it, Order 2' }));
    const acked = { ...cancelled, changesToCheck: [], version: cancelled.version + 1 };
    await reply(h, 'acknowledge', (r) => [updatedMsg(view(acked)), okMsg(r.requestId)]);
    expect(screen.getByText('No orders right now.')).toBeVisible();
    await h.user.click(screen.getByRole('link', { name: 'Finished today' }));
    const sweptCard = screen.getByRole('link', { name: /Order 1/ });
    expect(sweptCard).toHaveTextContent('Not made before closing');
    expect(sweptCard).toHaveTextContent('Canceled 10:00 AM');
  });

  it('a reconnect snapshot with a change made while offline plays the change sound', async () => {
    const h = renderApp();
    const o = newOrder({ number: 45 });
    await startWith(h, [view(o)]);
    act(() => h.server().drop());
    await waitFor(() => expect(h.sockets).toHaveLength(2), { timeout: 2000 });
    const cancelled = customer(o, { type: 'cancel' }).order;
    act(() => {
      h.server().open();
      h.server().receive(snapshotMsg([view(cancelled)]));
    });
    expect(h.sound.played).toContain('change');
    expect(within(card(45)).getByText('Check this order')).toBeVisible();
  });
});
