# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: level-brew-brand/boards.spec.ts >> Index (design) >> reflow at 320 px (informational: boards are desktop documents)
- Location: level-brew-brand/boards.spec.ts:107:5

# Error details

```
Error: page is wider than the viewport (WCAG 1.4.10)

expect(received).toBeLessThanOrEqual(expected)

Expected: <= 0
Received:    17
```

# Page snapshot

```yaml
- generic [ref=e2]:
  - banner [ref=e3]:
    - 'heading "LEVEL Brew: three brand directions" [level=1] [ref=e4]'
    - paragraph [ref=e5]:
      - text: The cafe is moving from "Kirk's Cafe" to
      - strong [ref=e6]: LEVEL Brew
      - text: (LEVEL in capitals). These three boards propose a color, logo and type look for the customer phone app and the barista tablet.
      - strong [ref=e7]: Nothing is applied to the apps yet.
      - text: Pick one (or mix) and the Design Systems agent changes token VALUES, not role names.
    - generic [ref=e8]:
      - term [ref=e9]: Feature
      - definition [ref=e10]: LEVEL Brew rebrand (brand look)
      - term [ref=e11]: Built from
      - definition [ref=e12]:
        - text: The brief; design system 0.7.0 (2026-12-10)
        - code [ref=e13]: docs/design-system/
        - text: ; UI frames in
        - code [ref=e14]: docs/ui/order-ahead-phone/
        - text: and
        - code [ref=e15]: docs/ui/order-ahead-tablet/
        - text: ; glossary
        - code [ref=e16]: docs/ux/order-ahead/glossary.md
      - term [ref=e17]: Open offline
      - definition [ref=e18]:
        - text: "Every file opens by double-click: no scripts, no network. Shared styles are in"
        - code [ref=e19]: brand.css
        - text: next to the files. Fonts are named, not embedded; pages render the fallback stack.
      - term [ref=e20]: Accessibility
      - definition [ref=e21]: WCAG 2.2 AA. Every text and UI pair on every board has a computed ratio that passes. Status colors are always paired with an icon and a label.
  - region "The three directions" [ref=e22]:
    - heading "The three directions" [level=2] [ref=e23]
    - generic [ref=e24]:
      - link [ref=e25] [cursor=pointer]:
        - /url: direction-a-roast.html
        - generic [ref=e26]:
          - heading "A Roast" [level=3] [ref=e27]:
            - generic [ref=e28]: A
            - text: Roast
          - paragraph [ref=e35]:
            - strong [ref=e36]: Warm and craft.
            - text: Oat and espresso, a roast-brown button, crema gold, soft corners, a serif (Fraunces) with a plain sans (Public Sans). Cup-and-level-line logo and a round stamp.
          - paragraph [ref=e37]: Open board A
      - link [ref=e38] [cursor=pointer]:
        - /url: direction-b-graphite.html
        - generic [ref=e39]:
          - heading "B Graphite Recommended" [level=3] [ref=e40]:
            - generic [ref=e41]: B
            - text: Graphite
            - generic [ref=e42]: Recommended
          - paragraph [ref=e49]:
            - strong [ref=e50]: Modern and clean.
            - text: Fog and Ink, a near-black button, cobalt for links and focus, a volt accent on dark surfaces, geometric type (Space Grotesk with Inter). Heavy square wordmark with a spirit-level bubble.
          - paragraph [ref=e51]: Open board B
      - link [ref=e52] [cursor=pointer]:
        - /url: direction-c-sunshine.html
        - generic [ref=e53]:
          - heading "C Sunshine" [level=3] [ref=e54]:
            - generic [ref=e55]: C
            - text: Sunshine
          - paragraph [ref=e62]:
            - strong [ref=e63]: Bright and energetic.
            - text: Seafoam page, peacock teal button, sunshine and coral accents, rounded type (Fredoka with Nunito). A "step up" wordmark and a rising-sun mark.
          - paragraph [ref=e64]: Open board C
    - paragraph [ref=e65]: "Each board has: 3 logo concepts (full color, one color, reversed, minimum size), app icon (180 px and favicon), named palette with roles, computed contrast tables, type pairing, a 390 px phone mockup, a 1194 x 834 tablet mockup, sample voice, and dos and don'ts."
  - region "Comparison" [ref=e66]:
    - heading "Comparison" [level=2] [ref=e67]
    - table [ref=e69]:
      - rowgroup [ref=e70]:
        - row [ref=e71]:
          - columnheader "Criterion" [ref=e72]
          - columnheader "A. Roast" [ref=e73]
          - columnheader "B. Graphite" [ref=e74]
          - columnheader "C. Sunshine" [ref=e75]
      - rowgroup [ref=e76]:
        - row [ref=e77]:
          - cell "Fit with a specialty cafe" [ref=e78]
          - 'cell "Strongest craft cues: roasted tones, serif, stamp. Risk: the \"artisan brown\" look is common, and the name''s steady, precise idea is carried by the line motif only." [ref=e79]'
          - cell "Fits the modern, precise end of specialty coffee (lab, level, measured). Cooler and less cozy; warmth has to come from photos, cups and copy." [ref=e80]
          - cell "Friendly and approachable, good for walk-up and younger customers. Reads less \"serious craft\" and more \"neighborhood fun\"." [ref=e81]
        - row [ref=e82]:
          - cell "Legibility and accessibility risk" [ref=e83]
          - cell "Low. Text 4.81 to 16.23; the only close call is Mocha on Dust at 4.81. Gold must stay decorative (1.97 on white). Serif headings are fine at 20 px and up." [ref=e84]
          - 'cell "Lowest. Text 4.97 to 18.93, strongest on the tablet at arm''s length. Watch: primary button equals text color, so hierarchy rests on the fill, and Volt must stay on dark." [ref=e85]'
          - cell "Medium. Text 4.89 to 15.48, but more saturated hues to keep apart (teal primary, green Ready, orange Being made) and yellow/coral only with dark text. Rounded display font is less crisp small and may lack tabular figures." [ref=e86]
        - row [ref=e87]:
          - cell "Distinctiveness" [ref=e88]
          - cell "Medium. Well executed it is memorable, but sits among many warm cafe brands." [ref=e89]
          - cell "High in a street of beige cafes. The drawn bubble and level rule are ownable." [ref=e90]
          - cell "High and very recognizable (yellow + teal), the most \"brandable\" at a distance; the most risk of looking dated or playful-for-its-own-sake." [ref=e91]
        - row [ref=e92]:
          - cell "Effort to apply" [ref=e93]
          - cell "Tokens (about 45 values) + 1 display font + logo, stamp and icon assets + rounder radii." [ref=e94]
          - 'cell "Tokens (about 45 values) + 2 fonts (or Inter only, cheaper) + logo and icon assets; sharper radii. Lowest asset effort: strokes and rectangles only." [ref=e95]'
          - cell "Tokens (about 45 values) + 2 fonts + the most assets (stepped wordmark, sun mark, sticker, a second accent) + rounder radii." [ref=e96]
        - row [ref=e97]:
          - cell "All three also need" [ref=e98]
          - cell [ref=e99]:
            - text: A new accent role and a display-font role (Proposed additions in the report); a re-copy of
            - code [ref=e100]: tokens.css
            - text: into the UI previews; new manifest, app icon, favicon and push-notification icon files; replacing "Kirk's Cafe" in
            - code [ref=e101]: app.name
            - text: and
            - code [ref=e102]: app.short_name
            - text: (UX copy); a re-run of the contrast table by script.
        - row [ref=e103]:
          - cell "Print and signage" [ref=e104]
          - cell "Excellent one-color stamp for kraft cups, bags and chalk; works in two inks (brown + gold)." [ref=e105]
          - 'cell "Excellent: Ink plus one spot color; every letter is a straight stroke, so it screen-prints, stencils and vinyl-cuts cleanly." [ref=e106]'
          - cell "Good in full color, weakest in one color (the sticker needs its fill); yellow and coral need a dark ground or a dark outline." [ref=e107]
        - row [ref=e108]:
          - cell "Recommendation" [ref=e109]
          - cell "Runner-up. Choose it if warmth matters more than precision." [ref=e110]
          - cell [ref=e111]:
            - strong [ref=e112]: Recommended.
            - text: See below.
          - cell "Choose it only if a playful, high-energy brand is the goal." [ref=e113]
  - 'region "Recommendation: B. Graphite, with four tweaks" [ref=e114]':
    - 'heading "Recommendation: B. Graphite, with four tweaks" [level=2] [ref=e115]'
    - paragraph [ref=e116]:
      - strong [ref=e117]: Why.
      - text: "(1) \"LEVEL\" is literally a flat line: B turns that into the identity (the drawn wordmark, the vial and the bubble) instead of decorating around it. (2) It has the most contrast headroom, which matters most on the counter tablet: big, glanceable, possibly wet-handed, under bright cafe light. (3) It is the cheapest to produce and print: one ink plus one spot color, straight strokes, no font needed for the LEVEL part. (4) It stands out from the warm-brown cafes nearby and still sits easily next to real coffee, wood and ceramics in photos."
    - paragraph [ref=e118]:
      - strong [ref=e119]: Tweaks.
      - text: "(a) Warm the page slightly (Fog toward a neutral off-white such as #F4F2F0; its contrast pairs must be re-checked) so the app is not cold. (b) Soften corners a step (8 px buttons, 12 px cards) for a friendlier feel. (c) Keep Volt on dark surfaces and the icon only; on light surfaces use Ink. (d) Borrow A's italic \"Brew\" idea only if the owner wants more warmth in the wordmark."
    - paragraph [ref=e120]: "Decision needed from the owner: which direction (or mix), and whether the tweaks above are wanted. Nothing in the apps or the design system changes until then."
  - region "Notes for reviewers" [ref=e121]:
    - heading "Notes for reviewers" [level=2] [ref=e122]
    - list [ref=e123]:
      - listitem [ref=e124]:
        - text: The report is in
        - code [ref=e125]: docs/reviews/level-brew-brand/01-ui-brand-directions.md
        - text: .
      - listitem [ref=e126]: Sample copy on the boards is made up for the preview; UX owns the final wording. Button and status words come from the glossary.
      - listitem [ref=e127]:
        - text: Contrast values were calculated by hand with the WCAG formula and truncated; a scripted re-check is recommended before any value is committed to
        - code [ref=e128]: tokens.css
        - text: .
      - listitem [ref=e129]: Wordmark "Brew" is live text in a fallback font in these previews; real artwork needs outlined type in the chosen font.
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
  73  |   expect.soft(summary, 'axe-core WCAG 2.2 AA violations').toEqual([]);
  74  | }
  75  | 
  76  | /** WCAG 1.4.10: no sideways scrolling. Set the 320 px viewport first. */
  77  | export async function expectNoHorizontalScroll(page: Page) {
  78  |   const overflow = await page.evaluate(
  79  |     () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  80  |   );
> 81  |   expect.soft(overflow, 'page is wider than the viewport (WCAG 1.4.10)').toBeLessThanOrEqual(0);
      |                                                                          ^ Error: page is wider than the viewport (WCAG 1.4.10)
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
  174 | 
  175 | /** Copy from the UX copy deck appears word for word. */
  176 | export async function expectCopy(page: Page, strings: string[]) {
  177 |   for (const text of strings) {
  178 |     await expect.soft(page.getByText(text, { exact: true }).first(), `copy "${text}"`).toBeVisible();
  179 |   }
  180 | }
  181 | 
```