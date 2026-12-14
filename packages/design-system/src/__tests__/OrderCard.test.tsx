import {
  acknowledge,
  applyBarista,
  applyCustomer,
  markUnavailable,
  tick,
  toBaristaView,
  toCustomerView,
  type Order,
} from '@levelbrew/orders';
import { at, ctxAt, min, receivedOrder, sec, T0, testMenu } from '@levelbrew/orders/test-fixtures';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { BaristaActions, OrderCard } from '../components/OrderCard.tsx';
import { expectNoAxeViolations, renderWithProviders } from '../test-utils/index.ts';

const now = +T0;
const view = (o: Order) => toBaristaView(o);
const started = () => applyBarista(receivedOrder(), 'start_making', ctxAt(T0)).order;

describe('Order card (components.md §7)', () => {
  it('phone order page: h1 "Order {n}" (display), "for {first name}", status, items, money', () => {
    renderWithProviders(
      <OrderCard
        order={toCustomerView(receivedOrder())}
        audience="customer"
        header="phone"
        now={now}
        connection="online"
        showMoney
      />,
    );
    const article = screen.getByRole('article', { name: 'Order 42' });
    expect(screen.getByRole('heading', { level: 1, name: 'Order 42' }).className).toContain(
      'text-display',
    );
    expect(article).toHaveTextContent('for Sam');
    expect(article).toHaveTextContent('2 x Latte');
    expect(article).toHaveTextContent('Regular, Oat milk');
    const money = article.querySelector('[data-part="money"]')!;
    expect(money).toHaveTextContent('Paid');
    expect(money).toHaveTextContent('Total $10.80');
    expect(money).not.toHaveTextContent('Total refunded');
  });

  it('money while a refund is in progress: "Refund in progress" and "Total refunded {amount}" shown', () => {
    const cancelled = applyCustomer(receivedOrder(), { type: 'cancel' }, ctxAt(T0)).order;
    renderWithProviders(
      <OrderCard
        order={toCustomerView(cancelled)}
        audience="customer"
        header="phone"
        now={now}
        connection="online"
        showMoney
      />,
    );
    const money = document.querySelector('[data-part="money"]')!;
    expect(money).toHaveTextContent('Refund in progress');
    expect(money).toHaveTextContent('Total refunded $10.80');
  });

  it('tablet board: the "Order {n}" heading is an underlined open link named "Order {n}"; money hidden', () => {
    renderWithProviders(
      <OrderCard
        order={view(receivedOrder())}
        audience="barista"
        header="board"
        href="/orders/order-1"
        now={now}
        connection="online"
        cue="arrival"
      />,
    );
    const article = screen.getByRole('article', { name: 'Order 42' });
    const link = within(article).getByRole('link', { name: 'Order 42' });
    expect(link).toHaveAttribute('href', '/orders/order-1');
    expect(link.className).toContain('underline-token');
    expect(link.closest('h3')).toBeTruthy();
    expect(article).toHaveTextContent('Sam');
    expect(article.querySelector('[data-part="money"]')).toBeNull();
    expect(article).toHaveAttribute('data-attention', 'new');
    expect(article).toHaveTextContent('Just in');
  });

  it('attention change: amber edge and fill, "Check this order", changed items marked', () => {
    let o = markUnavailable(
      testMenu(),
      [receivedOrder()],
      { kind: 'option', optionId: 'oat' },
      ctxAt(T0),
    ).orders[0]!;
    o = applyCustomer(o, { type: 'refund_item', itemId: 'item-1' }, ctxAt(T0)).order;
    renderWithProviders(
      <OrderCard
        order={view(o)}
        audience="barista"
        header="board"
        href="/o"
        now={now}
        connection="online"
        cue="change"
        changedItemIds={['item-1']}
      />,
    );
    const article = screen.getByRole('article');
    expect(article).toHaveAttribute('data-attention', 'change');
    expect(article.className).toContain('bg-attention-bg');
    expect(article.querySelector('[data-changed="true"]')).toHaveTextContent('Item refunded');
  });

  it('scheduled Received order on the tablet shows "Start by {time}" after the order status', () => {
    const o = receivedOrder({ pickup: { kind: 'scheduled', time: at(min(60)).toISOString() } });
    renderWithProviders(
      <OrderCard
        order={view(o)}
        audience="barista"
        header="board"
        href="/o"
        now={now}
        connection="online"
      />,
    );
    expect(document.querySelector('[data-part="start-by"]')).toHaveTextContent('Start by 10:50 AM');
    expect(document.querySelector('[data-slot="pickup"]')).toHaveTextContent('Pickup at 11:00 AM');
    expect(document.querySelector('[data-part="start-by"] [data-part="time"]')).toHaveClass(
      'whitespace-nowrap',
    );
  });

  it('order detail (T2, 0.6.0): two columns, no heading inside, labeled by the page h1', () => {
    renderWithProviders(
      <>
        <h1 id="t2-h">Order 42, Sam</h1>
        <OrderCard
          order={view(started())}
          audience="barista"
          header="detail"
          headingId="t2-h"
          now={+at(sec(20))}
          connection="online"
          showMoney
          refusal={<div data-testid="refusal">refusal</div>}
          actions={<button type="button">Mark ready</button>}
          itemActions={(item) => <button type="button">Mark unavailable, {item.name}</button>}
        />
      </>,
    );
    const article = screen.getByRole('article', { name: 'Order 42, Sam' });
    expect(within(article).queryByRole('heading')).toBeNull();
    expect(within(article).queryByRole('link')).toBeNull();
    expect(article).toHaveAttribute('data-layout', 'detail');
    expect(article.className).toContain('flex-wrap');
    expect(article.className).toContain('gap-6');
    const main = article.querySelector('[data-part="detail-main"]')!;
    const side = article.querySelector('[data-part="detail-side"]')!;
    // Reading order: main column first, then side.
    expect([...article.children]).toEqual([main, side]);
    expect(main.className).toContain('detail-col-main');
    expect(main.className).toContain('gap-5');
    expect(side.className).toContain('detail-col-side');
    expect(side.className).toContain('gap-5');
    // Main: status, items with trailing actions. Side: money, refusal, actions.
    expect(main.querySelector('[data-part="order-status"]')).toBeTruthy();
    const row = main.querySelector('[data-part="item-row"]')!;
    expect(row).toHaveAttribute('data-actions', 'trailing');
    expect(within(row as HTMLElement).getByRole('button')).toHaveTextContent(
      'Mark unavailable, Latte',
    );
    expect([...side.children].map((c) => c.getAttribute('data-part') ?? c.tagName)).toEqual([
      'money',
      'DIV',
      'BUTTON',
    ]);
  });

  it('order detail without a headingId is still named "Order {n}, {first name}"', () => {
    renderWithProviders(
      <OrderCard
        order={view(receivedOrder())}
        audience="barista"
        header="detail"
        now={now}
        connection="online"
      />,
    );
    expect(screen.getByRole('article', { name: 'Order 42, Sam' })).toBeInTheDocument();
  });

  it('phone header (0.6.0, M-1): a column; "for {first name}" on its own line at title size', () => {
    renderWithProviders(
      <OrderCard
        order={toCustomerView(receivedOrder())}
        audience="customer"
        header="phone"
        now={now}
        connection="online"
      />,
    );
    const h1 = screen.getByRole('heading', { level: 1, name: 'Order 42' });
    expect(h1).toHaveAttribute('tabindex', '-1');
    const header = h1.parentElement!;
    expect(header.className).toContain('flex-col');
    expect(header.className).toContain('gap-1');
    const forName = header.querySelector('[data-part="for-name"]')!;
    expect(forName).toHaveTextContent('for Sam');
    expect(forName.className).toContain('text-title');
    expect(forName.className).toContain('font-regular');
  });

  it('summary (T4): the whole card is one link with compact status and the finishing timestamp', () => {
    let o = started();
    o = applyBarista(o, 'mark_ready', ctxAt(at(min(3)))).order;
    o = applyBarista(o, 'mark_picked_up', ctxAt(at(min(5)))).order;
    renderWithProviders(
      <OrderCard
        order={view(o)}
        audience="barista"
        header="board"
        variant="summary"
        href="/o/1"
        now={now}
        connection="online"
      />,
    );
    const links = screen.getAllByRole('link');
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveTextContent('Order 42');
    expect(links[0]).toHaveTextContent('Picked up');
    expect(links[0]).toHaveTextContent('Picked up 10:05 AM');
    expect(links[0]).not.toHaveTextContent('Ready around');
    // Summary look (0.6.0, M3): display-size number, title-size name, gap-3, primary chevron last.
    const a = links[0]!;
    expect(a.className).toContain('gap-3');
    expect(a.className).toContain('hover:bg-surface-sunken');
    expect(within(a).getByText('Order 42').className).toContain('text-display');
    expect(within(a).getByText('Order 42').className).toContain('font-numeric');
    // Fonts (0.8.0, decision F1): the order number stays in Public Sans (Fraunces has no tabular
    // figures); the first name is a Title word in the display family.
    expect(within(a).getByText('Order 42').className).toContain('font-base');
    expect(within(a).getByText('Order 42').className).not.toContain('font-heading');
    expect(within(a).getByText('Sam').className).toContain('text-title');
    expect(within(a).getByText('Sam').className).toContain('font-heading');
    const chevron = a.lastElementChild!;
    expect(chevron).toHaveAttribute('data-icon', 'chevron-right');
    expect(chevron).toHaveAttribute('aria-hidden', 'true');
    expect(chevron.getAttribute('class')).toContain('text-action-primary');
    // The time value stays on one line; the line around it doesn't.
    const time = a.querySelector('[data-part="summary-time"] [data-part="time"]')!;
    expect(time).toHaveTextContent('10:05 AM');
    expect(time.textContent).toBe('10:05\u202FAM');
    expect(time.className).toContain('whitespace-nowrap');
  });

  it('has no axe violations (phone and board)', async () => {
    const { container } = renderWithProviders(
      <div>
        <OrderCard
          order={toCustomerView(receivedOrder())}
          audience="customer"
          header="phone"
          now={now}
          connection="online"
          showMoney
        />
        <h2>Being made</h2>
        <ul>
          <li>
            <OrderCard
              order={view(started())}
              audience="barista"
              header="board"
              href="/o"
              now={now}
              connection="online"
              cue="change"
            />
          </li>
        </ul>
      </div>,
    );
    await expectNoAxeViolations(container);
  });
});

describe('Barista actions (components.md §7 actions, patterns.md §7, §15)', () => {
  it('Received: one primary "Start making" named "Start making, Order {n}"', async () => {
    const onAction = vi.fn();
    renderWithProviders(
      <BaristaActions
        order={view(receivedOrder())}
        now={now}
        connection="online"
        onAction={onAction}
      />,
    );
    const b = screen.getByRole('button', { name: 'Start making, Order 42' });
    expect(b).toHaveAttribute('data-variant', 'primary');
    await userEvent.click(b);
    expect(onAction).toHaveBeenCalledWith('start_making');
    expect(screen.getAllByRole('button')).toHaveLength(1);
  });

  it('Being made with Undo open: quiet "Undo" with "{s} s left" on the opposite side of "Mark ready"', () => {
    const o = view(started());
    renderWithProviders(
      <BaristaActions order={o} now={+at(sec(3))} connection="online" onAction={() => {}} />,
    );
    const undo = screen.getByRole('button', { name: 'Undo, Order 42, 7 seconds left' });
    expect(undo).toHaveAttribute('data-variant', 'quiet');
    expect(screen.getByRole('timer')).toHaveTextContent('7 s left');
    // One wrapping row aligned to the end; Undo first, pushed to the inline start (0.6.0).
    const area = document.querySelector('[data-part="barista-actions"]')!;
    expect(area.className).toContain('flex-wrap');
    expect(area.className).toContain('justify-end');
    expect(area.className).toContain('gap-target-gap');
    expect(area.className).not.toMatch(/overflow-hidden|flex-nowrap/);
    for (const b of area.querySelectorAll('button')) expect(b.className).toContain('button-box');
    const first = area.firstElementChild!;
    expect(first).toContainElement(undo);
    expect(first.className).toContain('me-auto');
    expect(area.lastElementChild).toBe(
      screen.getByRole('button', { name: 'Mark ready, Order 42' }),
    );
  });

  it('Undo goes when the window ends and when offline', () => {
    const o = view(started());
    const { rerender } = renderWithProviders(
      <BaristaActions order={o} now={+at(sec(10))} connection="online" onAction={() => {}} />,
    );
    expect(screen.queryByRole('button', { name: /Undo/ })).toBeNull();
    rerender(
      <BaristaActions order={o} now={+at(sec(2))} connection="offline" onAction={() => {}} />,
    );
    expect(screen.queryByRole('button', { name: /Undo/ })).toBeNull();
  });

  it('offline: every action, including "Got it", blocked with "Can\'t be used while the tablet is offline."', () => {
    const cancelled = applyCustomer(receivedOrder(), { type: 'cancel' }, ctxAt(T0)).order;
    renderWithProviders(
      <BaristaActions order={view(cancelled)} now={now} connection="offline" onAction={() => {}} />,
    );
    const gotIt = screen.getByRole('button', { name: 'Got it, Order 42' });
    expect(gotIt).toHaveAttribute('aria-disabled', 'true');
    expect(gotIt).toHaveAccessibleDescription("Can't be used while the tablet is offline.");
    expect(screen.queryByRole('button', { name: /Start making/ })).toBeNull();
  });

  it('refreshing after reconnect: the reason is "Can\'t be used until the tablet is back online."', () => {
    renderWithProviders(
      <BaristaActions
        order={view(receivedOrder())}
        now={now}
        connection="refreshing"
        onAction={() => {}}
      />,
    );
    expect(
      screen.getByRole('button', { name: 'Start making, Order 42' }),
    ).toHaveAccessibleDescription("Can't be used until the tablet is back online.");
  });

  it('Mark ready blocked while Swap or refund needed, with the reason beside it', () => {
    const o = markUnavailable(
      testMenu(),
      [started()],
      { kind: 'option', optionId: 'oat' },
      ctxAt(at(sec(20))),
    ).orders[0]!;
    renderWithProviders(
      <BaristaActions order={view(o)} now={+at(sec(20))} connection="online" onAction={() => {}} />,
    );
    const b = screen.getByRole('button', { name: 'Mark ready, Order 42' });
    expect(b).toHaveAttribute('aria-disabled', 'true');
    expect(b).toHaveAccessibleDescription("Can't mark ready until Sam chooses a swap or refund.");
    // Beside the button in the same row, taking the remaining width with a floor (0.6.0, M5).
    const reason = document.querySelector('[data-part="blocked-reason"]')!;
    expect(reason.parentElement).toBe(b.parentElement);
    expect(reason.nextElementSibling).toBe(b);
    expect(reason.className).toContain('blocked-reason-beside');
  });

  it('T2 side column (layout "detail"): a lone button is full width; with a reason it is not', () => {
    const { rerender } = renderWithProviders(
      <BaristaActions
        order={view(started())}
        now={+at(sec(20))}
        connection="online"
        onAction={() => {}}
        layout="detail"
      />,
    );
    expect(screen.getByRole('button', { name: 'Mark ready, Order 42' }).className).toContain(
      'w-full',
    );
    // Undo still open: two controls, so not full width.
    rerender(
      <BaristaActions
        order={view(started())}
        now={+at(sec(3))}
        connection="online"
        onAction={() => {}}
        layout="detail"
      />,
    );
    expect(screen.getByRole('button', { name: 'Mark ready, Order 42' }).className).not.toContain(
      'w-full',
    );
    rerender(
      <BaristaActions
        order={view(started())}
        now={+at(sec(20))}
        connection="offline"
        onAction={() => {}}
        layout="detail"
      />,
    );
    expect(screen.getByRole('button', { name: 'Mark ready, Order 42' }).className).not.toContain(
      'w-full',
    );
    // The board card never makes it full width.
    rerender(
      <BaristaActions
        order={view(started())}
        now={+at(sec(20))}
        connection="online"
        onAction={() => {}}
      />,
    );
    expect(screen.getByRole('button', { name: 'Mark ready, Order 42' }).className).not.toContain(
      'w-full',
    );
  });

  it('Running late adds secondary "Add 5 min" named "Add 5 min, Order {n}"; changes add "Got it"', () => {
    let o = tick(receivedOrder(), ctxAt(at(min(11)))).order;
    o = markUnavailable(testMenu(), [o], { kind: 'option', optionId: 'oat' }, ctxAt(at(min(11))))
      .orders[0]!;
    o = applyCustomer(o, { type: 'refund_item', itemId: 'item-1' }, ctxAt(at(min(11)))).order;
    renderWithProviders(
      <BaristaActions order={view(o)} now={+at(min(11))} connection="online" onAction={() => {}} />,
    );
    expect(screen.getByRole('button', { name: 'Add 5 min, Order 42' })).toHaveAttribute(
      'data-variant',
      'secondary',
    );
    expect(screen.getByRole('button', { name: 'Got it, Order 42' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Start making, Order 42' })).toBeInTheDocument();
    void acknowledge;
  });

  it('action pending: the tapped button loads ("Updating…"), the others are aria-disabled without a written reason', () => {
    const o = tick(receivedOrder(), ctxAt(at(min(11)))).order;
    renderWithProviders(
      <BaristaActions
        order={view(o)}
        now={+at(min(11))}
        connection="online"
        pendingAction="add_time"
        onAction={() => {}}
      />,
    );
    expect(screen.getByRole('button', { name: 'Add 5 min, Order 42' })).toHaveTextContent(
      'Updating…',
    );
    const primary = screen.getByRole('button', { name: 'Start making, Order 42' });
    expect(primary).toHaveAttribute('aria-disabled', 'true');
    expect(primary).not.toHaveAttribute('aria-describedby');
  });

  it('Picked up: no actions at all', () => {
    let o = started();
    o = applyBarista(o, 'mark_ready', ctxAt(T0)).order;
    o = applyBarista(o, 'mark_picked_up', ctxAt(T0)).order;
    const { container } = renderWithProviders(
      <BaristaActions order={view(o)} now={now} connection="online" onAction={() => {}} />,
    );
    expect(container.querySelector('[data-part="barista-actions"]')).toBeNull();
  });

  it('has no axe violations', async () => {
    const { container } = renderWithProviders(
      <BaristaActions
        order={view(started())}
        now={+at(sec(1))}
        connection="online"
        onAction={() => {}}
      />,
    );
    await expectNoAxeViolations(container);
  });
});
