/**
 * Pure helpers over the live menu for P1, P2, P3, P5 and P6-S. Every price comes from the menu
 * the server sent (never stored), so a basket shows today's prices and availability.
 */
import {
  cartLineProblem,
  findMenuItem,
  firstUnavailable,
  resolveOptions,
  type CartLineProblem,
  type Menu,
  type MenuItem,
  type OptionGroup,
  type OrderItem,
  type Cents,
} from '@levelbrew/orders';
import type { BasketLine } from './saved.ts';

export interface LineView {
  line: BasketLine;
  item: MenuItem | undefined;
  name: string;
  /** Option names in menu order. */
  options: string[];
  unitPrice: Cents;
  total: Cents;
  /**
   * What makes this line unavailable now (P3-4), if anything: a menu item or option still on
   * the menu and marked unavailable. Its name is shown in the option line ("{option} isn't
   * available right now.") only for an option.
   */
  unavailable: { kind: 'menu_item' | 'option'; name: string } | null;
  /**
   * The shared menu check (`cartLineProblem`, the server's checkout `invalid` check): the line
   * no longer matches the menu (P3-4 since 2026-12-07c, P3-11). `unknown_menu_item`: the menu
   * item itself is gone, so only "Remove" is offered.
   */
  mismatch: CartLineProblem | null;
}

export function lineView(menu: Menu, line: BasketLine): LineView {
  const item = findMenuItem(menu, line.menuItemId);
  const resolved = resolveOptions(menu, line.menuItemId, line.optionIds);
  const mismatch = cartLineProblem(menu, line);
  const options = resolved.ok ? resolved.options.map((o) => o.name) : (line.shown?.options ?? []);
  const unitPrice = resolved.ok
    ? resolved.unitPrice
    : (line.shown?.unitPrice ?? item?.basePrice ?? 0);
  const unavailable = item ? firstUnavailable(menu, line.menuItemId, line.optionIds) : null;
  return {
    line,
    item,
    name: item?.name ?? line.shown?.name ?? '',
    options,
    unitPrice,
    total: unitPrice * line.quantity,
    unavailable,
    mismatch,
  };
}

/** P3-4 / P3-11: the line is marked "Unavailable" (unavailable now, or no longer on the menu). */
export const lineMarked = (v: LineView): boolean => !!v.unavailable || !!v.mismatch;

/** The row's snapshot for `BasketLine.shown`, from the live menu. */
export function lineShown(
  menu: Menu,
  line: Pick<BasketLine, 'menuItemId' | 'optionIds'>,
): BasketLine['shown'] {
  const item = findMenuItem(menu, line.menuItemId);
  const resolved = resolveOptions(menu, line.menuItemId, line.optionIds);
  if (!item || !resolved.ok) return undefined;
  return {
    name: item.name,
    options: resolved.options.map((o) => o.name),
    unitPrice: resolved.unitPrice,
  };
}

export const basketTotal = (views: LineView[]): Cents => views.reduce((s, v) => s + v.total, 0);

export const optionAvailable = (menu: Menu, optionId: string): boolean =>
  menu.options[optionId]?.available ?? false;

/** Groups whose every option is unavailable (P2-4). Only single-choice groups block adding. */
export function emptySingleGroup(menu: Menu, item: MenuItem): OptionGroup | undefined {
  return item.optionGroups.find(
    (g) => g.kind === 'single' && g.choices.every((c) => !optionAvailable(menu, c.optionId)),
  );
}

/** Default choices for P2-1: each single group's default, or the first available if it isn't (U9). */
export function defaultChoices(menu: Menu, item: MenuItem): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const g of item.optionGroups) {
    if (g.kind === 'multiple') {
      out[g.id] = [];
      continue;
    }
    const preferred = g.defaultOptionId ?? g.choices[0]?.optionId ?? null;
    const pick =
      preferred && optionAvailable(menu, preferred)
        ? preferred
        : (g.choices.find((c) => optionAvailable(menu, c.optionId))?.optionId ?? preferred);
    out[g.id] = pick ? [pick] : [];
  }
  return out;
}

/** Choices from a basket line's option ids (P2-6 edit, P3-4 "Change" with the bad option cleared). */
export function choicesFromLine(
  menu: Menu,
  item: MenuItem,
  optionIds: string[],
  clearUnavailable: boolean,
): Record<string, string[]> {
  const out = defaultChoices(menu, item);
  for (const g of item.optionGroups) {
    const picked = g.choices
      .map((c) => c.optionId)
      .filter((id) => optionIds.includes(id))
      .filter((id) => !clearUnavailable || optionAvailable(menu, id));
    if (g.kind === 'multiple') out[g.id] = picked;
    else if (picked[0]) out[g.id] = [picked[0]];
  }
  return out;
}

export const flatten = (choices: Record<string, string[]>): string[] =>
  Object.values(choices).flat();

export function unitPriceOf(item: MenuItem, choices: Record<string, string[]>): Cents {
  let price = item.basePrice;
  for (const g of item.optionGroups) {
    for (const c of g.choices) if (choices[g.id]?.includes(c.optionId)) price += c.price;
  }
  return price;
}

/**
 * Swap mode (P2-8): would choosing this option (replacing the group's choice for a single group,
 * adding it for a multiple group) push the unit price above what was paid?
 */
export function costsMore(
  item: MenuItem,
  choices: Record<string, string[]>,
  group: OptionGroup,
  optionId: string,
  paid: Cents,
): boolean {
  const next = { ...choices };
  next[group.id] = group.kind === 'single' ? [optionId] : [...(choices[group.id] ?? []), optionId];
  if (group.kind === 'multiple' && choices[group.id]?.includes(optionId)) return false;
  return unitPriceOf(item, next) > paid;
}

/** Lowest unit price with available options only (null if a single group has nothing available). */
export function lowestAvailablePrice(menu: Menu, item: MenuItem): Cents | null {
  let price = item.basePrice;
  for (const g of item.optionGroups) {
    if (g.kind !== 'single') continue;
    const prices = g.choices.filter((c) => optionAvailable(menu, c.optionId)).map((c) => c.price);
    if (!prices.length) return null;
    price += Math.min(...prices);
  }
  return price;
}

/** P6-S1: available menu items whose lowest unit price is no more than the unit price paid. */
export function swapCandidates(menu: Menu, orderItem: OrderItem): MenuItem[] {
  return menu.items.filter((i) => {
    if (!i.available) return false;
    const low = lowestAvailablePrice(menu, i);
    return low !== null && low <= orderItem.unitPricePaid;
  });
}

/** Swap mode defaults: the normal defaults, moved to the cheapest available option if over the price. */
export function swapDefaultChoices(
  menu: Menu,
  item: MenuItem,
  paid: Cents,
): Record<string, string[]> {
  const out = defaultChoices(menu, item);
  if (unitPriceOf(item, out) <= paid) return out;
  for (const g of item.optionGroups) {
    if (g.kind !== 'single') continue;
    const cheapest = [...g.choices]
      .filter((c) => optionAvailable(menu, c.optionId))
      .sort((a, b) => a.price - b.price)[0];
    if (cheapest) out[g.id] = [cheapest.optionId];
  }
  return out;
}
