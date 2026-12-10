# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: order-ahead/zz-probe.spec.ts >> probe2
- Location: order-ahead/zz-probe.spec.ts:7:1

# Error details

```
Test timeout of 60000ms exceeded.
```

```
Error: locator.fill: Target page, context or browser has been closed
Call log:
  - waiting for getByRole('textbox', { name: 'Your first name' })

```

# Page snapshot

```yaml
- generic [ref=f1e1]:
  - generic [ref=f1e2]:
    - generic [ref=f1e4]:
      - banner [ref=f1e6]:
        - link "Back to cart" [ref=f1e7] [cursor=pointer]:
          - /url: /basket
          - generic [ref=f1e8]: Back
      - main [ref=f1e9]:
        - group "When will you pick up?" [ref=f1e10]:
          - heading "When will you pick up?" [level=1] [ref=f1e12]
          - generic [ref=f1e13] [cursor=pointer]:
            - radio "ASAP" [ref=f1e14]
            - generic [ref=f1e16]: ASAP
          - generic [ref=f1e18] [cursor=pointer]:
            - radio "Later today" [checked] [ref=f1e19]
            - generic [ref=f1e22]: Later today
        - generic [ref=f1e24]:
          - generic [ref=f1e25]: Pickup time
          - combobox "Pickup time" [active] [invalid] [ref=f1e27]:
            - option [selected]
            - option "10:30 AM"
            - option "10:45 AM"
            - option "11:00 AM"
            - option "11:15 AM"
            - option "11:30 AM"
            - option "11:45 AM"
            - option "12:00 PM"
            - option "12:15 PM"
            - option "12:30 PM"
            - option "12:45 PM"
            - option "1:00 PM"
            - option "1:15 PM"
            - option "1:30 PM"
            - option "1:45 PM"
            - option "2:00 PM"
            - option "2:15 PM"
            - option "2:30 PM"
            - option "2:45 PM"
            - option "3:00 PM"
            - option "3:15 PM"
            - option "3:30 PM"
            - option "3:45 PM"
            - option "4:00 PM"
            - option "4:15 PM"
            - option "4:30 PM"
          - paragraph [ref=f1e28]:
            - generic [ref=f1e33]: Choose a pickup time.
      - button "Continue" [ref=f1e36]
    - status
  - generic: 1 x Banana bread added to your cart.
```

# Test source

```ts
  1   | // Shared helpers for the cross-device sync checks (tests/qa/order-ahead/*.spec.ts).
  2   | // Written for QA from the contract and the apps' accessible names; independent of e2e/.
  3   | import { expect, type Browser, type Locator, type Page } from '@playwright/test';
  4   | import { PHONE_VIEWPORT, type Pair, type Stack } from '../lib/stack';
  5   | 
  6   | /** Narrow no-break space the apps put before AM/PM (contract section 3 `{time}` rule, build notes 11.1). */
  7   | export const NNBSP = ' ';
  8   | /** Matches one 12-hour time as written on screen: "10:00 AM" with a normal or narrow space. */
  9   | export const TIME_RE = '\\d{1,2}:\\d{2}[\\s\\u202F][AP]M';
  10  | 
  11  | /** Collapse all white space (including U+202F) to single normal spaces. */
  12  | export const norm = (s: string): string => s.replace(/[\s  ]+/g, ' ').trim();
  13  | 
  14  | export async function textOf(loc: Locator): Promise<string> {
  15  |   return norm(await loc.innerText());
  16  | }
  17  | 
  18  | export interface CartLine {
  19  |   item: string;
  20  |   options?: string[];
  21  |   quantity?: number;
  22  | }
  23  | export interface PlaceOptions {
  24  |   name?: string;
  25  |   lines?: CartLine[];
  26  |   pickup?: 'ASAP' | 'Later today';
  27  |   /** For "Later today": the label of the slot to pick (default: the first one offered). */
  28  |   slot?: string;
  29  | }
  30  | 
  31  | /** Opens the phone app on the menu. */
  32  | export async function openPhone(page: Page, stack: Stack, query = ''): Promise<void> {
  33  |   await page.goto(`${stack.phoneUrl}/${query}`);
  34  |   await expect(page.getByRole('heading', { name: 'Menu', level: 1 })).toBeVisible();
  35  | }
  36  | 
  37  | /** Opens the tablet app, taps "Show orders" and waits for the board. */
  38  | export async function openTablet(page: Page, stack: Stack): Promise<void> {
  39  |   await page.goto(stack.tabletUrl);
  40  |   await page.getByRole('button', { name: 'Show orders' }).click();
  41  |   await expect(page.getByRole('heading', { name: 'Orders', level: 1 })).toBeVisible();
  42  | }
  43  | 
  44  | /** A second (third, ...) phone in its own browser context, like another customer's device. */
  45  | export async function newPhone(browser: Browser): Promise<{ page: Page; close: () => Promise<void> }> {
  46  |   const ctx = await browser.newContext({
  47  |     viewport: PHONE_VIEWPORT,
  48  |     deviceScaleFactor: 2,
  49  |     hasTouch: true,
  50  |     timezoneId: 'Europe/London',
  51  |     locale: 'en-US',
  52  |   });
  53  |   const page = await ctx.newPage();
  54  |   return { page, close: () => ctx.close() };
  55  | }
  56  | 
  57  | export async function addToCart(page: Page, line: CartLine): Promise<void> {
  58  |   await page.getByRole('link', { name: new RegExp(`^${line.item}( from|\\s+\\$)`) }).click();
  59  |   for (const option of line.options ?? []) {
  60  |     await page.getByRole('main').getByLabel(option, { exact: true }).check({ force: true });
  61  |   }
  62  |   for (let i = 1; i < (line.quantity ?? 1); i++) {
  63  |     await page.getByRole('button', { name: 'Increase quantity' }).click();
  64  |   }
  65  |   await page.getByRole('button', { name: 'Add to cart' }).click();
  66  |   await expect(page.getByRole('heading', { name: 'Menu', level: 1 })).toBeVisible();
  67  | }
  68  | 
  69  | /** Menu, cart, pickup and name, up to (not including) the Pay tap. */
  70  | export async function fillCheckout(page: Page, o: PlaceOptions = {}): Promise<void> {
  71  |   for (const line of o.lines ?? [{ item: 'Latte', options: ['Oat milk'] }]) await addToCart(page, line);
  72  |   await page.getByRole('link', { name: 'Cart' }).click();
  73  |   await expect(page.getByRole('heading', { name: 'Your cart', level: 1 })).toBeVisible();
  74  |   await page.getByRole('button', { name: 'Choose pickup time' }).click();
  75  |   if (o.pickup === 'Later today') {
  76  |     await page.getByRole('radio', { name: 'Later today', exact: true }).check({ force: true });
  77  |     if (o.slot) await page.getByRole('radio', { name: o.slot }).check({ force: true });
  78  |   } else {
  79  |     await page.getByRole('radio', { name: 'ASAP', exact: true }).check({ force: true });
  80  |   }
  81  |   await page.getByRole('button', { name: 'Continue' }).click();
> 82  |   await page.getByRole('textbox', { name: 'Your first name' }).fill(o.name ?? 'Sam');
      |                                                                ^ Error: locator.fill: Target page, context or browser has been closed
  83  | }
  84  | 
  85  | export async function placeOrder(page: Page, o: PlaceOptions = {}): Promise<number> {
  86  |   await fillCheckout(page, o);
  87  |   await page.getByRole('button', { name: 'Pay and place order' }).click();
  88  |   return phoneOrderNumber(page);
  89  | }
  90  | 
  91  | export async function phoneOrderNumber(page: Page): Promise<number> {
  92  |   const heading = page.getByRole('heading', { name: /^Order \d+$/, level: 1 });
  93  |   await expect(heading).toBeVisible();
  94  |   return Number((await heading.innerText()).replace('Order ', ''));
  95  | }
  96  | 
  97  | // ---- Locators ----------------------------------------------------------------------------
  98  | 
  99  | export const phoneCard = (page: Page, n: number): Locator =>
  100 |   page.getByRole('article', { name: `Order ${n}`, exact: true });
  101 | /** A card on the tablet board (the board's card is named "Order N"). */
  102 | export const tabletCard = (page: Page, n: number): Locator =>
  103 |   page.getByRole('article', { name: `Order ${n}`, exact: true });
  104 | /** The T2 detail page's card (named "Order N, Name"). */
  105 | export const tabletDetail = (page: Page, n: number): Locator =>
  106 |   page.getByRole('article', { name: new RegExp(`^Order ${n}, `) });
  107 | export const tabletGroup = (page: Page, name: 'Received' | 'Being made' | 'Ready' | 'Later today'): Locator =>
  108 |   page.getByRole('region', { name, exact: true });
  109 | 
  110 | export async function tabletTap(page: Page, label: string, n: number): Promise<void> {
  111 |   await page.getByRole('article', { name: `Order ${n}`, exact: true }).getByRole('button', { name: `${label}, Order ${n}` }).click();
  112 | }
  113 | 
  114 | export async function tabletOpenDetail(page: Page, n: number): Promise<void> {
  115 |   await tabletCard(page, n).getByRole('link', { name: `Order ${n}`, exact: true }).click();
  116 |   await expect(page.getByRole('heading', { level: 1, name: new RegExp(`^Order ${n},`) })).toBeVisible();
  117 | }
  118 | export async function tabletCloseDetail(page: Page): Promise<void> {
  119 |   await page.getByRole('link', { name: 'Close', exact: true }).click();
  120 |   await expect(page.getByRole('heading', { name: 'Orders', level: 1 })).toBeVisible();
  121 | }
  122 | 
  123 | /** From the T2 detail page: mark an item (or one of its options) unavailable through the dialog. */
  124 | export async function tabletMarkUnavailable(page: Page, item: string, choice: string): Promise<void> {
  125 |   await page.getByRole('button', { name: `Mark unavailable, ${item}` }).click();
  126 |   const dialog = page.getByRole('dialog', { name: "What can't you make?" });
  127 |   await dialog.getByText(choice, { exact: true }).click();
  128 |   await dialog.getByRole('button', { name: 'Mark unavailable', exact: true }).click();
  129 |   await expect(dialog).toBeHidden();
  130 | }
  131 | 
  132 | export async function phoneCancelOrder(page: Page, n: number): Promise<void> {
  133 |   await phoneCard(page, n).getByRole('button', { name: 'Cancel order' }).click();
  134 |   await page.getByRole('dialog').getByRole('button', { name: 'Cancel order' }).click();
  135 | }
  136 | 
  137 | // ---- What each app shows for an order, read as text ---------------------------------------
  138 | 
  139 | export interface Slots {
  140 |   /** Everything on the card, normalised. */
  141 |   text: string;
  142 |   pickup: string | null;
  143 |   readyBy: string | null;
  144 |   /** Timestamps in the order shown, for example ["Placed 10:00 AM", "Ready 10:05 AM"]. */
  145 |   timestamps: string[];
  146 | }
  147 | 
  148 | const PICKUP = new RegExp(`(?:^| )(ASAP|Pickup at ${TIME_RE})`);
  149 | const READY_BY = new RegExp(`(Now ready around ${TIME_RE}\\.|Ready around ${TIME_RE})`);
  150 | const STAMP = new RegExp(`(?:Placed|Started|Ready|Picked up|Canceled) ${TIME_RE}`, 'g');
  151 | 
  152 | export function slotsFrom(raw: string): Slots {
  153 |   const text = norm(raw);
  154 |   return {
  155 |     text,
  156 |     pickup: PICKUP.exec(text)?.[1] ?? null,
  157 |     readyBy: READY_BY.exec(text)?.[1] ?? null,
  158 |     timestamps: text.match(STAMP) ?? [],
  159 |   };
  160 | }
  161 | 
  162 | export async function slotsOf(card: Locator): Promise<Slots> {
  163 |   return slotsFrom(await card.innerText());
  164 | }
  165 | 
  166 | /**
  167 |  * The phone's and the tablet's cards for one order must agree on the facts both show: pickup line,
  168 |  * ready-by line, and every timestamp (the tablet adds "Started"; the phone doesn't show it).
  169 |  */
  170 | export async function expectSlotsAgree(phone: Page, tablet: Page, n: number, tabletCardLoc?: Locator): Promise<void> {
  171 |   await expect
  172 |     .poll(
  173 |       async () => {
  174 |         const p = await slotsOf(phoneCard(phone, n));
  175 |         const t = await slotsOf(tabletCardLoc ?? tabletCard(tablet, n));
  176 |         return JSON.stringify({
  177 |           pickup: [p.pickup, t.pickup],
  178 |           readyBy: [p.readyBy, t.readyBy],
  179 |           stamps: [p.timestamps, t.timestamps.filter((s) => !s.startsWith('Started'))],
  180 |         });
  181 |       },
  182 |       { timeout: 10_000 },
```