import type { ChosenOption, OrderItem, Pence } from './types.ts';

/**
 * The menu (glossary "menu"): menu items and their options. Availability is per menu item and
 * per single option; an option shared by several menu items (e.g. "Oat milk") is ONE option,
 * referenced by id from each item's option groups (contract §2.5, tablet flow §2.11).
 */
export interface MenuOption {
  id: string;
  name: string;
  available: boolean;
}

export interface OptionGroup {
  id: string;
  /** e.g. "Size", "Milk", "Extras". Lower-cased for "{option group}" copy. */
  name: string;
  /** single = radio group (exactly one), multiple = checkboxes (any number). */
  kind: 'single' | 'multiple';
  /** Option ids in menu order, with the price each adds per unit in this group. */
  choices: { optionId: string; price: Pence }[];
  /** Single-choice default (every group has one, phone CoS Q2). */
  defaultOptionId: string | null;
}

export interface MenuItem {
  id: string;
  name: string;
  /** Section heading on the phone menu, e.g. "Coffee". */
  section: string;
  basePrice: Pence;
  available: boolean;
  optionGroups: OptionGroup[];
}

export interface Menu {
  /** Menu items in menu order. */
  items: MenuItem[];
  /** Every option once, by id. */
  options: Record<string, MenuOption>;
}

export type UnavailableTarget =
  { kind: 'menu_item'; menuItemId: string } | { kind: 'option'; optionId: string };

export function findMenuItem(menu: Menu, id: string): MenuItem | undefined {
  return menu.items.find((i) => i.id === id);
}

export function targetName(menu: Menu, target: UnavailableTarget): string {
  return target.kind === 'menu_item'
    ? (findMenuItem(menu, target.menuItemId)?.name ?? target.menuItemId)
    : (menu.options[target.optionId]?.name ?? target.optionId);
}

export function isTargetAvailable(menu: Menu, target: UnavailableTarget): boolean {
  return target.kind === 'menu_item'
    ? (findMenuItem(menu, target.menuItemId)?.available ?? false)
    : (menu.options[target.optionId]?.available ?? false);
}

export function setTargetAvailability(
  menu: Menu,
  target: UnavailableTarget,
  available: boolean,
): Menu {
  if (target.kind === 'menu_item') {
    return {
      ...menu,
      items: menu.items.map((i) => (i.id === target.menuItemId ? { ...i, available } : i)),
    };
  }
  const option = menu.options[target.optionId];
  if (!option) return menu;
  return { ...menu, options: { ...menu.options, [target.optionId]: { ...option, available } } };
}

/** Number of unavailable entries (menu items plus options), for "Menu ({count} unavailable)". */
export function unavailableCount(menu: Menu): number {
  return (
    menu.items.filter((i) => !i.available).length +
    Object.values(menu.options).filter((o) => !o.available).length
  );
}

/** Does an order item match the target (it IS that menu item, or USES that option)? */
export function itemMatchesTarget(
  item: Pick<OrderItem, 'menuItemId' | 'options'>,
  target: UnavailableTarget,
): boolean {
  return target.kind === 'menu_item'
    ? item.menuItemId === target.menuItemId
    : item.options.some((o) => o.optionId === target.optionId);
}

export type ResolveResult =
  | { ok: true; options: ChosenOption[]; unitPrice: Pence }
  | { ok: false; problem: 'unknown_menu_item' | 'unknown_option' | 'invalid_choice' };

/**
 * Validate chosen options for a menu item (ignoring availability) and work out the unit price.
 * Options come back in menu order. Single-choice groups need exactly one choice.
 */
export function resolveOptions(menu: Menu, menuItemId: string, optionIds: string[]): ResolveResult {
  const item = findMenuItem(menu, menuItemId);
  if (!item) return { ok: false, problem: 'unknown_menu_item' };
  const wanted = new Set(optionIds);
  const options: ChosenOption[] = [];
  let unitPrice = item.basePrice;
  for (const group of item.optionGroups) {
    const picked = group.choices.filter((c) => wanted.has(c.optionId));
    if (group.kind === 'single' && picked.length !== 1)
      return { ok: false, problem: 'invalid_choice' };
    for (const c of picked) {
      const opt = menu.options[c.optionId];
      if (!opt) return { ok: false, problem: 'unknown_option' };
      options.push({ optionId: c.optionId, groupId: group.id, name: opt.name, price: c.price });
      unitPrice += c.price;
      wanted.delete(c.optionId);
    }
  }
  if (wanted.size > 0) return { ok: false, problem: 'unknown_option' };
  return { ok: true, options, unitPrice };
}

/** First unavailable thing about a menu item with these options, for R3 and basket labels. */
export function firstUnavailable(
  menu: Menu,
  menuItemId: string,
  optionIds: string[],
): { kind: 'menu_item'; name: string } | { kind: 'option'; name: string } | null {
  const item = findMenuItem(menu, menuItemId);
  if (!item) return null;
  if (!item.available) return { kind: 'menu_item', name: item.name };
  for (const group of item.optionGroups) {
    for (const c of group.choices) {
      if (!optionIds.includes(c.optionId)) continue;
      const opt = menu.options[c.optionId];
      if (opt && !opt.available) return { kind: 'option', name: opt.name };
    }
  }
  return null;
}

/** Lowest possible unit price, for "from {amount}" on the menu. */
export function fromPrice(item: MenuItem): Pence {
  let price = item.basePrice;
  for (const g of item.optionGroups) {
    if (g.kind === 'single') {
      const cheapest = Math.min(...g.choices.map((c) => c.price));
      if (Number.isFinite(cheapest)) price += cheapest;
    }
  }
  return price;
}

/** True when options can change the price ("from {amount}" shows only then, phone P1-2). */
export function hasPriceOptions(item: MenuItem): boolean {
  return item.optionGroups.some((g) => g.choices.some((c) => c.price !== 0));
}
