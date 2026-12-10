# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: order-ahead/offline-and-restart.spec.ts >> Offline and reconnect (app) >> 5.5 phone offline: it says so and blocks actions; the order moves on meanwhile; on reconnect the phone gets a full snapshot and matches the tablet exactly
- Location: order-ahead/offline-and-restart.spec.ts:34:3

# Error details

```
Error: phone and tablet disagree about order 1

phone and tablet disagree about order 1

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 5

- Array []
+ Array [
+   "status: phone \"picked_up\" vs tablet \"ready\"",
+   "badge: phone \"Picked up\" vs tablet \"Ready\"",
+   "timestamps: phone [\"Placed 10:00 AM\",\"Ready 10:00 AM\",\"Picked up 10:00 AM\"] vs tablet [\"Placed 10:00 AM\",\"Ready 10:00 AM\"]",
+ ]

Call Log:
- Timeout 10000ms exceeded while waiting on the predicate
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
          - generic [ref=e10]: Picked up
          - paragraph [ref=e16]: You've picked up this order. Enjoy!
          - paragraph [ref=e17]: ASAP
          - paragraph [ref=e18]:
            - generic [ref=e19]: Placed 10:00 AM
            - generic [ref=e20]: Ready 10:00 AM
            - generic [ref=e21]: Picked up 10:00 AM
        - list [ref=e22]:
          - listitem [ref=e23]:
            - generic [ref=e24]:
              - generic [ref=e25]:
                - generic [ref=e26]: 1 x Latte
                - generic [ref=e28]: Regular, Oat milk
              - generic [ref=e29]: $3.80
        - generic [ref=e30]:
          - paragraph [ref=e31]: Paid
          - paragraph [ref=e32]: Total $3.80
        - link "Back to menu" [ref=e34] [cursor=pointer]:
          - /url: /
      - generic [ref=e36]:
        - generic [ref=e39]: This order is saved on this phone. Open 127.0.0.1:54846 again to find it.
        - button "Close message" [ref=e41]:
          - generic [ref=e45]: Close
    - status
  - generic:
    - generic [ref=e46]: Back online. Order 1, Picked up.
    - generic [ref=e47]: Order 1, Ready.
```

# Test source

```ts
  130 | }
  131 | export async function tabletCloseDetail(page: Page): Promise<void> {
  132 |   await page.getByRole('link', { name: 'Close', exact: true }).click();
  133 |   await expect(page.getByRole('heading', { name: 'Orders', level: 1 })).toBeVisible();
  134 | }
  135 | 
  136 | /** From the T2 detail page: mark an item (or one of its options) unavailable through the dialog. */
  137 | export async function tabletMarkUnavailable(page: Page, item: string, choice?: string): Promise<void> {
  138 |   await page.getByRole('button', { name: `Mark unavailable, ${item}` }).click();
  139 |   const dialog = page.getByRole('dialog', { name: "What can't you make?" });
  140 |   // an item with no options has no choice to make: the dialog only asks to confirm
  141 |   if (choice) await dialog.getByText(choice, { exact: true }).click();
  142 |   await dialog.getByRole('button', { name: 'Mark unavailable', exact: true }).click();
  143 |   await expect(dialog).toBeHidden();
  144 | }
  145 | 
  146 | export async function phoneCancelOrder(page: Page, n: number): Promise<void> {
  147 |   await phoneCard(page, n).getByRole('button', { name: 'Cancel order' }).click();
  148 |   await page.getByRole('dialog').getByRole('button', { name: 'Cancel order' }).click();
  149 | }
  150 | 
  151 | // ---- What each app shows for an order -------------------------------------------------------
  152 | 
  153 | export interface OrderView {
  154 |   status: string | null;
  155 |   audience: string | null;
  156 |   /** The eight slots of the shared order-status component, by data-slot, as normalised text. */
  157 |   slots: Record<string, string>;
  158 |   /** Timestamps in the order shown, for example ["Placed 10:00 AM", "Ready 10:05 AM"]. */
  159 |   timestamps: string[];
  160 |   /** data-flag keys of the flag tags. */
  161 |   flags: string[];
  162 |   itemStates: string[];
  163 |   itemTexts: string[];
  164 |   money: string | null;
  165 |   /** Everything on the card, normalised. */
  166 |   text: string;
  167 | }
  168 | 
  169 | export async function viewOf(card: Locator): Promise<OrderView> {
  170 |   return card.evaluate((el) => {
  171 |     const n = (s: string) => s.replace(/[\s  ]+/g, ' ').trim();
  172 |     const os = el.querySelector('[data-part="order-status"]') as HTMLElement | null;
  173 |     const slots: Record<string, string> = {};
  174 |     os?.querySelectorAll('[data-slot]').forEach((s) => {
  175 |       slots[s.getAttribute('data-slot') ?? '?'] = n((s as HTMLElement).innerText);
  176 |     });
  177 |     const stamps = Array.from(os?.querySelectorAll('[data-slot="timestamps"] > span') ?? []).map((s) =>
  178 |       n((s as HTMLElement).innerText),
  179 |     );
  180 |     return {
  181 |       status: os?.getAttribute('data-status') ?? null,
  182 |       audience: os?.getAttribute('data-audience') ?? null,
  183 |       slots,
  184 |       timestamps: stamps,
  185 |       flags: Array.from(el.querySelectorAll('[data-flag]')).map((f) => f.getAttribute('data-flag') ?? ''),
  186 |       itemStates: Array.from(el.querySelectorAll('[data-part="item-row"]')).map(
  187 |         (r) => r.getAttribute('data-item-state') ?? '',
  188 |       ),
  189 |       itemTexts: Array.from(el.querySelectorAll('[data-part="item-text"]')).map((r) =>
  190 |         n((r as HTMLElement).innerText),
  191 |       ),
  192 |       money: (() => {
  193 |         const m = el.querySelector('[data-part="money"]') as HTMLElement | null;
  194 |         return m ? n(m.innerText) : null;
  195 |       })(),
  196 |       text: n((el as HTMLElement).innerText),
  197 |     };
  198 |   });
  199 | }
  200 | 
  201 | export interface AgreeOptions {
  202 |   /** The tablet's card to compare (default: the board card for this order). */
  203 |   tabletLoc?: Locator;
  204 |   /** Also compare the payment lines (only the tablet's detail page shows them). */
  205 |   money?: boolean;
  206 | }
  207 | 
  208 | /**
  209 |  * The two apps agree on an order. Compared (contract section 3, components.md section 8): the status,
  210 |  * the status badge, the reason label (when audience wording is the same), the pickup line, the ready-by
  211 |  * line, the flags, the timestamps (the tablet adds "Started"), each item's state and text.
  212 |  * Returns both views so a spec can assert the exact wording each side shows.
  213 |  */
  214 | export async function expectAgree(
  215 |   phone: Page,
  216 |   tablet: Page,
  217 |   n: number,
  218 |   o: AgreeOptions = {},
  219 | ): Promise<{ p: OrderView; t: OrderView }> {
  220 |   const pc = phoneCard(phone, n);
  221 |   const tc = o.tabletLoc ?? tabletCard(tablet, n);
  222 |   await expect
  223 |     .poll(
  224 |       async () => {
  225 |         const [p, t] = [await viewOf(pc), await viewOf(tc)];
  226 |         return diff(p, t, o);
  227 |       },
  228 |       { message: `phone and tablet disagree about order ${n}`, timeout: 10_000 },
  229 |     )
> 230 |     .toEqual([]);
      |      ^ Error: phone and tablet disagree about order 1
  231 |   return { p: await viewOf(pc), t: await viewOf(tc) };
  232 | }
  233 | 
  234 | function diff(p: OrderView, t: OrderView, o: AgreeOptions): string[] {
  235 |   const d: string[] = [];
  236 |   const cmp = (what: string, a: unknown, b: unknown) => {
  237 |     if (JSON.stringify(a) !== JSON.stringify(b)) d.push(`${what}: phone ${JSON.stringify(a)} vs tablet ${JSON.stringify(b)}`);
  238 |   };
  239 |   cmp('status', p.status, t.status);
  240 |   cmp('badge', p.slots['badge'] ?? null, t.slots['badge'] ?? null);
  241 |   cmp('pickup', p.slots['pickup'] ?? null, t.slots['pickup'] ?? null);
  242 |   cmp('ready-by', p.slots['ready-by'] ?? null, t.slots['ready-by'] ?? null);
  243 |   cmp('flags', [...p.flags].sort(), [...t.flags].sort());
  244 |   cmp(
  245 |     'timestamps',
  246 |     p.timestamps,
  247 |     t.timestamps.filter((s) => !s.startsWith('Started')),
  248 |   );
  249 |   cmp('item states', p.itemStates, t.itemStates);
  250 |   cmp('items', p.itemTexts, t.itemTexts);
  251 |   if (o.money) {
  252 |     cmp(
  253 |       'payment lines',
  254 |       (p.money ?? '').replace(/^Paid |^Partly refunded |^Refunded /, ''),
  255 |       (t.money ?? '').replace(/^Paid |^Partly refunded |^Refunded /, ''),
  256 |     );
  257 |     cmp('payment state', (p.money ?? '').split(' Total')[0], (t.money ?? '').split(' Total')[0]);
  258 |   }
  259 |   return d;
  260 | }
  261 | 
  262 | /** Waits until neither app shows the buttons for an action (nothing stale after a refusal). */
  263 | export async function expectNoPhoneButton(page: Page, n: number, name: string | RegExp): Promise<void> {
  264 |   await expect(phoneCard(page, n).getByRole('button', { name })).toHaveCount(0);
  265 | }
  266 | 
  267 | export async function pairPlaceAndOpen(pair: Pair, stack: Stack, o: PlaceOptions = {}): Promise<number> {
  268 |   await openTablet(pair.tablet, stack);
  269 |   await openPhone(pair.phone, stack);
  270 |   const n = await placeOrder(pair.phone, o);
  271 |   await expect(tabletCard(pair.tablet, n)).toBeVisible();
  272 |   return n;
  273 | }
  274 | 
  275 | /** US wording rule (contract rev 5, A10, section 6 "Spelling and keys"): nothing British, no 24-hour. */
  276 | export async function expectUsCopy(...pages: Page[]): Promise<void> {
  277 |   for (const page of pages) {
  278 |     const text = await pageText(page);
  279 |     expect(text, 'no "Cancelled"').not.toMatch(/Cancelled|cancelled/);
  280 |     expect(text, 'no "basket"').not.toMatch(/\bbasket\b/i);
  281 |     expect(text, 'no pound sign').not.toContain('£');
  282 |     expect(text, 'no "any more"').not.toMatch(/any more/);
  283 |     expect(text, 'no 24-hour time').not.toMatch(/\b(?:1[3-9]|2[0-3]):\d{2}\b/);
  284 |   }
  285 | }
  286 | 
  287 | /** Visible, normalised text of a whole page. */
  288 | export async function pageText(page: Page): Promise<string> {
  289 |   return norm(await page.locator('body').innerText());
  290 | }
  291 | 
  292 | /**
  293 |  * A pass-through for one page's WebSocket, written for QA, that creates races (use `routeWebSocket`;
  294 |  * install BEFORE the page opens). It can
  295 |  *  - hold the server's `order_updated` messages to the page (the page has "not heard yet");
  296 |  *  - hold the page's own outgoing messages of some types (the request is "still on the wire") and
  297 |  *    release them later, so two devices' requests reach the server in an order the test chooses;
  298 |  *  - send every outgoing message of some types twice (a wire-level double tap);
  299 |  *  - record what the page sent and received.
  300 |  */
  301 | export async function installHold(page: Page): Promise<Hold> {
  302 |   const hold = new Hold();
  303 |   await page.routeWebSocket(/\/ws$/, (ws) => {
  304 |     const server = ws.connectToServer();
  305 |     ws.onMessage((m) => {
  306 |       const t = typeof m === 'string' ? typeOf(m) : undefined;
  307 |       if (t) hold.sentTypes.push(t);
  308 |       const forward = () => {
  309 |         server.send(m);
  310 |         if (t && hold.dupOut.has(t)) server.send(m);
  311 |       };
  312 |       if (t && hold.heldOut.has(t)) hold.outQueue.push(forward);
  313 |       else forward();
  314 |     });
  315 |     server.onMessage((m) => {
  316 |       if (hold.holding && typeof m === 'string' && hold.holdTypes.has(typeOf(m) ?? '')) {
  317 |         hold.queue.push(() => ws.send(m));
  318 |       } else {
  319 |         ws.send(m);
  320 |       }
  321 |     });
  322 |   });
  323 |   return hold;
  324 | }
  325 | 
  326 | export class Hold {
  327 |   holding = false;
  328 |   /** Incoming message types held while `holding` (default: order updates). */
  329 |   holdTypes = new Set<string>(['order_updated']);
  330 |   queue: Array<() => void> = [];
```