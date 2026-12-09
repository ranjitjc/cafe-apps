/**
 * P2 Item options (add and edit modes), P3 Your basket and P4 Pickup time (phone flow §4.3 to
 * §4.5), with live availability (B8, B9) from the scripted server.
 */
import { expectNoAxeViolations } from '@kirks/design-system/test-utils';
import { orderingState, phoneCopy, phoneText } from '@kirks/orders';
import { testConfig } from '@kirks/orders/test-fixtures';
import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import {
  CROISSANT,
  LATTE_OAT,
  at,
  clock,
  clockText,
  flushAnnouncements,
  menuWith,
  recordAnnouncements,
  seedBasket,
  seedPickup,
  setup,
  user,
} from '../test/harness.tsx';

const basketLines = () =>
  (
    JSON.parse(localStorage.getItem('kirks.phone.basket.v1') ?? '{"lines":[]}') as {
      lines: { menuItemId: string; optionIds: string[]; quantity: number }[];
    }
  ).lines;

describe('P2 Item options', () => {
  it('P2-1: heading, defaults chosen, quantity 1, price updates; title "{menu item} · Kirk\'s Cafe"; back names its target', async () => {
    const h = setup({ path: '/item/latte' });
    await h.connect();
    expect(screen.getByRole('heading', { level: 1, name: 'Latte' })).toBeInTheDocument();
    expect(document.title).toBe("Latte · Kirk's Cafe");
    expect(screen.getByRole('radio', { name: /Regular/ })).toBeChecked();
    expect(screen.getByRole('radio', { name: /Whole milk/ })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: /Extra shot/ })).not.toBeChecked();
    expect(screen.getByRole('link', { name: phoneCopy['common.back.to_menu'] })).toHaveTextContent(
      phoneCopy['common.back'],
    );
    expect(screen.getByText('$3.40')).toBeInTheDocument();
    await user().click(screen.getByRole('radio', { name: /Oat milk/ }));
    expect(screen.getByText('$3.80')).toBeInTheDocument();
    await expectNoAxeViolations(document.body);
  });

  it('P2-5: quantity limits are blocked with their reason; the value is announced', async () => {
    const h = setup({ path: '/item/tea' });
    await h.connect();
    const dec = screen.getByRole('button', { name: phoneCopy['item.decrease'] });
    const inc = screen.getByRole('button', { name: phoneCopy['item.increase'] });
    expect(dec).toHaveAttribute('aria-disabled', 'true');
    expect(dec).toHaveAccessibleDescription(phoneCopy['blocked.qty_min']);
    const rec = recordAnnouncements();
    const u = user();
    for (let i = 0; i < 9; i++) await u.click(inc);
    await flushAnnouncements();
    expect(inc).toHaveAttribute('aria-disabled', 'true');
    expect(inc).toHaveAccessibleDescription(phoneCopy['blocked.qty_max']);
    expect(rec.texts()).toContain(phoneText('item.quantity_announce', { quantity: 10 }));
    await u.click(inc); // does nothing
    expect(screen.getByText('$25.00')).toBeInTheDocument();
  });

  it('P2-2 / P2-3: an option goes unavailable while open; the chosen default moves with a message', async () => {
    const h = setup({ path: '/item/latte' });
    await h.connect();
    const rec = recordAnnouncements();
    await h.menuUpdate(
      menuWith((m) => {
        m.options.whole!.available = false;
      }),
    );
    await flushAnnouncements();
    const moved = phoneText('item.option_moved', {
      'unavailable option': 'Whole milk',
      'new option': '2% milk',
    });
    // Polite, by its own role="status" banner (DS §9; previews P2-3), never also the region.
    const banner = h.page.getByText(moved).closest('[data-part="banner"]');
    expect(banner).toHaveAttribute('role', 'status');
    expect(banner).not.toHaveAttribute('tabindex');
    expect(rec.texts()).not.toContain(moved);
    expect(screen.getByRole('radio', { name: /2% milk/ })).toBeChecked();
    const whole = screen.getByRole('radio', {
      name: phoneText('item.option_unavailable_name', { option: 'Whole milk' }),
    });
    expect(whole).not.toBeChecked();
  });

  it('P2-4: a group with nothing available blocks "Add to cart" with its reason', async () => {
    const h = setup({ path: '/item/latte' });
    await h.connect({
      menu: menuWith((m) => {
        for (const id of ['whole', 'semi', 'oat', 'soya']) m.options[id]!.available = false;
      }),
    });
    const add = screen.getByRole('button', { name: phoneCopy['item.add'] });
    expect(add).toHaveAttribute('aria-disabled', 'true');
    expect(add).toHaveAccessibleDescription(
      phoneText('item.group_none', { 'option group': 'milk' }),
    );
    await user().click(add);
    expect(basketLines()).toEqual([]);
  });

  it('P2-7: the menu item goes unavailable while open: message, "Add to cart" blocked, "Back to menu"', async () => {
    const h = setup({ path: '/item/latte' });
    await h.connect();
    const rec = recordAnnouncements();
    await h.menuUpdate(
      menuWith((m) => {
        m.items[0]!.available = false;
      }),
    );
    await flushAnnouncements();
    const text = phoneText('item.now_unavailable', { 'menu item': 'Latte' });
    // Polite, by its own role="status" banner (DS §9; previews P2-7), never also the region.
    expect(h.page.getByText(text).closest('[data-part="banner"]')).toHaveAttribute(
      'role',
      'status',
    );
    expect(rec.texts()).not.toContain(text);
    expect(screen.getByRole('button', { name: phoneCopy['item.add'] })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    // The visible "Back to menu" action (the header's "Back" shares the accessible name, F1).
    const backToMenu = screen
      .getAllByRole('link', { name: phoneCopy['common.back_to_menu'] })
      .filter((l) => l.textContent === phoneCopy['common.back_to_menu']);
    expect(backToMenu).toHaveLength(1);
    expect(backToMenu[0]).toHaveAttribute('href', '/');
  });

  it('P2-6 edit: "Update item" with the line\'s choices and the edit-mode minimum reason; back to the cart', async () => {
    seedBasket([LATTE_OAT]);
    const h = setup({ path: '/basket/line-1/edit' });
    await h.connect();
    expect(screen.getByRole('radio', { name: /Oat milk/ })).toBeChecked();
    expect(
      screen.getByRole('link', { name: phoneCopy['common.back.to_basket'] }),
    ).toBeInTheDocument();
    const u = user();
    const dec = screen.getByRole('button', { name: phoneCopy['item.decrease'] });
    await u.click(dec);
    expect(dec).toHaveAccessibleDescription(phoneCopy['blocked.qty_min_edit']);
    await u.click(screen.getByRole('radio', { name: /Large/ }));
    await u.click(screen.getByRole('button', { name: phoneCopy['item.update'] }));
    expect(
      screen.getByRole('heading', { level: 1, name: phoneCopy['basket.heading'] }),
    ).toBeInTheDocument();
    expect(basketLines()).toEqual([
      {
        id: 'line-1',
        menuItemId: 'latte',
        optionIds: ['large', 'oat'],
        quantity: 1,
        // What the row showed, for P3-11 if the menu later can't price it.
        shown: { name: 'Latte', options: ['Large', 'Oat milk'], unitPrice: 430 },
      },
    ]);
  });

  it('adding the same item and options again joins the existing line', async () => {
    seedBasket([{ menuItemId: 'tea', optionIds: [], quantity: 2 }]);
    const h = setup({ path: '/item/tea' });
    await h.connect();
    await user().click(screen.getByRole('button', { name: phoneCopy['item.add'] }));
    expect(basketLines()).toEqual([expect.objectContaining({ menuItemId: 'tea', quantity: 3 })]);
  });
});

describe('P3 Your cart', () => {
  it('P3-1: items with options in menu order, prices, named "Change" and "Remove", the total', async () => {
    seedBasket([LATTE_OAT, CROISSANT]);
    const h = setup({ path: '/basket' });
    await h.connect();
    expect(document.title).toBe("Your cart · Kirk's Cafe");
    expect(h.page.getByText('2 x Latte')).toBeInTheDocument();
    expect(h.page.getByText('Regular, Oat milk')).toBeInTheDocument();
    expect(h.page.getByText('$7.60')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Change Latte' })).toHaveAttribute(
      'href',
      '/basket/line-1/edit',
    );
    expect(screen.getByRole('button', { name: 'Remove Almond croissant' })).toBeInTheDocument();
    expect(h.page.getByText(phoneText('detail.total', { amount: '$10.80' }))).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: phoneCopy['common.back.to_menu'] }),
    ).toBeInTheDocument();
    await expectNoAxeViolations(document.body);
  });

  it('F7: a cart saved under another day than the phone clock, no snapshot yet (server unreachable): never "empty"; the day check starts once the server answers', async () => {
    localStorage.setItem(
      'kirks.phone.basket.v1',
      JSON.stringify({
        businessDay: '2026-12-04',
        lines: [{ id: 'line-1', ...LATTE_OAT }],
      }),
    );
    const h = setup({ path: '/basket' });
    await h.drop(1006);
    expect(h.page.queryByText(phoneCopy['basket.empty_title'])).toBeNull();
    expect(
      screen.getByRole('heading', { level: 1, name: phoneCopy['basket.heading'] }),
    ).toBeInTheDocument();
    // Once the server answers, the cafe's day is known and the cart is read by it (the cart is
    // for another day, so it is the empty cart: the day ended, flow F42).
    await h.tick(1000);
    await h.connect();
    expect(h.page.getByText(phoneCopy['basket.empty_title'])).toBeInTheDocument();
  });

  it('P3-2 removed (polite, focus to the next row) and P3-3 empty', async () => {
    seedBasket([LATTE_OAT, CROISSANT]);
    const h = setup({ path: '/basket' });
    await h.connect();
    const rec = recordAnnouncements();
    const u = user();
    await u.click(screen.getByRole('button', { name: 'Remove Latte' }));
    await flushAnnouncements();
    expect(rec.log).toContainEqual({
      priority: 'polite',
      text: phoneText('basket.removed', { 'menu item': 'Latte' }),
    });
    expect(document.activeElement).toHaveAccessibleName('Change Almond croissant');
    await u.click(screen.getByRole('button', { name: 'Remove Almond croissant' }));
    await h.tick(50);
    expect(h.page.getByText(phoneCopy['basket.empty_title'])).toBeInTheDocument();
    expect(h.page.getByText(phoneCopy['basket.empty_body'])).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: phoneCopy['basket.continue'] })).toBeNull();
    expect(
      screen
        .getAllByRole('link', { name: phoneCopy['common.back_to_menu'] })
        .some((l) => l.textContent === phoneCopy['common.back_to_menu']),
    ).toBe(true);
    expect(document.activeElement).toHaveAccessibleName(phoneCopy['basket.heading']);
  });

  it('P3-4 / P3-5: an option in a line goes unavailable and back; "Choose pickup time" blocked meanwhile', async () => {
    seedBasket([LATTE_OAT, CROISSANT]);
    const h = setup({ path: '/basket' });
    await h.connect();
    const rec = recordAnnouncements();
    await h.menuUpdate(
      menuWith((m) => {
        m.options.oat!.available = false;
      }),
    );
    await flushAnnouncements();
    const row = h.page.getByText('2 x Latte').closest('[data-part="item-row"]') as HTMLElement;
    expect(within(row).getByText(phoneCopy['item.unavailable'])).toBeInTheDocument();
    expect(
      within(row).getByText(phoneText('basket.option_unavailable', { option: 'Oat milk' })),
    ).toBeInTheDocument();
    const go = screen.getByRole('button', { name: phoneCopy['basket.continue'] });
    expect(go).toHaveAttribute('aria-disabled', 'true');
    expect(go).toHaveAccessibleDescription(phoneCopy['blocked.basket_unavailable']);
    expect(rec.log).toContainEqual({
      priority: 'polite',
      text: phoneText('a11y.basket_unavailable', { 'menu item': 'Latte' }),
    });
    await h.menuUpdate(menuWith(() => {}));
    expect(go).not.toHaveAttribute('aria-disabled');
    expect(within(row).queryByText(phoneCopy['item.unavailable'])).toBeNull();
  });

  it('"Change" on an unavailable line opens P2 with the unavailable option cleared', async () => {
    seedBasket([LATTE_OAT]);
    const h = setup({ path: '/basket' });
    await h.connect({
      menu: menuWith((m) => {
        m.options.oat!.available = false;
      }),
    });
    await user().click(screen.getByRole('link', { name: 'Change Latte' }));
    expect(screen.getByRole('radio', { name: /Whole milk/ })).toBeChecked();
  });
});

describe('P4 Pickup time', () => {
  it('P4-1 ASAP by default; title "Pickup time"; the heading is the group legend; Continue goes to P5', async () => {
    seedBasket([CROISSANT]);
    const h = setup({ path: '/pickup' });
    await h.connect();
    expect(document.title).toBe("Pickup time · Kirk's Cafe");
    expect(
      screen.getByRole('heading', { level: 1, name: phoneCopy['pickup.heading'] }),
    ).toBeInTheDocument();
    expect(screen.getByRole('group', { name: phoneCopy['pickup.heading'] })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: phoneCopy['detail.asap'] })).toBeChecked();
    await user().click(screen.getByRole('button', { name: phoneCopy['pickup.continue'] }));
    expect(
      screen.getByRole('heading', { level: 1, name: phoneCopy['pay.heading'] }),
    ).toBeInTheDocument();
    expect(document.title).toBe("Check and pay · Kirk's Cafe");
  });

  it('P4-2 times in 15-minute steps; P4-3 "Choose a pickup time." with focus on the list', async () => {
    seedBasket([CROISSANT]);
    const h = setup({ path: '/pickup' });
    await h.connect();
    const u = user();
    await u.click(screen.getByRole('radio', { name: phoneCopy['detail.later_today'] }));
    const select = screen.getByRole('combobox', { name: phoneCopy['pickup.time_label'] });
    const labels = within(select)
      .getAllByRole('option')
      .map((o) => o.textContent)
      .filter(Boolean);
    // 12-hour en-US, U+202F before AM/PM, no leading zero (contract §3, rev 5).
    expect(labels[0]).toBe(clock('10:15'));
    expect(labels[0]).toBe('10:15\u202FAM');
    expect(labels[1]).toBe(clock('10:30'));
    expect(labels[labels.length - 1]).toBe('4:30\u202FPM');
    await u.click(screen.getByRole('button', { name: phoneCopy['pickup.continue'] }));
    await h.tick(50);
    expect(select).toHaveAccessibleDescription(phoneCopy['pickup.choose']);
    expect(document.activeElement).toBe(select);
    await u.selectOptions(select, at('11:00'));
    await u.click(screen.getByRole('button', { name: phoneCopy['pickup.continue'] }));
    expect(
      screen.getByRole('heading', { level: 1, name: phoneCopy['pay.heading'] }),
    ).toBeInTheDocument();
    expect(h.container).toHaveTextContent(
      phoneText('detail.pickup_at', { time: clockText('11:00') }),
    );
  });

  it('P4-4: no later times left: "Later today" blocked with its reason', async () => {
    seedBasket([CROISSANT]);
    const h = setup({ path: '/pickup' });
    await h.connect({ serverTime: at('16:20') });
    const later = screen.getByRole('radio', { name: phoneCopy['detail.later_today'] });
    expect(later).toHaveAccessibleDescription(phoneCopy['blocked.pickup_none_left']);
    await user().click(later);
    expect(screen.getByRole('radio', { name: phoneCopy['detail.asap'] })).toBeChecked();
  });

  it('P4-5: a saved time that has passed is cleared on return, with the message', async () => {
    seedBasket([CROISSANT]);
    seedPickup({ kind: 'later', time: at('10:05') });
    const h = setup({ path: '/pickup' });
    await h.connect();
    const select = screen.getByRole('combobox', { name: phoneCopy['pickup.time_label'] });
    expect(select).toHaveAccessibleDescription(
      phoneText('pickup.no_longer_valid', { time: clock('10:05') }),
    );
    expect(select).toHaveValue('');
  });

  it('P4-7 closed: ASAP stays chosen, "Later today" is described by the closed banner, Continue still works', async () => {
    seedBasket([CROISSANT]);
    const h = setup({ path: '/pickup' });
    await h.connect({ ordering: orderingState(new Date(at('16:45')), testConfig, false) });
    const closed = phoneText('ordering.closed', { time: clock('07:30') });
    expect(h.container).toHaveTextContent(
      phoneText('ordering.closed', { time: clockText('07:30') }),
    );
    const later = screen.getByRole('radio', { name: phoneCopy['detail.later_today'] });
    expect(later).toHaveAccessibleDescription(closed);
    expect(screen.getByRole('radio', { name: phoneCopy['detail.asap'] })).toBeChecked();
    await user().click(screen.getByRole('button', { name: phoneCopy['pickup.continue'] }));
    expect(
      screen.getByRole('heading', { level: 1, name: phoneCopy['pay.heading'] }),
    ).toBeInTheDocument();
  });
});
