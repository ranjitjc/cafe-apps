# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: level-brew-brand/final-recheck.spec.ts >> Blocked option row at large text (app) >> add mode, Oat milk unavailable: the blocked row (name, Unavailable tag, price) stays inside the screen at 320 px wide, text at 200%
- Location: level-brew-brand/final-recheck.spec.ts:206:5

# Error details

```
Error: row "Whole milk" right edge inside the 320 px screen

expect(received).toBeLessThanOrEqual(expected)

Expected: <= 320.5
Received:    323.9
```

```
Error: row "2% milk" right edge inside the 320 px screen

expect(received).toBeLessThanOrEqual(expected)

Expected: <= 320.5
Received:    323.9
```

```
Error: row "Oat milk" right edge inside the 320 px screen

expect(received).toBeLessThanOrEqual(expected)

Expected: <= 320.5
Received:    323.9
```

```
Error: row "Soy milk" right edge inside the 320 px screen

expect(received).toBeLessThanOrEqual(expected)

Expected: <= 320.5
Received:    323.9
```

```
Error: no sideways scroll

expect(received).toBeLessThanOrEqual(expected)

Expected: <= 320
Received:    324
```

# Page snapshot

```yaml
- generic [ref=e2]:
  - generic [ref=e3]:
    - banner [ref=e5]:
      - link "Back to menu" [ref=e6] [cursor=pointer]:
        - /url: /
        - generic [ref=e7]: Back
    - main [ref=e9]:
      - heading "Latte" [active] [level=1] [ref=e11]
      - group "Size" [ref=e12]:
        - generic [ref=e14] [cursor=pointer]:
          - radio "Regular" [checked] [ref=e15]
          - generic [ref=e18]: Regular
        - generic [ref=e20] [cursor=pointer]:
          - radio "Large" [ref=e21]
          - generic [ref=e23]: Large
          - generic [ref=e25]: +$0.50
      - group "Milk" [ref=e26]:
        - generic [ref=e28] [cursor=pointer]:
          - radio "Whole milk" [checked] [ref=e29]
          - generic [ref=e32]: Whole milk
        - generic [ref=e34] [cursor=pointer]:
          - radio "2% milk" [ref=e35]
          - generic [ref=e37]: 2% milk
        - generic [ref=e39]:
          - radio "Oat milk, unavailable" [disabled] [ref=e40]
          - generic [ref=e42]:
            - generic [ref=e43]: Oat milk
            - generic [ref=e44]: Unavailable
          - generic [ref=e49]: +$0.40
        - generic [ref=e50] [cursor=pointer]:
          - radio "Soy milk" [ref=e51]
          - generic [ref=e53]: Soy milk
          - generic [ref=e55]: +$0.40
      - group "Extras" [ref=e56]:
        - generic [ref=e58] [cursor=pointer]:
          - checkbox "Extra shot" [ref=e59]
          - generic [ref=e61]: Extra shot
          - generic [ref=e63]: +$0.60
        - generic [ref=e64] [cursor=pointer]:
          - checkbox "Vanilla syrup" [ref=e65]
          - generic [ref=e67]: Vanilla syrup
          - generic [ref=e69]: +$0.50
      - generic [ref=e70]:
        - generic [ref=e71]: Quantity
        - group "Quantity" [ref=e72]:
          - button "Decrease quantity" [disabled] [ref=e73]
          - status "Quantity" [ref=e75]: "1"
          - button "Increase quantity" [ref=e76]
        - paragraph [ref=e78]: The lowest quantity is 1.
    - generic [ref=e80]:
      - paragraph [ref=e81]: $3.40
      - button "Add to cart" [ref=e82]
  - status
```

# Test source

```ts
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
  204 | test.describe('Blocked option row at large text (app)', () => {
  205 |   for (const size of [{ name: '320', width: 320, height: 640 }, { name: '390', width: 390, height: 844 }]) {
  206 |     test(`add mode, Oat milk unavailable: the blocked row (name, Unavailable tag, price) stays inside the screen at ${size.name} px wide, text at 200%`, async ({ stack, pair, browser }, testInfo) => {
  207 |       const { phone, tablet } = pair;
  208 |       const guest = await newPhone(browser);
  209 |       try {
  210 |         await openTablet(tablet, stack);
  211 |         await openPhone(phone, stack);
  212 |         await openPhone(guest.page, stack);
  213 |         const a = await placeOrder(phone, { name: 'Ann', lines: [{ item: 'Latte', options: ['Oat milk'] }] });
  214 |         await expect(tabletCard(tablet, a)).toBeVisible();
  215 |         await tabletOpenDetail(tablet, a);
  216 |         await tablet.getByRole('button', { name: 'Mark unavailable, Latte' }).click();
  217 |         await tablet.getByRole('dialog').getByText('Oat milk only', { exact: true }).click();
  218 |         await tablet.getByRole('dialog').getByRole('button', { name: 'Mark unavailable', exact: true }).click();
  219 |         await guest.page.setViewportSize({ width: size.width, height: size.height });
  220 |         await guest.page.getByRole('link', { name: /^Latte( from|\s+\$)/ }).click();
  221 |         await expect(guest.page.locator('[data-part="option-row"][data-state="cant-be-chosen"]').first()).toBeVisible();
  222 |         await zoom200(guest.page);
  223 |         const rows = await optionRowGeometry(guest.page);
  224 |         testInfo.annotations.push({ type: 'rows', description: JSON.stringify(rows.map((r) => `${r.label}|${r.price ?? '-'}|${r.rowLeft}..${r.rowRight}/${r.vw}`)) });
  225 |         for (const r of rows) expect.soft(r.rowRight, `row "${r.label}" right edge inside the ${r.vw} px screen`).toBeLessThanOrEqual(r.vw + 0.5);
> 226 |         expect.soft(rows[0]!.scrollW, 'no sideways scroll').toBeLessThanOrEqual(rows[0]!.vw);
      |                                                             ^ Error: no sideways scroll
  227 |         const tag = await guest.page.evaluate(() => {
  228 |           const row = document.querySelector('[data-part="option-row"][data-state="cant-be-chosen"]')!;
  229 |           const tg = [...row.querySelectorAll('span')].find((s) => /^\s*Unavailable\s*$/.test(s.textContent ?? '') && s.children.length <= 1) as HTMLElement | undefined;
  230 |           const b = tg?.getBoundingClientRect();
  231 |           const rb = row.getBoundingClientRect();
  232 |           return { tagWidth: b ? Math.round(b.width) : null, rowWidth: Math.round(rb.width), rowPadding: getComputedStyle(row).paddingInlineStart };
  233 |         });
  234 |         testInfo.annotations.push({ type: 'tag', description: JSON.stringify(tag) });
  235 |       } finally {
  236 |         await guest.close();
  237 |       }
  238 |     });
  239 |   }
  240 | });
  241 | 
  242 | test.describe('Issue 5: links (app)', () => {
  243 |   test('inline links and a.btn are underlined; a.row and a.ocard--summary are exempt; computed on the phone and the tablet', async ({ stack, pair }, testInfo) => {
  244 |     const { phone, tablet } = pair;
  245 |     await openTablet(tablet, stack);
  246 |     await openPhone(phone, stack);
  247 |     const n = await placeOrder(phone, { name: 'Sam' });
  248 |     await expect(tabletCard(tablet, n)).toBeVisible();
  249 |     const probe = (page: Page) => page.evaluate(() => [...document.querySelectorAll<HTMLAnchorElement>('a[href]')].filter((a) => a.getBoundingClientRect().width > 0).map((a) => ({
  250 |       cls: a.className.toString().split(' ').filter(Boolean).slice(0, 4).join('.') || '(none)', text: (a.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 30), u: getComputedStyle(a).textDecorationLine.includes('underline'),
  251 |     })));
  252 |     for (const [name, page] of [['phone order page', phone], ['tablet board', tablet]] as const) {
  253 |       const links = await probe(page);
  254 |       testInfo.annotations.push({ type: 'links', description: `${name}: ${JSON.stringify(links)}` });
  255 |       for (const l of links) {
  256 |         const exempt = /(^|\.)row(\.|$)|ocard--summary|ocard/.test(l.cls);
  257 |         if (/btn/.test(l.cls)) expect.soft(l.u, `${name}: a.btn "${l.text}" underlined`).toBe(true);
  258 |         if (exempt && !/btn/.test(l.cls)) expect.soft(l.u, `${name}: row/card link "${l.text}" (${l.cls}) not underlined (exempt)`).toBe(false);
  259 |       }
  260 |     }
  261 |     await phone.goto(stack.phoneUrl);
  262 |     const menu = await probe(phone);
  263 |     testInfo.annotations.push({ type: 'links', description: `phone menu: ${JSON.stringify(menu)}` });
  264 |   });
  265 | });
  266 | 
  267 | test.describe('Numerals fix: order numbers inside headings (app)', () => {
  268 |   test('tablet T2 heading and phone order heading: digits in Public Sans with tabular figures, text and accessible name unchanged', async ({ stack, pair }, testInfo) => {
  269 |     const { phone, tablet } = pair;
  270 |     await openTablet(tablet, stack);
  271 |     await openPhone(phone, stack);
  272 |     const n = await placeOrder(phone, { name: 'Sam', lines: [{ item: 'Latte', options: ['Oat milk'] }, { item: 'Banana bread' }] });
  273 |     await expect(tabletCard(tablet, n)).toBeVisible();
  274 |     const inspect = (h: ReturnType<Page['locator']>) => h.evaluate((el) => {
  275 |       const fam = (e: Element) => { const cs = getComputedStyle(e); return { family: cs.fontFamily, numeric: cs.fontVariantNumeric, weight: cs.fontWeight }; };
  276 |       const digitsSpans = [...el.querySelectorAll('*')].filter((c) => /\d/.test(c.textContent ?? '') && c.children.length === 0).map((c) => ({ text: c.textContent, ...fam(c) }));
  277 |       return { text: (el.textContent ?? '').trim().replace(/\s+/g, ' '), heading: fam(el), digitsSpans, html: el.innerHTML.slice(0, 300) };
  278 |     });
  279 |     // tablet T2
  280 |     await tabletOpenDetail(tablet, n);
  281 |     const th = tablet.getByRole('heading', { level: 1, name: new RegExp(`^Order ${n},`) });
  282 |     await expect(th, 'accessible name is "Order n, Sam ..." as before').toBeVisible();
  283 |     const t = await inspect(th);
  284 |     testInfo.annotations.push({ type: 'tablet-h1', description: JSON.stringify(t) });
  285 |     expect.soft(t.heading.family, 'rest of the T2 heading stays Fraunces').toMatch(/^"?Fraunces/);
  286 |     expect.soft(t.digitsSpans.length, 'the digits sit in their own element').toBeGreaterThan(0);
  287 |     for (const d of t.digitsSpans) {
  288 |       expect.soft(d.family, `digits "${d.text}" are Public Sans`).toMatch(/^"?Public Sans/);
  289 |       expect.soft(d.numeric, `digits "${d.text}" tabular`).toContain('tabular-nums');
  290 |     }
  291 |     expect.soft(t.text, 'text content unchanged').toMatch(new RegExp(`^Order ${n}, Sam`));
  292 |     // QA fix (run 074930): the old regex also matched a one-digit number; the digits element must hold exactly the number
  293 |     expect.soft(t.digitsSpans.map((d) => d.text), 'the digits element holds exactly the order number').toContain(String(n));
  294 |     // phone order page
  295 |     const ph = phone.getByRole('heading', { level: 1, name: `Order ${n}`, exact: true });
  296 |     await expect(ph, 'phone accessible name is exactly "Order n"').toBeVisible();
  297 |     const p = await inspect(ph);
  298 |     testInfo.annotations.push({ type: 'phone-h1', description: JSON.stringify(p) });
  299 |     expect.soft(p.text).toBe(`Order ${n}`);
  300 |     const own = p.digitsSpans.length ? p.digitsSpans : [{ text: String(n), ...p.heading }];
  301 |     for (const d of own) {
  302 |       expect.soft(d.family, `phone digits "${d.text}" are Public Sans`).toMatch(/^"?Public Sans/);
  303 |       expect.soft(d.numeric, `phone digits "${d.text}" tabular`).toContain('tabular-nums');
  304 |     }
  305 |   });
  306 | });
  307 | 
```