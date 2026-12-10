# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: order-ahead-phone/screens.spec.ts >> Phone screens (app), 320 wide with text at 200% >> title, language, axe, targets, focus and reflow on every screen of the order flow
- Location: order-ahead-phone/screens.spec.ts:41:5

# Error details

```
Error: focus hidden behind a sticky or fixed part (WCAG 2.4.11)

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 4

- Array []
+ Array [
+   "input#extras-_r_2_-extra_shot.sr-only \"Extra shot+$0.60\" is covered by header.mx-auto.flex.w-full when focused",
+   "input#extras-_r_2_-vanilla.sr-only \"Vanilla syrup+$0.50\" is covered by header.mx-auto.flex.w-full when focused",
+ ]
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
        - generic [ref=e36]: This order is saved on this phone. Open 127.0.0.1:23975 again to find it.
        - button "Close message" [active] [ref=e41]:
          - generic [ref=e45]: Close
    - status
  - generic: Paying…
```

# Test source

```ts
  16  | 
  17  | /**
  18  |  * Words and formats the US conventions rule out (contract rev 5 changelog, glossary):
  19  |  * pound signs, "Cancelled" and "basket" in text a person reads, 24-hour clock times, prices
  20  |  * without a dollar sign. Reads the visible text of the page.
  21  |  */
  22  | export async function expectUsConventions(page: Page, where: string) {
  23  |   const text = await page.evaluate(() => document.body.innerText);
  24  |   expect.soft(text, `${where}: no pound sign`).not.toMatch(/£/);
  25  |   expect.soft(text, `${where}: "Canceled", never "Cancelled"`).not.toMatch(/cancelled/i);
  26  |   expect.soft(text, `${where}: "cart", never "basket"`).not.toMatch(/basket/i);
  27  |   expect
  28  |     .soft(text, `${where}: 12-hour times only`)
  29  |     .not.toMatch(/\b(?:[01]?\d|2[0-3]):[0-5]\d\b(?!\s?[AaPp]\.?[Mm])/);
  30  |   expect.soft(text, `${where}: prices carry a dollar sign`).not.toMatch(/(?<![$\d.])\b\d+\.\d{2}\b/);
  31  | }
  32  | 
  33  | /**
  34  |  * Which live-region role (alert, status, or aria-live) the text sits in, if any. `null` means the
  35  |  * text is not in a live region. Used to check banner announcement modes (components.md section 9).
  36  |  */
  37  | export async function liveRoleOf(page: Page, text: string | RegExp) {
  38  |   return page.evaluate(
  39  |     ({ source, flags }) => {
  40  |       const re = new RegExp(source, flags);
  41  |       const all = [...document.body.querySelectorAll('*')];
  42  |       // innermost element whose text matches
  43  |       const hits = all.filter(
  44  |         (el) => re.test(el.textContent ?? '') && ![...el.children].some((c) => re.test(c.textContent ?? '')),
  45  |       );
  46  |       const el = hits[0];
  47  |       if (!el) return { found: false as const };
  48  |       let node: Element | null = el;
  49  |       while (node) {
  50  |         const role = node.getAttribute('role');
  51  |         const live = node.getAttribute('aria-live');
  52  |         if (role === 'alert' || role === 'status' || role === 'log' || live === 'polite' || live === 'assertive') {
  53  |           return { found: true as const, role, live, tabindex: node.getAttribute('tabindex') };
  54  |         }
  55  |         node = node.parentElement;
  56  |       }
  57  |       const own = el.closest('[tabindex]');
  58  |       return { found: true as const, role: null, live: null, tabindex: own?.getAttribute('tabindex') ?? null };
  59  |     },
  60  |     typeof text === 'string'
  61  |       ? { source: text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), flags: '' }
  62  |       : { source: text.source, flags: text.flags },
  63  |   );
  64  | }
  65  | 
  66  | /**
  67  |  * WCAG 2.4.11 Focus Not Obscured: Tab through the page; the focused element's centre must be
  68  |  * the element itself (or inside it), not covered by a sticky or fixed bar.
  69  |  */
  70  | export async function expectFocusNotObscured(page: Page, maxTabs = 40) {
  71  |   const covered: string[] = [];
  72  |   const seen = new Set<string>();
  73  |   for (let i = 0; i < maxTabs; i++) {
  74  |     await page.keyboard.press('Tab');
  75  |     const r = await page.evaluate(() => {
  76  |       const active = document.activeElement as HTMLElement | null;
  77  |       if (!active || active === document.body) return null;
  78  |       // QA fix (run 2026-12-08_215024 named every element ""): the design system's radios and
  79  |       // checkboxes are visually hidden 1x1 px inputs, and the visible focus ring is drawn on their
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
> 116 |   expect.soft(covered, 'focus hidden behind a sticky or fixed part (WCAG 2.4.11)').toEqual([]);
      |                                                                                    ^ Error: focus hidden behind a sticky or fixed part (WCAG 2.4.11)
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
  210 |     .toBeLessThanOrEqual(0);
  211 | }
  212 | 
  213 | /** Roughly what a person gets with the browser's text size at 200%: the root font size doubled. */
  214 | export async function zoomText200(page: Page) {
  215 |   await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
  216 | }
```