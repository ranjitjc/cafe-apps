# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: order-ahead-phone/large-text.spec.ts >> Phone rows at 200% text (app), 390 wide >> P2: tabbing to each option row keeps at least part of the row, and the focused input, below the sticky header (WCAG 2.4.11 AA: not entirely hidden)
- Location: order-ahead-phone/large-text.spec.ts:75:5

# Error details

```
Error: a focused row is never entirely behind the sticky header (WCAG 2.4.11)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "A \"Back to menu\"",
+   "A \"Back to menu\"",
+ ]
```

# Page snapshot

```yaml
- generic [ref=e2]:
  - generic [ref=e3]:
    - banner [ref=e5]:
      - link "Back to menu" [ref=e6] [cursor=pointer]:
        - /url: /
        - generic [ref=e7]: Back
    - main [ref=e8]:
      - heading "Latte" [level=1] [ref=e10]
      - group "Size" [ref=e11]:
        - generic [ref=e13] [cursor=pointer]:
          - radio "Regular" [checked] [ref=e14]
          - generic [ref=e17]: Regular
        - generic [ref=e19] [cursor=pointer]:
          - radio "Large" [ref=e20]
          - generic [ref=e22]: Large
          - generic [ref=e24]: +$0.50
      - group "Milk" [ref=e25]:
        - generic [ref=e27] [cursor=pointer]:
          - radio "Whole milk" [checked] [ref=e28]
          - generic [ref=e31]: Whole milk
        - generic [ref=e33] [cursor=pointer]:
          - radio "2% milk" [ref=e34]
          - generic [ref=e36]: 2% milk
        - generic [ref=e38] [cursor=pointer]:
          - radio "Oat milk" [ref=e39]
          - generic [ref=e41]: Oat milk
          - generic [ref=e43]: +$0.40
        - generic [ref=e44] [cursor=pointer]:
          - radio "Soy milk" [ref=e45]
          - generic [ref=e47]: Soy milk
          - generic [ref=e49]: +$0.40
      - group "Extras" [ref=e50]:
        - generic [ref=e52] [cursor=pointer]:
          - checkbox "Extra shot" [ref=e53]
          - generic [ref=e55]: Extra shot
          - generic [ref=e57]: +$0.60
        - generic [ref=e58] [cursor=pointer]:
          - checkbox "Vanilla syrup" [ref=e59]
          - generic [ref=e61]: Vanilla syrup
          - generic [ref=e63]: +$0.50
      - generic [ref=e64]:
        - generic [ref=e65]: Quantity
        - group "Quantity" [ref=e66]:
          - button "Decrease quantity" [disabled] [ref=e67]
          - status "Quantity" [ref=e69]: "1"
          - button "Increase quantity" [ref=e70]
        - paragraph [ref=e72]: The lowest quantity is 1.
    - generic [ref=e74]:
      - paragraph [ref=e75]: $3.40
      - button "Add to cart" [active] [ref=e76]
  - status
```

# Test source

```ts
  2   | import { trackExternalRequests } from '../lib/checks';
  3   | import type { Page } from '@playwright/test';
  4   | import { pairPlaceAndOpen, pageText } from '../order-ahead/helpers';
  5   | import { addLatte, expectNoOverflowNamed, settleAnimations, zoomText200 } from './helpers';
  6   | 
  7   | // Checkpoint 6 final re-check: rows that wrap at 200% text, and the phone's first load with a clock
  8   | // a day off the server's.
  9   | // Sources:
  10  | //  - docs/design-system/README.md line 61 (320 px wide and 200% text without horizontal scrolling)
  11  | //    and line 211 (nothing cut off at 200% text); WCAG 1.4.4, 1.4.10, 2.4.11
  12  | //  - docs/design-system/components.md section 9 "Banner layout and large text" (the action row wraps
  13  | //    under the message), section 3 "Option row layout and large text", section 6 "Other rows with a
  14  | //    trailing part" (cart item row)
  15  | //  - docs/qa/order-ahead/reviews/2026-12-08_code-review-rerun.md issues 10 and 11, and
  16  | //    2026-12-08-sync-check.md issue 1
  17  | //  - docs/ux/order-ahead/order-contract.md section 5.5 "Offline on first load"; phone flow P6-0a,
  18  | //    P6-0b, P6-0c
  19  | 
  20  | const SIZES = [
  21  |   { name: '390 wide', width: 390, height: 844 },
  22  |   { name: '320 wide', width: 320, height: 640 },
  23  | ] as const;
  24  | 
  25  | /** Names every visible control and every price whose box leaves the viewport sideways. */
  26  | async function sidewaysCulprits(page: Page): Promise<string[]> {
  27  |   return page.evaluate(() => {
  28  |     const vw = document.documentElement.clientWidth;
  29  |     const out: string[] = [];
  30  |     const sel = 'button, a[href], input:not(.sr-only), select, [data-part="option-row"]';
  31  |     for (const el of document.querySelectorAll<HTMLElement>(sel)) {
  32  |       const b = el.getBoundingClientRect();
  33  |       if (b.width === 0 || b.height === 0) continue;
  34  |       if (b.left < -0.5 || b.right > vw + 0.5)
  35  |         out.push(`${el.tagName.toLowerCase()} "${(el.getAttribute('aria-label') ?? el.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 30)}" left=${Math.round(b.left)} right=${Math.round(b.right)} (viewport ${vw})`);
  36  |     }
  37  |     const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  38  |     for (let n = walker.nextNode(); n; n = walker.nextNode()) {
  39  |       if (!/\$\d/.test(n.textContent ?? '')) continue;
  40  |       const r = document.createRange();
  41  |       r.selectNodeContents(n);
  42  |       const b = r.getBoundingClientRect();
  43  |       if (b.width && (b.left < -0.5 || b.right > vw + 0.5))
  44  |         out.push(`price text "${(n.textContent ?? '').trim().slice(0, 20)}" left=${Math.round(b.left)} right=${Math.round(b.right)}`);
  45  |     }
  46  |     return out;
  47  |   });
  48  | }
  49  | 
  50  | for (const size of SIZES) {
  51  |   test.describe(`Phone rows at 200% text (app), ${size.name}`, () => {
  52  |     test('P2 option rows wrap inside the column (issue 11), the radio dot still shows, and every control and price stays on screen', async ({ stack, browser }) => {
  53  |       const context = await browser.newContext({ viewport: { width: size.width, height: size.height }, hasTouch: true, timezoneId: 'Europe/London', locale: 'en-US' });
  54  |       const page = await context.newPage();
  55  |       await page.goto(stack.phoneUrl);
  56  |       await page.getByRole('link', { name: /^Latte( from|\s+\$)/ }).click();
  57  |       await expect(page.getByRole('heading', { level: 1, name: 'Latte' })).toBeVisible();
  58  |       await zoomText200(page);
  59  |       await settleAnimations(page);
  60  |       await expectNoOverflowNamed(page, `P2 at ${size.name}, 200% text`);
  61  |       expect.soft(await sidewaysCulprits(page), 'P2: controls and prices inside the viewport').toEqual([]);
  62  |       const rows = page.locator('[data-part="option-row"]');
  63  |       expect(await rows.count(), 'P2 has option rows').toBeGreaterThan(3);
  64  |       // the checked radio shows its dot (the indicator class must exist in the stylesheet)
  65  |       const dot = page.locator('[data-part="radio-dot"]').first();
  66  |       const box = await dot.evaluate((el) => {
  67  |         const r = el.getBoundingClientRect();
  68  |         return { w: r.width, h: r.height, display: getComputedStyle(el).display };
  69  |       });
  70  |       expect.soft(box.display, 'the checked radio dot is displayed').not.toBe('none');
  71  |       expect.soft(box.w, 'the checked radio dot has a size').toBeGreaterThan(3);
  72  |       await context.close();
  73  |     });
  74  | 
  75  |     test('P2: tabbing to each option row keeps at least part of the row, and the focused input, below the sticky header (WCAG 2.4.11 AA: not entirely hidden)', async ({ stack, browser }, testInfo) => {
  76  |       const context = await browser.newContext({ viewport: { width: size.width, height: size.height }, hasTouch: true, timezoneId: 'Europe/London', locale: 'en-US' });
  77  |       const page = await context.newPage();
  78  |       await page.goto(stack.phoneUrl);
  79  |       await page.getByRole('link', { name: /^Latte( from|\s+\$)/ }).click();
  80  |       await expect(page.getByRole('heading', { level: 1, name: 'Latte' })).toBeVisible();
  81  |       await zoomText200(page);
  82  |       await settleAnimations(page);
  83  |       const report: string[] = [];
  84  |       const entirelyHidden: string[] = [];
  85  |       for (let i = 0; i < 25; i++) {
  86  |         await page.keyboard.press('Tab');
  87  |         const r = await page.evaluate(() => {
  88  |           const a = document.activeElement as HTMLElement | null;
  89  |           if (!a || a === document.body) return null;
  90  |           const row = (a instanceof HTMLInputElement && a.closest('label')) || a;
  91  |           const b = row.getBoundingClientRect();
  92  |           const sticky = document.querySelector('[data-part="sticky-top"]')?.getBoundingClientRect().bottom ?? 0;
  93  |           const hidden = Math.max(0, Math.min(b.bottom, sticky) - Math.max(b.top, 0));
  94  |           const name = (a.getAttribute('aria-label') ?? row.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 28);
  95  |           return { name, tag: a.tagName, rowH: Math.round(b.height), hiddenPx: Math.round(hidden), visibleBelow: Math.round(b.bottom - Math.max(sticky, b.top)) };
  96  |         });
  97  |         if (!r) continue;
  98  |         report.push(`${r.tag} "${r.name}": row ${r.rowH}px, ${r.hiddenPx}px under the sticky header, ${r.visibleBelow}px visible`);
  99  |         if (r.visibleBelow <= 0) entirelyHidden.push(`${r.tag} "${r.name}"`);
  100 |       }
  101 |       testInfo.annotations.push({ type: 'focus under the sticky header', description: report.join(' | ') });
> 102 |       expect.soft(entirelyHidden, 'a focused row is never entirely behind the sticky header (WCAG 2.4.11)').toEqual([]);
      |                                                                                                             ^ Error: a focused row is never entirely behind the sticky header (WCAG 2.4.11)
  103 |       await context.close();
  104 |     });
  105 | 
  106 |     test('P3 cart: with three lines, rows wrap inside the column and the price, edit and remove controls stay on screen (issue 11 follow-up, components.md section 6)', async ({ stack, browser }) => {
  107 |       const context = await browser.newContext({ viewport: { width: size.width, height: size.height }, hasTouch: true, timezoneId: 'Europe/London', locale: 'en-US' });
  108 |       const page = await context.newPage();
  109 |       await page.goto(stack.phoneUrl);
  110 |       await addLatte(page);
  111 |       await page.getByRole('link', { name: /^Banana bread/ }).click();
  112 |       await page.getByRole('button', { name: 'Add to cart' }).click();
  113 |       await expect(page.getByRole('heading', { name: 'Menu', level: 1 })).toBeVisible();
  114 |       await page.getByRole('link', { name: /^Latte( from|\s+\$)/ }).click();
  115 |       await page.getByRole('main').getByLabel('Large', { exact: false }).first().check({ force: true }).catch(() => {});
  116 |       await page.getByRole('button', { name: 'Add to cart' }).click();
  117 |       await expect(page.getByRole('heading', { name: 'Menu', level: 1 })).toBeVisible();
  118 |       await page.getByRole('link', { name: /^Cart/ }).click();
  119 |       await expect(page.getByRole('heading', { name: 'Your cart', level: 1 })).toBeVisible();
  120 |       await zoomText200(page);
  121 |       await settleAnimations(page);
  122 |       await expectNoOverflowNamed(page, `P3 cart at ${size.name}, 200% text`);
  123 |       expect.soft(await sidewaysCulprits(page), 'P3: controls and prices inside the viewport').toEqual([]);
  124 |       await context.close();
  125 |     });
  126 | 
  127 |     test('P6-N9 banner: the Close button stays on screen and does not push the page sideways (issue 10)', async ({ stack, browser }) => {
  128 |       const context = await browser.newContext({ viewport: { width: size.width, height: size.height }, hasTouch: true, timezoneId: 'Europe/London', locale: 'en-US' });
  129 |       const page = await context.newPage();
  130 |       const external = await trackExternalRequests(page, [stack.phoneUrl, stack.serverUrl]);
  131 |       await page.goto(stack.phoneUrl);
  132 |       await addLatte(page);
  133 |       await page.getByRole('link', { name: 'Cart' }).click();
  134 |       await page.getByRole('button', { name: 'Choose pickup time' }).click();
  135 |       await page.getByRole('radio', { name: 'ASAP', exact: true }).check({ force: true });
  136 |       await page.getByRole('button', { name: 'Continue' }).click();
  137 |       await page.getByRole('textbox', { name: 'Your first name' }).fill('Sam');
  138 |       await page.getByRole('button', { name: 'Pay and place order' }).click();
  139 |       await expect(page.getByRole('heading', { name: /^Order \d+$/, level: 1 })).toBeVisible();
  140 |       const note = page.getByText(/This order is saved on this phone/);
  141 |       await expect(note).toBeVisible();
  142 |       await zoomText200(page);
  143 |       await settleAnimations(page);
  144 |       const banner = page.locator('[data-part="banner"]').filter({ hasText: 'saved on this phone' });
  145 |       const close = banner.getByRole('button', { name: /Close/ });
  146 |       await expect(close).toBeVisible();
  147 |       const geo = await banner.evaluate((el) => {
  148 |         const vw = document.documentElement.clientWidth;
  149 |         const b = el.getBoundingClientRect();
  150 |         const btn = el.querySelector('button')!.getBoundingClientRect();
  151 |         const text = [...el.querySelectorAll('p, span, div')].filter((n) => /saved on this phone/.test(n.textContent ?? '')).pop()!.getBoundingClientRect();
  152 |         return { vw, bannerRight: b.right, btnLeft: btn.left, btnRight: btn.right, btnTop: btn.top, textBottom: text.bottom, textWidth: text.width };
  153 |       });
  154 |       expect.soft(geo.btnLeft, 'Close starts on screen').toBeGreaterThanOrEqual(0);
  155 |       expect.soft(geo.btnRight, `Close ends on screen (viewport ${geo.vw})`).toBeLessThanOrEqual(geo.vw + 0.5);
  156 |       expect.soft(geo.bannerRight, 'the banner ends inside the viewport').toBeLessThanOrEqual(geo.vw + 0.5);
  157 |       expect.soft(geo.textWidth, 'the message is not squeezed into a sliver').toBeGreaterThan(size.width * 0.4);
  158 |       await expectNoOverflowNamed(page, `P6 order with the saved-order banner at ${size.name}, 200% text`);
  159 |       await close.click();
  160 |       await expect(banner).toHaveCount(0);
  161 |       await expect(page.getByRole('heading', { name: /^Order \d+$/, level: 1 }), 'focus returns to the Order heading after Close (flow section 6)').toBeFocused();
  162 |       expect(external, 'requests that left the machine').toEqual([]);
  163 |       await context.close();
  164 |     });
  165 |   });
  166 | }
  167 | 
  168 | // First load with the server unreachable and the phone's own date a day off the server's.
  169 | // Source: contract 5.5 "Offline on first load"; phone flow P6-0b ("Server error or timeout on first
  170 | // load (the phone has a connection)"). Cause of sync issue 1: the phone decided which saved orders
  171 | // are "today's" from its own clock before the first snapshot.
  172 | for (const skew of [
  173 |   { name: 'a day ahead of the server', days: 1 },
  174 |   { name: 'a day behind the server', days: -1 },
  175 |   { name: 'two days ahead of the server', days: 2 },
  176 | ]) {
  177 |   test.describe('Phone first load (app)', () => {
  178 |     test(`order page, server unreachable, phone clock ${skew.name}: "Can't load your order right now. We'll keep trying.", never "not found"; it recovers on its own`, async ({ stack, pair }) => {
  179 |       const { phone, tablet } = pair;
  180 |       await phone.clock.install({ time: new Date(Date.parse(stack.startedAt) + skew.days * 86_400_000) });
  181 |       const n = await pairPlaceAndOpen(pair, stack, { name: 'Sam' });
  182 |       await stack.dropConnections('all', 15_000);
  183 |       await phone.reload();
  184 |       await expect(
  185 |         phone.getByText("Can't load your order right now. We'll keep trying.").first(),
  186 |         `P6-0b (it shows: ${(await pageText(phone)).slice(0, 140)})`,
  187 |       ).toBeVisible({ timeout: 15_000 });
  188 |       expect(await pageText(phone)).not.toContain("We can't find this order");
  189 |       await expect(phone.getByRole('heading', { name: `Order ${n}`, level: 1 }), 'the order number heading is kept').toBeVisible();
  190 |       await expect(phone.getByRole('article', { name: `Order ${n}`, exact: true }), 'the order returns without any tap').toBeVisible({ timeout: 45_000 });
  191 |       void tablet;
  192 |     });
  193 |   });
  194 | }
  195 | 
  196 | test.describe('Phone first load (app), order not on this phone', () => {
  197 |   test('P6-0c: an order id this phone never saved says "We can\'t find this order" once the server has answered', async ({ stack, browser }) => {
  198 |     const context = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Europe/London', locale: 'en-US' });
  199 |     const page = await context.newPage();
  200 |     await page.goto(`${stack.phoneUrl}/order/not-an-order-of-this-phone`);
  201 |     await expect(page.getByRole('heading', { level: 1, name: /^We can't find this order\./ })).toBeVisible();
  202 |     await expect(page.getByRole('link', { name: 'Back to menu' })).toBeVisible();
```