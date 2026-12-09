// Shared helpers for the cross-device sync checks (tests/qa/order-ahead/*.spec.ts).
// Written for QA from the contract and the apps' accessible names; independent of e2e/.
import { expect, type Browser, type Locator, type Page } from '@playwright/test';
import { PHONE_VIEWPORT, type Pair, type Stack } from '../lib/stack';

/** Narrow no-break space the apps put before AM/PM (contract section 3 `{time}` rule, build notes 11.1). */
export const NNBSP = ' ';
/** Matches one 12-hour time as written on screen: "10:00 AM" with a normal or narrow space. */
export const TIME_RE = '\\d{1,2}:\\d{2}[\\s\\u202F][AP]M';

/** Collapse all white space (including U+202F) to single normal spaces. */
export const norm = (s: string): string => s.replace(/[\s  ]+/g, ' ').trim();

export async function textOf(loc: Locator): Promise<string> {
  return norm(await loc.innerText());
}

export interface CartLine {
  item: string;
  options?: string[];
  quantity?: number;
}
export interface PlaceOptions {
  name?: string;
  lines?: CartLine[];
  pickup?: 'ASAP' | 'Later today';
  /** For "Later today": the label of the slot to pick (default: the first one offered). */
  slot?: string;
}

/** Opens the phone app on the menu. */
export async function openPhone(page: Page, stack: Stack, query = ''): Promise<void> {
  await page.goto(`${stack.phoneUrl}/${query}`);
  await expect(page.getByRole('heading', { name: 'Menu', level: 1 })).toBeVisible();
}

/** Opens the tablet app, taps "Show orders" and waits for the board. */
export async function openTablet(page: Page, stack: Stack): Promise<void> {
  await page.goto(stack.tabletUrl);
  await page.getByRole('button', { name: 'Show orders' }).click();
  await expect(page.getByRole('heading', { name: 'Orders', level: 1 })).toBeVisible();
}

/** A second (third, ...) phone in its own browser context, like another customer's device. */
export async function newPhone(browser: Browser): Promise<{ page: Page; close: () => Promise<void> }> {
  const ctx = await browser.newContext({
    viewport: PHONE_VIEWPORT,
    deviceScaleFactor: 2,
    hasTouch: true,
    timezoneId: 'Europe/London',
    locale: 'en-US',
  });
  const page = await ctx.newPage();
  return { page, close: () => ctx.close() };
}

export async function addToCart(page: Page, line: CartLine): Promise<void> {
  await page.getByRole('link', { name: new RegExp(`^${line.item}( from|\\s+\\$)`) }).click();
  for (const option of line.options ?? []) {
    await page.getByRole('main').getByLabel(option, { exact: true }).check({ force: true });
  }
  for (let i = 1; i < (line.quantity ?? 1); i++) {
    await page.getByRole('button', { name: 'Increase quantity' }).click();
  }
  await page.getByRole('button', { name: 'Add to cart' }).click();
  await expect(page.getByRole('heading', { name: 'Menu', level: 1 })).toBeVisible();
}

/** Menu, cart, pickup and name, up to (not including) the Pay tap. */
export async function fillCheckout(page: Page, o: PlaceOptions = {}): Promise<void> {
  for (const line of o.lines ?? [{ item: 'Latte', options: ['Oat milk'] }]) await addToCart(page, line);
  await page.getByRole('link', { name: 'Cart' }).click();
  await expect(page.getByRole('heading', { name: 'Your cart', level: 1 })).toBeVisible();
  await choosePickupAndName(page, o);
}

/** From the cart: pickup step, Continue, first name. */
export async function choosePickupAndName(page: Page, o: PlaceOptions = {}): Promise<void> {
  await page.getByRole('button', { name: 'Choose pickup time' }).click();
  if (o.pickup === 'Later today') {
    await page.getByRole('radio', { name: 'Later today', exact: true }).check({ force: true });
    const select = page.getByRole('combobox');
    const labels = await select.locator('option').allInnerTexts();
    const want = o.slot ? norm(o.slot) : undefined;
    const idx = want ? labels.findIndex((l) => norm(l) === want) : labels.findIndex((l) => /\d/.test(l));
    if (idx < 0) throw new Error(`No pickup slot ${want ?? '(first)'} among ${labels.join(', ')}`);
    await select.selectOption({ index: idx });
  } else {
    await page.getByRole('radio', { name: 'ASAP', exact: true }).check({ force: true });
  }
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('textbox', { name: 'Your first name' }).fill(o.name ?? 'Sam');
}

export async function placeOrder(page: Page, o: PlaceOptions = {}): Promise<number> {
  await fillCheckout(page, o);
  await page.getByRole('button', { name: 'Pay and place order' }).click();
  return phoneOrderNumber(page);
}

export async function phoneOrderNumber(page: Page): Promise<number> {
  const heading = page.getByRole('heading', { name: /^Order \d+$/, level: 1 });
  await expect(heading).toBeVisible();
  return Number((await heading.innerText()).replace('Order ', ''));
}

// ---- Locators ----------------------------------------------------------------------------

export const phoneCard = (page: Page, n: number): Locator =>
  page.getByRole('article', { name: `Order ${n}`, exact: true });
/** A card on the tablet board (the board's card is named "Order N"). */
export const tabletCard = (page: Page, n: number): Locator =>
  page.getByRole('article', { name: `Order ${n}`, exact: true });
/** The T2 detail page's card (named "Order N, Name"). */
export const tabletDetail = (page: Page, n: number): Locator =>
  page.getByRole('article', { name: new RegExp(`^Order ${n}, `) });
export const tabletGroup = (page: Page, name: 'Received' | 'Being made' | 'Ready' | 'Later today'): Locator =>
  page.getByRole('region', { name, exact: true });

export async function tabletTap(page: Page, label: string, n: number): Promise<void> {
  await page
    .getByRole('article', { name: new RegExp(`^Order ${n}(,|$)`) })
    .getByRole('button', { name: `${label}, Order ${n}` })
    .click();
}

export async function tabletOpenDetail(page: Page, n: number): Promise<void> {
  await tabletCard(page, n).getByRole('link', { name: `Order ${n}`, exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: new RegExp(`^Order ${n},`) })).toBeVisible();
}
export async function tabletCloseDetail(page: Page): Promise<void> {
  await page.getByRole('link', { name: 'Close', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Orders', level: 1 })).toBeVisible();
}

/** From the T2 detail page: mark an item (or one of its options) unavailable through the dialog. */
export async function tabletMarkUnavailable(page: Page, item: string, choice?: string): Promise<void> {
  await page.getByRole('button', { name: `Mark unavailable, ${item}` }).click();
  const dialog = page.getByRole('dialog', { name: "What can't you make?" });
  // an item with no options has no choice to make: the dialog only asks to confirm
  if (choice) await dialog.getByText(choice, { exact: true }).click();
  await dialog.getByRole('button', { name: 'Mark unavailable', exact: true }).click();
  await expect(dialog).toBeHidden();
}

export async function phoneCancelOrder(page: Page, n: number): Promise<void> {
  await phoneCard(page, n).getByRole('button', { name: 'Cancel order' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Cancel order' }).click();
}

// ---- What each app shows for an order -------------------------------------------------------

export interface OrderView {
  status: string | null;
  audience: string | null;
  /** The eight slots of the shared order-status component, by data-slot, as normalised text. */
  slots: Record<string, string>;
  /** Timestamps in the order shown, for example ["Placed 10:00 AM", "Ready 10:05 AM"]. */
  timestamps: string[];
  /** data-flag keys of the flag tags. */
  flags: string[];
  itemStates: string[];
  itemTexts: string[];
  money: string | null;
  /** The data-slot names in the order they appear in the markup. */
  slotOrder: string[];
  /** Everything on the card, normalised. */
  text: string;
}

/** components.md section 8: the slots of the full variant, in reading order. */
export const SLOT_ORDER = ['badge', 'reason', 'description', 'pickup', 'ready-by', 'flags', 'notices', 'timestamps'];

export async function viewOf(card: Locator): Promise<OrderView> {
  return card.evaluate((el) => {
    const n = (s: string) => s.replace(/[\s  ]+/g, ' ').trim();
    const os = el.querySelector('[data-part="order-status"]') as HTMLElement | null;
    const slots: Record<string, string> = {};
    os?.querySelectorAll('[data-slot]').forEach((s) => {
      slots[s.getAttribute('data-slot') ?? '?'] = n((s as HTMLElement).innerText);
    });
    const stamps = Array.from(os?.querySelectorAll('[data-slot="timestamps"] > span') ?? []).map((s) =>
      n((s as HTMLElement).innerText),
    );
    return {
      status: os?.getAttribute('data-status') ?? null,
      audience: os?.getAttribute('data-audience') ?? null,
      slots,
      slotOrder: Array.from(os?.querySelectorAll('[data-slot]') ?? []).map((s) => s.getAttribute('data-slot') ?? '?'),
      timestamps: stamps,
      flags: Array.from(el.querySelectorAll('[data-flag]')).map((f) => f.getAttribute('data-flag') ?? ''),
      itemStates: Array.from(el.querySelectorAll('[data-part="item-row"]')).map(
        (r) => r.getAttribute('data-item-state') ?? '',
      ),
      itemTexts: Array.from(el.querySelectorAll('[data-part="item-text"]')).map((r) =>
        n((r as HTMLElement).innerText),
      ),
      money: (() => {
        const m = el.querySelector('[data-part="money"]') as HTMLElement | null;
        return m ? n(m.innerText) : null;
      })(),
      text: n((el as HTMLElement).innerText),
    };
  });
}

export interface AgreeOptions {
  /** The tablet's card to compare (default: the board card for this order). */
  tabletLoc?: Locator;
  /** Also compare the payment lines (only the tablet's detail page shows them). */
  money?: boolean;
}

/**
 * The two apps agree on an order. Compared (contract section 3, components.md section 8): the status,
 * the status badge, the reason label (when audience wording is the same), the pickup line, the ready-by
 * line, the flags, the timestamps (the tablet adds "Started"), each item's state and text.
 * Returns both views so a spec can assert the exact wording each side shows.
 */
export async function expectAgree(
  phone: Page,
  tablet: Page,
  n: number,
  o: AgreeOptions = {},
): Promise<{ p: OrderView; t: OrderView }> {
  const pc = phoneCard(phone, n);
  const tc = o.tabletLoc ?? tabletCard(tablet, n);
  await expect
    .poll(
      async () => {
        const [p, t] = [await viewOf(pc), await viewOf(tc)];
        return diff(p, t, o);
      },
      { message: `phone and tablet disagree about order ${n}`, timeout: 10_000 },
    )
    .toEqual([]);
  return { p: await viewOf(pc), t: await viewOf(tc) };
}

function diff(p: OrderView, t: OrderView, o: AgreeOptions): string[] {
  const d: string[] = [];
  const cmp = (what: string, a: unknown, b: unknown) => {
    if (JSON.stringify(a) !== JSON.stringify(b)) d.push(`${what}: phone ${JSON.stringify(a)} vs tablet ${JSON.stringify(b)}`);
  };
  // components.md section 8: the same slots in the same reading order on both apps, and no "·" between timestamps
  const rank = (s: string) => SLOT_ORDER.indexOf(s);
  const inOrder = (o: string[]) => o.every((s, i) => rank(s) >= 0 && (i === 0 || rank(o[i - 1]!) < rank(s)));
  cmp('phone slot order is the design-system order', inOrder(p.slotOrder), true);
  cmp('tablet slot order is the design-system order', inOrder(t.slotOrder), true);
  cmp('no "·" in the timestamps', [p.slots['timestamps'], t.slots['timestamps']].some((s) => (s ?? '').includes('·')), false);
  cmp('status', p.status, t.status);
  cmp('badge', p.slots['badge'] ?? null, t.slots['badge'] ?? null);
  cmp('pickup', p.slots['pickup'] ?? null, t.slots['pickup'] ?? null);
  cmp('ready-by', p.slots['ready-by'] ?? null, t.slots['ready-by'] ?? null);
  // Pickup overdue is a flag on the tablet and only a reminder line (no flag label) on the phone
  // (contract section 3 "Flags", S3): specs assert it separately.
  cmp('flags', [...p.flags].sort(), t.flags.filter((f) => f !== 'pickup_overdue').sort());
  cmp(
    'timestamps',
    p.timestamps,
    t.timestamps.filter((s) => !s.startsWith('Started')),
  );
  cmp('item states', p.itemStates, t.itemStates);
  cmp('items', p.itemTexts, t.itemTexts);
  if (o.money) {
    cmp(
      'payment lines',
      (p.money ?? '').replace(/^Paid |^Partly refunded |^Refunded /, ''),
      (t.money ?? '').replace(/^Paid |^Partly refunded |^Refunded /, ''),
    );
    cmp('payment state', (p.money ?? '').split(' Total')[0], (t.money ?? '').split(' Total')[0]);
  }
  return d;
}

/** Waits until neither app shows the buttons for an action (nothing stale after a refusal). */
export async function expectNoPhoneButton(page: Page, n: number, name: string | RegExp): Promise<void> {
  await expect(phoneCard(page, n).getByRole('button', { name })).toHaveCount(0);
}

export async function pairPlaceAndOpen(pair: Pair, stack: Stack, o: PlaceOptions = {}): Promise<number> {
  await openTablet(pair.tablet, stack);
  await openPhone(pair.phone, stack);
  const n = await placeOrder(pair.phone, o);
  await expect(tabletCard(pair.tablet, n)).toBeVisible();
  return n;
}

/** US wording rule (contract rev 5, A10, section 6 "Spelling and keys"): nothing British, no 24-hour. */
export async function expectUsCopy(...pages: Page[]): Promise<void> {
  for (const page of pages) {
    const text = await pageText(page);
    expect(text, 'no "Cancelled"').not.toMatch(/Cancelled|cancelled/);
    expect(text, 'no "basket"').not.toMatch(/\bbasket\b/i);
    expect(text, 'no pound sign').not.toContain('£');
    expect(text, 'no "any more"').not.toMatch(/any more/);
    expect(text, 'no 24-hour time').not.toMatch(/\b(?:1[3-9]|2[0-3]):\d{2}\b/);
  }
}

/** Visible, normalised text of a whole page. */
export async function pageText(page: Page): Promise<string> {
  return norm(await page.locator('body').innerText());
}

/**
 * A pass-through for one page's WebSocket, written for QA, that creates races (use `routeWebSocket`;
 * install BEFORE the page opens). It can
 *  - hold the server's `order_updated` messages to the page (the page has "not heard yet");
 *  - hold the page's own outgoing messages of some types (the request is "still on the wire") and
 *    release them later, so two devices' requests reach the server in an order the test chooses;
 *  - send every outgoing message of some types twice (a wire-level double tap);
 *  - record what the page sent and received.
 */
export async function installHold(page: Page): Promise<Hold> {
  const hold = new Hold();
  await page.routeWebSocket(/\/ws$/, (ws) => {
    const server = ws.connectToServer();
    ws.onMessage((m) => {
      const t = typeof m === 'string' ? typeOf(m) : undefined;
      if (t) hold.sentTypes.push(t);
      const forward = () => {
        let out = m;
        const rewrite = t ? hold.rewrites.get(t) : undefined;
        if (rewrite && typeof m === 'string') out = JSON.stringify(rewrite(JSON.parse(m) as Record<string, unknown>));
        server.send(out);
        if (t && hold.dupOut.has(t)) server.send(out);
      };
      if (t && hold.heldOut.has(t)) hold.outQueue.push(forward);
      else forward();
    });
    server.onMessage((m) => {
      if (hold.holding && typeof m === 'string' && hold.holdTypes.has(typeOf(m) ?? '')) {
        hold.queue.push(() => ws.send(m));
      } else {
        ws.send(m);
      }
    });
  });
  return hold;
}

export class Hold {
  holding = false;
  /** Incoming message types held while `holding` (default: order updates). */
  holdTypes = new Set<string>(['order_updated']);
  queue: Array<() => void> = [];
  heldOut = new Set<string>();
  dupOut = new Set<string>();
  outQueue: Array<() => void> = [];
  sentTypes: string[] = [];
  /** Outgoing messages of a type are changed on the wire (for a request the phone would never send itself). */
  rewrites = new Map<string, (m: Record<string, unknown>) => Record<string, unknown>>();
  rewriteOutgoing(type: string, fn: (m: Record<string, unknown>) => Record<string, unknown>): void {
    this.rewrites.set(type, fn);
  }
  clearRewrites(): void {
    this.rewrites.clear();
  }
  /** From now on, these server messages (default: order_updated) to this page wait until `release()`. */
  start(...types: string[]): void {
    this.holdTypes = new Set(types.length ? types : ['order_updated']);
    this.holding = true;
  }
  /** Delivers everything held in the REVERSE order (newest first): messages arriving out of order. */
  releaseReversed(): void {
    this.holding = false;
    for (const f of this.queue.splice(0).reverse()) f();
  }
  /** Throws away what was held and stops holding: the page never hears it (a lost reply). */
  discard(): void {
    this.holding = false;
    this.queue.splice(0);
  }
  /** Throws away outgoing messages that were held: a request that never reached the server. */
  discardOutgoing(): void {
    this.heldOut.clear();
    this.outQueue.splice(0);
  }
  release(): void {
    this.holding = false;
    for (const f of this.queue.splice(0)) f();
  }
  /** Outgoing messages of these types wait until `releaseOutgoing()`. */
  holdOutgoing(...types: string[]): void {
    for (const t of types) this.heldOut.add(t);
  }
  releaseOutgoing(): void {
    this.heldOut.clear();
    for (const f of this.outQueue.splice(0)) f();
  }
  /** Every outgoing message of these types is sent twice. */
  duplicateOutgoing(...types: string[]): void {
    for (const t of types) this.dupOut.add(t);
  }
  get held(): number {
    return this.queue.length;
  }
  get heldOutgoing(): number {
    return this.outQueue.length;
  }
}

function typeOf(raw: string): string | undefined {
  try {
    return (JSON.parse(raw) as { type?: string }).type;
  } catch {
    return undefined;
  }
}
