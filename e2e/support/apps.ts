/**
 * Page helpers for the two real apps. Everything is found by role and accessible name, as the app
 * notes list them (docs/build/order-ahead-phone.md, order-ahead-tablet.md); no test ids, no CSS.
 */
import { expect, type Locator, type Page } from '@playwright/test';
import { MessageHold } from './hold.ts';

export interface CartLine {
  /** Menu item name as on the menu, for example "Latte". */
  item: string;
  /** Radio and checkbox labels to choose, for example "Oat milk", "Extra shot". */
  options?: string[];
  quantity?: number;
}

export interface PlaceOptions {
  name?: string;
  lines?: CartLine[];
  /** "ASAP" (default) or "Later today". */
  pickup?: 'ASAP' | 'Later today';
}

export class PhoneApp {
  /** Holds back order updates on demand (see hold.ts); installed by `open()`. */
  hold!: MessageHold;

  constructor(
    readonly page: Page,
    readonly url: string,
  ) {}

  async open(): Promise<void> {
    this.hold ??= await MessageHold.install(this.page);
    await this.page.goto(`${this.url}/?dev`);
    await expect(this.page.getByRole('heading', { name: 'Menu', level: 1 })).toBeVisible();
    await expect(this.devPanel).toContainText('Connection: online');
  }

  get devPanel(): Locator {
    return this.page.getByRole('complementary', { name: 'Developer tools' });
  }

  async dev(button: string): Promise<void> {
    await this.devPanel.getByRole('button', { name: button, exact: true }).click();
  }

  /** The order page's card, "Order N". */
  order(n: number): Locator {
    return this.page.getByRole('article', { name: `Order ${n}`, exact: true });
  }

  async addToCart(line: CartLine): Promise<void> {
    const { page } = this;
    await page.getByRole('link', { name: new RegExp(`^${line.item}( from|\\s+\\$)`) }).click();
    for (const option of line.options ?? []) {
      // The design system's radios and checkboxes are hidden inputs under a label.
      await page.getByRole('main').getByLabel(option, { exact: true }).check({ force: true });
    }
    for (let i = 1; i < (line.quantity ?? 1); i++) {
      await page.getByRole('button', { name: 'Increase quantity' }).click();
    }
    await page.getByRole('button', { name: 'Add to cart' }).click();
    await expect(page.getByRole('heading', { name: 'Menu', level: 1 })).toBeVisible();
  }

  /** Cart, pickup, pay: ends on the order page. Returns the order number. */
  async placeOrder(options: PlaceOptions = {}): Promise<number> {
    await this.goToCart(options.lines ?? [{ item: 'Latte', options: ['Oat milk'] }]);
    await this.chooseAndPay(options);
    return this.orderNumber();
  }

  async goToCart(lines: CartLine[]): Promise<void> {
    for (const line of lines) await this.addToCart(line);
    await this.page.getByRole('link', { name: 'Cart' }).click();
    await expect(this.page.getByRole('heading', { name: 'Your cart', level: 1 })).toBeVisible();
  }

  /** From the cart: pickup time, name, then the Pay button (clicked `taps` times in a row). */
  async chooseAndPay(options: PlaceOptions = {}, taps = 1): Promise<void> {
    const { page } = this;
    await page.getByRole('button', { name: 'Choose pickup time' }).click();
    await page
      .getByRole('radio', { name: options.pickup ?? 'ASAP', exact: true })
      .check({ force: true });
    await page.getByRole('button', { name: 'Continue' }).click();
    await page.getByRole('textbox', { name: 'Your first name' }).fill(options.name ?? 'Sam');
    const pay = page.getByRole('button', { name: 'Pay and place order' });
    for (let i = 0; i < taps; i++)
      await pay.click({ noWaitAfter: true, timeout: 2000 }).catch(() => {});
  }

  async orderNumber(): Promise<number> {
    const heading = this.page.getByRole('heading', { name: /^Order \d+$/, level: 1 });
    await expect(heading).toBeVisible();
    return Number((await heading.innerText()).replace('Order ', ''));
  }

  /** The status badge text on the order card is its own text node. */
  async expectStatus(n: number, status: string, message?: string): Promise<void> {
    const card = this.order(n);
    await expect(card.getByText(status, { exact: true })).toBeVisible();
    if (message) await expect(card.getByText(message, { exact: true })).toBeVisible();
  }
}

export class TabletApp {
  constructor(
    readonly page: Page,
    readonly url: string,
  ) {}

  /** Opens the app, taps Show orders (T0), and waits for the board. */
  async open(): Promise<void> {
    await this.page.goto(`${this.url}/?dev`);
    await this.page.getByRole('button', { name: 'Show orders' }).click();
    await expect(this.page.getByRole('heading', { name: 'Orders', level: 1 })).toBeVisible();
  }

  get devPanel(): Locator {
    return this.page.getByRole('complementary', { name: 'Dev tools' });
  }

  async dev(button: string): Promise<void> {
    const panel = this.devPanel;
    const target = panel.getByRole('button', { name: button, exact: true });
    if (!(await target.isVisible())) await panel.getByText('Dev tools', { exact: true }).click();
    await target.click();
  }

  group(name: 'Received' | 'Being made' | 'Ready'): Locator {
    return this.page.getByRole('region', { name, exact: true });
  }

  /** The order's card on the board. */
  card(n: number): Locator {
    return this.page.getByRole('article', { name: `Order ${n}`, exact: true });
  }

  /** The board card inside a group: proves which group the order is in. */
  cardIn(group: 'Received' | 'Being made' | 'Ready', n: number): Locator {
    return this.group(group).getByRole('article', { name: `Order ${n}`, exact: true });
  }

  action(label: string, n: number): Locator {
    return this.card(n).getByRole('button', { name: `${label}, Order ${n}` });
  }

  async tap(label: string, n: number): Promise<void> {
    await this.action(label, n).click();
  }

  /** The inline order message (role=alert) of a card. */
  message(n: number): Locator {
    return this.card(n).getByRole('alert');
  }

  /** T2 (order detail) from the board. */
  async openDetail(n: number): Promise<void> {
    await this.card(n)
      .getByRole('link', { name: `Order ${n}`, exact: true })
      .click();
    await expect(
      this.page.getByRole('heading', { level: 1, name: new RegExp(`^Order ${n},`) }),
    ).toBeVisible();
  }

  /** A button on T2 (the detail page's card is named "Order N, Name"). */
  detailAction(label: string, n: number): Locator {
    return this.page.getByRole('button', { name: `${label}, Order ${n}` });
  }

  async closeDetail(): Promise<void> {
    await this.page.getByRole('link', { name: 'Close', exact: true }).click();
    await expect(this.page.getByRole('heading', { name: 'Orders', level: 1 })).toBeVisible();
  }

  /** T3 from T2: marks the chosen item or option unavailable, through the dialog. */
  async markUnavailableFromDetail(item: string, choice: string): Promise<void> {
    await this.page.getByRole('button', { name: `Mark unavailable, ${item}` }).click();
    const dialog = this.page.getByRole('dialog', { name: "What can't you make?" });
    await dialog.getByText(choice, { exact: true }).click();
    await dialog.getByRole('button', { name: 'Mark unavailable', exact: true }).click();
    await expect(dialog).toBeHidden();
  }
}
