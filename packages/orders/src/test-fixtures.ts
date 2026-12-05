/**
 * Test fixtures: a small menu with the items and options shown in the designs
 * (docs/ui/order-ahead-phone/p1-menu.html, p2-item-options.html) and an order factory.
 * Used by this package's tests; exported for the server and app tests too.
 */
import { makeConfig, type OrdersConfig } from './config.ts';
import { createOrder, type CheckoutRequest } from './checkout.ts';
import type { MachineContext } from './machine.ts';
import type { Menu } from './menu.ts';
import type { Order } from './types.ts';

export const testConfig: OrdersConfig = makeConfig({
  timeZone: 'UTC',
  openingHours: { open: '07:30', close: '17:00' },
});

/** 10:00 UTC on a business day: inside ordering hours. */
export const T0 = new Date('2026-12-05T10:00:00.000Z');

export const at = (offsetMs: number) => new Date(+T0 + offsetMs);
export const sec = (n: number) => n * 1000;
export const min = (n: number) => n * 60_000;

export function testMenu(): Menu {
  const sizes = {
    id: 'size',
    name: 'Size',
    kind: 'single' as const,
    choices: [
      { optionId: 'regular', price: 0 },
      { optionId: 'large', price: 50 },
    ],
    defaultOptionId: 'regular',
  };
  const milk = {
    id: 'milk',
    name: 'Milk',
    kind: 'single' as const,
    choices: [
      { optionId: 'whole', price: 0 },
      { optionId: 'semi', price: 0 },
      { optionId: 'oat', price: 40 },
      { optionId: 'soya', price: 40 },
    ],
    defaultOptionId: 'whole',
  };
  const extras = {
    id: 'extras',
    name: 'Extras',
    kind: 'multiple' as const,
    choices: [
      { optionId: 'extra_shot', price: 60 },
      { optionId: 'vanilla', price: 50 },
    ],
    defaultOptionId: null,
  };
  const coffee = (id: string, name: string, basePrice: number) => ({
    id,
    name,
    section: 'Coffee',
    basePrice,
    available: true,
    optionGroups: [sizes, milk, extras],
  });
  return {
    items: [
      coffee('latte', 'Latte', 340),
      coffee('flat_white', 'Flat white', 330),
      coffee('cappuccino', 'Cappuccino', 340),
      coffee('americano', 'Americano', 290),
      {
        id: 'tea',
        name: 'English breakfast tea',
        section: 'Tea and more',
        basePrice: 250,
        available: true,
        optionGroups: [],
      },
      {
        id: 'almond_croissant',
        name: 'Almond croissant',
        section: 'Food',
        basePrice: 320,
        available: true,
        optionGroups: [],
      },
      {
        id: 'banana_bread',
        name: 'Banana bread',
        section: 'Food',
        basePrice: 300,
        available: true,
        optionGroups: [],
      },
    ],
    options: {
      regular: { id: 'regular', name: 'Regular', available: true },
      large: { id: 'large', name: 'Large', available: true },
      whole: { id: 'whole', name: 'Whole milk', available: true },
      semi: { id: 'semi', name: 'Semi-skimmed milk', available: true },
      oat: { id: 'oat', name: 'Oat milk', available: true },
      soya: { id: 'soya', name: 'Soya milk', available: true },
      extra_shot: { id: 'extra_shot', name: 'Extra shot', available: true },
      vanilla: { id: 'vanilla', name: 'Vanilla syrup', available: true },
    },
  };
}

let counter = 0;
export const newId = () => `id-${++counter}`;

export function ctxAt(
  now: Date,
  config: OrdersConfig = testConfig,
): MachineContext & { menu: Menu } {
  return { now, config, newId, menu: testMenu() };
}

/**
 * A Received order placed at T0: by default 2 x Latte (Regular, Oat milk) at 380 each and
 * 1 x Almond croissant at 320, ASAP, no other active orders (ready by T0 + 10 min).
 */
export function receivedOrder(
  overrides: Partial<CheckoutRequest> = {},
  opts: { now?: Date; activeOrders?: number } = {},
): Order {
  const request: CheckoutRequest = {
    checkoutKey: 'key-1',
    customerFirstName: 'Sam',
    pickup: { kind: 'asap' },
    lines: [
      { menuItemId: 'latte', optionIds: ['regular', 'oat'], quantity: 2 },
      { menuItemId: 'almond_croissant', optionIds: [], quantity: 1 },
    ],
    ...overrides,
  };
  const menu = testMenu();
  const lines = request.lines.map((l) => {
    const item = menu.items.find((i) => i.id === l.menuItemId)!;
    const options = item.optionGroups.flatMap((g) =>
      g.choices
        .filter((c) => l.optionIds.includes(c.optionId))
        .map((c) => ({
          optionId: c.optionId,
          groupId: g.id,
          name: menu.options[c.optionId]!.name,
          price: c.price,
        })),
    );
    return {
      menuItemId: item.id,
      name: item.name,
      options,
      quantity: l.quantity,
      unitPrice: item.basePrice + options.reduce((s, o) => s + o.price, 0),
    };
  });
  return createOrder({
    id: 'order-1',
    orderNumber: 42,
    request,
    priced: { lines, total: lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0) },
    now: opts.now ?? T0,
    activeOrders: opts.activeOrders ?? 0,
    config: testConfig,
    itemId: (i) => `item-${i + 1}`,
  });
}
