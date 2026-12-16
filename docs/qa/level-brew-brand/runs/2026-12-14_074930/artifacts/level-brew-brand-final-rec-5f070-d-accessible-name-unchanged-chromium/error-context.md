# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: level-brew-brand/final-recheck.spec.ts >> Numerals fix: order numbers inside headings (app) >> tablet T2 heading and phone order heading: digits in Public Sans with tabular figures, text and accessible name unchanged
- Location: level-brew-brand/final-recheck.spec.ts:206:3

# Error details

```
Error: no extra spaces or characters inside the number

expect(received).not.toMatch(expected)

Expected pattern: not /Order\s1/
Received string:      "Order 1, Sam"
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
          - generic [ref=e10]: Received
          - paragraph [ref=e16]: We've got your order. We'll start making it soon.
          - paragraph [ref=e17]: ASAP
          - paragraph [ref=e18]: Ready around 10:10 AM
          - paragraph [ref=e19]:
            - generic [ref=e20]: Placed 10:00 AM
        - list [ref=e21]:
          - listitem [ref=e22]:
            - generic [ref=e23]:
              - generic [ref=e24]:
                - generic [ref=e25]: 1 x Latte
                - generic [ref=e27]: Regular, Oat milk
              - generic [ref=e28]: $3.80
          - listitem [ref=e29]:
            - generic [ref=e30]:
              - generic [ref=e31]: 1 x Banana bread
              - generic [ref=e34]: $3.00
        - generic [ref=e35]:
          - paragraph [ref=e36]: Paid
          - paragraph [ref=e37]: Total $6.80
        - button "Cancel order" [ref=e39]
      - generic [ref=e42]:
        - generic [ref=e43]: This order is saved on this phone. Open 127.0.0.1:22480 again to find it.
        - button "Close message" [ref=e48]:
          - generic [ref=e49]: Close
    - status
  - generic: Paying…
```

# Test source

```ts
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
  210 |     const n = await placeOrder(phone, { name: 'Sam', lines: [{ item: 'Latte', options: ['Oat milk'] }, { item: 'Banana bread' }] });
  211 |     await expect(tabletCard(tablet, n)).toBeVisible();
  212 |     const inspect = (h: ReturnType<Page['locator']>) => h.evaluate((el) => {
  213 |       const fam = (e: Element) => { const cs = getComputedStyle(e); return { family: cs.fontFamily, numeric: cs.fontVariantNumeric, weight: cs.fontWeight }; };
  214 |       const digitsSpans = [...el.querySelectorAll('*')].filter((c) => /\d/.test(c.textContent ?? '') && c.children.length === 0).map((c) => ({ text: c.textContent, ...fam(c) }));
  215 |       return { text: (el.textContent ?? '').trim().replace(/\s+/g, ' '), heading: fam(el), digitsSpans, html: el.innerHTML.slice(0, 300) };
  216 |     });
  217 |     // tablet T2
  218 |     await tabletOpenDetail(tablet, n);
  219 |     const th = tablet.getByRole('heading', { level: 1, name: new RegExp(`^Order ${n},`) });
  220 |     await expect(th, 'accessible name is "Order n, Sam ..." as before').toBeVisible();
  221 |     const t = await inspect(th);
  222 |     testInfo.annotations.push({ type: 'tablet-h1', description: JSON.stringify(t) });
  223 |     expect.soft(t.heading.family, 'rest of the T2 heading stays Fraunces').toMatch(/^"?Fraunces/);
  224 |     expect.soft(t.digitsSpans.length, 'the digits sit in their own element').toBeGreaterThan(0);
  225 |     for (const d of t.digitsSpans) {
  226 |       expect.soft(d.family, `digits "${d.text}" are Public Sans`).toMatch(/^"?Public Sans/);
  227 |       expect.soft(d.numeric, `digits "${d.text}" tabular`).toContain('tabular-nums');
  228 |     }
  229 |     expect.soft(t.text, 'text content unchanged').toMatch(new RegExp(`^Order ${n}, Sam`));
> 230 |     expect.soft(t.text, 'no extra spaces or characters inside the number').not.toMatch(new RegExp(`Order ${String(n).split('').join(' ')}`.replace(/ /g, '\\s')) );
      |                                                                                ^ Error: no extra spaces or characters inside the number
  231 |     // phone order page
  232 |     const ph = phone.getByRole('heading', { level: 1, name: `Order ${n}`, exact: true });
  233 |     await expect(ph, 'phone accessible name is exactly "Order n"').toBeVisible();
  234 |     const p = await inspect(ph);
  235 |     testInfo.annotations.push({ type: 'phone-h1', description: JSON.stringify(p) });
  236 |     expect.soft(p.text).toBe(`Order ${n}`);
  237 |     const own = p.digitsSpans.length ? p.digitsSpans : [{ text: String(n), ...p.heading }];
  238 |     for (const d of own) {
  239 |       expect.soft(d.family, `phone digits "${d.text}" are Public Sans`).toMatch(/^"?Public Sans/);
  240 |       expect.soft(d.numeric, `phone digits "${d.text}" tabular`).toContain('tabular-nums');
  241 |     }
  242 |   });
  243 | });
  244 | 
```