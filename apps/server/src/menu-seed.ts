/**
 * The menu seed: apps/server/seed/menu.json, the menu items and options shown in the designs
 * (docs/ui/order-ahead-phone/p1-menu.html, p2-item-options.html). Used once, when the database
 * has no menu yet; after that the stored menu (with its availability) is the truth.
 */
import { readFileSync } from 'node:fs';
import { menuSchema, type Menu } from '@levelbrew/orders';

export const MENU_SEED_URL = new URL('../seed/menu.json', import.meta.url);

export function loadMenuSeed(path: string | URL = MENU_SEED_URL): Menu {
  return menuSchema.parse(JSON.parse(readFileSync(path, 'utf8'))) as Menu;
}
