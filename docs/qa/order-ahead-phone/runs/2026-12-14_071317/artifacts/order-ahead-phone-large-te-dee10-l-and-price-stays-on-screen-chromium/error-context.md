# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: order-ahead-phone/large-text.spec.ts >> Phone rows at 200% text (app), 320 wide >> P2 option rows wrap inside the column (issue 11), the radio dot still shows, and every control and price stays on screen
- Location: order-ahead-phone/large-text.spec.ts:52:5

# Error details

```
Error: P2 at 320 wide, 200% text: page is wider than the viewport (WCAG 1.4.10): fieldset.flex.min-w-0.flex-col right=324 "SizeRegularLarge+$0.50" | label.group.relative.scroll-margin-ring right=324 "Regular" | label.group.relative.scroll-margin-ring right=324 "Large+$0.50" | fieldset.flex.min-w-0.flex-col right=333 "MilkWhole milk2% milkOat milk+" | label.group.relative.scroll-margin-ring right=333 "Whole milk" | label.group.relative.scroll-margin-ring right=333 "2% milk"

expect(received).toBeLessThanOrEqual(expected)

Expected: <= 0
Received:    13
```

```
Error: P2: controls and prices inside the viewport

expect(received).toEqual(expected) // deep equality

- Expected  -  1
+ Received  + 10

- Array []
+ Array [
+   "label \"Regular\" left=32 right=324 (viewport 320)",
+   "label \"Large+$0.50\" left=32 right=324 (viewport 320)",
+   "label \"Whole milk\" left=32 right=333 (viewport 320)",
+   "label \"2% milk\" left=32 right=333 (viewport 320)",
+   "label \"Oat milk+$0.40\" left=32 right=333 (viewport 320)",
+   "label \"Soy milk+$0.40\" left=32 right=333 (viewport 320)",
+   "label \"Extra shot+$0.60\" left=32 right=325 (viewport 320)",
+   "label \"Vanilla syrup+$0.50\" left=32 right=325 (viewport 320)",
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
        - generic [ref=e39] [cursor=pointer]:
          - radio "Oat milk" [ref=e40]
          - generic [ref=e42]: Oat milk
          - generic [ref=e44]: +$0.40
        - generic [ref=e45] [cursor=pointer]:
          - radio "Soy milk" [ref=e46]
          - generic [ref=e48]: Soy milk
          - generic [ref=e50]: +$0.40
      - group "Extras" [ref=e51]:
        - generic [ref=e53] [cursor=pointer]:
          - checkbox "Extra shot" [ref=e54]
          - generic [ref=e56]: Extra shot
          - generic [ref=e58]: +$0.60
        - generic [ref=e59] [cursor=pointer]:
          - checkbox "Vanilla syrup" [ref=e60]
          - generic [ref=e62]: Vanilla syrup
          - generic [ref=e64]: +$0.50
      - generic [ref=e65]:
        - generic [ref=e66]: Quantity
        - group "Quantity" [ref=e67]:
          - button "Decrease quantity" [disabled] [ref=e68]
          - status "Quantity" [ref=e70]: "1"
          - button "Increase quantity" [ref=e71]
        - paragraph [ref=e73]: The lowest quantity is 1.
    - generic [ref=e75]:
      - paragraph [ref=e76]: $3.40
      - button "Add to cart" [ref=e77]
  - status
```

# Test source

```ts
  1   | import { test, expect } from '../lib/stack';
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
> 61  |       expect.soft(await sidewaysCulprits(page), 'P2: controls and prices inside the viewport').toEqual([]);
      |                                                                                                ^ Error: P2: controls and prices inside the viewport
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
  90  |           // QA fix (run 062604): the "Back to menu" link lives inside the sticky header itself; it
  91  |           // cannot be behind it. Only content below the header is measured.
  92  |           if (a.closest('[data-part="sticky-top"]')) return null;
  93  |           const row = (a instanceof HTMLInputElement && a.closest('label')) || a;
  94  |           const b = row.getBoundingClientRect();
  95  |           const sticky = document.querySelector('[data-part="sticky-top"]')?.getBoundingClientRect().bottom ?? 0;
  96  |           const hidden = Math.max(0, Math.min(b.bottom, sticky) - Math.max(b.top, 0));
  97  |           const name = (a.getAttribute('aria-label') ?? row.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 28);
  98  |           return { name, tag: a.tagName, rowH: Math.round(b.height), hiddenPx: Math.round(hidden), visibleBelow: Math.round(b.bottom - Math.max(sticky, b.top)) };
  99  |         });
  100 |         if (!r) continue;
  101 |         report.push(`${r.tag} "${r.name}": row ${r.rowH}px, ${r.hiddenPx}px under the sticky header, ${r.visibleBelow}px visible`);
  102 |         if (r.visibleBelow <= 0) entirelyHidden.push(`${r.tag} "${r.name}"`);
  103 |       }
  104 |       testInfo.annotations.push({ type: 'focus under the sticky header', description: report.join(' | ') });
  105 |       expect.soft(entirelyHidden, 'a focused row is never entirely behind the sticky header (WCAG 2.4.11)').toEqual([]);
  106 |       await context.close();
  107 |     });
  108 | 
  109 |     test('P3 cart: with three lines, rows wrap inside the column and the price, edit and remove controls stay on screen (issue 11 follow-up, components.md section 6)', async ({ stack, browser }) => {
  110 |       const context = await browser.newContext({ viewport: { width: size.width, height: size.height }, hasTouch: true, timezoneId: 'Europe/London', locale: 'en-US' });
  111 |       const page = await context.newPage();
  112 |       await page.goto(stack.phoneUrl);
  113 |       await addLatte(page);
  114 |       await page.getByRole('link', { name: /^Banana bread/ }).click();
  115 |       await page.getByRole('button', { name: 'Add to cart' }).click();
  116 |       await expect(page.getByRole('heading', { name: 'Menu', level: 1 })).toBeVisible();
  117 |       await page.getByRole('link', { name: /^Latte( from|\s+\$)/ }).click();
  118 |       await page.getByRole('main').getByLabel('Large', { exact: false }).first().check({ force: true }).catch(() => {});
  119 |       await page.getByRole('button', { name: 'Add to cart' }).click();
  120 |       await expect(page.getByRole('heading', { name: 'Menu', level: 1 })).toBeVisible();
  121 |       await page.getByRole('link', { name: /^Cart/ }).click();
  122 |       await expect(page.getByRole('heading', { name: 'Your cart', level: 1 })).toBeVisible();
  123 |       await zoomText200(page);
  124 |       await settleAnimations(page);
  125 |       await expectNoOverflowNamed(page, `P3 cart at ${size.name}, 200% text`);
  126 |       expect.soft(await sidewaysCulprits(page), 'P3: controls and prices inside the viewport').toEqual([]);
  127 |       await context.close();
  128 |     });
  129 | 
  130 |     test('P6-N9 banner: the Close button stays on screen and does not push the page sideways (issue 10)', async ({ stack, browser }) => {
  131 |       const context = await browser.newContext({ viewport: { width: size.width, height: size.height }, hasTouch: true, timezoneId: 'Europe/London', locale: 'en-US' });
  132 |       const page = await context.newPage();
  133 |       const external = await trackExternalRequests(page, [stack.phoneUrl, stack.serverUrl]);
  134 |       await page.goto(stack.phoneUrl);
  135 |       await addLatte(page);
  136 |       await page.getByRole('link', { name: 'Cart' }).click();
  137 |       await page.getByRole('button', { name: 'Choose pickup time' }).click();
  138 |       await page.getByRole('radio', { name: 'ASAP', exact: true }).check({ force: true });
  139 |       await page.getByRole('button', { name: 'Continue' }).click();
  140 |       await page.getByRole('textbox', { name: 'Your first name' }).fill('Sam');
  141 |       await page.getByRole('button', { name: 'Pay and place order' }).click();
  142 |       await expect(page.getByRole('heading', { name: /^Order \d+$/, level: 1 })).toBeVisible();
  143 |       const note = page.getByText(/This order is saved on this phone/);
  144 |       await expect(note).toBeVisible();
  145 |       await zoomText200(page);
  146 |       await settleAnimations(page);
  147 |       const banner = page.locator('[data-part="banner"]').filter({ hasText: 'saved on this phone' });
  148 |       const close = banner.getByRole('button', { name: /Close/ });
  149 |       await expect(close).toBeVisible();
  150 |       const geo = await banner.evaluate((el) => {
  151 |         const vw = document.documentElement.clientWidth;
  152 |         const b = el.getBoundingClientRect();
  153 |         const btn = el.querySelector('button')!.getBoundingClientRect();
  154 |         const text = [...el.querySelectorAll('p, span, div')].filter((n) => /saved on this phone/.test(n.textContent ?? '')).pop()!.getBoundingClientRect();
  155 |         return { vw, bannerRight: b.right, btnLeft: btn.left, btnRight: btn.right, btnTop: btn.top, textBottom: text.bottom, textWidth: text.width };
  156 |       });
  157 |       expect.soft(geo.btnLeft, 'Close starts on screen').toBeGreaterThanOrEqual(0);
  158 |       expect.soft(geo.btnRight, `Close ends on screen (viewport ${geo.vw})`).toBeLessThanOrEqual(geo.vw + 0.5);
  159 |       expect.soft(geo.bannerRight, 'the banner ends inside the viewport').toBeLessThanOrEqual(geo.vw + 0.5);
  160 |       // QA fix (run 062604): I had asserted the message is wider than 40% of the screen. That number is my
  161 |       // own, not a requirement; at 320 px with text at 200% the page margin, card padding and icon (all in
```