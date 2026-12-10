# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: order-ahead-tablet/narrow-large-text.spec.ts >> KNOWN FAILING, pre-existing, follow-up branch: non-passcode tablet screens (T0-1, T1 to T6) at 390 px wide, text 200% (app) >> no sideways scroll on T6 (Menu dialog) reached directly
- Location: order-ahead-tablet/narrow-large-text.spec.ts:76:5

# Error details

```
Error: T6 dialog, direct (390 px, text 200%): page is wider than the viewport (WCAG 1.4.10): span.ms-auto.flex.flex-none right=440 "Mark unavailable" | button.inline-flex.items-center.justify-center right=440 "Mark unavailable" | span.inline-flex.min-w-0.max-w-full right=406 "Mark unavailable" | span.button-label right=406 "Mark unavailable" | span.ms-auto.flex.flex-none right=488 "Mark unavailable" | button.inline-flex.items-center.justify-center right=488 "Mark unavailable"

expect(received).toBeLessThanOrEqual(expected)

Expected: <= 0
Received:    269
```

# Page snapshot

```yaml
- generic [ref=e1]:
  - generic [ref=e2]:
    - generic [ref=e3]:
      - banner [ref=e5]:
        - link "Back to orders" [ref=e7] [cursor=pointer]:
          - /url: /
        - heading "Menu" [level=1] [ref=e10]
      - main [ref=e11]:
        - paragraph [ref=e13]: Mark anything you can't make right now. Customers can't order it until you make it available again.
        - list [ref=e14]:
          - listitem [ref=e15]:
            - list [ref=e16]:
              - listitem [ref=e17]:
                - generic [ref=e18]:
                  - generic [ref=e19]: Latte
                  - button "Mark unavailable, Latte" [ref=e22]:
                    - generic [ref=e23]: Mark unavailable
                - list [ref=e25]:
                  - listitem:
                    - generic:
                      - generic: Regular
                      - button "Mark unavailable, Regular" [ref=e28]:
                        - generic [ref=e29]: Mark unavailable
                  - listitem:
                    - generic:
                      - generic: Large
                      - button "Mark unavailable, Large" [ref=e33]:
                        - generic [ref=e34]: Mark unavailable
                  - listitem:
                    - generic:
                      - generic: Whole milk
                      - button "Mark unavailable, Whole milk" [ref=e38]:
                        - generic [ref=e39]: Mark unavailable
                  - listitem:
                    - generic:
                      - generic: 2% milk
                      - button "Mark unavailable, 2% milk" [ref=e43]:
                        - generic [ref=e44]: Mark unavailable
                  - listitem:
                    - generic:
                      - generic: Oat milk
                      - button "Mark unavailable, Oat milk" [ref=e48]:
                        - generic [ref=e49]: Mark unavailable
                  - listitem:
                    - generic:
                      - generic: Soy milk
                      - button "Mark unavailable, Soy milk" [ref=e53]:
                        - generic [ref=e54]: Mark unavailable
                  - listitem:
                    - generic:
                      - generic: Extra shot
                      - button "Mark unavailable, Extra shot" [ref=e58]:
                        - generic [ref=e59]: Mark unavailable
                  - listitem:
                    - generic:
                      - generic: Vanilla syrup
                      - button "Mark unavailable, Vanilla syrup" [ref=e63]:
                        - generic [ref=e64]: Mark unavailable
          - listitem [ref=e66]:
            - list [ref=e67]:
              - listitem [ref=e68]:
                - generic [ref=e69]:
                  - generic [ref=e70]: Flat white
                  - button "Mark unavailable, Flat white" [ref=e73]:
                    - generic [ref=e74]: Mark unavailable
                - list [ref=e76]:
                  - listitem:
                    - generic:
                      - generic: Regular
                      - button "Mark unavailable, Regular" [ref=e79]:
                        - generic [ref=e80]: Mark unavailable
                  - listitem:
                    - generic:
                      - generic: Large
                      - button "Mark unavailable, Large" [ref=e84]:
                        - generic [ref=e85]: Mark unavailable
                  - listitem:
                    - generic:
                      - generic: Whole milk
                      - button "Mark unavailable, Whole milk" [ref=e89]:
                        - generic [ref=e90]: Mark unavailable
                  - listitem:
                    - generic:
                      - generic: 2% milk
                      - button "Mark unavailable, 2% milk" [ref=e94]:
                        - generic [ref=e95]: Mark unavailable
                  - listitem:
                    - generic:
                      - generic: Oat milk
                      - button "Mark unavailable, Oat milk" [ref=e99]:
                        - generic [ref=e100]: Mark unavailable
                  - listitem:
                    - generic:
                      - generic: Soy milk
                      - button "Mark unavailable, Soy milk" [ref=e104]:
                        - generic [ref=e105]: Mark unavailable
                  - listitem:
                    - generic:
                      - generic: Extra shot
                      - button "Mark unavailable, Extra shot" [ref=e109]:
                        - generic [ref=e110]: Mark unavailable
                  - listitem:
                    - generic:
                      - generic: Vanilla syrup
                      - button "Mark unavailable, Vanilla syrup" [ref=e114]:
                        - generic [ref=e115]: Mark unavailable
          - listitem [ref=e117]:
            - list [ref=e118]:
              - listitem [ref=e119]:
                - generic [ref=e120]:
                  - generic [ref=e121]: Cappuccino
                  - button "Mark unavailable, Cappuccino" [ref=e124]:
                    - generic [ref=e125]: Mark unavailable
                - list [ref=e127]:
                  - listitem:
                    - generic:
                      - generic: Regular
                      - button "Mark unavailable, Regular" [ref=e130]:
                        - generic [ref=e131]: Mark unavailable
                  - listitem:
                    - generic:
                      - generic: Large
                      - button "Mark unavailable, Large" [ref=e135]:
                        - generic [ref=e136]: Mark unavailable
                  - listitem:
                    - generic:
                      - generic: Whole milk
                      - button "Mark unavailable, Whole milk" [ref=e140]:
                        - generic [ref=e141]: Mark unavailable
                  - listitem:
                    - generic:
                      - generic: 2% milk
                      - button "Mark unavailable, 2% milk" [ref=e145]:
                        - generic [ref=e146]: Mark unavailable
                  - listitem:
                    - generic:
                      - generic: Oat milk
                      - button "Mark unavailable, Oat milk" [ref=e150]:
                        - generic [ref=e151]: Mark unavailable
                  - listitem:
                    - generic:
                      - generic: Soy milk
                      - button "Mark unavailable, Soy milk" [ref=e155]:
                        - generic [ref=e156]: Mark unavailable
                  - listitem:
                    - generic:
                      - generic: Extra shot
                      - button "Mark unavailable, Extra shot" [ref=e160]:
                        - generic [ref=e161]: Mark unavailable
                  - listitem:
                    - generic:
                      - generic: Vanilla syrup
                      - button "Mark unavailable, Vanilla syrup" [ref=e165]:
                        - generic [ref=e166]: Mark unavailable
          - listitem [ref=e168]:
            - list [ref=e169]:
              - listitem [ref=e170]:
                - generic [ref=e171]:
                  - generic [ref=e172]: Americano
                  - button "Mark unavailable, Americano" [ref=e175]:
                    - generic [ref=e176]: Mark unavailable
                - list [ref=e178]:
                  - listitem:
                    - generic:
                      - generic: Regular
                      - button "Mark unavailable, Regular" [ref=e181]:
                        - generic [ref=e182]: Mark unavailable
                  - listitem:
                    - generic:
                      - generic: Large
                      - button "Mark unavailable, Large" [ref=e186]:
                        - generic [ref=e187]: Mark unavailable
                  - listitem:
                    - generic:
                      - generic: Whole milk
                      - button "Mark unavailable, Whole milk" [ref=e191]:
                        - generic [ref=e192]: Mark unavailable
                  - listitem:
                    - generic:
                      - generic: 2% milk
                      - button "Mark unavailable, 2% milk" [ref=e196]:
                        - generic [ref=e197]: Mark unavailable
                  - listitem:
                    - generic:
                      - generic: Oat milk
                      - button "Mark unavailable, Oat milk" [ref=e201]:
                        - generic [ref=e202]: Mark unavailable
                  - listitem:
                    - generic:
                      - generic: Soy milk
                      - button "Mark unavailable, Soy milk" [ref=e206]:
                        - generic [ref=e207]: Mark unavailable
                  - listitem:
                    - generic:
                      - generic: Extra shot
                      - button "Mark unavailable, Extra shot" [ref=e211]:
                        - generic [ref=e212]: Mark unavailable
                  - listitem:
                    - generic:
                      - generic: Vanilla syrup
                      - button "Mark unavailable, Vanilla syrup" [ref=e216]:
                        - generic [ref=e217]: Mark unavailable
          - listitem [ref=e219]:
            - list [ref=e220]:
              - listitem [ref=e221]:
                - generic [ref=e222]:
                  - generic [ref=e223]: Iced caramel oat-milk macchiato with cold foam
                  - button "Mark unavailable, Iced caramel oat-milk macchiato with cold foam" [ref=e226]:
                    - generic [ref=e227]: Mark unavailable
                - list [ref=e229]:
                  - listitem:
                    - generic:
                      - generic: Regular
                      - button "Mark unavailable, Regular" [ref=e232]:
                        - generic [ref=e233]: Mark unavailable
                  - listitem:
                    - generic:
                      - generic: Large
                      - button "Mark unavailable, Large" [ref=e237]:
                        - generic [ref=e238]: Mark unavailable
                  - listitem:
                    - generic:
                      - generic: Extra shot
                      - button "Mark unavailable, Extra shot" [ref=e242]:
                        - generic [ref=e243]: Mark unavailable
                  - listitem:
                    - generic:
                      - generic: Vanilla syrup
                      - button "Mark unavailable, Vanilla syrup" [ref=e247]:
                        - generic [ref=e248]: Mark unavailable
          - listitem [ref=e250]:
            - list [ref=e251]:
              - listitem [ref=e252]:
                - generic [ref=e253]:
                  - generic [ref=e254]: English breakfast tea
                  - button "Mark unavailable, English breakfast tea" [ref=e257]:
                    - generic [ref=e258]: Mark unavailable
          - listitem [ref=e260]:
            - list [ref=e261]:
              - listitem [ref=e262]:
                - generic [ref=e263]:
                  - generic [ref=e264]: Hot chocolate
                  - button "Mark unavailable, Hot chocolate" [ref=e267]:
                    - generic [ref=e268]: Mark unavailable
                - list [ref=e270]:
                  - listitem:
                    - generic:
                      - generic: Regular
                      - button "Mark unavailable, Regular" [ref=e273]:
                        - generic [ref=e274]: Mark unavailable
                  - listitem:
                    - generic:
                      - generic: Large
                      - button "Mark unavailable, Large" [ref=e278]:
                        - generic [ref=e279]: Mark unavailable
                  - listitem:
                    - generic:
                      - generic: Whole milk
                      - button "Mark unavailable, Whole milk" [ref=e283]:
                        - generic [ref=e284]: Mark unavailable
                  - listitem:
                    - generic:
                      - generic: 2% milk
                      - button "Mark unavailable, 2% milk" [ref=e288]:
                        - generic [ref=e289]: Mark unavailable
                  - listitem:
                    - generic:
                      - generic: Oat milk
                      - button "Mark unavailable, Oat milk" [ref=e293]:
                        - generic [ref=e294]: Mark unavailable
                  - listitem:
                    - generic:
                      - generic: Soy milk
                      - button "Mark unavailable, Soy milk" [ref=e298]:
                        - generic [ref=e299]: Mark unavailable
          - listitem [ref=e301]:
            - list [ref=e302]:
              - listitem [ref=e303]:
                - generic [ref=e304]:
                  - generic [ref=e305]: Almond croissant
                  - button "Mark unavailable, Almond croissant" [ref=e308]:
                    - generic [ref=e309]: Mark unavailable
          - listitem [ref=e311]:
            - list [ref=e312]:
              - listitem [ref=e313]:
                - generic [ref=e314]:
                  - generic [ref=e315]: Grilled ham and cheese
                  - button "Mark unavailable, Grilled ham and cheese" [ref=e318]:
                    - generic [ref=e319]: Mark unavailable
          - listitem [ref=e321]:
            - list [ref=e322]:
              - listitem [ref=e323]:
                - generic [ref=e324]:
                  - generic [ref=e325]: Banana bread
                  - button "Mark unavailable, Banana bread" [ref=e328]:
                    - generic [ref=e329]: Mark unavailable
    - status
  - dialog "Mark Latte unavailable?" [ref=e333]:
    - heading "Mark Latte unavailable?" [level=2] [ref=e334]
    - generic [ref=e335]:
      - paragraph [ref=e336]: No open orders include it.
      - paragraph [ref=e337]: Customers can't order it until you make it available again.
    - generic [ref=e338]:
      - button "Keep available" [ref=e339]
      - button "Mark unavailable" [active] [ref=e342]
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
      |      ^ Error: T6 dialog, direct (390 px, text 200%): page is wider than the viewport (WCAG 1.4.10): span.ms-auto.flex.flex-none right=440 "Mark unavailable" | button.inline-flex.items-center.justify-center right=440 "Mark unavailable" | span.inline-flex.min-w-0.max-w-full right=406 "Mark unavailable" | span.button-label right=406 "Mark unavailable" | span.ms-auto.flex.flex-none right=488 "Mark unavailable" | button.inline-flex.items-center.justify-center right=488 "Mark unavailable"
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