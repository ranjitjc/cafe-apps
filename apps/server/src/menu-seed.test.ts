import { describe, expect, it } from 'vitest';
import { fromPrice } from '@levelbrew/orders';
import { testMenu } from '@levelbrew/orders/test-fixtures';
import { loadMenuSeed } from './menu-seed.ts';

describe('menu seed (seed/menu.json)', () => {
  const seed = loadMenuSeed();

  it('lists the menu items of the designs (p1-menu.html), in order, with their prices', () => {
    expect(seed.items.map((i) => [i.section, i.name, fromPrice(i)])).toEqual([
      ['Coffee', 'Latte', 340],
      ['Coffee', 'Flat white', 330],
      ['Coffee', 'Cappuccino', 340],
      ['Coffee', 'Americano', 290],
      ['Coffee', 'Iced caramel oat-milk macchiato with cold foam', 460],
      ['Tea and more', 'English breakfast tea', 250],
      ['Tea and more', 'Hot chocolate', 320],
      ['Food', 'Almond croissant', 320],
      ['Food', 'Grilled ham and cheese', 550],
      ['Food', 'Banana bread', 300],
    ]);
    expect(seed.items.every((i) => i.available)).toBe(true);
  });

  it('uses the US display names (phone flow 2.1, 2026-12-07b); ids unchanged', () => {
    expect(seed.items.find((i) => i.id === 'toastie')!.name).toBe('Grilled ham and cheese');
    expect(seed.options.semi!.name).toBe('2% milk');
    expect(seed.options.soya!.name).toBe('Soy milk');
    expect(Object.values(seed.options).map((o) => o.name)).toEqual([
      'Regular',
      'Large',
      'Whole milk',
      '2% milk',
      'Oat milk',
      'Soy milk',
      'Extra shot',
      'Vanilla syrup',
    ]);
  });

  it('keeps every test-fixture item and option exactly, so tests and the server agree', () => {
    const fixture = testMenu();
    for (const item of fixture.items)
      expect(seed.items.find((i) => i.id === item.id)).toEqual(item);
    expect(seed.options).toEqual(fixture.options);
  });
});
