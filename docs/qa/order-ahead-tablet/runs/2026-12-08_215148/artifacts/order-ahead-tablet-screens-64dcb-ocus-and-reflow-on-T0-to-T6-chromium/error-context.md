# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: order-ahead-tablet/screens.spec.ts >> Tablet screens (app), 1194x834 with text at 200% >> title, language, axe, targets, focus and reflow on T0 to T6
- Location: order-ahead-tablet/screens.spec.ts:44:5

# Error details

```
Error: axe-core WCAG 2.2 AA violations

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "color-contrast (serious): Elements must meet minimum color contrast ratio thresholds [wcag2aa, wcag143] at #t3-db6dc77d-1-_r_6_-item-label; #t3-db6dc77d-1-_r_6_-regular-label; #t3-db6dc77d-1-_r_6_-oat-label; #dialog-_r_5_-reason; .justify-end.gap-target-gap.flex-wrap > .border-action-primary.active\\:border-action-primary-active[data-variant=\"secondary\"] > span",
+ ]
```

```
Error: axe-core WCAG 2.2 AA violations

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "color-contrast (serious): Elements must meet minimum color contrast ratio thresholds [wcag2aa, wcag143] at #dialog-_r_c_-title; div[data-part=\"t6-effect\"] > p:nth-child(1); p:nth-child(2); button:nth-child(1) > span; .bg-action-primary > span",
+ ]
```

# Page snapshot

```yaml
- generic [ref=e2]:
  - generic [ref=e3]:
    - banner [ref=e5]:
      - link "Back to orders" [ref=e7] [cursor=pointer]:
        - /url: /
      - heading "Menu" [level=1] [ref=e9]
    - main [ref=e10]:
      - paragraph [ref=e12]: Mark anything you can't make right now. Customers can't order it until you make it available again.
      - list [ref=e13]:
        - listitem [ref=e14]:
          - list [ref=e15]:
            - listitem [ref=e16]:
              - generic [ref=e17]:
                - generic [ref=e18]: Latte
                - button "Mark unavailable, Latte" [active] [ref=e20]:
                  - generic [ref=e21]: Mark unavailable
              - list [ref=e22]:
                - listitem [ref=e23]:
                  - generic [ref=e24]:
                    - generic [ref=e25]: Regular
                    - button "Mark unavailable, Regular" [ref=e27]:
                      - generic [ref=e28]: Mark unavailable
                - listitem [ref=e29]:
                  - generic [ref=e30]:
                    - generic [ref=e31]: Large
                    - button "Mark unavailable, Large" [ref=e33]:
                      - generic [ref=e34]: Mark unavailable
                - listitem [ref=e35]:
                  - generic [ref=e36]:
                    - generic [ref=e37]: Whole milk
                    - button "Mark unavailable, Whole milk" [ref=e39]:
                      - generic [ref=e40]: Mark unavailable
                - listitem [ref=e41]:
                  - generic [ref=e42]:
                    - generic [ref=e43]: 2% milk
                    - button "Mark unavailable, 2% milk" [ref=e45]:
                      - generic [ref=e46]: Mark unavailable
                - listitem [ref=e47]:
                  - generic [ref=e48]:
                    - generic [ref=e49]: Oat milk
                    - button "Mark unavailable, Oat milk" [ref=e51]:
                      - generic [ref=e52]: Mark unavailable
                - listitem [ref=e53]:
                  - generic [ref=e54]:
                    - generic [ref=e55]: Soy milk
                    - button "Mark unavailable, Soy milk" [ref=e57]:
                      - generic [ref=e58]: Mark unavailable
                - listitem [ref=e59]:
                  - generic [ref=e60]:
                    - generic [ref=e61]: Extra shot
                    - button "Mark unavailable, Extra shot" [ref=e63]:
                      - generic [ref=e64]: Mark unavailable
                - listitem [ref=e65]:
                  - generic [ref=e66]:
                    - generic [ref=e67]: Vanilla syrup
                    - button "Mark unavailable, Vanilla syrup" [ref=e69]:
                      - generic [ref=e70]: Mark unavailable
        - listitem [ref=e71]:
          - list [ref=e72]:
            - listitem [ref=e73]:
              - generic [ref=e74]:
                - generic [ref=e75]: Flat white
                - button "Mark unavailable, Flat white" [ref=e77]:
                  - generic [ref=e78]: Mark unavailable
              - list [ref=e79]:
                - listitem [ref=e80]:
                  - generic [ref=e81]:
                    - generic [ref=e82]: Regular
                    - button "Mark unavailable, Regular" [ref=e84]:
                      - generic [ref=e85]: Mark unavailable
                - listitem [ref=e86]:
                  - generic [ref=e87]:
                    - generic [ref=e88]: Large
                    - button "Mark unavailable, Large" [ref=e90]:
                      - generic [ref=e91]: Mark unavailable
                - listitem [ref=e92]:
                  - generic [ref=e93]:
                    - generic [ref=e94]: Whole milk
                    - button "Mark unavailable, Whole milk" [ref=e96]:
                      - generic [ref=e97]: Mark unavailable
                - listitem [ref=e98]:
                  - generic [ref=e99]:
                    - generic [ref=e100]: 2% milk
                    - button "Mark unavailable, 2% milk" [ref=e102]:
                      - generic [ref=e103]: Mark unavailable
                - listitem [ref=e104]:
                  - generic [ref=e105]:
                    - generic [ref=e106]: Oat milk
                    - button "Mark unavailable, Oat milk" [ref=e108]:
                      - generic [ref=e109]: Mark unavailable
                - listitem [ref=e110]:
                  - generic [ref=e111]:
                    - generic [ref=e112]: Soy milk
                    - button "Mark unavailable, Soy milk" [ref=e114]:
                      - generic [ref=e115]: Mark unavailable
                - listitem [ref=e116]:
                  - generic [ref=e117]:
                    - generic [ref=e118]: Extra shot
                    - button "Mark unavailable, Extra shot" [ref=e120]:
                      - generic [ref=e121]: Mark unavailable
                - listitem [ref=e122]:
                  - generic [ref=e123]:
                    - generic [ref=e124]: Vanilla syrup
                    - button "Mark unavailable, Vanilla syrup" [ref=e126]:
                      - generic [ref=e127]: Mark unavailable
        - listitem [ref=e128]:
          - list [ref=e129]:
            - listitem [ref=e130]:
              - generic [ref=e131]:
                - generic [ref=e132]: Cappuccino
                - button "Mark unavailable, Cappuccino" [ref=e134]:
                  - generic [ref=e135]: Mark unavailable
              - list [ref=e136]:
                - listitem [ref=e137]:
                  - generic [ref=e138]:
                    - generic [ref=e139]: Regular
                    - button "Mark unavailable, Regular" [ref=e141]:
                      - generic [ref=e142]: Mark unavailable
                - listitem [ref=e143]:
                  - generic [ref=e144]:
                    - generic [ref=e145]: Large
                    - button "Mark unavailable, Large" [ref=e147]:
                      - generic [ref=e148]: Mark unavailable
                - listitem [ref=e149]:
                  - generic [ref=e150]:
                    - generic [ref=e151]: Whole milk
                    - button "Mark unavailable, Whole milk" [ref=e153]:
                      - generic [ref=e154]: Mark unavailable
                - listitem [ref=e155]:
                  - generic [ref=e156]:
                    - generic [ref=e157]: 2% milk
                    - button "Mark unavailable, 2% milk" [ref=e159]:
                      - generic [ref=e160]: Mark unavailable
                - listitem [ref=e161]:
                  - generic [ref=e162]:
                    - generic [ref=e163]: Oat milk
                    - button "Mark unavailable, Oat milk" [ref=e165]:
                      - generic [ref=e166]: Mark unavailable
                - listitem [ref=e167]:
                  - generic [ref=e168]:
                    - generic [ref=e169]: Soy milk
                    - button "Mark unavailable, Soy milk" [ref=e171]:
                      - generic [ref=e172]: Mark unavailable
                - listitem [ref=e173]:
                  - generic [ref=e174]:
                    - generic [ref=e175]: Extra shot
                    - button "Mark unavailable, Extra shot" [ref=e177]:
                      - generic [ref=e178]: Mark unavailable
                - listitem [ref=e179]:
                  - generic [ref=e180]:
                    - generic [ref=e181]: Vanilla syrup
                    - button "Mark unavailable, Vanilla syrup" [ref=e183]:
                      - generic [ref=e184]: Mark unavailable
        - listitem [ref=e185]:
          - list [ref=e186]:
            - listitem [ref=e187]:
              - generic [ref=e188]:
                - generic [ref=e189]: Americano
                - button "Mark unavailable, Americano" [ref=e191]:
                  - generic [ref=e192]: Mark unavailable
              - list [ref=e193]:
                - listitem [ref=e194]:
                  - generic [ref=e195]:
                    - generic [ref=e196]: Regular
                    - button "Mark unavailable, Regular" [ref=e198]:
                      - generic [ref=e199]: Mark unavailable
                - listitem [ref=e200]:
                  - generic [ref=e201]:
                    - generic [ref=e202]: Large
                    - button "Mark unavailable, Large" [ref=e204]:
                      - generic [ref=e205]: Mark unavailable
                - listitem [ref=e206]:
                  - generic [ref=e207]:
                    - generic [ref=e208]: Whole milk
                    - button "Mark unavailable, Whole milk" [ref=e210]:
                      - generic [ref=e211]: Mark unavailable
                - listitem [ref=e212]:
                  - generic [ref=e213]:
                    - generic [ref=e214]: 2% milk
                    - button "Mark unavailable, 2% milk" [ref=e216]:
                      - generic [ref=e217]: Mark unavailable
                - listitem [ref=e218]:
                  - generic [ref=e219]:
                    - generic [ref=e220]: Oat milk
                    - button "Mark unavailable, Oat milk" [ref=e222]:
                      - generic [ref=e223]: Mark unavailable
                - listitem [ref=e224]:
                  - generic [ref=e225]:
                    - generic [ref=e226]: Soy milk
                    - button "Mark unavailable, Soy milk" [ref=e228]:
                      - generic [ref=e229]: Mark unavailable
                - listitem [ref=e230]:
                  - generic [ref=e231]:
                    - generic [ref=e232]: Extra shot
                    - button "Mark unavailable, Extra shot" [ref=e234]:
                      - generic [ref=e235]: Mark unavailable
                - listitem [ref=e236]:
                  - generic [ref=e237]:
                    - generic [ref=e238]: Vanilla syrup
                    - button "Mark unavailable, Vanilla syrup" [ref=e240]:
                      - generic [ref=e241]: Mark unavailable
        - listitem [ref=e242]:
          - list [ref=e243]:
            - listitem [ref=e244]:
              - generic [ref=e245]:
                - generic [ref=e246]: Iced caramel oat-milk macchiato with cold foam
                - button "Mark unavailable, Iced caramel oat-milk macchiato with cold foam" [ref=e248]:
                  - generic [ref=e249]: Mark unavailable
              - list [ref=e250]:
                - listitem [ref=e251]:
                  - generic [ref=e252]:
                    - generic [ref=e253]: Regular
                    - button "Mark unavailable, Regular" [ref=e255]:
                      - generic [ref=e256]: Mark unavailable
                - listitem [ref=e257]:
                  - generic [ref=e258]:
                    - generic [ref=e259]: Large
                    - button "Mark unavailable, Large" [ref=e261]:
                      - generic [ref=e262]: Mark unavailable
                - listitem [ref=e263]:
                  - generic [ref=e264]:
                    - generic [ref=e265]: Extra shot
                    - button "Mark unavailable, Extra shot" [ref=e267]:
                      - generic [ref=e268]: Mark unavailable
                - listitem [ref=e269]:
                  - generic [ref=e270]:
                    - generic [ref=e271]: Vanilla syrup
                    - button "Mark unavailable, Vanilla syrup" [ref=e273]:
                      - generic [ref=e274]: Mark unavailable
        - listitem [ref=e275]:
          - list [ref=e276]:
            - listitem [ref=e277]:
              - generic [ref=e278]:
                - generic [ref=e279]: English breakfast tea
                - button "Mark unavailable, English breakfast tea" [ref=e281]:
                  - generic [ref=e282]: Mark unavailable
        - listitem [ref=e283]:
          - list [ref=e284]:
            - listitem [ref=e285]:
              - generic [ref=e286]:
                - generic [ref=e287]: Hot chocolate
                - button "Mark unavailable, Hot chocolate" [ref=e289]:
                  - generic [ref=e290]: Mark unavailable
              - list [ref=e291]:
                - listitem [ref=e292]:
                  - generic [ref=e293]:
                    - generic [ref=e294]: Regular
                    - button "Mark unavailable, Regular" [ref=e296]:
                      - generic [ref=e297]: Mark unavailable
                - listitem [ref=e298]:
                  - generic [ref=e299]:
                    - generic [ref=e300]: Large
                    - button "Mark unavailable, Large" [ref=e302]:
                      - generic [ref=e303]: Mark unavailable
                - listitem [ref=e304]:
                  - generic [ref=e305]:
                    - generic [ref=e306]: Whole milk
                    - button "Mark unavailable, Whole milk" [ref=e308]:
                      - generic [ref=e309]: Mark unavailable
                - listitem [ref=e310]:
                  - generic [ref=e311]:
                    - generic [ref=e312]: 2% milk
                    - button "Mark unavailable, 2% milk" [ref=e314]:
                      - generic [ref=e315]: Mark unavailable
                - listitem [ref=e316]:
                  - generic [ref=e317]:
                    - generic [ref=e318]: Oat milk
                    - button "Mark unavailable, Oat milk" [ref=e320]:
                      - generic [ref=e321]: Mark unavailable
                - listitem [ref=e322]:
                  - generic [ref=e323]:
                    - generic [ref=e324]: Soy milk
                    - button "Mark unavailable, Soy milk" [ref=e326]:
                      - generic [ref=e327]: Mark unavailable
        - listitem [ref=e328]:
          - list [ref=e329]:
            - listitem [ref=e330]:
              - generic [ref=e331]:
                - generic [ref=e332]: Almond croissant
                - button "Mark unavailable, Almond croissant" [ref=e334]:
                  - generic [ref=e335]: Mark unavailable
        - listitem [ref=e336]:
          - list [ref=e337]:
            - listitem [ref=e338]:
              - generic [ref=e339]:
                - generic [ref=e340]: Grilled ham and cheese
                - button "Mark unavailable, Grilled ham and cheese" [ref=e342]:
                  - generic [ref=e343]: Mark unavailable
        - listitem [ref=e344]:
          - list [ref=e345]:
            - listitem [ref=e346]:
              - generic [ref=e347]:
                - generic [ref=e348]: Banana bread
                - button "Mark unavailable, Banana bread" [ref=e350]:
                  - generic [ref=e351]: Mark unavailable
  - status
```

# Test source

```ts
  1   | import AxeBuilder from '@axe-core/playwright';
  2   | import { expect, type Page, type TestInfo } from '@playwright/test';
  3   | import { join } from 'node:path';
  4   | import { pathToFileURL } from 'node:url';
  5   | 
  6   | // Shared checks for the QA agent's Playwright specs. Specs live in tests/qa/<feature>/
  7   | // and import from here, so each check is written once and works the same everywhere.
  8   | 
  9   | export const repoRoot = join(__dirname, '..', '..', '..');
  10  | 
  11  | /** Viewports the team designs for. Use the ones the feature's UX docs name. */
  12  | export const VIEWPORTS = {
  13  |   narrow: { width: 320, height: 640 }, // WCAG 1.4.10 reflow width
  14  |   phone: { width: 375, height: 812 },
  15  |   tabletLandscape: { width: 1180, height: 820 },
  16  |   desktop: { width: 1280, height: 800 },
  17  | } as const;
  18  | 
  19  | /** file:// URL of an HTML design, for example designUrl('order-ahead-phone', 'menu'). */
  20  | export function designUrl(feature: string, screen: string): string {
  21  |   return pathToFileURL(join(repoRoot, 'docs', 'ui', feature, `${screen}.html`)).href;
  22  | }
  23  | 
  24  | /**
  25  |  * Blocks and records every request that leaves the machine. Call before page.goto.
  26  |  * Designs must be self-contained, so the returned list should stay empty.
  27  |  */
  28  | export async function trackExternalRequests(
  29  |   page: Page,
  30  |   /** Origins that are allowed too, for example the running apps: [stack.phoneUrl, stack.serverUrl]. */
  31  |   allowedOrigins: string[] = [],
  32  | ): Promise<string[]> {
  33  |   const external: string[] = [];
  34  |   await page.route('**/*', (route) => {
  35  |     const url = route.request().url();
  36  |     if (/^(file|data|blob|about):/.test(url)) return route.continue();
  37  |     if (process.env.QA_BASE_URL && url.startsWith(process.env.QA_BASE_URL)) return route.continue();
  38  |     if (allowedOrigins.some((o) => url.startsWith(o))) return route.continue();
  39  |     external.push(url);
  40  |     return route.abort();
  41  |   });
  42  |   return external;
  43  | }
  44  | 
  45  | /** WCAG 2.2 A and AA rules from axe-core. The full axe output is attached to the run. */
  46  | export async function expectNoAxeViolations(
  47  |   page: Page,
  48  |   testInfo: TestInfo,
  49  |   options: { include?: string; exclude?: string; disableRules?: string[] } = {},
  50  | ) {
  51  |   let builder = new AxeBuilder({ page }).withTags([
  52  |     'wcag2a',
  53  |     'wcag2aa',
  54  |     'wcag21a',
  55  |     'wcag21aa',
  56  |     'wcag22aa',
  57  |   ]);
  58  |   if (options.include) builder = builder.include(options.include);
  59  |   if (options.exclude) builder = builder.exclude(options.exclude);
  60  |   if (options.disableRules?.length) builder = builder.disableRules(options.disableRules);
  61  |   const results = await builder.analyze();
  62  |   await testInfo.attach('axe-results.json', {
  63  |     body: JSON.stringify(results.violations, null, 2),
  64  |     contentType: 'application/json',
  65  |   });
  66  |   const summary = results.violations.map(
  67  |     (v) =>
  68  |       `${v.id} (${v.impact}): ${v.help} [${v.tags.filter((t) => t.startsWith('wcag')).join(', ')}] at ${v.nodes
  69  |         .slice(0, 5)
  70  |         .map((n) => n.target.join(' '))
  71  |         .join('; ')}`,
  72  |   );
> 73  |   expect.soft(summary, 'axe-core WCAG 2.2 AA violations').toEqual([]);
      |                                                           ^ Error: axe-core WCAG 2.2 AA violations
  74  | }
  75  | 
  76  | /** WCAG 1.4.10: no sideways scrolling. Set the 320 px viewport first. */
  77  | export async function expectNoHorizontalScroll(page: Page) {
  78  |   const overflow = await page.evaluate(
  79  |     () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  80  |   );
  81  |   expect.soft(overflow, 'page is wider than the viewport (WCAG 1.4.10)').toBeLessThanOrEqual(0);
  82  | }
  83  | 
  84  | const INTERACTIVE =
  85  |   'a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [role=link], [role=checkbox], [role=radio], [role=switch], [role=tab], [tabindex]:not([tabindex="-1"])';
  86  | 
  87  | /** Visible interactive elements smaller than min x min CSS px (inline text links are excluded). */
  88  | export async function findSmallTargets(page: Page, min: number): Promise<string[]> {
  89  |   return page.evaluate(
  90  |     ({ selector, min }) => {
  91  |       const describe = (el: Element) => {
  92  |         const id = el.id ? `#${el.id}` : '';
  93  |         const cls = el.classList.length ? `.${[...el.classList].join('.')}` : '';
  94  |         const text = (el.textContent ?? '').trim().slice(0, 40);
  95  |         return `${el.tagName.toLowerCase()}${id}${cls} "${text}"`;
  96  |       };
  97  |       return [...document.querySelectorAll(selector)]
  98  |         .filter((el) => {
  99  |           const style = getComputedStyle(el);
  100 |           if (style.display === 'inline' && el.tagName === 'A') return false;
  101 |           const r = el.getBoundingClientRect();
  102 |           if (r.width === 0 || r.height === 0 || style.visibility === 'hidden') return false;
  103 |           if (r.width >= min && r.height >= min) return false;
  104 |           // A visually hidden (sr-only, 1x1 px) radio or checkbox is operated through its visible
  105 |           // label: skip it when that label meets the same size threshold. Ordinary controls are not skipped.
  106 |           if (el instanceof HTMLInputElement && (el.type === 'radio' || el.type === 'checkbox') && r.width <= 2 && r.height <= 2) {
  107 |             const labels = [...(el.labels ?? [])];
  108 |             const wrapping = el.closest('label');
  109 |             if (wrapping && !labels.includes(wrapping)) labels.push(wrapping);
  110 |             const big = labels.some((l) => {
  111 |               const lr = l.getBoundingClientRect();
  112 |               return getComputedStyle(l).visibility !== 'hidden' && lr.width >= min && lr.height >= min;
  113 |             });
  114 |             if (big) return false;
  115 |           }
  116 |           return true;
  117 |         })
  118 |         .map((el) => {
  119 |           const r = el.getBoundingClientRect();
  120 |           return `${describe(el)} is ${Math.round(r.width)}x${Math.round(r.height)}`;
  121 |         });
  122 |     },
  123 |     { selector: INTERACTIVE, min },
  124 |   );
  125 | }
  126 | 
  127 | /** WCAG 2.5.8 minimum (24 px), plus the design system's 44 px rule as a separate check. */
  128 | export async function expectTargetSizes(page: Page, designSystemMin = 44) {
  129 |   expect.soft(await findSmallTargets(page, 24), 'targets under 24x24 px (WCAG 2.5.8)').toEqual([]);
  130 |   expect
  131 |     .soft(await findSmallTargets(page, designSystemMin), `targets under ${designSystemMin}x${designSystemMin} px (design system)`)
  132 |     .toEqual([]);
  133 | }
  134 | 
  135 | /** WCAG 2.1.1 and 2.4.7: Tab through the page and check every focused element shows focus. */
  136 | export async function expectVisibleFocus(page: Page, maxTabs = 60) {
  137 |   const problems: string[] = [];
  138 |   const seen = new Set<string>();
  139 |   for (let i = 0; i < maxTabs; i++) {
  140 |     await page.keyboard.press('Tab');
  141 |     const info = await page.evaluate(() => {
  142 |       const el = document.activeElement as HTMLElement | null;
  143 |       if (!el || el === document.body) return null;
  144 |       const s = getComputedStyle(el);
  145 |       const outline = s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0;
  146 |       const shadow = s.boxShadow !== 'none';
  147 |       const path = (() => {
  148 |         const parts: string[] = [];
  149 |         let node: Element | null = el;
  150 |         while (node && parts.length < 4) {
  151 |           const index = node.parentElement ? [...node.parentElement.children].indexOf(node) + 1 : 1;
  152 |           parts.unshift(`${node.tagName.toLowerCase()}${node.id ? `#${node.id}` : `:nth-child(${index})`}`);
  153 |           node = node.parentElement;
  154 |         }
  155 |         return parts.join(' > ');
  156 |       })();
  157 |       return { path, label: (el.getAttribute('aria-label') ?? el.textContent ?? '').trim().slice(0, 40), visible: outline || shadow };
  158 |     });
  159 |     if (!info) continue;
  160 |     if (seen.has(info.path)) break; // focus has wrapped around
  161 |     seen.add(info.path);
  162 |     if (!info.visible) problems.push(`${info.path} "${info.label}" has no visible focus style`);
  163 |   }
  164 |   expect.soft(seen.size, 'nothing on the page can be reached with Tab').toBeGreaterThan(0);
  165 |   expect.soft(problems, 'focus not visible (WCAG 2.4.7)').toEqual([]);
  166 | }
  167 | 
  168 | /** Every state frame the UX state inventory lists is on the page, by its label. */
  169 | export async function expectStateFrames(page: Page, labels: string[]) {
  170 |   for (const label of labels) {
  171 |     await expect.soft(page.getByText(label, { exact: true }).first(), `state frame "${label}"`).toBeVisible();
  172 |   }
  173 | }
```