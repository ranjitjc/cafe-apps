/**
 * P0 ordering banners, P1 Menu and P7 Your orders (phone flow §4.1, §4.2, §4.13), driven through
 * the real app and SyncClient on a scripted server.
 */
import { expectNoAxeViolations } from '@levelbrew/design-system/test-utils';
import { phoneCopy, phoneText } from '@levelbrew/orders';
import { T0, testConfig, testMenu } from '@levelbrew/orders/test-fixtures';
import { act, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import {
  barista,
  clock,
  clockText,
  customer,
  flushAnnouncements,
  openOrdering,
  order42,
  recordAnnouncements,
  setup,
  unavailable,
  user,
  view,
} from '../test/harness.tsx';
import { orderingState } from '@levelbrew/orders';

const closedAt = new Date('2026-12-05T16:45:00.000Z');

describe('P1 Menu', () => {
  it('P1-1 shows "Loading the menu…" until the snapshot, then P1-2 sections, prices and "from"', async () => {
    const h = setup();
    expect(screen.getByText(phoneCopy['menu.loading'])).toBeInTheDocument();
    await h.connect();
    expect(screen.queryByText(phoneCopy['menu.loading'])).not.toBeInTheDocument();
    for (const section of ['Coffee', 'Tea and more', 'Food'])
      expect(screen.getByRole('heading', { level: 2, name: section })).toBeInTheDocument();
    const latte = screen.getByRole('link', { name: /Latte/ });
    expect(latte).toHaveTextContent(phoneText('menu.from_price', { amount: '$3.40' }));
    const tea = screen.getByRole('link', { name: /English breakfast tea/ });
    expect(tea).toHaveTextContent('$2.50');
    expect(tea).not.toHaveTextContent('from');
    // Rows use the navigation row's large-text layout (components.md §6, 0.6.0).
    expect(tea.querySelector('[data-part="row-leading"]')).not.toBeNull();
    expect(tea.querySelector('[data-part="row-trailing"]')).toHaveTextContent('$2.50');
    // Empty cart: just "Cart".
    expect(
      screen.getByRole('link', { name: phoneCopy['menu.basket_button.empty'] }),
    ).toHaveAttribute('href', '/basket');
    expect(document.title).toBe('Menu · LEVEL Brew');
    await expectNoAxeViolations(document.body);
  });

  it('P1-7 first load offline: the message and "Try again", then it loads when back', async () => {
    const h = setup({ online: false });
    await h.tick(0);
    expect(screen.getByText(phoneCopy['menu.first_load_offline'])).toBeInTheDocument();
    expect(document.title).toBe('Menu · LEVEL Brew');
    h.setOnline(true);
    await user().click(screen.getByRole('button', { name: phoneCopy['common.try_again'] }));
    await h.connect();
    expect(screen.getByRole('heading', { level: 2, name: 'Coffee' })).toBeInTheDocument();
  });

  it('P1-8 first load, server: the "can\'t take orders" message after the server fails', async () => {
    const h = setup();
    await h.drop(1006);
    expect(screen.getByText(phoneCopy['conn.server_unreachable'])).toBeInTheDocument();
    expect(screen.getByRole('button', { name: phoneCopy['common.try_again'] })).toBeInTheDocument();
    // Retries automatically with the reconnect delay.
    await h.tick(5000);
    expect(h.sockets.length).toBeGreaterThan(1);
  });

  it('P1-4 / P1-5: a menu item goes unavailable and back live; P1-6 nothing available', async () => {
    const h = setup();
    await h.connect();
    const menu = testMenu();
    menu.items = menu.items.map((i) => (i.id === 'latte' ? { ...i, available: false } : i));
    await h.menuUpdate(menu);
    const row = screen.getByText('Latte').closest('li')!;
    expect(within(row).getByText(phoneCopy['item.unavailable'])).toBeInTheDocument();
    expect(within(row).queryByRole('link')).not.toBeInTheDocument();
    await h.menuUpdate(testMenu());
    expect(screen.getByRole('link', { name: /Latte/ })).toBeInTheDocument();
    const none = testMenu();
    none.items = none.items.map((i) => ({ ...i, available: false }));
    await h.menuUpdate(none);
    expect(screen.getByText(phoneCopy['menu.none_available'])).toBeInTheDocument();
  });

  it('P1-9 refreshing: back online the current menu stays and availability updates quietly (no loading text, nothing announced but "Back online.")', async () => {
    const h = setup();
    await h.connect();
    h.setOnline(false);
    await h.drop(1006);
    h.setOnline(true);
    await act(async () => {
      window.dispatchEvent(new Event('online'));
    });
    const rec = recordAnnouncements();
    expect(screen.getByRole('link', { name: /Latte/ })).toBeInTheDocument();
    expect(screen.queryByText(phoneCopy['menu.loading'])).toBeNull();
    const menu = testMenu();
    menu.items = menu.items.map((i) => (i.id === 'latte' ? { ...i, available: false } : i));
    await h.connect({ menu });
    await flushAnnouncements();
    const row = screen.getByText('Latte').closest('li')!;
    expect(within(row).getByText(phoneCopy['item.unavailable'])).toBeInTheDocument();
    expect(screen.queryByText(phoneCopy['menu.loading'])).toBeNull();
    expect(rec.texts()).toEqual([phoneCopy['a11y.back_online']]);
  });

  it('P1-3: back from P2 with "Add to cart" announces politely, counts and focuses the row', async () => {
    const h = setup();
    await h.connect();
    const u = user();
    await u.click(screen.getByRole('link', { name: /Latte/ }));
    const rec = recordAnnouncements();
    await u.click(screen.getByRole('button', { name: phoneCopy['item.add'] }));
    await flushAnnouncements();
    expect(rec.log).toContainEqual({
      priority: 'polite',
      text: phoneText('menu.item_added', { quantity: 1, 'menu item': 'Latte' }),
    });
    const basket = screen.getByRole('link', { name: phoneCopy['menu.basket_button.a11y_one'] });
    expect(basket).toHaveTextContent(phoneText('menu.basket_button', { count: 1 }));
    await h.tick(50);
    expect(document.activeElement).toHaveAccessibleName(/Latte/);
    expect(document.title).toBe('Menu · LEVEL Brew');
  });
});

describe('P0 ordering banners', () => {
  it('P0-1 closed: the banner with the next opening time; the menu stays browsable (P1-10)', async () => {
    const h = setup();
    await h.connect({ ordering: orderingState(closedAt, testConfig, false) });
    const banner = h.container.querySelector('[data-part="banner"][data-tone="closed"]')!;
    expect(banner).toHaveAttribute('role', 'status');
    expect(banner).toHaveTextContent(phoneText('ordering.closed', { time: clockText('07:30') }));
    expect(banner.textContent).toBe(phoneText('ordering.closed', { time: clock('07:30') }));
    expect(screen.getByRole('link', { name: /Latte/ })).toBeInTheDocument();
  });

  it('P0-1a ordering hours start: the closed banner goes and ordering is possible, with no extra message', async () => {
    const h = setup();
    await h.connect({ ordering: orderingState(closedAt, testConfig, false) });
    expect(h.container.querySelector('[data-part="banner"][data-tone="closed"]')).not.toBeNull();
    const rec = recordAnnouncements();
    await h.send({
      type: 'ordering_updated',
      seq: 5,
      serverTime: new Date(Date.now()).toISOString(),
      ordering: openOrdering(),
    });
    await flushAnnouncements();
    expect(h.container.querySelector('[data-part="banner"]')).toBeNull();
    expect(screen.queryByText(phoneCopy['ordering.resumed'])).toBeNull();
    expect(rec.log).toEqual([]);
    expect(screen.getByRole('link', { name: /Latte/ })).toBeInTheDocument();
  });

  it('P0-2 paused, then P0-3 resumed with "Close" for customers who saw it, announced politely', async () => {
    const h = setup();
    await h.connect({ ordering: openOrdering(new Date(T0), true) });
    expect(screen.getByText(phoneCopy['ordering.paused'])).toBeInTheDocument();
    const rec = recordAnnouncements();
    await h.send({
      type: 'ordering_updated',
      seq: 5,
      serverTime: new Date(Date.now()).toISOString(),
      ordering: openOrdering(),
    });
    await flushAnnouncements();
    // Polite, by its own role="status" banner (DS §9); never also sent to the live region.
    expect(
      h.page.getByText(phoneCopy['ordering.resumed']).closest('[data-part="banner"]'),
    ).toHaveAttribute('role', 'status');
    expect(rec.texts()).not.toContain(phoneCopy['ordering.resumed']);
    await user().click(
      screen.getByRole('button', { name: phoneCopy['common.close_message.a11y'] }),
    );
    expect(h.page.queryByText(phoneCopy['ordering.resumed'])).not.toBeInTheDocument();
    expect(document.activeElement).toHaveAccessibleName('Menu');
  });

  it('P0-2 is announced when ordering pauses while open; the closed banner wins over paused', async () => {
    const h = setup();
    await h.connect();
    const rec = recordAnnouncements();
    await h.send({
      type: 'ordering_updated',
      seq: 5,
      serverTime: new Date(Date.now()).toISOString(),
      ordering: openOrdering(new Date(T0), true),
    });
    await flushAnnouncements();
    expect(
      h.page.getByText(phoneCopy['ordering.paused']).closest('[data-part="banner"]'),
    ).toHaveAttribute('role', 'status');
    expect(rec.texts()).not.toContain(phoneCopy['ordering.paused']);
    await h.send({
      type: 'ordering_updated',
      seq: 6,
      serverTime: new Date(Date.now()).toISOString(),
      ordering: orderingState(closedAt, testConfig, true),
    });
    expect(h.container).toHaveTextContent(
      phoneText('ordering.closed', { time: clockText('07:30') }),
    );
    expect(screen.queryByText(phoneCopy['ordering.paused'])).not.toBeInTheDocument();
  });

  it('P0-4 offline, P0-5 reconnecting, back online: each announced once, politely', async () => {
    const h = setup();
    await h.connect();
    const rec = recordAnnouncements();
    h.setOnline(false);
    await h.drop(1006);
    await flushAnnouncements();
    // One role="status" banner whose text changes in place (DS §9): it announces itself.
    const banner = h.container.querySelector('[data-part="banner"][data-tone="offline"]')!;
    expect(banner).toHaveAttribute('role', 'status');
    expect(banner).not.toHaveAttribute('tabindex');
    expect(banner).toHaveTextContent(phoneText('conn.offline', { time: clockText('10:00') }));
    // The network comes back: the browser's online event starts a reconnect at once.
    h.setOnline(true);
    await act(async () => {
      window.dispatchEvent(new Event('online'));
    });
    await flushAnnouncements();
    expect(h.page.getByText(phoneCopy['conn.reconnecting'])).toBeInTheDocument();
    // The same element, updated in place.
    expect(h.container.querySelector('[data-part="banner"][data-tone="offline"]')).toBe(banner);
    await h.connect();
    await flushAnnouncements();
    expect(h.page.queryByText(phoneCopy['conn.reconnecting'])).not.toBeInTheDocument();
    // Only "Back online." (no banner of its own) goes to the polite region.
    expect(rec.texts()).toEqual([phoneCopy['a11y.back_online']]);
    expect(rec.log.every((x) => x.priority === 'polite')).toBe(true);
    // The menu stayed on screen throughout, and the reconnect sent a new hello (fresh snapshot).
    expect(screen.getByRole('link', { name: /Latte/ })).toBeInTheDocument();
    expect(h.sent('hello')).toHaveLength(2);
  });

  it('close code 4000 (dev drop) is a normal drop: offline, then a reconnect after reconnectDelay', async () => {
    const h = setup();
    await h.connect();
    await h.drop(4000);
    // Exact reconnectDelay timing is covered in SyncClient.test.ts.
    await h.tick(10);
    expect(h.sockets).toHaveLength(2);
    await h.connect();
    expect(h.page.queryByText(/You're offline/)).not.toBeInTheDocument();
  });

  it('P0-6 server unreachable: three failed reconnects with a network show the server message', async () => {
    // Retries are due 10 s apart (full jitter), not at once: after the third failure the next retry
    // can't fire during the assertion, however busy the machine (the clock follows real time).
    const h = setup({ random: () => 1 });
    await h.connect();
    await h.drop(1006);
    for (let i = 0; i < 3; i++) {
      await h.tick(40_000);
      await h.drop(4001); // refused before any snapshot (dev "refuse reconnects")
    }
    expect(h.page.getByText(phoneCopy['conn.server_unreachable'])).toBeInTheDocument();
  });
});

describe('P7 Your orders', () => {
  it('P7-5: no panel without saved orders', async () => {
    const h = setup();
    await h.connect();
    expect(screen.queryByRole('heading', { name: phoneCopy['orders.heading_one'] })).toBeNull();
  });

  it('P7-1 one order: "Your order", the live status and "View order {n}"', async () => {
    const o = order42();
    const h = setup({ saved: [o] });
    await h.connect({ orders: [view(o)] });
    expect(h.last('hello').orders).toEqual([{ orderId: o.id, token: expect.any(String) }]);
    expect(
      screen.getByRole('heading', { level: 2, name: phoneCopy['orders.heading_one'] }),
    ).toBeInTheDocument();
    const link = screen.getByRole('link', { name: phoneText('orders.view.a11y', { n: 42 }) });
    expect(link).toHaveAttribute('href', `/order/${o.id}`);
    expect(link).toHaveTextContent('Received');
    const made = barista(o, 'start_making');
    await h.update(made.order, made.events);
    expect(link).toHaveTextContent('Being made');
  });

  it('P7-4 an order that is Ready: the status label "Ready" in the panel, with "View order"', async () => {
    const o = order42();
    const made = barista(o, 'start_making');
    const ready = barista(made.order, 'mark_ready', 2000);
    const h = setup({ saved: [o] });
    await h.connect({ orders: [view(ready.order)] });
    const link = screen.getByRole('link', { name: phoneText('orders.view.a11y', { n: 42 }) });
    expect(link).toHaveTextContent('Ready');
    expect(link).toHaveAttribute('href', `/order/${o.id}`);
    expect(screen.getByText(phoneCopy['orders.view'])).toBeInTheDocument();
  });

  it('P7-2 several orders: open first, then "Earlier today"; P7-3 / P6-11b swap flag with "Choose within {m} min"; P7-6 offline', async () => {
    const a = order42();
    const b = { ...order42(), id: 'order-2', orderNumber: 43 };
    const cancelled = customer(b, { type: 'cancel' }).order;
    const u = unavailable(a, { kind: 'menu_item', menuItemId: 'latte' }, 0);
    const h = setup({ saved: [a, b] });
    await h.connect({ orders: [view(u.order), view(cancelled)] });
    expect(
      screen.getByRole('heading', { level: 2, name: phoneCopy['orders.heading_many'] }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 3, name: phoneCopy['orders.earlier'] }),
    ).toBeInTheDocument();
    const links = screen.getAllByRole('link', { name: /^View order/ });
    expect(links.map((l) => l.getAttribute('href'))).toEqual(['/order/order-1', '/order/order-2']);
    expect(links[0]).toHaveTextContent(phoneCopy['flag.swap_or_refund_needed']);
    expect(links[0]).toHaveTextContent(phoneText('countdown.summary', { m: 5 }));
    expect(links[1]).toHaveTextContent('Canceled');
    // A list inside the card (components.md §6): rows flush with the card's content edge.
    for (const list of h.container.querySelectorAll('ul[data-in-card]'))
      expect(list.querySelector('a')).toHaveClass('px-0');
    expect(h.container.querySelectorAll('ul[data-in-card]')).toHaveLength(2);
    await h.drop(4000);
    expect(h.container).toHaveTextContent(
      phoneText('detail.last_updated', { time: clockText('10:00') }),
    );
  });

  it('P7-7: an order the server no longer knows is quietly removed', async () => {
    const o = order42();
    const h = setup({ saved: [o] });
    await h.connect({ orders: [] });
    expect(screen.queryByRole('heading', { name: phoneCopy['orders.heading_one'] })).toBeNull();
    expect(localStorage.getItem('kirks.phone.orders.v1')).toBe('[]');
  });
});
