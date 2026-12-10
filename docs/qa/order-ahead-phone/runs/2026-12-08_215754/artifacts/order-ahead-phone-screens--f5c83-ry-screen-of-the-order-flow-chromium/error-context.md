# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: order-ahead-phone/screens.spec.ts >> Phone screens (app), 320 wide with text at 200% >> title, language, axe, targets, focus and reflow on every screen of the order flow
- Location: order-ahead-phone/screens.spec.ts:41:5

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
        - generic [ref=e38]: This order is saved on this phone. Open 127.0.0.1:52857 again to find it.
        - button "Close message" [active] [ref=e40]:
          - generic [ref=e44]: Close
    - status
  - generic: Paying…
```

# Test source

```ts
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
  158 |  * axe's target-size rule (WCAG 2.5.8) with its evidence. For each failing element it reports what
  159 |  * axe measured and which element covers it. It first reports what axe finds at the current scroll
  160 |  * position; a failure only counts when it is still there after the element is scrolled to the
  161 |  * middle of the screen, because a sticky bar over the page edge hides part of a target only until
  162 |  * the person scrolls (and 2.4.11 / scroll padding is checked separately). A target that is too
  163 |  * small or too close to another on its own fails in both positions and is reported.
  164 |  */
  165 | export async function expectTargetSizeDetail(page: Page, where: string) {
  166 |   const run = async () => (await new AxeBuilder({ page }).withRules(['target-size']).analyze()).violations;
  167 |   const first = await run();
  168 |   if (!first.length) return;
  169 |   const lines: string[] = [];
  170 |   for (const v of first) {
  171 |     for (const n of v.nodes.slice(0, 6)) {
  172 |       const sel = n.target[n.target.length - 1] as string;
  173 |       await page.locator(sel).first().evaluate((el) => el.scrollIntoView({ block: 'center' })).catch(() => {});
  174 |       const again = await run();
  175 |       const still = again.flatMap((x) => x.nodes).find((m) => m.target.join(' ') === n.target.join(' '));
  176 |       const d = (n.any[0]?.data ?? {}) as Record<string, unknown>;
  177 |       const rel = n.any[0]?.relatedNodes?.map((r) => r.target.join(' ')).join(', ') ?? '';
  178 |       const text = `${where}: ${n.target.join(' ')}: first scan ${JSON.stringify(d).slice(0, 160)} related [${rel}]; after scrolling it to the middle: ${still ? 'STILL FAILS' : 'fine'}`;
  179 |       if (still) lines.push(text);
  180 |       else test.info().annotations.push({ type: 'target-size covered only at the first scroll position', description: text });
  181 |     }
  182 |   }
  183 |   await page.evaluate(() => window.scrollTo(0, 0));
  184 |   expect.soft(lines, `${where}: target size (WCAG 2.5.8, axe)`).toEqual([]);
  185 | }
  186 | 
  187 | /**
  188 |  * Same assertion as the shared expectNoHorizontalScroll, but the message names the elements that
  189 |  * stick out past the viewport, so the owner can find them.
  190 |  */
  191 | export async function expectNoOverflowNamed(page: Page, where: string) {
  192 |   const r = await page.evaluate(() => {
  193 |     const vw = document.documentElement.clientWidth;
  194 |     const overflow = document.documentElement.scrollWidth - vw;
  195 |     const culprits: string[] = [];
  196 |     if (overflow > 0) {
  197 |       for (const el of document.body.querySelectorAll('*')) {
  198 |         const b = el.getBoundingClientRect();
  199 |         if (b.width > 0 && b.right > vw + 1) {
  200 |           culprits.push(
  201 |             `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}${el.classList.length ? `.${[...el.classList].slice(0, 3).join('.')}` : ''} right=${Math.round(b.right)} "${(el.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 30)}"`,
  202 |           );
  203 |         }
  204 |       }
  205 |     }
  206 |     return { overflow, culprits: culprits.slice(0, 6) };
  207 |   });
  208 |   expect
  209 |     .soft(r.overflow, `${where}: page is wider than the viewport (WCAG 1.4.10): ${r.culprits.join(' | ')}`)
> 210 |     .toBeLessThanOrEqual(0);
      |      ^ Error: P6 order: page is wider than the viewport (WCAG 1.4.10): div.flex.min-w-0.flex-1 right=355 "This order is saved on this ph" | div.flex.flex-col.gap-1 right=355 "This order is saved on this ph" | button.inline-flex.items-center.justify-center right=443 "Close" | svg.lucide.lucide-x.icon-stroke right=382 "" | path right=372 "" | path right=372 ""
  211 | }
  212 | 
  213 | /** Roughly what a person gets with the browser's text size at 200%: the root font size doubled. */
  214 | export async function zoomText200(page: Page) {
  215 |   await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
  216 | }
  217 | 
  218 | /** Menu to the order page: one Latte with oat milk, ASAP, first name, pay. Returns the order number. */
  219 | export async function placeLatteOrder(page: Page, name = 'Sam'): Promise<number> {
  220 |   await addLatte(page);
  221 |   await page.getByRole('link', { name: 'Cart' }).click();
  222 |   await page.getByRole('button', { name: 'Choose pickup time' }).click();
  223 |   await page.getByRole('radio', { name: 'ASAP', exact: true }).check({ force: true });
  224 |   await page.getByRole('button', { name: 'Continue' }).click();
  225 |   await page.getByRole('textbox', { name: 'Your first name' }).fill(name);
  226 |   await page.getByRole('button', { name: 'Pay and place order' }).click();
  227 |   const heading = page.getByRole('heading', { name: /^Order \d+$/, level: 1 });
  228 |   await expect(heading).toBeVisible();
  229 |   return Number((await heading.innerText()).replace('Order ', ''));
  230 | }
  231 | 
  232 | export async function addLatte(page: Page) {
  233 |   await page.getByRole('link', { name: /^Latte( from|\s+\$)/ }).click();
  234 |   await page.getByRole('main').getByLabel('Oat milk', { exact: true }).check({ force: true });
  235 |   await page.getByRole('button', { name: 'Add to cart' }).click();
  236 |   await expect(page.getByRole('heading', { name: 'Menu', level: 1 })).toBeVisible();
  237 | }
  238 | 
```