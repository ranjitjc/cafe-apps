# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: order-ahead-phone/screens.spec.ts >> Phone screens (app), 320 wide with text at 200% >> title, language, axe, targets, focus and reflow on every screen of the order flow
- Location: order-ahead-phone/screens.spec.ts:40:5

# Error details

```
Error: P2 item: page is wider than the viewport (WCAG 1.4.10): fieldset.flex.flex-col.gap-target-gap right=372 "SizeRegularLarge+$0.50" | label.group.relative.flex right=372 "Regular" | span.flex.min-w-0.flex-1 right=338 "Regular" | label.group.relative.flex right=372 "Large+$0.50" | span#size-_r_0_-large-secondary.text-body.font-numeric.text-text-muted right=338 "+$0.50" | fieldset.flex.flex-col.gap-target-gap right=350 "MilkWhole milk2% milkOat milk+"

expect(received).toBeLessThanOrEqual(expected)

Expected: <= 0
Received:    63
```

```
Error: P6 order: page is wider than the viewport (WCAG 1.4.10): div.flex.min-w-0.flex-1 right=355 "This order is saved on this ph" | div.flex.flex-col.gap-1 right=355 "This order is saved on this ph" | button.inline-flex.items-center.justify-center right=443 "Close" | svg.lucide.lucide-x.icon-stroke right=382 "" | path right=372 "" | path right=372 ""

expect(received).toBeLessThanOrEqual(expected)

Expected: <= 0
Received:    161
```

# Page snapshot

```yaml
- generic [ref=e1]:
  - generic [ref=e2]:
    - main [ref=e4]:
      - article [ref=e5]:
        - generic [ref=e6]:
          - heading "Order 1" [level=1] [ref=e7]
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
        - generic [ref=e29]:
          - paragraph [ref=e30]: Paid
          - paragraph [ref=e31]: Total $3.80
        - button "Cancel order" [ref=e33]
      - generic [ref=e35]:
        - generic [ref=e38]: This order is saved on this phone. Open 127.0.0.1:52597 again to find it.
        - button "Close message" [active] [ref=e40]:
          - generic [ref=e44]: Close
    - status
  - generic: Paying…
```

# Test source

```ts
  80  |       // label row (focus-ring-within). Test the row, not the clipped input, and name the element
  81  |       // by its label, aria-label, value, id or class so a failure can be found.
  82  |       const small = active.getBoundingClientRect();
  83  |       const labelEl =
  84  |         active instanceof HTMLInputElement && small.width <= 2 && small.height <= 2
  85  |           ? (active.labels?.[0] ?? active.closest('label'))
  86  |           : null;
  87  |       const el: HTMLElement = (labelEl as HTMLElement | null) ?? active;
  88  |       const box = el.getBoundingClientRect();
  89  |       const text = (el.getAttribute('aria-label') ?? el.textContent ?? '').trim().replace(/\s+/g, ' ');
  90  |       const name = (
  91  |         text ||
  92  |         (active as HTMLInputElement).value ||
  93  |         active.getAttribute('placeholder') ||
  94  |         ''
  95  |       ).slice(0, 40);
  96  |       const label = `${active.tagName.toLowerCase()}${active.id ? `#${active.id}` : ''}${
  97  |         active.classList.length ? `.${[...active.classList].slice(0, 3).join('.')}` : ''
  98  |       } "${name}"`;
  99  |       const key = `${active.tagName}:${name}:${Math.round(box.top)}:${Math.round(box.left)}`;
  100 |       if (box.width === 0 || box.height === 0) return { key, label, covered: false, by: '' };
  101 |       const cx = Math.min(Math.max(box.left + box.width / 2, 0), innerWidth - 1);
  102 |       // Use the top edge plus a few pixels: a focused element is "obscured" if its top strip is covered.
  103 |       const cy = Math.min(Math.max(box.top + Math.min(box.height / 2, 8), 0), innerHeight - 1);
  104 |       const top = document.elementFromPoint(cx, cy);
  105 |       const ok = !!top && (el === top || el.contains(top) || top.contains(el) || active.contains(top));
  106 |       const by = top
  107 |         ? `${top.tagName.toLowerCase()}${top.id ? `#${top.id}` : ''}${top.classList.length ? `.${[...top.classList].slice(0, 3).join('.')}` : ''}`
  108 |         : 'nothing';
  109 |       return { key, label, covered: !ok, by };
  110 |     });
  111 |     if (!r) continue;
  112 |     if (seen.has(r.key)) break;
  113 |     seen.add(r.key);
  114 |     if (r.covered) covered.push(`${r.label} is covered by ${r.by} when focused`);
  115 |   }
  116 |   expect.soft(covered, 'focus hidden behind a sticky or fixed part (WCAG 2.4.11)').toEqual([]);
  117 | }
  118 | 
  119 | /**
  120 |  * QA fix: wait until every running CSS animation and transition has finished before axe reads
  121 |  * colours. The Dialog, Banner and Ready alert fade in (`enter-base`, `transition-highlight-slow`);
  122 |  * axe samples the mid-fade colours and reports a contrast failure that no person sees once the
  123 |  * element has settled. WCAG 1.4.3 applies to the settled state.
  124 |  */
  125 | export async function settleAnimations(page: Page) {
  126 |   await page.evaluate(async () => {
  127 |     const all = () => document.getAnimations();
  128 |     for (let i = 0; i < 20 && all().length; i++) {
  129 |       await Promise.allSettled(
  130 |         all().map((a) => (a.effect?.getTiming().iterations === Infinity ? Promise.resolve() : a.finished)),
  131 |       );
  132 |     }
  133 |   });
  134 |   await page.waitForTimeout(50);
  135 | }
  136 | 
  137 | /**
  138 |  * Colour contrast on its own, with the colours axe measured (foreground, background, ratio, the
  139 |  * required ratio and the element's HTML), so a failure can be compared with the README token pairs.
  140 |  * Settles animations first. Same rule as the shared axe scan (WCAG 1.4.3), only a richer message.
  141 |  */
  142 | export async function expectContrastDetail(page: Page, where: string) {
  143 |   await settleAnimations(page);
  144 |   const results = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze();
  145 |   const lines: string[] = [];
  146 |   for (const v of results.violations) {
  147 |     for (const n of v.nodes.slice(0, 6)) {
  148 |       const d = (n.any[0]?.data ?? {}) as Record<string, unknown>;
  149 |       lines.push(
  150 |         `${n.target.join(' ')} fg ${d.fgColor} on bg ${d.bgColor} = ${d.contrastRatio} (needs ${d.expectedContrastRatio}) ${n.html.slice(0, 90)}`,
  151 |       );
  152 |     }
  153 |   }
  154 |   expect.soft(lines, `${where}: colour contrast (WCAG 1.4.3)`).toEqual([]);
  155 | }
  156 | 
  157 | /**
  158 |  * Same assertion as the shared expectNoHorizontalScroll, but the message names the elements that
  159 |  * stick out past the viewport, so the owner can find them.
  160 |  */
  161 | export async function expectNoOverflowNamed(page: Page, where: string) {
  162 |   const r = await page.evaluate(() => {
  163 |     const vw = document.documentElement.clientWidth;
  164 |     const overflow = document.documentElement.scrollWidth - vw;
  165 |     const culprits: string[] = [];
  166 |     if (overflow > 0) {
  167 |       for (const el of document.body.querySelectorAll('*')) {
  168 |         const b = el.getBoundingClientRect();
  169 |         if (b.width > 0 && b.right > vw + 1) {
  170 |           culprits.push(
  171 |             `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}${el.classList.length ? `.${[...el.classList].slice(0, 3).join('.')}` : ''} right=${Math.round(b.right)} "${(el.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 30)}"`,
  172 |           );
  173 |         }
  174 |       }
  175 |     }
  176 |     return { overflow, culprits: culprits.slice(0, 6) };
  177 |   });
  178 |   expect
  179 |     .soft(r.overflow, `${where}: page is wider than the viewport (WCAG 1.4.10): ${r.culprits.join(' | ')}`)
> 180 |     .toBeLessThanOrEqual(0);
      |      ^ Error: P6 order: page is wider than the viewport (WCAG 1.4.10): div.flex.min-w-0.flex-1 right=355 "This order is saved on this ph" | div.flex.flex-col.gap-1 right=355 "This order is saved on this ph" | button.inline-flex.items-center.justify-center right=443 "Close" | svg.lucide.lucide-x.icon-stroke right=382 "" | path right=372 "" | path right=372 ""
  181 | }
  182 | 
  183 | /** Roughly what a person gets with the browser's text size at 200%: the root font size doubled. */
  184 | export async function zoomText200(page: Page) {
  185 |   await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
  186 | }
  187 | 
  188 | /** Menu to the order page: one Latte with oat milk, ASAP, first name, pay. Returns the order number. */
  189 | export async function placeLatteOrder(page: Page, name = 'Sam'): Promise<number> {
  190 |   await addLatte(page);
  191 |   await page.getByRole('link', { name: 'Cart' }).click();
  192 |   await page.getByRole('button', { name: 'Choose pickup time' }).click();
  193 |   await page.getByRole('radio', { name: 'ASAP', exact: true }).check({ force: true });
  194 |   await page.getByRole('button', { name: 'Continue' }).click();
  195 |   await page.getByRole('textbox', { name: 'Your first name' }).fill(name);
  196 |   await page.getByRole('button', { name: 'Pay and place order' }).click();
  197 |   const heading = page.getByRole('heading', { name: /^Order \d+$/, level: 1 });
  198 |   await expect(heading).toBeVisible();
  199 |   return Number((await heading.innerText()).replace('Order ', ''));
  200 | }
  201 | 
  202 | export async function addLatte(page: Page) {
  203 |   await page.getByRole('link', { name: /^Latte( from|\s+\$)/ }).click();
  204 |   await page.getByRole('main').getByLabel('Oat milk', { exact: true }).check({ force: true });
  205 |   await page.getByRole('button', { name: 'Add to cart' }).click();
  206 |   await expect(page.getByRole('heading', { name: 'Menu', level: 1 })).toBeVisible();
  207 | }
  208 | 
```