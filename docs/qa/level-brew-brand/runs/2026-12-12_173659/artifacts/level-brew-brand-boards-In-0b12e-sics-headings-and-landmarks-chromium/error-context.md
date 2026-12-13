# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: level-brew-brand/boards.spec.ts >> Index (design) >> page basics, headings and landmarks
- Location: level-brew-brand/boards.spec.ts:53:5

# Error details

```
Error: page has one <main> landmark (WCAG 1.3.1 / 2.4.1)

expect(received).toBe(expected) // Object.is equality

Expected: 1
Received: 0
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
  1   | import { test, expect, type Page } from '@playwright/test';
  2   | import { existsSync } from 'node:fs';
  3   | import { join } from 'node:path';
  4   | import {
  5   |   trackExternalRequests,
  6   |   expectNoAxeViolations,
  7   |   expectNoHorizontalScroll,
  8   |   expectTargetSizes,
  9   |   expectVisibleFocus,
  10  |   VIEWPORTS,
  11  | } from '../lib/checks';
  12  | import { PAGES, BOARDS, brandUrl, brandDir, shotsDir, ensureDir } from './helpers';
  13  | 
  14  | // Source: the brief given to QA for the LEVEL Brew brand boards (no docs/ux doc exists for the rebrand):
  15  | //  - docs/reviews/level-brew-brand/01-ui-brand-directions.md (what UI claims: offline, self-contained,
  16  | //    390 px phone and 1194 x 834 tablet mockups, logos + app icon, WCAG 2.2 AA)
  17  | //  - docs/design-system/README.md (44 px targets, focus ring), WCAG 2.2 AA
  18  | // These are design boards, not apps. Opened from disk (file://), at 1280 px wide.
  19  | 
  20  | const DESKTOP = VIEWPORTS.desktop;
  21  | 
  22  | async function openBoard(page: Page, file: string) {
  23  |   const external = await trackExternalRequests(page);
  24  |   const requests: string[] = [];
  25  |   const consoleErrors: string[] = [];
  26  |   page.on('request', (r) => requests.push(r.url()));
  27  |   page.on('console', (m) => {
  28  |     if (m.type() === 'error') consoleErrors.push(m.text());
  29  |   });
  30  |   page.on('pageerror', (e) => consoleErrors.push(`pageerror: ${e.message}`));
  31  |   await page.setViewportSize(DESKTOP);
  32  |   await page.goto(brandUrl(file));
  33  |   await page.waitForLoadState('load');
  34  |   return { external, requests, consoleErrors };
  35  | }
  36  | 
  37  | for (const p of PAGES) {
  38  |   test.describe(`${p.name} (design)`, () => {
  39  |     test('loads offline: no network, no console or page errors, files only from the brand folder', async ({ page }) => {
  40  |       const { external, requests, consoleErrors } = await openBoard(page, p.file);
  41  |       expect.soft(external, 'requests that leave the machine').toEqual([]);
  42  |       expect.soft(consoleErrors, 'console errors / page errors').toEqual([]);
  43  |       const outside = requests.filter(
  44  |         (u) => u.startsWith('file:') && !decodeURIComponent(u).includes('/docs/brand/level-brew/'),
  45  |       );
  46  |       expect.soft(outside, 'file requests outside docs/brand/level-brew').toEqual([]);
  47  |       // (cssRules is blocked on file://, so prove brand.css applied by one of its rules taking effect.)
  48  |       expect.soft(requests.some((u) => u.endsWith('/brand.css')), 'brand.css was requested').toBe(true);
  49  |       const applied = await page.evaluate(() => getComputedStyle(document.querySelector('.page, body')!).maxWidth);
  50  |       expect.soft(applied, 'brand.css applied (.page max-width)').toBe('1280px');
  51  |     });
  52  | 
  53  |     test('page basics, headings and landmarks', async ({ page }) => {
  54  |       await openBoard(page, p.file);
  55  |       const info = await page.evaluate(() => {
  56  |         const heads = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((h) => ({
  57  |           level: Number(h.tagName[1]),
  58  |           text: (h.textContent ?? '').trim().slice(0, 50),
  59  |         }));
  60  |         const skips: string[] = [];
  61  |         let prev = 0;
  62  |         for (const h of heads) {
  63  |           if (prev && h.level > prev + 1) skips.push(`h${prev} -> h${h.level} "${h.text}"`);
  64  |           prev = h.level;
  65  |         }
  66  |         return {
  67  |           lang: document.documentElement.lang,
  68  |           title: document.title,
  69  |           h1: heads.filter((h) => h.level === 1).length,
  70  |           skips,
  71  |           main: document.querySelectorAll('main, [role=main]').length,
  72  |           nav: document.querySelectorAll('nav, [role=navigation]').length,
  73  |           header: document.querySelectorAll('header').length,
  74  |           footer: document.querySelectorAll('footer').length,
  75  |           unlabelledSections: [...document.querySelectorAll('section')].filter((s) => !s.getAttribute('aria-labelledby') && !s.getAttribute('aria-label')).length,
  76  |         };
  77  |       });
  78  |       expect.soft(info.lang, 'html lang (WCAG 3.1.1)').toMatch(/^en/);
  79  |       expect.soft(info.title.length, 'title (WCAG 2.4.2)').toBeGreaterThan(5);
  80  |       expect.soft(info.h1, 'exactly one h1').toBe(1);
  81  |       expect.soft(info.skips, 'heading levels skipped (WCAG 1.3.1)').toEqual([]);
> 82  |       expect.soft(info.main, 'page has one <main> landmark (WCAG 1.3.1 / 2.4.1)').toBe(1);
      |                                                                                   ^ Error: page has one <main> landmark (WCAG 1.3.1 / 2.4.1)
  83  |       expect.soft(info.unlabelledSections, 'sections without an accessible name').toBe(0);
  84  |       test.info().annotations.push({ type: 'landmarks', description: JSON.stringify(info) });
  85  |     });
  86  | 
  87  |     test('no horizontal overflow at 1280 px', async ({ page }) => {
  88  |       await openBoard(page, p.file);
  89  |       await expectNoHorizontalScroll(page);
  90  |     });
  91  | 
  92  |     test('axe WCAG 2.2 AA scan', async ({ page }, testInfo) => {
  93  |       await openBoard(page, p.file);
  94  |       await expectNoAxeViolations(page, testInfo);
  95  |     });
  96  | 
  97  |     test('target sizes (24 px WCAG, 44 px design system)', async ({ page }) => {
  98  |       await openBoard(page, p.file);
  99  |       await expectTargetSizes(page);
  100 |     });
  101 | 
  102 |     test('keyboard focus is visible on every stop', async ({ page }) => {
  103 |       await openBoard(page, p.file);
  104 |       await expectVisibleFocus(page, 120);
  105 |     });
  106 | 
  107 |     test('reflow at 320 px (informational: boards are desktop documents)', async ({ page }) => {
  108 |       await openBoard(page, p.file);
  109 |       await page.setViewportSize(VIEWPORTS.narrow);
  110 |       await expectNoHorizontalScroll(page);
  111 |     });
  112 | 
  113 |     test('full-page screenshot is saved', async ({ page }) => {
  114 |       await openBoard(page, p.file);
  115 |       ensureDir(shotsDir);
  116 |       await page.screenshot({
  117 |         path: join(shotsDir, `${p.key}-fullpage.jpg`),
  118 |         fullPage: true,
  119 |         type: 'jpeg',
  120 |         quality: 55,
  121 |       });
  122 |     });
  123 |   });
  124 | }
  125 | 
  126 | test.describe('Index links (design)', () => {
  127 |   test('index links the three boards, the targets exist, and each board links back', async ({ page }) => {
  128 |     await openBoard(page, 'index.html');
  129 |     const hrefs = await page.evaluate(() => [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href') ?? ''));
  130 |     for (const b of BOARDS) {
  131 |       expect.soft(hrefs, `index links ${b.file}`).toContain(b.file);
  132 |       expect.soft(existsSync(join(brandDir, b.file)), `${b.file} exists`).toBe(true);
  133 |     }
  134 |     const local = hrefs.filter((h) => !/^(https?:|mailto:|#)/.test(h));
  135 |     for (const h of local) expect.soft(existsSync(join(brandDir, h.split('#')[0])), `link target ${h} exists`).toBe(true);
  136 |     for (const b of BOARDS) {
  137 |       await page.goto(brandUrl(b.file));
  138 |       const back = await page.locator('a[href="index.html"]').count();
  139 |       expect.soft(back, `${b.file} links back to index.html`).toBeGreaterThan(0);
  140 |     }
  141 |     // Follow the links with a click, as a user would.
  142 |     await page.goto(brandUrl('index.html'));
  143 |     for (const b of BOARDS) {
  144 |       await page.locator(`a[href="${b.file}"]`).first().click();
  145 |       await expect.soft(page.locator('h1')).toContainText('Direction');
  146 |       expect.soft(page.url()).toContain(b.file);
  147 |       await page.goBack();
  148 |     }
  149 |   });
  150 | });
  151 | 
  152 | for (const b of BOARDS) {
  153 |   test.describe(`${b.name} mockups, logos and icons (design)`, () => {
  154 |     test('phone frames are 390 px wide, the tablet frame is 1194 x 834, nothing is clipped', async ({ page }) => {
  155 |       await openBoard(page, b.file);
  156 |       const frames = await page.evaluate(() =>
  157 |         [...document.querySelectorAll('.frame > .device')].map((d) => {
  158 |           const el = d as HTMLElement;
  159 |           const r = el.getBoundingClientRect();
  160 |           return {
  161 |             kind: el.classList.contains('device-tablet') ? 'tablet' : 'phone',
  162 |             w: Math.round(r.width * 100) / 100,
  163 |             h: Math.round(r.height * 100) / 100,
  164 |             scrollW: el.scrollWidth,
  165 |             clientW: el.clientWidth,
  166 |             scrollH: el.scrollHeight,
  167 |             clientH: el.clientHeight,
  168 |           };
  169 |         }),
  170 |       );
  171 |       const phones = frames.filter((f) => f.kind === 'phone');
  172 |       const tablets = frames.filter((f) => f.kind === 'tablet');
  173 |       expect.soft(phones.length, 'phone frames').toBe(2);
  174 |       expect.soft(tablets.length, 'tablet frames').toBe(1);
  175 |       for (const f of phones) {
  176 |         expect.soft(f.w, 'phone frame width').toBe(390);
  177 |         expect.soft(f.scrollW, 'phone content wider than frame').toBeLessThanOrEqual(f.clientW);
  178 |       }
  179 |       for (const f of tablets) {
  180 |         expect.soft(f.w, 'tablet frame width').toBe(1194);
  181 |         expect.soft(f.h, 'tablet frame height').toBe(834);
  182 |         expect.soft(f.scrollW, 'tablet content wider than frame').toBeLessThanOrEqual(f.clientW);
```