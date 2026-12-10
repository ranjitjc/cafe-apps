# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: order-ahead-tablet/passcode.spec.ts >> Barista passcode, tablet screens (app) >> T0-6, T0-7, T0-9: show/hide, invalid entries (not counted, kept, a 9+ digit paste is not cut), wrong tries count down 4, 3, 2, 1
- Location: order-ahead-tablet/passcode.spec.ts:194:3

# Error details

```
Error: T0-7 focus is in the field after the tap on the button (10 digits pasted)

expect(locator).toBeFocused() failed

Locator:  getByLabel('Passcode', { exact: true })
Expected: focused
Received: inactive
Timeout:  10000ms

Call log:
  - T0-7 focus is in the field after the tap on the button (10 digits pasted) getByLabel('Passcode', { exact: true }) with timeout 10000ms
  - waiting for getByLabel('Passcode', { exact: true })
    24 × locator resolved to <input type="password" name="passcode" pattern="[0-9]*" enterkeyhint="go" spellcheck="false" value="1234567890" inputmode="numeric" aria-invalid="true" autocapitalize="off" id="passcode-_r_0_-field" autocomplete="current-password" aria-describedby="passcode-_r_0_-field-hint passcode-_r_0_-field-message" class="secret-field min-h-control-height px-4 rounded-md border-control text-body focus-ring bg-surface text-text border-error-strong font-numeric"/>
       - unexpected value "inactive"

```

```yaml
- textbox "Passcode" [invalid]: "1234567890"
```

```
Error: T0-7 focus is in the field after the tap on the button (a letter)

expect(locator).toBeFocused() failed

Locator:  getByLabel('Passcode', { exact: true })
Expected: focused
Received: inactive
Timeout:  10000ms

Call log:
  - T0-7 focus is in the field after the tap on the button (a letter) getByLabel('Passcode', { exact: true }) with timeout 10000ms
  - waiting for getByLabel('Passcode', { exact: true })
    24 × locator resolved to <input value="abc123" type="password" name="passcode" pattern="[0-9]*" enterkeyhint="go" spellcheck="false" inputmode="numeric" aria-invalid="true" autocapitalize="off" id="passcode-_r_0_-field" autocomplete="current-password" aria-describedby="passcode-_r_0_-field-hint passcode-_r_0_-field-message" class="secret-field min-h-control-height px-4 rounded-md border-control text-body focus-ring bg-surface text-text border-error-strong font-numeric"/>
       - unexpected value "inactive"

```

```yaml
- textbox "Passcode" [invalid]: abc123
```

```
Error: T0-7 focus is in the field after the tap on the button (a dash)

expect(locator).toBeFocused() failed

Locator:  getByLabel('Passcode', { exact: true })
Expected: focused
Received: inactive
Timeout:  10000ms

Call log:
  - T0-7 focus is in the field after the tap on the button (a dash) getByLabel('Passcode', { exact: true }) with timeout 10000ms
  - waiting for getByLabel('Passcode', { exact: true })
    24 × locator resolved to <input type="password" value="12-3456" name="passcode" pattern="[0-9]*" enterkeyhint="go" spellcheck="false" inputmode="numeric" aria-invalid="true" autocapitalize="off" id="passcode-_r_0_-field" autocomplete="current-password" aria-describedby="passcode-_r_0_-field-hint passcode-_r_0_-field-message" class="secret-field min-h-control-height px-4 rounded-md border-control text-body focus-ring bg-surface text-text border-error-strong font-numeric"/>
       - unexpected value "inactive"

```

```yaml
- textbox "Passcode" [invalid]: 12-3456
```

```
Error: T0-9 390 at 200% text: page is wider than the viewport (WCAG 1.4.10): div.grid.grid-cols-layout-tablet-columns.gap-x-layout-grid-gap right=576 "Barista passcodeEnter the pass" | form.col-span-full.tablet-min:col-span-4.tablet-min:col-start-5 right=576 "Barista passcodeEnter the pass" | div.mb-5.grid.gap-2 right=576 "Barista passcodeEnter the pass" | h1#passcode-_r_0_-heading.text-heading.font-bold.text-text right=576 "Barista passcode" | p.text-body.text-text right=576 "Enter the passcode to use this" | div.mb-5 right=576 "Passcode6 to 8 digits. Ask the"

expect(received).toBeLessThanOrEqual(expected)

Expected: <= 0
Received:    186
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
      |      ^ Error: T0-9 390 at 200% text: page is wider than the viewport (WCAG 1.4.10): div.grid.grid-cols-layout-tablet-columns.gap-x-layout-grid-gap right=576 "Barista passcodeEnter the pass" | form.col-span-full.tablet-min:col-span-4.tablet-min:col-start-5 right=576 "Barista passcodeEnter the pass" | div.mb-5.grid.gap-2 right=576 "Barista passcodeEnter the pass" | h1#passcode-_r_0_-heading.text-heading.font-bold.text-text right=576 "Barista passcode" | p.text-body.text-text right=576 "Enter the passcode to use this" | div.mb-5 right=576 "Passcode6 to 8 digits. Ask the"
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