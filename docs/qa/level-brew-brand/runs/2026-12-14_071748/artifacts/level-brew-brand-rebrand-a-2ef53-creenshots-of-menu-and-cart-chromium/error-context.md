# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: level-brew-brand/rebrand-app.spec.ts >> Rebrand: phone screens at 390 px with the new radius and fonts (app) >> menu, item, cart, pickup, pay: axe 2.2 AA, targets, focus, computed contrast, links; screenshots of menu and cart
- Location: level-brew-brand/rebrand-app.spec.ts:349:3

# Error details

```
Error: axe-core WCAG 2.2 AA violations

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "target-size (serious): All touch targets must be 24px large, or leave sufficient space [wcag22aa, wcag258] at a[href$=\"toastie\"]",
+ ]
```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - generic [ref=e2]:
    - generic [ref=e3]:
      - banner [ref=e5]:
        - link "Back to pickup time" [ref=e6] [cursor=pointer]:
          - /url: /pickup
          - generic [ref=e7]: Back
      - main [ref=e9]:
        - heading "Check and pay" [level=1] [ref=e10]
        - generic [ref=e11]:
          - generic [ref=e12]: Your first name
          - paragraph [ref=e13]: We'll call this name at the counter.
          - textbox "Your first name" [ref=e14]: Sam
        - generic [ref=e15]:
          - list [ref=e16]:
            - listitem [ref=e17]:
              - generic [ref=e18]:
                - generic [ref=e19]:
                  - generic [ref=e20]: 1 x Latte
                  - generic [ref=e22]: Regular, Oat milk
                - generic [ref=e23]: $3.80
          - link "Change items" [ref=e25] [cursor=pointer]:
            - /url: /basket
            - generic [ref=e26]: Change
        - generic [ref=e28]:
          - paragraph [ref=e29]: ASAP
          - link "Change pickup time" [ref=e31] [cursor=pointer]:
            - /url: /pickup
            - generic [ref=e32]: Change
        - generic [ref=e34]:
          - paragraph [ref=e35]: Test payment. No real money is taken.
          - paragraph [ref=e36]: Total $3.80
      - button "Pay and place order" [ref=e39]
    - status
  - generic: 1 x Latte added to your cart.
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