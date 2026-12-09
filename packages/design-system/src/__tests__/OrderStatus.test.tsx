import { screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { OrderStatus, type OrderStatusProps } from '../components/OrderStatus.tsx';
import { expectNoAxeViolations, renderWithProviders } from '../test-utils/index.ts';

const T = '2026-12-05T10:00:00.000Z';
const now = Date.parse(T);
const base: OrderStatusProps = {
  status: 'received',
  audience: 'customer',
  variant: 'full',
  flags: [],
  pickup: { kind: 'asap' },
  readyBy: '2026-12-05T10:10:00.000Z',
  timeAdded: false,
  unavailableItems: [],
  connection: 'online',
  firstName: 'Sam',
  totalRefunded: 1080,
  timestamps: { placedAt: T },
  now,
};

const slots = (container: HTMLElement) =>
  [...container.querySelectorAll('[data-slot]')].map((e) => e.getAttribute('data-slot'));
const r = (p: Partial<OrderStatusProps>) => renderWithProviders(<OrderStatus {...base} {...p} />);

describe('Order status: the one shared component (components.md §8)', () => {
  it('slots in reading order: badge, description, pickup, ready-by, timestamps (customer, Received ASAP)', () => {
    const { container } = r({});
    expect(slots(container)).toEqual(['badge', 'description', 'pickup', 'ready-by', 'timestamps']);
    expect(container).toHaveTextContent('Received');
    expect(container).toHaveTextContent("We've got your order. We'll start making it soon.");
    expect(container.querySelector('[data-slot="pickup"]')).toHaveTextContent('ASAP');
    expect(container.querySelector('[data-slot="ready-by"]')).toHaveTextContent(
      'Ready around 10:10 AM',
    );
    expect(container.querySelector('[data-slot="timestamps"]')).toHaveTextContent(
      'Placed 10:00 AM',
    );
  });

  it('the same slots and words on the tablet; no description for the barista', () => {
    const { container } = r({ audience: 'barista' });
    expect(slots(container)).toEqual(['badge', 'pickup', 'ready-by', 'timestamps']);
    expect(container).toHaveTextContent('Ready around 10:10 AM');
  });

  it('keys go in as snake case and show in markup that way', () => {
    const { container } = r({ status: 'being_made' });
    expect(container.querySelector('[data-part="order-status"]')).toHaveAttribute(
      'data-status',
      'being_made',
    );
    expect(container).toHaveTextContent('Being made');
    expect(container).toHaveTextContent('Your order is being made now.');
  });

  it.each(['ready', 'picked_up', 'cancelled'] as const)(
    'slot 5 is empty on %s; slot 4 stays',
    (status) => {
      const { container } = r({
        status,
        cancellationReason: status === 'cancelled' ? 'customer' : null,
        timeAdded: true,
      });
      expect(container.querySelector('[data-slot="ready-by"]')).toBeNull();
      expect(container.querySelector('[data-slot="pickup"]')).toHaveTextContent('ASAP');
      expect(container).not.toHaveTextContent('Ready around');
      expect(container).not.toHaveTextContent('Now ready around');
    },
  );

  it('slot 5 comes back after Undo of Mark ready (status being_made again)', () => {
    const { container } = r({ status: 'being_made' });
    expect(container.querySelector('[data-slot="ready-by"]')).toHaveTextContent(
      'Ready around 10:10 AM',
    );
  });

  it('time-added line REPLACES "Ready around" on ASAP orders (one ready-by line only)', () => {
    const { container } = r({ timeAdded: true, readyBy: '2026-12-05T10:15:00.000Z' });
    const line = container.querySelector('[data-slot="ready-by"]')!;
    expect(line).toHaveTextContent('Now ready around 10:15 AM.');
    expect(container).not.toHaveTextContent('Ready around 10:15Now');
    expect(container.querySelectorAll('[data-slot="ready-by"]')).toHaveLength(1);
  });

  it('scheduled: pickup "Pickup at {time}", no separate ready-by unless time added (then under it)', () => {
    const scheduled = { kind: 'scheduled', time: '2026-12-05T11:30:00.000Z' } as const;
    const { container, rerender } = r({ pickup: scheduled, readyBy: scheduled.time });
    expect(container.querySelector('[data-slot="pickup"]')).toHaveTextContent('Pickup at 11:30 AM');
    expect(container.querySelector('[data-slot="ready-by"]')).toBeNull();
    expect(container).toHaveTextContent(
      "We've got your order for 11:30 AM. We'll have it ready then.",
    );
    rerender(
      <OrderStatus {...base} pickup={scheduled} readyBy="2026-12-05T11:35:00.000Z" timeAdded />,
    );
    expect(container.querySelector('[data-slot="pickup"]')).toHaveTextContent('Pickup at 11:30 AM');
    expect(container.querySelector('[data-slot="ready-by"]')).toHaveTextContent(
      'Now ready around 11:35 AM.',
    );
  });

  it('Running late, customer: "Running late. We\'re working on it."; ready-by back to "Ready around" with the moved time', () => {
    const { container } = r({ flags: ['running_late'], readyBy: '2026-12-05T09:55:00.000Z' });
    const flags = container.querySelector('[data-slot="flags"]')!;
    expect(flags).toHaveTextContent("Running late. We're working on it.");
    expect(flags.querySelector('[data-flag="running_late"]')).toHaveTextContent('Running late.');
    expect(container.querySelector('[data-slot="ready-by"]')).toHaveTextContent(
      'Ready around 9:55 AM',
    );
  });

  it('Running late, barista: the label alone, no full stop', () => {
    const { container } = r({ audience: 'barista', flags: ['running_late'] });
    expect(container.querySelector('[data-flag="running_late"]')!.textContent).toBe('Running late');
  });

  it('flags stack in order swap or refund, running late, pickup overdue; each label once', () => {
    const { container } = r({
      audience: 'barista',
      status: 'being_made',
      flags: ['running_late', 'swap_or_refund_needed'],
      unavailableItems: [
        { itemId: 'a', name: 'Latte', windowEndsAt: '2026-12-05T10:04:30.000Z' },
        { itemId: 'b', name: 'Flat white', windowEndsAt: '2026-12-05T10:02:10.000Z' },
      ],
    });
    const tags = [...container.querySelectorAll('[data-part="flag-tag"]')].map((t) =>
      t.getAttribute('data-flag'),
    );
    expect(tags).toEqual(['swap_or_refund_needed', 'running_late']);
    // Barista line uses the window ending soonest, rounded up.
    expect(container.querySelector('[data-slot="flags"]')).toHaveTextContent(
      'Swap or refund needed. Waiting for Sam (3 min left).',
    );
    expect(within(container).getByRole('timer')).toHaveTextContent('(3 min left)');
  });

  it('barista offline past the window end: "Swap or refund needed. Waiting for {first name}" then "Time\'s up. Waiting to reconnect." on its own line', () => {
    const { container } = r({
      audience: 'barista',
      flags: ['swap_or_refund_needed'],
      connection: 'offline',
      unavailableItems: [{ itemId: 'a', name: 'Latte', windowEndsAt: '2026-12-05T09:59:00.000Z' }],
    });
    const flags = container.querySelector('[data-slot="flags"]')!;
    expect(flags).toHaveTextContent('Swap or refund needed. Waiting for Sam');
    expect(flags).not.toHaveTextContent('min left');
    expect(within(flags as HTMLElement).getByText("Time's up. Waiting to reconnect.").tagName).toBe(
      'P',
    );
  });

  it('customer: label once, then one warning notice per Unavailable item with its own time left and actions', () => {
    const onRefund = vi.fn();
    const { container } = r({
      flags: ['swap_or_refund_needed'],
      unavailableItems: [
        { itemId: 'a', name: 'Latte', windowEndsAt: '2026-12-05T10:04:30.000Z' },
        { itemId: 'b', name: 'Almond croissant', windowEndsAt: '2026-12-05T10:00:40.000Z' },
      ],
      noticeActions: { chooseSwapHref: (id) => `/swap/${id}`, onRefund },
    });
    expect(container.querySelectorAll('[data-flag="swap_or_refund_needed"]')).toHaveLength(1);
    const notices = container.querySelectorAll('[data-slot="notices"] [data-part="banner"]');
    expect(notices).toHaveLength(2);
    expect(notices[0]).toHaveTextContent(
      "Sorry, Latte is unavailable. Choose a swap or a refund for it.Choose within 5 min or we'll refund it.",
    );
    expect(notices[0]).not.toHaveAttribute('role');
    expect(
      within(notices[0] as HTMLElement).getByRole('link', { name: 'Choose a swap for Latte' }),
    ).toHaveAttribute('href', '/swap/a');
    within(notices[0] as HTMLElement)
      .getByRole('button', { name: 'Refund this item, Latte' })
      .click();
    expect(onRefund).toHaveBeenCalledWith('a');
    // 1-minute warning on the second item, with the timer icon.
    expect(notices[1]).toHaveTextContent(
      "1 minute left to choose for Almond croissant. After that, we'll refund it.",
    );
    expect(notices[1]!.querySelector('[data-icon="timer"]')).toBeTruthy();
  });

  it('customer notice while refunding: "Refunding…", "Choose a swap" pending without a written reason and without href', () => {
    const { container } = r({
      flags: ['swap_or_refund_needed'],
      unavailableItems: [{ itemId: 'a', name: 'Latte', windowEndsAt: '2026-12-05T10:04:30.000Z' }],
      noticeActions: { chooseSwapHref: () => '/swap', onRefund: () => {}, refundingItemId: 'a' },
    });
    expect(screen.getByRole('button', { name: 'Refund this item, Latte' })).toHaveTextContent(
      'Refunding…',
    );
    const swap = screen.getByRole('link', { name: 'Choose a swap for Latte' });
    expect(swap).not.toHaveAttribute('href');
    expect(swap).toHaveAttribute('aria-disabled', 'true');
    expect(swap).not.toHaveAttribute('aria-describedby');
    void container;
  });

  it("customer offline: notice actions blocked with the page reason, offline note, then the time's-up line (never a refund)", () => {
    const props: Partial<OrderStatusProps> = {
      connection: 'offline',
      flags: ['swap_or_refund_needed'],
      unavailableItems: [{ itemId: 'a', name: 'Latte', windowEndsAt: '2026-12-05T10:04:30.000Z' }],
      noticeActions: { chooseSwapHref: () => '/swap', onRefund: () => {}, blockedReasonId: 'why' },
    };
    const { container, rerender } = renderWithProviders(
      <>
        <p id="why">You can cancel, swap or refund once you're back online.</p>
        <OrderStatus {...base} {...props} />
      </>,
    );
    expect(
      screen.getByRole('button', { name: 'Refund this item, Latte' }),
    ).toHaveAccessibleDescription("You can cancel, swap or refund once you're back online.");
    expect(container).toHaveTextContent("You're offline, so this time may be out of date.");
    rerender(
      <>
        <p id="why">x</p>
        <OrderStatus {...base} {...props} now={Date.parse('2026-12-05T10:05:00Z')} />
      </>,
    );
    expect(container).toHaveTextContent(
      "Time's up. We'll show what happened when you're back online.",
    );
    expect(container).not.toHaveTextContent('Choose within');
  });

  it('Pickup overdue: customer gets an info notice and no tag; barista gets the tag', () => {
    const { container, rerender } = r({ status: 'ready', flags: ['pickup_overdue'] });
    expect(container.querySelector('[data-flag="pickup_overdue"]')).toBeNull();
    expect(container.querySelector('[data-slot="notices"] [data-tone="info"]')).toHaveTextContent(
      'Your order is waiting at the counter.',
    );
    rerender(
      <OrderStatus {...base} audience="barista" status="ready" flags={['pickup_overdue']} />,
    );
    expect(container.querySelector('[data-flag="pickup_overdue"]')).toHaveTextContent(
      'Pickup overdue',
    );
    expect(container.querySelector('[data-slot="notices"]')).toBeNull();
  });

  it('Canceled: status, then reason label for the audience, then the description with Total refunded', () => {
    const { container, rerender } = r({
      status: 'cancelled',
      cancellationReason: 'customer',
      timestamps: { placedAt: T, cancelledAt: '2026-12-05T10:02:00.000Z' },
    });
    expect(slots(container)).toEqual(['badge', 'reason', 'description', 'pickup', 'timestamps']);
    expect(container.querySelector('[data-slot="reason"]')).toHaveTextContent('Canceled by you');
    expect(container.querySelector('[data-slot="description"]')).toHaveTextContent(
      "You canceled this order. We've refunded $10.80.",
    );
    rerender(
      <OrderStatus {...base} audience="barista" status="cancelled" cancellationReason="customer" />,
    );
    expect(container.querySelector('[data-slot="reason"]')).toHaveTextContent(
      'Canceled by customer',
    );
  });

  it('Canceled during swap or refund: flag and notices dropped (P6-22, OC-44)', () => {
    const { container } = r({
      status: 'cancelled',
      cancellationReason: 'customer',
      flags: ['swap_or_refund_needed'],
      unavailableItems: [{ itemId: 'a', name: 'Latte', windowEndsAt: null }],
    });
    expect(container.querySelector('[data-slot="flags"]')).toBeNull();
    expect(container.querySelector('[data-slot="notices"]')).toBeNull();
  });

  it('slot 8: every timestamp in time order, gap only, no "·"; Started only for the barista', () => {
    const timestamps = {
      placedAt: T,
      startedAt: '2026-12-05T10:01:00.000Z',
      readyAt: '2026-12-05T10:06:00.000Z',
      pickedUpAt: '2026-12-05T10:09:00.000Z',
    };
    const { container, rerender } = r({ status: 'picked_up', timestamps });
    const ts = container.querySelector('[data-slot="timestamps"]')!;
    expect([...ts.children].map((c) => c.textContent)).toEqual([
      'Placed 10:00\u202FAM',
      'Ready 10:06\u202FAM',
      'Picked up 10:09\u202FAM',
    ]);
    expect(ts.textContent).not.toContain('·');
    // Each time value stays whole; the timestamp items and the row still wrap (0.5.0).
    for (const item of ts.children) {
      expect(item.querySelector('[data-part="time"]')).toHaveClass('whitespace-nowrap');
      expect(item.className).not.toContain('whitespace-nowrap');
    }
    expect(ts.className).toContain('flex-wrap');
    expect(ts.className).toContain('gap-3');
    rerender(
      <OrderStatus {...base} audience="barista" status="picked_up" timestamps={timestamps} />,
    );
    expect(
      [...container.querySelector('[data-slot="timestamps"]')!.children].map((c) => c.textContent),
    ).toEqual([
      'Placed 10:00\u202FAM',
      'Started 10:01\u202FAM',
      'Ready 10:06\u202FAM',
      'Picked up 10:09\u202FAM',
    ]);
  });

  it('compact variant: slots 1, 2 and 6 only, with the customer swap summary', () => {
    const { container } = r({
      variant: 'compact',
      flags: ['swap_or_refund_needed', 'running_late'],
      unavailableItems: [{ itemId: 'a', name: 'Latte', windowEndsAt: '2026-12-05T10:02:10.000Z' }],
    });
    expect(slots(container)).toEqual(['badge', 'flags']);
    expect(container).toHaveTextContent('Swap or refund needed Choose within 3 min');
    expect(container.querySelector('[data-flag="running_late"]')!.textContent).toBe('Running late');
    expect(container).not.toHaveTextContent('Ready around');
  });

  it('Ready alert only for customer, full, Ready; decorative (no role)', () => {
    const { container, rerender } = r({ status: 'ready', readyAlert: true });
    const el = container.querySelector('[data-part="order-status"]')!;
    expect(el).toHaveAttribute('data-ready-alert', 'true');
    expect(el.className).toContain('bg-success-subtle');
    expect(el).not.toHaveAttribute('role');
    rerender(<OrderStatus {...base} status="being_made" readyAlert />);
    expect(container.querySelector('[data-part="order-status"]')).not.toHaveAttribute(
      'data-ready-alert',
    );
    rerender(<OrderStatus {...base} audience="barista" status="ready" readyAlert />);
    expect(container.querySelector('[data-part="order-status"]')).not.toHaveAttribute(
      'data-ready-alert',
    );
  });

  it('is not a live region', () => {
    const { container } = r({ status: 'ready' });
    expect(
      container.querySelector(
        '[data-part="order-status"] [aria-live]:not([data-part="countdown"]), [data-part="order-status"][aria-live]',
      ),
    ).toBeNull();
    expect(
      container.querySelector(
        '[data-part="order-status"] [role="status"], [data-part="order-status"] [role="alert"]',
      ),
    ).toBeNull();
  });

  it('has no axe violations (full customer with notices, barista, compact)', async () => {
    const { container } = renderWithProviders(
      <div>
        <OrderStatus
          {...base}
          flags={['swap_or_refund_needed', 'running_late']}
          unavailableItems={[
            { itemId: 'a', name: 'Latte', windowEndsAt: '2026-12-05T10:04:30.000Z' },
          ]}
          noticeActions={{ chooseSwapHref: () => '/s', onRefund: () => {} }}
        />
        <OrderStatus
          {...base}
          audience="barista"
          status="cancelled"
          cancellationReason="not_picked_up"
        />
        <OrderStatus {...base} variant="compact" status="ready" />
      </div>,
    );
    await expectNoAxeViolations(container);
  });
});
