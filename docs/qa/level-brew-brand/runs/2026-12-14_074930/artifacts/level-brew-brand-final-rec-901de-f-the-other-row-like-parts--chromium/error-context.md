# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: level-brew-brand/final-recheck.spec.ts >> Issue 1: option rows at 320 px wide, text at 200% (app) >> swap picker and cart rows at 200%: nothing wider than the screen (no regression of the other row-like parts)
- Location: level-brew-brand/final-recheck.spec.ts:83:5

# Error details

```
Error: swap confirmation at 320: nothing past the screen edge

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 6

- Array []
+ Array [
+   "label \"Whole milk\" 32..324 of 320",
+   "label \"2% milk\" 32..324 of 320",
+   "label \"Oat milkUnavailable+$0.40\" 32..324 of 320",
+   "label \"Soy milk+$0.40\" 32..324 of 320",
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
- generic [ref=f1e2]:
  - generic [ref=f1e3]:
    - banner [ref=f1e5]:
      - link "Back to menu" [ref=f1e6] [cursor=pointer]:
        - /url: /
        - generic [ref=f1e7]: Back
    - main [ref=f1e9]:
      - heading "Your cart" [level=1] [ref=f1e10]
      - generic [ref=f1e11]:
        - paragraph [ref=f1e12]: Your cart is empty.
        - paragraph [ref=f1e13]: Add something from the menu to get started.
        - link "Back to menu" [ref=f1e15] [cursor=pointer]:
          - /url: /
  - status
```

# Test source

```ts
  9   | // Final re-check of the rebrand fixes (QA review docs/qa/level-brew-brand/reviews/2026-12-14-rebrand.md, issues 1, 3, 5 and
  10  | // the numerals fix). Sources:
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
  43  |         priceAtInlineEnd: pb ? (rtl ? pb.left - rb.left <= 17 : rb.right - pb.right <= 17) : null,
  44  |         scrollW: document.documentElement.scrollWidth,
  45  |         rtl,
  46  |       };
  47  |     });
  48  |   });
  49  | }
  50  | 
  51  | for (const size of [{ name: '320', width: 320, height: 640 }, { name: '390', width: 390, height: 844 }]) {
  52  |   test.describe(`Issue 1: option rows at ${size.name} px wide, text at 200% (app)`, () => {
  53  |     test('P2 Latte rows: every row ends inside the screen, no sideways scroll, the price stays inside its row at the inline end (wrapped under the name when needed); a long label wraps', async ({ stack, browser }, testInfo) => {
  54  |       const context = await browser.newContext({ viewport: { width: size.width, height: size.height }, hasTouch: true, timezoneId: 'Europe/London', locale: 'en-US' });
  55  |       const page = await context.newPage();
  56  |       await page.goto(stack.phoneUrl);
  57  |       await page.getByRole('link', { name: /^Latte( from|\s+\$)/ }).click();
  58  |       await expect(page.getByRole('heading', { level: 1, name: 'Latte' })).toBeVisible();
  59  |       await zoom200(page);
  60  |       const rows = await optionRowGeometry(page);
  61  |       expect(rows.length, 'P2 has option rows').toBeGreaterThan(5);
  62  |       testInfo.annotations.push({ type: 'rows', description: JSON.stringify(rows.map((r) => `${r.label}|${r.price ?? '-'}|right ${r.rowRight}/${r.vw}|wrapped ${r.wrapped}`)) });
  63  |       for (const r of rows) {
  64  |         expect.soft(r.rowRight, `row "${r.label}" right edge inside the ${r.vw} px screen`).toBeLessThanOrEqual(r.vw + 0.5);
  65  |         expect.soft(r.rowLeft, `row "${r.label}" left edge on screen`).toBeGreaterThanOrEqual(-0.5);
  66  |         if (r.price) {
  67  |           expect.soft(r.priceInsideRow, `price "${r.price}" of "${r.label}" is inside its row`).toBe(true);
  68  |           expect.soft(r.priceAtInlineEnd, `price "${r.price}" of "${r.label}" sits at the inline end of the row`).toBe(true);
  69  |         }
  70  |       }
  71  |       expect.soft(rows[0]!.scrollW, 'no sideways scroll').toBeLessThanOrEqual(rows[0]!.vw);
  72  |       // a very long label (not in the menu: injected as a stress test) wraps and does not widen the row
  73  |       await page.evaluate(() => {
  74  |         const n = document.querySelector('[data-part="option-row"] [id$="-label"]');
  75  |         if (n) n.textContent = 'Oat milk with a very long descriptive name that cannot possibly fit on one line, Extraordinarily';
  76  |       });
  77  |       const after = await optionRowGeometry(page);
  78  |       expect.soft(after[0]!.rowRight, 'long label: row still inside the screen').toBeLessThanOrEqual(after[0]!.vw + 0.5);
  79  |       expect.soft(after[0]!.scrollW, 'long label: no sideways scroll').toBeLessThanOrEqual(after[0]!.vw);
  80  |       await context.close();
  81  |     });
  82  | 
  83  |     test('swap picker and cart rows at 200%: nothing wider than the screen (no regression of the other row-like parts)', async ({ stack, pair }) => {
  84  |       const { phone, tablet } = pair;
  85  |       await phone.setViewportSize({ width: size.width, height: size.height });
  86  |       await openTablet(tablet, stack);
  87  |       await openPhone(phone, stack);
  88  |       const n = await placeOrder(phone, { name: 'Sam', lines: [{ item: 'Latte', options: ['Oat milk'] }, { item: 'Banana bread' }] });
  89  |       await expect(tabletCard(tablet, n)).toBeVisible();
  90  |       await tabletOpenDetail(tablet, n);
  91  |       await tabletMarkUnavailable(tablet, 'Latte', 'Oat milk only');
  92  |       await expect(phoneCard(phone, n)).toContainText('Swap or refund needed');
  93  |       await zoom200(phone);
  94  |       await phoneCard(phone, n).getByRole('link', { name: 'Choose a swap for Latte' }).click();
  95  |       await expect(phone.getByRole('link', { name: /^Americano/ })).toBeVisible();
  96  |       await zoom200(phone);
  97  |       const wide = async (where: string) => {
  98  |         const o = await phone.evaluate(() => {
  99  |           const vw = document.documentElement.clientWidth;
  100 |           const out: string[] = [];
  101 |           for (const el of document.querySelectorAll<HTMLElement>('a, button, label, [data-part="option-row"], li, article')) {
  102 |             const b = el.getBoundingClientRect();
  103 |             if (!b.width || !b.height) continue;
  104 |             if (b.right > vw + 0.5 || b.left < -0.5) out.push(`${el.tagName.toLowerCase()} "${(el.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 30)}" ${Math.round(b.left)}..${Math.round(b.right)} of ${vw}`);
  105 |           }
  106 |           return { out, sw: document.documentElement.scrollWidth, vw };
  107 |         });
  108 |         expect.soft(o.out, `${where}: nothing past the screen edge`).toEqual([]);
> 109 |         expect.soft(o.sw, `${where}: no sideways scroll`).toBeLessThanOrEqual(o.vw);
      |                                                           ^ Error: swap confirmation at 320: no sideways scroll
  110 |       };
  111 |       await wide(`swap picker at ${size.name}`);
  112 |       // the choice page of one swap target (the "Swap for" confirmation with the price difference)
  113 |       await phone.getByRole('link', { name: /^Americano/ }).click();
  114 |       await expect(phone.getByRole('button', { name: 'Swap for Americano' })).toBeVisible();
  115 |       await zoom200(phone);
  116 |       await wide(`swap confirmation at ${size.name}`);
  117 |       await phone.goBack();
  118 |       await phone.goto(`${stack.phoneUrl}/basket`);
  119 |       await wide(`cart or order page at ${size.name}`);
  120 |     });
  121 |   });
  122 | }
  123 | 
  124 | test.describe('Issue 3: a blocked option name is `text` on surface-disabled (app)', () => {
  125 |   test('mark Oat milk unavailable from an order; on the phone menu the Oat milk row is disabled, its name is text on surface-disabled at >= 4.5, the control keeps the disabled look', async ({ stack, pair, browser }, testInfo) => {
  126 |     const { phone, tablet } = pair;
  127 |     const guest = await newPhone(browser);
  128 |     try {
  129 |       await openTablet(tablet, stack);
  130 |       await openPhone(phone, stack);
  131 |       await openPhone(guest.page, stack);
  132 |       const a = await placeOrder(phone, { name: 'Ann', lines: [{ item: 'Latte', options: ['Oat milk'] }] });
  133 |       await expect(tabletCard(tablet, a)).toBeVisible();
  134 |       await tabletOpenDetail(tablet, a);
  135 |       await tablet.getByRole('button', { name: 'Mark unavailable, Latte' }).click();
  136 |       await tablet.getByRole('dialog').getByText('Oat milk only', { exact: true }).click();
  137 |       await tablet.getByRole('dialog').getByRole('button', { name: 'Mark unavailable', exact: true }).click();
  138 |       await guest.page.getByRole('link', { name: /^Latte( from|\s+\$)/ }).click();
  139 |       const row = guest.page.locator('[data-part="option-row"][data-state="cant-be-chosen"]').first();
  140 |       await expect(row).toBeVisible();
  141 |       const m = await row.evaluate((el) => {
  142 |         const cv = document.createElement('canvas');
  143 |         cv.width = cv.height = 1;
  144 |         const cx = cv.getContext('2d', { willReadFrequently: true })!;
  145 |         const rgb = (c: string) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = '#000'; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return [d[0]!, d[1]!, d[2]!]; };
  146 |         const hex = (c: number[]) => '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase();
  147 |         const lum = (c: number[]) => { const f = (v: number) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]!) + 0.7152 * f(c[1]!) + 0.0722 * f(c[2]!); };
  148 |         const ratio = (a: number[], b: number[]) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
  149 |         const name = el.querySelector('[id$="-label"]') as HTMLElement;
  150 |         const tag = [...el.querySelectorAll('span')].find((s) => /unavailable/i.test(s.textContent ?? '') && s !== name);
  151 |         const bg = rgb(getComputedStyle(el).backgroundColor);
  152 |         const fg = rgb(getComputedStyle(name).color);
  153 |         const price = el.querySelector('[id$="-secondary"]') as HTMLElement | null;
  154 |         const input = el.querySelector('input') as HTMLInputElement;
  155 |         return {
  156 |           nameText: (name.textContent ?? '').trim(), nameColor: hex(fg), rowBg: hex(bg), ratio: ratio(fg, bg),
  157 |           priceColor: price ? hex(rgb(getComputedStyle(price).color)) : null,
  158 |           disabled: input.disabled, tag: tag ? (tag.textContent ?? '').trim() : null,
  159 |           rowTextColor: hex(rgb(getComputedStyle(el).color)),
  160 |         };
  161 |       });
  162 |       testInfo.annotations.push({ type: 'blocked-option', description: JSON.stringify(m) });
  163 |       expect.soft(m.nameText).toBe('Oat milk');
  164 |       expect.soft(m.disabled, 'the input is disabled').toBe(true);
  165 |       expect.soft(m.rowBg, 'row on surface-disabled').toBe('#E0D8C8');
  166 |       expect.soft(m.nameColor, 'name in the `text` colour').toBe('#281810');
  167 |       expect.soft(m.nameColor, 'not the disabled text colour').not.toBe('#887058');
  168 |       expect.soft(m.ratio, `name on surface-disabled (${m.nameColor} on ${m.rowBg}) >= 4.5`).toBeGreaterThanOrEqual(4.5);
  169 |       expect.soft(m.tag, 'the reason is also written ("Unavailable" tag)').toMatch(/unavailable/i);
  170 |       const c = await contrastScan(guest.page);
  171 |       testInfo.annotations.push({ type: 'contrast', description: `${c.textChecked} text items; lowest ${c.lowestText}` });
  172 |       expect.soft(c.textFailures, 'computed text contrast on the item page with a blocked option').toEqual([]);
  173 |       await guest.page.screenshot({ path: 'docs/qa/level-brew-brand/shots/rebrand/phone-blocked-option.jpg', type: 'jpeg', quality: 72, fullPage: true });
  174 |     } finally {
  175 |       await guest.close();
  176 |     }
  177 |   });
  178 | });
  179 | 
  180 | test.describe('Issue 5: links (app)', () => {
  181 |   test('inline links and a.btn are underlined; a.row and a.ocard--summary are exempt; computed on the phone and the tablet', async ({ stack, pair }, testInfo) => {
  182 |     const { phone, tablet } = pair;
  183 |     await openTablet(tablet, stack);
  184 |     await openPhone(phone, stack);
  185 |     const n = await placeOrder(phone, { name: 'Sam' });
  186 |     await expect(tabletCard(tablet, n)).toBeVisible();
  187 |     const probe = (page: Page) => page.evaluate(() => [...document.querySelectorAll<HTMLAnchorElement>('a[href]')].filter((a) => a.getBoundingClientRect().width > 0).map((a) => ({
  188 |       cls: a.className.toString().split(' ').filter(Boolean).slice(0, 4).join('.') || '(none)', text: (a.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 30), u: getComputedStyle(a).textDecorationLine.includes('underline'),
  189 |     })));
  190 |     for (const [name, page] of [['phone order page', phone], ['tablet board', tablet]] as const) {
  191 |       const links = await probe(page);
  192 |       testInfo.annotations.push({ type: 'links', description: `${name}: ${JSON.stringify(links)}` });
  193 |       for (const l of links) {
  194 |         const exempt = /(^|\.)row(\.|$)|ocard--summary|ocard/.test(l.cls);
  195 |         if (/btn/.test(l.cls)) expect.soft(l.u, `${name}: a.btn "${l.text}" underlined`).toBe(true);
  196 |         if (exempt && !/btn/.test(l.cls)) expect.soft(l.u, `${name}: row/card link "${l.text}" (${l.cls}) not underlined (exempt)`).toBe(false);
  197 |       }
  198 |     }
  199 |     await phone.goto(stack.phoneUrl);
  200 |     const menu = await probe(phone);
  201 |     testInfo.annotations.push({ type: 'links', description: `phone menu: ${JSON.stringify(menu)}` });
  202 |   });
  203 | });
  204 | 
  205 | test.describe('Numerals fix: order numbers inside headings (app)', () => {
  206 |   test('tablet T2 heading and phone order heading: digits in Public Sans with tabular figures, text and accessible name unchanged', async ({ stack, pair }, testInfo) => {
  207 |     const { phone, tablet } = pair;
  208 |     await openTablet(tablet, stack);
  209 |     await openPhone(phone, stack);
```