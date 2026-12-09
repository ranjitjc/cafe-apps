# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: order-ahead/unavailable.spec.ts >> Unavailable items, swap and refund (app) >> 5.1 two unavailable items: the flag shows once, each item has its own notice and window on the phone, the tablet counts the window that ends soonest
- Location: order-ahead/unavailable.spec.ts:173:3

# Error details

```
Test timeout of 60000ms exceeded.
```

```
Error: locator.click: Target page, context or browser has been closed
```

# Page snapshot

```yaml
- generic [ref=e1]:
  - generic [ref=e2]:
    - main [ref=e4]:
      - article [ref=e5]:
        - generic [ref=e6]:
          - heading "Order 1" [active] [level=1] [ref=e7]
          - paragraph [ref=e8]: for Sam
        - generic [ref=e9]:
          - generic [ref=e10]: Being made
          - paragraph [ref=e15]: Your order is being made now.
          - paragraph [ref=e16]: ASAP
          - paragraph [ref=e17]: Ready around 10:10 AM
          - generic [ref=e18]: Swap or refund needed
          - generic [ref=e28]:
            - generic [ref=e29]: Sorry, Latte is unavailable. Choose a swap or a refund for it.
            - timer [ref=e32]: Choose within 3 min or we'll refund it.
            - generic [ref=e33]:
              - link "Choose a swap for Latte" [ref=e34] [cursor=pointer]:
                - /url: /order/bda52588-0bbc-4875-ab4b-e458665e443c/swap/bda52588-1
                - generic [ref=e35]: Choose a swap
              - button "Refund this item, Latte" [ref=e36]:
                - generic [ref=e37]: Refund this item
          - paragraph [ref=e38]:
            - generic [ref=e39]: Placed 10:00 AM
        - list [ref=e40]:
          - listitem [ref=e41]:
            - generic [ref=e42]:
              - generic [ref=e43]:
                - generic [ref=e44]:
                  - generic [ref=e45]: 1 x Latte
                  - generic [ref=e46]: Unavailable
                - generic [ref=e51]: Regular, Oat milk
              - generic [ref=e52]: $3.80
          - listitem [ref=e53]:
            - generic [ref=e54]:
              - generic [ref=e55]: 1 x Banana bread
              - generic [ref=e58]: $3.00
        - generic [ref=e59]:
          - paragraph [ref=e60]: Paid
          - paragraph [ref=e61]: Total $6.80
      - generic [ref=e62]:
        - generic [ref=e65]: This order is saved on this phone. Open 127.0.0.1:53709 again to find it.
        - button "Close message" [ref=e67]:
          - generic [ref=e71]: Close
    - status
  - generic:
    - generic [ref=e72]: Paying… Order 1, Being made.
    - generic [ref=e73]: "Order 1, Being made, Swap or refund needed. Unavailable: Latte."
```

# Test source

```ts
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
  74  |   await choosePickupAndName(page, o);
  75  | }
  76  | 
  77  | /** From the cart: pickup step, Continue, first name. */
  78  | export async function choosePickupAndName(page: Page, o: PlaceOptions = {}): Promise<void> {
  79  |   await page.getByRole('button', { name: 'Choose pickup time' }).click();
  80  |   if (o.pickup === 'Later today') {
  81  |     await page.getByRole('radio', { name: 'Later today', exact: true }).check({ force: true });
  82  |     const select = page.getByRole('combobox');
  83  |     const labels = await select.locator('option').allInnerTexts();
  84  |     const want = o.slot ? norm(o.slot) : undefined;
  85  |     const idx = want ? labels.findIndex((l) => norm(l) === want) : labels.findIndex((l) => /\d/.test(l));
  86  |     if (idx < 0) throw new Error(`No pickup slot ${want ?? '(first)'} among ${labels.join(', ')}`);
  87  |     await select.selectOption({ index: idx });
  88  |   } else {
  89  |     await page.getByRole('radio', { name: 'ASAP', exact: true }).check({ force: true });
  90  |   }
  91  |   await page.getByRole('button', { name: 'Continue' }).click();
  92  |   await page.getByRole('textbox', { name: 'Your first name' }).fill(o.name ?? 'Sam');
  93  | }
  94  | 
  95  | export async function placeOrder(page: Page, o: PlaceOptions = {}): Promise<number> {
  96  |   await fillCheckout(page, o);
  97  |   await page.getByRole('button', { name: 'Pay and place order' }).click();
  98  |   return phoneOrderNumber(page);
  99  | }
  100 | 
  101 | export async function phoneOrderNumber(page: Page): Promise<number> {
  102 |   const heading = page.getByRole('heading', { name: /^Order \d+$/, level: 1 });
  103 |   await expect(heading).toBeVisible();
  104 |   return Number((await heading.innerText()).replace('Order ', ''));
  105 | }
  106 | 
  107 | // ---- Locators ----------------------------------------------------------------------------
  108 | 
  109 | export const phoneCard = (page: Page, n: number): Locator =>
  110 |   page.getByRole('article', { name: `Order ${n}`, exact: true });
  111 | /** A card on the tablet board (the board's card is named "Order N"). */
  112 | export const tabletCard = (page: Page, n: number): Locator =>
  113 |   page.getByRole('article', { name: `Order ${n}`, exact: true });
  114 | /** The T2 detail page's card (named "Order N, Name"). */
  115 | export const tabletDetail = (page: Page, n: number): Locator =>
  116 |   page.getByRole('article', { name: new RegExp(`^Order ${n}, `) });
  117 | export const tabletGroup = (page: Page, name: 'Received' | 'Being made' | 'Ready' | 'Later today'): Locator =>
  118 |   page.getByRole('region', { name, exact: true });
  119 | 
  120 | export async function tabletTap(page: Page, label: string, n: number): Promise<void> {
  121 |   await page
  122 |     .getByRole('article', { name: new RegExp(`^Order ${n}(,|$)`) })
  123 |     .getByRole('button', { name: `${label}, Order ${n}` })
  124 |     .click();
  125 | }
  126 | 
  127 | export async function tabletOpenDetail(page: Page, n: number): Promise<void> {
  128 |   await tabletCard(page, n).getByRole('link', { name: `Order ${n}`, exact: true }).click();
  129 |   await expect(page.getByRole('heading', { level: 1, name: new RegExp(`^Order ${n},`) })).toBeVisible();
  130 | }
  131 | export async function tabletCloseDetail(page: Page): Promise<void> {
  132 |   await page.getByRole('link', { name: 'Close', exact: true }).click();
  133 |   await expect(page.getByRole('heading', { name: 'Orders', level: 1 })).toBeVisible();
  134 | }
  135 | 
  136 | /** From the T2 detail page: mark an item (or one of its options) unavailable through the dialog. */
  137 | export async function tabletMarkUnavailable(page: Page, item: string, choice: string): Promise<void> {
> 138 |   await page.getByRole('button', { name: `Mark unavailable, ${item}` }).click();
      |                                                                         ^ Error: locator.click: Target page, context or browser has been closed
  139 |   const dialog = page.getByRole('dialog', { name: "What can't you make?" });
  140 |   await dialog.getByText(choice, { exact: true }).click();
  141 |   await dialog.getByRole('button', { name: 'Mark unavailable', exact: true }).click();
  142 |   await expect(dialog).toBeHidden();
  143 | }
  144 | 
  145 | export async function phoneCancelOrder(page: Page, n: number): Promise<void> {
  146 |   await phoneCard(page, n).getByRole('button', { name: 'Cancel order' }).click();
  147 |   await page.getByRole('dialog').getByRole('button', { name: 'Cancel order' }).click();
  148 | }
  149 | 
  150 | // ---- What each app shows for an order -------------------------------------------------------
  151 | 
  152 | export interface OrderView {
  153 |   status: string | null;
  154 |   audience: string | null;
  155 |   /** The eight slots of the shared order-status component, by data-slot, as normalised text. */
  156 |   slots: Record<string, string>;
  157 |   /** Timestamps in the order shown, for example ["Placed 10:00 AM", "Ready 10:05 AM"]. */
  158 |   timestamps: string[];
  159 |   /** data-flag keys of the flag tags. */
  160 |   flags: string[];
  161 |   itemStates: string[];
  162 |   itemTexts: string[];
  163 |   money: string | null;
  164 |   /** Everything on the card, normalised. */
  165 |   text: string;
  166 | }
  167 | 
  168 | export async function viewOf(card: Locator): Promise<OrderView> {
  169 |   return card.evaluate((el) => {
  170 |     const n = (s: string) => s.replace(/[\s  ]+/g, ' ').trim();
  171 |     const os = el.querySelector('[data-part="order-status"]') as HTMLElement | null;
  172 |     const slots: Record<string, string> = {};
  173 |     os?.querySelectorAll('[data-slot]').forEach((s) => {
  174 |       slots[s.getAttribute('data-slot') ?? '?'] = n((s as HTMLElement).innerText);
  175 |     });
  176 |     const stamps = Array.from(os?.querySelectorAll('[data-slot="timestamps"] > span') ?? []).map((s) =>
  177 |       n((s as HTMLElement).innerText),
  178 |     );
  179 |     return {
  180 |       status: os?.getAttribute('data-status') ?? null,
  181 |       audience: os?.getAttribute('data-audience') ?? null,
  182 |       slots,
  183 |       timestamps: stamps,
  184 |       flags: Array.from(el.querySelectorAll('[data-flag]')).map((f) => f.getAttribute('data-flag') ?? ''),
  185 |       itemStates: Array.from(el.querySelectorAll('[data-part="item-row"]')).map(
  186 |         (r) => r.getAttribute('data-item-state') ?? '',
  187 |       ),
  188 |       itemTexts: Array.from(el.querySelectorAll('[data-part="item-text"]')).map((r) =>
  189 |         n((r as HTMLElement).innerText),
  190 |       ),
  191 |       money: (() => {
  192 |         const m = el.querySelector('[data-part="money"]') as HTMLElement | null;
  193 |         return m ? n(m.innerText) : null;
  194 |       })(),
  195 |       text: n((el as HTMLElement).innerText),
  196 |     };
  197 |   });
  198 | }
  199 | 
  200 | export interface AgreeOptions {
  201 |   /** The tablet's card to compare (default: the board card for this order). */
  202 |   tabletLoc?: Locator;
  203 |   /** Also compare the payment lines (only the tablet's detail page shows them). */
  204 |   money?: boolean;
  205 | }
  206 | 
  207 | /**
  208 |  * The two apps agree on an order. Compared (contract section 3, components.md section 8): the status,
  209 |  * the status badge, the reason label (when audience wording is the same), the pickup line, the ready-by
  210 |  * line, the flags, the timestamps (the tablet adds "Started"), each item's state and text.
  211 |  * Returns both views so a spec can assert the exact wording each side shows.
  212 |  */
  213 | export async function expectAgree(
  214 |   phone: Page,
  215 |   tablet: Page,
  216 |   n: number,
  217 |   o: AgreeOptions = {},
  218 | ): Promise<{ p: OrderView; t: OrderView }> {
  219 |   const pc = phoneCard(phone, n);
  220 |   const tc = o.tabletLoc ?? tabletCard(tablet, n);
  221 |   await expect
  222 |     .poll(
  223 |       async () => {
  224 |         const [p, t] = [await viewOf(pc), await viewOf(tc)];
  225 |         return diff(p, t, o);
  226 |       },
  227 |       { message: `phone and tablet disagree about order ${n}`, timeout: 10_000 },
  228 |     )
  229 |     .toEqual([]);
  230 |   return { p: await viewOf(pc), t: await viewOf(tc) };
  231 | }
  232 | 
  233 | function diff(p: OrderView, t: OrderView, o: AgreeOptions): string[] {
  234 |   const d: string[] = [];
  235 |   const cmp = (what: string, a: unknown, b: unknown) => {
  236 |     if (JSON.stringify(a) !== JSON.stringify(b)) d.push(`${what}: phone ${JSON.stringify(a)} vs tablet ${JSON.stringify(b)}`);
  237 |   };
  238 |   cmp('status', p.status, t.status);
```