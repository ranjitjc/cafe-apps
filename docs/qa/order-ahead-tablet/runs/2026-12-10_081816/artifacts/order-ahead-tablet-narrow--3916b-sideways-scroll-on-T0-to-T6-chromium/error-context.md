# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: order-ahead-tablet/narrow-large-text.spec.ts >> KNOWN FAILING, pre-existing, follow-up branch: non-passcode tablet screens (T0-1, T1 to T6) at 390 px wide, text 100% (app) >> no sideways scroll on T0 to T6
- Location: order-ahead-tablet/narrow-large-text.spec.ts:21:5

# Error details

```
Error: T5 menu (390 px, text 100%): page is wider than the viewport (WCAG 1.4.10): span.ms-auto.flex.flex-none right=410 "Mark unavailable" | button.inline-flex.items-center.justify-center right=410 "Mark unavailable" | span.inline-flex.min-w-0.max-w-full right=392 "Mark unavailable" | span.button-label right=392 "Mark unavailable" | span.ms-auto.flex.flex-none right=434 "Mark unavailable" | button.inline-flex.items-center.justify-center right=434 "Mark unavailable"

expect(received).toBeLessThanOrEqual(expected)

Expected: <= 0
Received:    44
```

```
Error: T6 dialog (390 px, text 100%): page is wider than the viewport (WCAG 1.4.10): span.ms-auto.flex.flex-none right=410 "Mark unavailable" | button.inline-flex.items-center.justify-center right=410 "Mark unavailable" | span.inline-flex.min-w-0.max-w-full right=392 "Mark unavailable" | span.button-label right=392 "Mark unavailable" | span.ms-auto.flex.flex-none right=434 "Mark unavailable" | button.inline-flex.items-center.justify-center right=434 "Mark unavailable"

expect(received).toBeLessThanOrEqual(expected)

Expected: <= 0
Received:    44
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
                  - listitem [ref=e26]:
                    - generic [ref=e27]:
                      - generic [ref=e28]: Regular
                      - button "Mark unavailable, Regular" [ref=e31]:
                        - generic [ref=e32]: Mark unavailable
                  - listitem [ref=e34]:
                    - generic [ref=e35]:
                      - generic [ref=e36]: Large
                      - button "Mark unavailable, Large" [ref=e39]:
                        - generic [ref=e40]: Mark unavailable
                  - listitem [ref=e42]:
                    - generic [ref=e43]:
                      - generic [ref=e44]: Whole milk
                      - button "Mark unavailable, Whole milk" [ref=e47]:
                        - generic [ref=e48]: Mark unavailable
                  - listitem [ref=e50]:
                    - generic [ref=e51]:
                      - generic [ref=e52]: 2% milk
                      - button "Mark unavailable, 2% milk" [ref=e55]:
                        - generic [ref=e56]: Mark unavailable
                  - listitem [ref=e58]:
                    - generic [ref=e59]:
                      - generic [ref=e60]: Oat milk
                      - button "Mark unavailable, Oat milk" [ref=e63]:
                        - generic [ref=e64]: Mark unavailable
                  - listitem [ref=e66]:
                    - generic [ref=e67]:
                      - generic [ref=e68]: Soy milk
                      - button "Mark unavailable, Soy milk" [ref=e71]:
                        - generic [ref=e72]: Mark unavailable
                  - listitem [ref=e74]:
                    - generic [ref=e75]:
                      - generic [ref=e76]: Extra shot
                      - button "Mark unavailable, Extra shot" [ref=e79]:
                        - generic [ref=e80]: Mark unavailable
                  - listitem [ref=e82]:
                    - generic [ref=e83]:
                      - generic [ref=e84]: Vanilla syrup
                      - button "Mark unavailable, Vanilla syrup" [ref=e87]:
                        - generic [ref=e88]: Mark unavailable
          - listitem [ref=e90]:
            - list [ref=e91]:
              - listitem [ref=e92]:
                - generic [ref=e93]:
                  - generic [ref=e94]: Flat white
                  - button "Mark unavailable, Flat white" [ref=e97]:
                    - generic [ref=e98]: Mark unavailable
                - list [ref=e100]:
                  - listitem [ref=e101]:
                    - generic [ref=e102]:
                      - generic [ref=e103]: Regular
                      - button "Mark unavailable, Regular" [ref=e106]:
                        - generic [ref=e107]: Mark unavailable
                  - listitem [ref=e109]:
                    - generic [ref=e110]:
                      - generic [ref=e111]: Large
                      - button "Mark unavailable, Large" [ref=e114]:
                        - generic [ref=e115]: Mark unavailable
                  - listitem [ref=e117]:
                    - generic [ref=e118]:
                      - generic [ref=e119]: Whole milk
                      - button "Mark unavailable, Whole milk" [ref=e122]:
                        - generic [ref=e123]: Mark unavailable
                  - listitem [ref=e125]:
                    - generic [ref=e126]:
                      - generic [ref=e127]: 2% milk
                      - button "Mark unavailable, 2% milk" [ref=e130]:
                        - generic [ref=e131]: Mark unavailable
                  - listitem [ref=e133]:
                    - generic [ref=e134]:
                      - generic [ref=e135]: Oat milk
                      - button "Mark unavailable, Oat milk" [ref=e138]:
                        - generic [ref=e139]: Mark unavailable
                  - listitem [ref=e141]:
                    - generic [ref=e142]:
                      - generic [ref=e143]: Soy milk
                      - button "Mark unavailable, Soy milk" [ref=e146]:
                        - generic [ref=e147]: Mark unavailable
                  - listitem [ref=e149]:
                    - generic [ref=e150]:
                      - generic [ref=e151]: Extra shot
                      - button "Mark unavailable, Extra shot" [ref=e154]:
                        - generic [ref=e155]: Mark unavailable
                  - listitem [ref=e157]:
                    - generic [ref=e158]:
                      - generic [ref=e159]: Vanilla syrup
                      - button "Mark unavailable, Vanilla syrup" [ref=e162]:
                        - generic [ref=e163]: Mark unavailable
          - listitem [ref=e165]:
            - list [ref=e166]:
              - listitem [ref=e167]:
                - generic [ref=e168]:
                  - generic [ref=e169]: Cappuccino
                  - button "Mark unavailable, Cappuccino" [ref=e172]:
                    - generic [ref=e173]: Mark unavailable
                - list [ref=e175]:
                  - listitem [ref=e176]:
                    - generic [ref=e177]:
                      - generic [ref=e178]: Regular
                      - button "Mark unavailable, Regular" [ref=e181]:
                        - generic [ref=e182]: Mark unavailable
                  - listitem [ref=e184]:
                    - generic [ref=e185]:
                      - generic [ref=e186]: Large
                      - button "Mark unavailable, Large" [ref=e189]:
                        - generic [ref=e190]: Mark unavailable
                  - listitem [ref=e192]:
                    - generic [ref=e193]:
                      - generic [ref=e194]: Whole milk
                      - button "Mark unavailable, Whole milk" [ref=e197]:
                        - generic [ref=e198]: Mark unavailable
                  - listitem [ref=e200]:
                    - generic [ref=e201]:
                      - generic [ref=e202]: 2% milk
                      - button "Mark unavailable, 2% milk" [ref=e205]:
                        - generic [ref=e206]: Mark unavailable
                  - listitem [ref=e208]:
                    - generic [ref=e209]:
                      - generic [ref=e210]: Oat milk
                      - button "Mark unavailable, Oat milk" [ref=e213]:
                        - generic [ref=e214]: Mark unavailable
                  - listitem [ref=e216]:
                    - generic [ref=e217]:
                      - generic [ref=e218]: Soy milk
                      - button "Mark unavailable, Soy milk" [ref=e221]:
                        - generic [ref=e222]: Mark unavailable
                  - listitem [ref=e224]:
                    - generic [ref=e225]:
                      - generic [ref=e226]: Extra shot
                      - button "Mark unavailable, Extra shot" [ref=e229]:
                        - generic [ref=e230]: Mark unavailable
                  - listitem [ref=e232]:
                    - generic [ref=e233]:
                      - generic [ref=e234]: Vanilla syrup
                      - button "Mark unavailable, Vanilla syrup" [ref=e237]:
                        - generic [ref=e238]: Mark unavailable
          - listitem [ref=e240]:
            - list [ref=e241]:
              - listitem [ref=e242]:
                - generic [ref=e243]:
                  - generic [ref=e244]: Americano
                  - button "Mark unavailable, Americano" [ref=e247]:
                    - generic [ref=e248]: Mark unavailable
                - list [ref=e250]:
                  - listitem [ref=e251]:
                    - generic [ref=e252]:
                      - generic [ref=e253]: Regular
                      - button "Mark unavailable, Regular" [ref=e256]:
                        - generic [ref=e257]: Mark unavailable
                  - listitem [ref=e259]:
                    - generic [ref=e260]:
                      - generic [ref=e261]: Large
                      - button "Mark unavailable, Large" [ref=e264]:
                        - generic [ref=e265]: Mark unavailable
                  - listitem [ref=e267]:
                    - generic [ref=e268]:
                      - generic [ref=e269]: Whole milk
                      - button "Mark unavailable, Whole milk" [ref=e272]:
                        - generic [ref=e273]: Mark unavailable
                  - listitem [ref=e275]:
                    - generic [ref=e276]:
                      - generic [ref=e277]: 2% milk
                      - button "Mark unavailable, 2% milk" [ref=e280]:
                        - generic [ref=e281]: Mark unavailable
                  - listitem [ref=e283]:
                    - generic [ref=e284]:
                      - generic [ref=e285]: Oat milk
                      - button "Mark unavailable, Oat milk" [ref=e288]:
                        - generic [ref=e289]: Mark unavailable
                  - listitem [ref=e291]:
                    - generic [ref=e292]:
                      - generic [ref=e293]: Soy milk
                      - button "Mark unavailable, Soy milk" [ref=e296]:
                        - generic [ref=e297]: Mark unavailable
                  - listitem [ref=e299]:
                    - generic [ref=e300]:
                      - generic [ref=e301]: Extra shot
                      - button "Mark unavailable, Extra shot" [ref=e304]:
                        - generic [ref=e305]: Mark unavailable
                  - listitem [ref=e307]:
                    - generic [ref=e308]:
                      - generic [ref=e309]: Vanilla syrup
                      - button "Mark unavailable, Vanilla syrup" [ref=e312]:
                        - generic [ref=e313]: Mark unavailable
          - listitem [ref=e315]:
            - list [ref=e316]:
              - listitem [ref=e317]:
                - generic [ref=e318]:
                  - generic [ref=e319]: Iced caramel oat-milk macchiato with cold foam
                  - button "Mark unavailable, Iced caramel oat-milk macchiato with cold foam" [ref=e322]:
                    - generic [ref=e323]: Mark unavailable
                - list [ref=e325]:
                  - listitem [ref=e326]:
                    - generic [ref=e327]:
                      - generic [ref=e328]: Regular
                      - button "Mark unavailable, Regular" [ref=e331]:
                        - generic [ref=e332]: Mark unavailable
                  - listitem [ref=e334]:
                    - generic [ref=e335]:
                      - generic [ref=e336]: Large
                      - button "Mark unavailable, Large" [ref=e339]:
                        - generic [ref=e340]: Mark unavailable
                  - listitem [ref=e342]:
                    - generic [ref=e343]:
                      - generic [ref=e344]: Extra shot
                      - button "Mark unavailable, Extra shot" [ref=e347]:
                        - generic [ref=e348]: Mark unavailable
                  - listitem [ref=e350]:
                    - generic [ref=e351]:
                      - generic [ref=e352]: Vanilla syrup
                      - button "Mark unavailable, Vanilla syrup" [ref=e355]:
                        - generic [ref=e356]: Mark unavailable
          - listitem [ref=e358]:
            - list [ref=e359]:
              - listitem [ref=e360]:
                - generic [ref=e361]:
                  - generic [ref=e362]: English breakfast tea
                  - button "Mark unavailable, English breakfast tea" [ref=e365]:
                    - generic [ref=e366]: Mark unavailable
          - listitem [ref=e368]:
            - list [ref=e369]:
              - listitem [ref=e370]:
                - generic [ref=e371]:
                  - generic [ref=e372]: Hot chocolate
                  - button "Mark unavailable, Hot chocolate" [ref=e375]:
                    - generic [ref=e376]: Mark unavailable
                - list [ref=e378]:
                  - listitem [ref=e379]:
                    - generic [ref=e380]:
                      - generic [ref=e381]: Regular
                      - button "Mark unavailable, Regular" [ref=e384]:
                        - generic [ref=e385]: Mark unavailable
                  - listitem [ref=e387]:
                    - generic [ref=e388]:
                      - generic [ref=e389]: Large
                      - button "Mark unavailable, Large" [ref=e392]:
                        - generic [ref=e393]: Mark unavailable
                  - listitem [ref=e395]:
                    - generic [ref=e396]:
                      - generic [ref=e397]: Whole milk
                      - button "Mark unavailable, Whole milk" [ref=e400]:
                        - generic [ref=e401]: Mark unavailable
                  - listitem [ref=e403]:
                    - generic [ref=e404]:
                      - generic [ref=e405]: 2% milk
                      - button "Mark unavailable, 2% milk" [ref=e408]:
                        - generic [ref=e409]: Mark unavailable
                  - listitem [ref=e411]:
                    - generic [ref=e412]:
                      - generic [ref=e413]: Oat milk
                      - button "Mark unavailable, Oat milk" [ref=e416]:
                        - generic [ref=e417]: Mark unavailable
                  - listitem [ref=e419]:
                    - generic [ref=e420]:
                      - generic [ref=e421]: Soy milk
                      - button "Mark unavailable, Soy milk" [ref=e424]:
                        - generic [ref=e425]: Mark unavailable
          - listitem [ref=e427]:
            - list [ref=e428]:
              - listitem [ref=e429]:
                - generic [ref=e430]:
                  - generic [ref=e431]: Almond croissant
                  - button "Mark unavailable, Almond croissant" [ref=e434]:
                    - generic [ref=e435]: Mark unavailable
          - listitem [ref=e437]:
            - list [ref=e438]:
              - listitem [ref=e439]:
                - generic [ref=e440]:
                  - generic [ref=e441]: Grilled ham and cheese
                  - button "Mark unavailable, Grilled ham and cheese" [ref=e444]:
                    - generic [ref=e445]: Mark unavailable
          - listitem [ref=e447]:
            - list [ref=e448]:
              - listitem [ref=e449]:
                - generic [ref=e450]:
                  - generic [ref=e451]: Banana bread
                  - button "Mark unavailable, Banana bread" [ref=e454]:
                    - generic [ref=e455]: Mark unavailable
    - status
  - dialog "Mark Latte unavailable?" [ref=e459]:
    - heading "Mark Latte unavailable?" [level=2] [ref=e460]
    - generic [ref=e461]:
      - paragraph [ref=e462]: Affects Order 1 (Sam). We'll ask each customer to choose a swap or a refund.
      - paragraph [ref=e463]: Customers can't order it until you make it available again.
    - generic [ref=e464]:
      - button "Keep available" [ref=e465]
      - button "Mark unavailable" [active] [ref=e468]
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
      |      ^ Error: T6 dialog (390 px, text 100%): page is wider than the viewport (WCAG 1.4.10): span.ms-auto.flex.flex-none right=410 "Mark unavailable" | button.inline-flex.items-center.justify-center right=410 "Mark unavailable" | span.inline-flex.min-w-0.max-w-full right=392 "Mark unavailable" | span.button-label right=392 "Mark unavailable" | span.ms-auto.flex.flex-none right=434 "Mark unavailable" | button.inline-flex.items-center.justify-center right=434 "Mark unavailable"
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