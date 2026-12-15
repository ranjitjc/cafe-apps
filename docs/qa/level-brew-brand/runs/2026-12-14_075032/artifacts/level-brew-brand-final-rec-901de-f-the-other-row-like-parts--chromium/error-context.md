# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: level-brew-brand/final-recheck.spec.ts >> Issue 1: option rows at 320 px wide, text at 200% (app) >> swap picker and cart rows at 200%: nothing wider than the screen (no regression of the other row-like parts)
- Location: level-brew-brand/final-recheck.spec.ts:84:5

# Error details

```
Error: swap confirmation at 320: nothing past the screen edge

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 7

- Array []
+ Array [
+   "fieldset.flex.min-w-0.flex-col \"MilkWhole milk2% milkOat milkU\" 32..324 of 320",
+   "label.group.relative.scroll-margin-ring \"Whole milk\" 32..324 of 320",
+   "label.group.relative.scroll-margin-ring \"2% milk\" 32..324 of 320",
+   "label.group.relative.scroll-margin-ring \"Oat milkUnavailable+$0.40\" 32..324 of 320",
+   "label.group.relative.scroll-margin-ring \"Soy milk+$0.40\" 32..324 of 320",
+ ]
```

```
Error: swap confirmation at 320: no sideways scroll

expect(received).toBeLessThanOrEqual(expected)

Expected: <= 320
Received:    324
```

# Page snapshot

```yaml
- generic [ref=e1]:
  - generic [ref=e2]:
    - generic [ref=e3]:
      - banner [ref=e5]:
        - link "Back to Order 1" [ref=e6] [cursor=pointer]:
          - /url: /order/c46e6ec5-766f-4d84-bbd7-23c823a60921
          - generic [ref=e7]: Back
      - main [ref=e9]:
        - generic [ref=e10]:
          - heading "Choose a swap for Latte" [active] [level=1] [ref=e11]
          - paragraph [ref=e12]: You can choose anything that costs the same or less. We'll refund any difference.
          - timer [ref=e14]: Choose within 5 min or we'll refund it.
        - list [ref=e15]:
          - listitem [ref=e16]:
            - link "Latte from $3.40" [ref=e17] [cursor=pointer]:
              - /url: /order/c46e6ec5-766f-4d84-bbd7-23c823a60921/swap/c46e6ec5-1/latte
              - generic [ref=e18]:
                - generic [ref=e19]: Latte
                - generic [ref=e21]: from $3.40
          - listitem [ref=e25]:
            - link "Flat white from $3.30" [ref=e26] [cursor=pointer]:
              - /url: /order/c46e6ec5-766f-4d84-bbd7-23c823a60921/swap/c46e6ec5-1/flat_white
              - generic [ref=e27]:
                - generic [ref=e28]: Flat white
                - generic [ref=e30]: from $3.30
          - listitem [ref=e34]:
            - link "Cappuccino from $3.40" [ref=e35] [cursor=pointer]:
              - /url: /order/c46e6ec5-766f-4d84-bbd7-23c823a60921/swap/c46e6ec5-1/cappuccino
              - generic [ref=e36]:
                - generic [ref=e37]: Cappuccino
                - generic [ref=e39]: from $3.40
          - listitem [ref=e43]:
            - link "Americano from $2.90" [ref=e44] [cursor=pointer]:
              - /url: /order/c46e6ec5-766f-4d84-bbd7-23c823a60921/swap/c46e6ec5-1/americano
              - generic [ref=e45]:
                - generic [ref=e46]: Americano
                - generic [ref=e48]: from $2.90
          - listitem [ref=e52]:
            - link "English breakfast tea $2.50" [ref=e53] [cursor=pointer]:
              - /url: /order/c46e6ec5-766f-4d84-bbd7-23c823a60921/swap/c46e6ec5-1/tea
              - generic [ref=e54]: English breakfast tea
              - generic [ref=e57]: $2.50
          - listitem [ref=e61]:
            - link "Hot chocolate from $3.20" [ref=e62] [cursor=pointer]:
              - /url: /order/c46e6ec5-766f-4d84-bbd7-23c823a60921/swap/c46e6ec5-1/hot_chocolate
              - generic [ref=e63]:
                - generic [ref=e64]: Hot chocolate
                - generic [ref=e66]: from $3.20
          - listitem [ref=e70]:
            - link "Almond croissant $3.20" [ref=e71] [cursor=pointer]:
              - /url: /order/c46e6ec5-766f-4d84-bbd7-23c823a60921/swap/c46e6ec5-1/almond_croissant
              - generic [ref=e72]: Almond croissant
              - generic [ref=e75]: $3.20
          - listitem [ref=e79]:
            - link "Banana bread $3.00" [ref=e80] [cursor=pointer]:
              - /url: /order/c46e6ec5-766f-4d84-bbd7-23c823a60921/swap/c46e6ec5-1/banana_bread
              - generic [ref=e81]: Banana bread
              - generic [ref=e84]: $3.00
    - status
  - generic:
    - generic [ref=e88]: Paying…
    - generic [ref=e89]: "Order 1, Received, Swap or refund needed. Unavailable: Latte."
```

# Test source

```ts
  11  | //  - WCAG 2.2 AA 1.4.10 (reflow), 1.4.4 (text at 200%), 1.4.3 (contrast), 1.4.1 (links)
  12  | //  - docs/design-system/components.md section 3 (option row: price at the inline end, wraps under at large text; a blocked
  13  | //    option name is `text`, only the control is disabled-coloured) and README colour rules (links always underlined except rows/cards)
  14  | //  - docs/reviews/level-brew-brand/08-build-rebrand.md (Numeral: order numbers in Public Sans, tabular figures, inside Fraunces headings)
  15  | 
  16  | async function zoom200(page: Page) {
  17  |   await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
  18  |   await settleAnimations(page);
  19  | }
  20  | 
  21  | /** Right edges of every option row, its name and its price against the viewport; where the price sits. */
  22  | async function optionRowGeometry(page: Page) {
  23  |   return page.evaluate(() => {
  24  |     const vw = document.documentElement.clientWidth;
  25  |     return [...document.querySelectorAll<HTMLElement>('[data-part="option-row"]')].map((row) => {
  26  |       const rb = row.getBoundingClientRect();
  27  |       const name = row.querySelector<HTMLElement>('[id$="-label"]');
  28  |       const price = row.querySelector<HTMLElement>('[id$="-secondary"]');
  29  |       const nb = name?.getBoundingClientRect();
  30  |       const pb = price?.getBoundingClientRect();
  31  |       const rtl = getComputedStyle(row).direction === 'rtl';
  32  |       return {
  33  |         label: (name?.textContent ?? '').trim().slice(0, 28),
  34  |         rowRight: Math.round(rb.right * 10) / 10,
  35  |         rowLeft: Math.round(rb.left * 10) / 10,
  36  |         vw,
  37  |         nameRight: nb ? Math.round(nb.right * 10) / 10 : null,
  38  |         price: price ? (price.textContent ?? '').trim() : null,
  39  |         priceRight: pb ? Math.round(pb.right * 10) / 10 : null,
  40  |         priceLeft: pb ? Math.round(pb.left * 10) / 10 : null,
  41  |         wrapped: nb && pb ? pb.top >= nb.bottom - 1 : null,
  42  |         priceInsideRow: pb ? pb.right <= rb.right + 0.5 && pb.left >= rb.left - 0.5 : null,
  43  |         // QA fix (run 074930): the row's padding is rem-based (32 px at 200%), so compare with the row's own computed padding
  44  |         priceAtInlineEnd: pb ? (rtl ? pb.left - rb.left : rb.right - pb.right) <= parseFloat(getComputedStyle(row).paddingInlineEnd) + parseFloat(getComputedStyle(row).borderInlineEndWidth) + 1 : null,
  45  |         scrollW: document.documentElement.scrollWidth,
  46  |         rtl,
  47  |       };
  48  |     });
  49  |   });
  50  | }
  51  | 
  52  | for (const size of [{ name: '320', width: 320, height: 640 }, { name: '390', width: 390, height: 844 }]) {
  53  |   test.describe(`Issue 1: option rows at ${size.name} px wide, text at 200% (app)`, () => {
  54  |     test('P2 Latte rows: every row ends inside the screen, no sideways scroll, the price stays inside its row at the inline end (wrapped under the name when needed); a long label wraps', async ({ stack, browser }, testInfo) => {
  55  |       const context = await browser.newContext({ viewport: { width: size.width, height: size.height }, hasTouch: true, timezoneId: 'Europe/London', locale: 'en-US' });
  56  |       const page = await context.newPage();
  57  |       await page.goto(stack.phoneUrl);
  58  |       await page.getByRole('link', { name: /^Latte( from|\s+\$)/ }).click();
  59  |       await expect(page.getByRole('heading', { level: 1, name: 'Latte' })).toBeVisible();
  60  |       await zoom200(page);
  61  |       const rows = await optionRowGeometry(page);
  62  |       expect(rows.length, 'P2 has option rows').toBeGreaterThan(5);
  63  |       testInfo.annotations.push({ type: 'rows', description: JSON.stringify(rows.map((r) => `${r.label}|${r.price ?? '-'}|right ${r.rowRight}/${r.vw}|wrapped ${r.wrapped}`)) });
  64  |       for (const r of rows) {
  65  |         expect.soft(r.rowRight, `row "${r.label}" right edge inside the ${r.vw} px screen`).toBeLessThanOrEqual(r.vw + 0.5);
  66  |         expect.soft(r.rowLeft, `row "${r.label}" left edge on screen`).toBeGreaterThanOrEqual(-0.5);
  67  |         if (r.price) {
  68  |           expect.soft(r.priceInsideRow, `price "${r.price}" of "${r.label}" is inside its row`).toBe(true);
  69  |           expect.soft(r.priceAtInlineEnd, `price "${r.price}" of "${r.label}" sits at the inline end of the row`).toBe(true);
  70  |         }
  71  |       }
  72  |       expect.soft(rows[0]!.scrollW, 'no sideways scroll').toBeLessThanOrEqual(rows[0]!.vw);
  73  |       // a very long label (not in the menu: injected as a stress test) wraps and does not widen the row
  74  |       await page.evaluate(() => {
  75  |         const n = document.querySelector('[data-part="option-row"] [id$="-label"]');
  76  |         if (n) n.textContent = 'Oat milk with a very long descriptive name that cannot possibly fit on one line, Extraordinarily';
  77  |       });
  78  |       const after = await optionRowGeometry(page);
  79  |       expect.soft(after[0]!.rowRight, 'long label: row still inside the screen').toBeLessThanOrEqual(after[0]!.vw + 0.5);
  80  |       expect.soft(after[0]!.scrollW, 'long label: no sideways scroll').toBeLessThanOrEqual(after[0]!.vw);
  81  |       await context.close();
  82  |     });
  83  | 
  84  |     test('swap picker and cart rows at 200%: nothing wider than the screen (no regression of the other row-like parts)', async ({ stack, pair }) => {
  85  |       const { phone, tablet } = pair;
  86  |       await phone.setViewportSize({ width: size.width, height: size.height });
  87  |       await openTablet(tablet, stack);
  88  |       await openPhone(phone, stack);
  89  |       const n = await placeOrder(phone, { name: 'Sam', lines: [{ item: 'Latte', options: ['Oat milk'] }, { item: 'Banana bread' }] });
  90  |       await expect(tabletCard(tablet, n)).toBeVisible();
  91  |       await tabletOpenDetail(tablet, n);
  92  |       await tabletMarkUnavailable(tablet, 'Latte', 'Oat milk only');
  93  |       await expect(phoneCard(phone, n)).toContainText('Swap or refund needed');
  94  |       await zoom200(phone);
  95  |       await phoneCard(phone, n).getByRole('link', { name: 'Choose a swap for Latte' }).click();
  96  |       await expect(phone.getByRole('link', { name: /^Americano/ })).toBeVisible();
  97  |       await zoom200(phone);
  98  |       const wide = async (where: string) => {
  99  |         const o = await phone.evaluate(() => {
  100 |           const vw = document.documentElement.clientWidth;
  101 |           const out: string[] = [];
  102 |           for (const el of document.querySelectorAll<HTMLElement>('body *')) {
  103 |             const b = el.getBoundingClientRect();
  104 |             if (!b.width || !b.height) continue;
  105 |             if (b.width <= 2 && b.height <= 2) continue; // sr-only inputs
  106 |             if (b.right > vw + 0.5 || b.left < -0.5) out.push(`${el.tagName.toLowerCase()}.${String(el.className).split(' ').slice(0, 3).join('.')} "${(el.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 30)}" ${Math.round(b.left)}..${Math.round(b.right)} of ${vw}`);
  107 |           }
  108 |           return { out, sw: document.documentElement.scrollWidth, vw };
  109 |         });
  110 |         expect.soft(o.out, `${where}: nothing past the screen edge`).toEqual([]);
> 111 |         expect.soft(o.sw, `${where}: no sideways scroll`).toBeLessThanOrEqual(o.vw);
      |                                                           ^ Error: swap confirmation at 320: no sideways scroll
  112 |       };
  113 |       await wide(`swap picker at ${size.name}`);
  114 |       // the choice page of one swap target (the "Swap for" confirmation with the price difference)
  115 |       await phone.getByRole('link', { name: /^Americano/ }).click();
  116 |       await expect(phone.getByRole('button', { name: 'Swap for Americano' })).toBeVisible();
  117 |       await zoom200(phone);
  118 |       await wide(`swap confirmation at ${size.name}`);
  119 |       // the order page the person came from, still at 200%
  120 |       await phone.getByRole('link', { name: /^Back to/ }).first().click().catch(() => undefined);
  121 |     });
  122 | 
  123 |     test('cart with three lines at 200%: no row wider than the screen (cart rows are the other row-like part)', async ({ stack, pair }) => {
  124 |       const { phone } = pair;
  125 |       await phone.setViewportSize({ width: size.width, height: size.height });
  126 |       await openPhone(phone, stack);
  127 |       await addToCart(phone, { item: 'Latte', options: ['Oat milk'] });
  128 |       await addToCart(phone, { item: 'Americano' });
  129 |       await addToCart(phone, { item: 'Banana bread' });
  130 |       await phone.getByRole('link', { name: /^Cart/ }).click();
  131 |       await expect(phone.getByRole('heading', { name: 'Your cart', level: 1 })).toBeVisible();
  132 |       await zoom200(phone);
  133 |       const o = await phone.evaluate(() => {
  134 |         const vw = document.documentElement.clientWidth;
  135 |         const out: string[] = [];
  136 |         for (const el of document.querySelectorAll<HTMLElement>('main *')) {
  137 |           const b = el.getBoundingClientRect();
  138 |           if (b.width && b.height && (b.right > vw + 0.5 || b.left < -0.5)) out.push(`${el.tagName.toLowerCase()} "${(el.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 30)}" ${Math.round(b.left)}..${Math.round(b.right)} of ${vw}`);
  139 |         }
  140 |         return { out, sw: document.documentElement.scrollWidth, vw };
  141 |       });
  142 |       expect.soft(o.out, `cart rows at ${size.name}: nothing past the edge`).toEqual([]);
  143 |       expect.soft(o.sw, `cart at ${size.name}: no sideways scroll`).toBeLessThanOrEqual(o.vw);
  144 |     });
  145 |   });
  146 | }
  147 | 
  148 | test.describe('Issue 3: a blocked option name is `text` on surface-disabled (app)', () => {
  149 |   test('mark Oat milk unavailable from an order; on the phone menu the Oat milk row is disabled, its name is text on surface-disabled at >= 4.5, the control keeps the disabled look', async ({ stack, pair, browser }, testInfo) => {
  150 |     const { phone, tablet } = pair;
  151 |     const guest = await newPhone(browser);
  152 |     try {
  153 |       await openTablet(tablet, stack);
  154 |       await openPhone(phone, stack);
  155 |       await openPhone(guest.page, stack);
  156 |       const a = await placeOrder(phone, { name: 'Ann', lines: [{ item: 'Latte', options: ['Oat milk'] }] });
  157 |       await expect(tabletCard(tablet, a)).toBeVisible();
  158 |       await tabletOpenDetail(tablet, a);
  159 |       await tablet.getByRole('button', { name: 'Mark unavailable, Latte' }).click();
  160 |       await tablet.getByRole('dialog').getByText('Oat milk only', { exact: true }).click();
  161 |       await tablet.getByRole('dialog').getByRole('button', { name: 'Mark unavailable', exact: true }).click();
  162 |       await guest.page.getByRole('link', { name: /^Latte( from|\s+\$)/ }).click();
  163 |       const row = guest.page.locator('[data-part="option-row"][data-state="cant-be-chosen"]').first();
  164 |       await expect(row).toBeVisible();
  165 |       const m = await row.evaluate((el) => {
  166 |         const cv = document.createElement('canvas');
  167 |         cv.width = cv.height = 1;
  168 |         const cx = cv.getContext('2d', { willReadFrequently: true })!;
  169 |         const rgb = (c: string) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = '#000'; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return [d[0]!, d[1]!, d[2]!]; };
  170 |         const hex = (c: number[]) => '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase();
  171 |         const lum = (c: number[]) => { const f = (v: number) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]!) + 0.7152 * f(c[1]!) + 0.0722 * f(c[2]!); };
  172 |         const ratio = (a: number[], b: number[]) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
  173 |         const name = el.querySelector('[id$="-label"]') as HTMLElement;
  174 |         const tag = [...el.querySelectorAll('span')].find((s) => /unavailable/i.test(s.textContent ?? '') && s !== name);
  175 |         const bg = rgb(getComputedStyle(el).backgroundColor);
  176 |         const fg = rgb(getComputedStyle(name).color);
  177 |         const price = el.querySelector('[id$="-secondary"]') as HTMLElement | null;
  178 |         const input = el.querySelector('input') as HTMLInputElement;
  179 |         return {
  180 |           nameText: (name.textContent ?? '').trim(), nameColor: hex(fg), rowBg: hex(bg), ratio: ratio(fg, bg),
  181 |           priceColor: price ? hex(rgb(getComputedStyle(price).color)) : null,
  182 |           disabled: input.disabled, tag: tag ? (tag.textContent ?? '').trim() : null,
  183 |           rowTextColor: hex(rgb(getComputedStyle(el).color)),
  184 |         };
  185 |       });
  186 |       testInfo.annotations.push({ type: 'blocked-option', description: JSON.stringify(m) });
  187 |       expect.soft(m.nameText).toBe('Oat milk');
  188 |       expect.soft(m.disabled, 'the input is disabled').toBe(true);
  189 |       expect.soft(m.rowBg, 'row on surface-disabled').toBe('#E0D8C8');
  190 |       expect.soft(m.nameColor, 'name in the `text` colour').toBe('#281810');
  191 |       expect.soft(m.nameColor, 'not the disabled text colour').not.toBe('#887058');
  192 |       expect.soft(m.ratio, `name on surface-disabled (${m.nameColor} on ${m.rowBg}) >= 4.5`).toBeGreaterThanOrEqual(4.5);
  193 |       expect.soft(m.tag, 'the reason is also written ("Unavailable" tag)').toMatch(/unavailable/i);
  194 |       const c = await contrastScan(guest.page);
  195 |       testInfo.annotations.push({ type: 'contrast', description: `${c.textChecked} text items; lowest ${c.lowestText}` });
  196 |       expect.soft(c.textFailures, 'computed text contrast on the item page with a blocked option').toEqual([]);
  197 |       await guest.page.screenshot({ path: 'docs/qa/level-brew-brand/shots/rebrand/phone-blocked-option.jpg', type: 'jpeg', quality: 72, fullPage: true });
  198 |     } finally {
  199 |       await guest.close();
  200 |     }
  201 |   });
  202 | });
  203 | 
  204 | test.describe('Issue 5: links (app)', () => {
  205 |   test('inline links and a.btn are underlined; a.row and a.ocard--summary are exempt; computed on the phone and the tablet', async ({ stack, pair }, testInfo) => {
  206 |     const { phone, tablet } = pair;
  207 |     await openTablet(tablet, stack);
  208 |     await openPhone(phone, stack);
  209 |     const n = await placeOrder(phone, { name: 'Sam' });
  210 |     await expect(tabletCard(tablet, n)).toBeVisible();
  211 |     const probe = (page: Page) => page.evaluate(() => [...document.querySelectorAll<HTMLAnchorElement>('a[href]')].filter((a) => a.getBoundingClientRect().width > 0).map((a) => ({
```