# 08 Build: LEVEL Brew rebrand in code (design system 0.8.0)

**Date:** 2026-12-14. **Author:** Build. **Branch:** `claude/level-brew-brand` (nothing pushed; nothing on `main`). Built from design system **0.8.0**, the UX rename list, `docs/brand/level-brew/direction-a-final-values.md` and the icon sources in `docs/brand/level-brew/icon/`. Implementation notes: `docs/build/order-ahead.md` section 13 (and short pointers in `order-ahead-phone.md` and `order-ahead-tablet.md`).

## 1. Commits

| Commit | What |
| --- | --- |
| `8a80faa` | Design system 0.8.0 in code: regenerated tokens, `font-heading` pipeline branch, version, base styles, order card fonts |
| `76c67fb` | Fonts: files, `fonts.css`, copy script, tests, service-worker font cache, NOTICE notices |
| `56a7102` | Icons, manifest, name strings, drift check, README, tablet favicon, build notes |
| `602ff55` | OptionChooser hidden input moved clear of the rounded corner (see 5) |
| `13456e8` | Package scope `@kirks/*` to `@levelbrew/*` (separate commit) |
| (this report and the run records) | docs |

Not committed by me: UI's parallel edits to `docs/ui/**` and `docs/reviews/level-brew-brand/09-ui-frames-update.md`; the two old untracked files you named.

## 2. What changed, per area

**Tokens and design system code**
- `pnpm tokens` regenerated `src/tokens/{tokens.css,tokens.ts,theme.css}` from the 0.8.0 `tokens.css`. `token-pipeline.ts` has the new branch: `--font-family-display` to `--font-heading` and the utility `font-heading` (generated CSS: `font-family: var(--font-family-display)`). `--color-brand-accent` flows through the existing `--color-*` branch (`bg-brand-accent` etc.). `pnpm tokens:check` and the token-only Tailwind check pass.
- Version 0.8.0 in `version.ts`, `package.json` (also the description), `index.ts`, the two literals in `tailwind.test.ts`; the test that pinned `tokens.css` header 0.3.1 now says 0.8.0. The version test (README changelog row) passes.
- No test pinned an old palette value, radius or contrast number (grep of the package and both apps found none); the only test that broke on the new values was that header test and the e2e issue in section 5.
- `base.css`: `h1` and `h2` use `--font-family-display` with `font-optical-sizing: auto` and `font-variation-settings: 'SOFT' 100` (so do `.font-heading` elements). `h3` and smaller headings (Label size, 16 px) stay Public Sans: the display face is never below 20 px.
- F1: order number (`OrderCard`, phone `h1`, tablet card) has `font-base font-bold font-numeric`; the tablet clock is `font-numeric` in the base face; the first name on tablet cards has `font-heading` (Title word).

**Fonts** (`packages/design-system/src/fonts/`, files reused from my earlier instanced subsets and checked with fontTools: Public Sans keeps `tnum`, Fraunces has axes `opsz`, `wght` 600 to 700, `WONK`, no `SOFT` axis left (pinned at 100), no `tnum`)

| File | Size |
| --- | ---: |
| `PublicSans-latin-wght.woff2` (wght 400 to 700, latin) | 22,772 B |
| `Fraunces-latin-600-700.woff2` (wght 600 to 700, SOFT 100 pinned, opsz kept, latin) | 50,364 B |
| **Total** (under the 100 KB target) | **73,136 B** |
| `OFL-Fraunces.txt`, `OFL-PublicSans.txt` (verbatim from `google/fonts`) | 4,391 B, 4,390 B |

- `src/styles/fonts.css`: both `@font-face` rules (`font-display: swap`, URLs `/fonts/<fixed name>`), the three fallback faces with the report-06 numbers (`size-adjust`, ascent/descent overrides), comment flags them as **estimates**.
- Copy script `scripts/copy-fonts.ts` (`pnpm fonts`, `pnpm fonts:check`) copies into `apps/phone/public/fonts/` and `apps/tablet/public/fonts/` (the tablet's `public/` is new). The apps' `dev`, `dev:lan` and `build` scripts run `pnpm fonts` first; the copies are committed and `fonts:check` is in `pnpm tokens:check` and in the design-system tests.
- Preload with `crossorigin` in both `index.html` files; hrefs equal the `@font-face` URLs (tested).
- `apps/phone/public/sw.js`: it had **no cache at all** (push only), so there was no list to extend. I added the smallest thing that meets patterns.md §21: it caches exactly the two font files on install (`FONT_CACHE = 'level-brew-fonts-v1'`, bump the number when the files change), answers GETs for those two URLs from the cache, deletes older `level-brew-fonts-*` caches on activate, and leaves every other request alone. Tests in `push.test.tsx`. This is a small behaviour addition: see question 1.
- `NOTICE`: both OFL notices added (and the product line "LEVEL Brew order-ahead", holder unchanged, a trademark sentence naming LEVEL Brew, the Lucide pointer). `src/fonts/README.md` has sources and the subset commands.
- No third-party font request: confirmed in a browser run (section 4).

**Icons and manifest**
- **Tool: Chromium through Playwright (`@playwright/test` 1.65.2, already a dev dependency; Apache-2.0). No dependency was added.** `icons.ts` renders each SVG source in a headless page at the target size and re-encodes the pixels into a fixed PNG container (8-bit RGB, RGBA for the badge, sRGB chunk) with the repo's own encoder; `favicon.ico` holds PNG images 32 and 16 (the ICO writer now takes several images). Chromium is needed only when running `pnpm --filter @levelbrew/phone icons` (once: `pnpm test:e2e:install`).
- Old files **replaced** (the only things removed from the repo; each is overwritten in place): `apps/phone/public/apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `badge-96.png`, `favicon.ico`, `favicon.svg`, `ICONS-LICENSE.md` (rewritten: own artwork, Lucide notices still there for the in-app icons, fonts OFL pointer), `manifest.webmanifest`. In `apps/phone/scripts/raster.ts` the old Lucide stroke rasteriser (no longer used) was edited out; the file stays with the PNG/ICO encoder, a PNG decoder and `hexToRgb`.
- New: `apps/tablet/public/favicon.svg` and `favicon.ico` (same bytes as the phone's), `apps/phone/scripts/icons.lock.json` (hashes of the four SVG sources).
- Sizes: apple-touch 2,912 B; icon-192 2,837 B; icon-512 8,239 B; maskable-512 7,495 B; badge-96 1,422 B; favicon.ico 1,020 B (32 + 16); favicon.svg 982 B.
- Manifest: `name` and `short_name` "LEVEL Brew", `theme_color` and `background_color` `#F8F0E0`, three icon entries (192 any, 512 any, maskable 512 separate). Head block (generated): title, `<meta name="theme-color" content="#F8F0E0">`, `apple-mobile-web-app-title` "LEVEL Brew", manifest, both favicon links, apple-touch-icon. Tablet `index.html`: favicon links added by the same script. Push `icon`/`badge` in `sw.js` are `/icon-192.png` and `/badge-96.png` (same file names, new artwork); the server code has no icon references.
- **Drift check** (asked by patterns.md §19): `icons:check` (also in root `pnpm tokens:check` and tested in `apps/phone/src/App.test.tsx`) fails if (1) a generated text file (manifest, head block, favicon copies, licence note, tablet head) differs from a fresh generation; (2) the hex colours in the four SVG sources are not exactly the resolved roles `--color-surface-inverse`, `--color-text-inverse`, `--color-brand-accent` (monochrome: `#000000`), or the background rect, cup stroke or level-line stroke use the wrong one; (3) a source SVG changed since export (hash in `icons.lock.json`); (4) the exported PNG and ICO **pixels** (size, opaque corners equal the background role, cup and gold present, badge transparent, one colour, not a filled square, 7 px margin, ICO images 32 then 16) no longer match; manifest `theme_color` and `background_color` and the meta `theme-color` come from `--color-bg-page`. It decodes the committed PNGs rather than re-rendering them, so it does not depend on one machine's Chromium version. A test proves it catches a wrong SVG colour.

**Name strings** (UX list): `strings.ts` `app.name`, `app.short_name`, phone `app.title` "LEVEL Brew"; tablet `app.title` "LEVEL Brew counter"; `apps/phone/public/manifest.webmanifest` (generated), both `index.html`, `sw.js` comment, `README.md` (lines 64 and 237), `NOTICE`, root `package.json` description, `money.ts` comment, `scripts/lan.ts` Bonjour text, the server's start-up log line, source comments, `docs/build/**`, `docs/plan` heading, `e2e/tests-passcode/passcode.spec.ts`, and about 20 test files. `strings.test.ts`: the doc regexes now match `LEVEL Brew`, and the test that pinned "contract is revision 5" now expects revision 6 (the contract's status line changed; the wording still follows revision 5). `.env.example` had no product name (only package filters). `e2e/global-setup.ts` temp folder prefix renamed.
- "Kirk" is gone from code, strings, manifest, README, NOTICE and package names. What still says Kirk: storage keys and tests of them (`kirks.phone.*`, `kirks.tablet.*`, kept so devices stay signed in), the QA specs and docs listed in section 6, dated history (docs/reviews, change-log rows, `docs/build/order-ahead-tablet.md` line 167 which now says "renamed from ..."), and one mention in `docs/plan/order-ahead-work-plan.md` row 10 (a dated question).

**Package scope rename** (own commit `13456e8`): every `package.json` name and dependency, all imports, `pnpm --filter` in root scripts, `scripts/dev-lan.ts`, README, `docs/build/**`, e2e. `pnpm-lock.yaml` regenerated with `pnpm install --prefer-offline`; the diff is 6 lines (the workspace link entries only, no version changes). No tsconfig paths or Vite/Vitest aliases referenced the scope. **Left unchanged on purpose:** storage keys (`kirks.phone.client.v1`, `.basket.v1`, `.draft.v1`, `.first-name.v1`, `.orders.v1`, `.pending-checkout.v1`, `.notifications.v1`, `.saved-note.v1`, `kirks.tablet.cues.v1`, `kirks.tablet.clientId`, `kirks.tablet.deviceToken`), the database file name (`orders.db`) and the protocol names; `tests/qa` and its stack helper have no `@kirks` references, so **I edited no QA file**. ESLint now ignores `e2e/runs/**` (generated run records, already excluded from Prettier).

## 3. Commands and results (Node 22.23.5, pnpm 12.26.0)

| Command | Result |
| --- | --- |
| `pnpm test` | orders 591, server 132, design-system 242, phone 188, tablet 171, `test:scripts` 9: **1333 passed, 0 failed** |
| `pnpm typecheck` | clean (0 errors) |
| `pnpm lint` | **0 errors**, 19 warnings (the 19 known `react-refresh` ones), Prettier clean |
| `pnpm build` | all packages and apps built (the existing 500 kB chunk warning only) |
| `pnpm tokens:check` | tokens, font copies and icon drift all in sync |
| `pnpm test:e2e` | **19 of 19 passed** (run `2026-12-14_0705_602ff55`) |
| `pnpm test:e2e:passcode` | 7 of 7 passed |
| `pnpm dev:lan --dry-run` | prints `pnpm --filter @levelbrew/server dev`, `.../phone dev:lan --port 5173`, `.../tablet dev:lan --port 5174` |

## 4. Real browser check (production-like dev servers on spare ports 8801, 5301, 5302; your processes on 5173, 5174 and 8787 were left alone; Vite's lock needed `--bypass-lock` for my own copies; screenshots only in the scratchpad)

- **Fonts load from our own origin:** `document.fonts` on both apps: Public Sans (400 700) `loaded`, Fraunces (600 700) `loaded`; the three fallback faces `unloaded` (not needed). The only requests were to the two local ports (`/fonts/PublicSans-latin-wght.woff2` and `/fonts/Fraunces-latin-600-700.woff2` on each), **no external host at all**.
- **Computed styles:** phone `h1` "Menu" Fraunces 700 24 px, `SOFT` 100; category `h2` Fraunces 600 20 px; body Public Sans 400 16 px. Tablet `h1` "Orders" Fraunces 700 28 px; group `h2` ("Received") Fraunces 600 24 px; **clock "7:31 AM": Public Sans 600 24 px, `tabular-nums`**; **order number "Order 1" on the tablet card: Public Sans 700 40 px, `tabular-nums`**; first name "Sam" Fraunces 600 24 px; phone order page `h1` "Order 1" Public Sans 700 32 px, `tabular-nums`.
- **Look:** cream page (`rgb(248 240 224)`, `#F8F0E0`), warm white cards, brown primary buttons, warm-grey borders, rounder corners (12 px rows and buttons, 20 px cards), blue Received badge with white label, serif headings with soft rounded terminals. Both views match the Roast direction.
- **Head and manifest:** phone title "Menu · LEVEL Brew" (order page "Order 1 · LEVEL Brew"), `theme-color` `#F8F0E0`, manifest served with name and short_name "LEVEL Brew", `#F8F0E0` colours and the three icons; favicon links present and `/favicon.ico` (200, `image/x-icon`) and `/favicon.svg` (200, `image/svg+xml`) served. Tablet title "Orders · LEVEL Brew counter" and the favicon links.
- Not looked at in a browser: a throttled first load with the fallback faces, the Home Screen icon, the installed service worker.

## 5. A real finding: 17 of 19 e2e tests failed on the first run

The new radius (`--radius-md` 12 px, was 8) moved the option row's rounded corner past the hidden 1 px radio/checkbox, which sat in the row's top-left corner (`top-0 start-0`). Playwright's `check({ force: true })` clicks that point and, at 12 px, the click landed on the page behind the corner (`elementFromPoint` returned the fieldset). Real taps and keyboard use were unaffected. Fix in `OptionChooser`: `start-4` (clear of the corner), with a test. QA specs use the same `check({ force: true })` pattern (`tests/qa/order-ahead/helpers.ts`, `order-ahead-phone/helpers.ts`, `screens.spec.ts`), so they get the fix without edits. The failed run's folder `e2e/runs/2026-12-14_0656_56a7102/` (about 18 MB of traces) is left **untracked and not deleted**: the README index lists it; please tell me if you want it removed. The two passing runs (`0659`, `0705`) are committed.

## 6. QA specs and docs that need changes (I did not edit them; list for QA)

`tests/qa` specs asserting the old name:
- `tests/qa/order-ahead-phone/helpers.ts` line 7 `APP_TITLE = "Kirk's Cafe"` (and the comment on line 10; `pageTitle()` builds the rest)
- `tests/qa/order-ahead-phone/cart-loading.spec.ts` line 167 `"Your cart · Kirk's Cafe"`
- `tests/qa/order-ahead-phone/screens.spec.ts` line 24 (comment)
- `tests/qa/order-ahead-tablet/screens.spec.ts` line 24 (comment) and line 33 `APP = "Kirk's Cafe counter"`
- `tests/qa/order-ahead-tablet/passcode.spec.ts` lines 46 and 47 (`"Barista passcode · Kirk's Cafe counter"`, `"Orders · Kirk's Cafe counter"`)
- `tests/qa/lib/stack.ts` line 495: temp folder prefix `kirks-qa-` (cosmetic).
Specs that read computed colours, sizes or contrast from the old palette: only `tests/qa/level-brew-brand/*` (already updated by QA) and `order-ahead-phone/labels-selftest.spec.ts` matched my grep for hex or px values (look at it). Other layout measurements (large-text, target sizes) may move with the new radius and fonts; I did not run the QA suites.
Not mine, mention only: `docs/design-system/README.md` and `docs/ux/**` still show `@kirks/...` package names and `pnpm --filter @kirks/...` commands (Design Systems, UX); `docs/ui/**` previews are UI's.

## 7. Done means

| Criterion | Status |
| --- | --- |
| All green as above | Yes (section 3) |
| No "Kirk" in code, strings, manifest, README, NOTICE, package names (except storage keys, DB and protocol names, history, listed QA specs) | Yes |
| Fonts and icons present and loading | Yes (section 4) |
| Design system 0.8.0 consistent | Yes: `version.ts`, `package.json`, `index.ts`, tests, `TOKENS_VERSION` 0.8.0 |
| `tokens:check` and the new icon drift check pass | Yes |

## 8. Unverified items (need a person or a device)

- **Real devices:** Home Screen on iPhone (the 180 px icon, the name "LEVEL Brew" under it, no black corners), Android adaptive-icon masks (maskable crops: circle, squircle, rounded square), the Android badge tint, push with the new `icon` and `badge`; the favicon in a light and a dark browser tab at 16 px.
- **Fonts on a real iPad and iPhone:** both load in Chromium only. Fraunces `opsz` and `SOFT` rendering at 20 to 48 px in Safari, the first-load swap shift with the fallback faces (Georgia and Arial exist on Apple devices, not on Android), and the `size-adjust` numbers (estimates from letter frequency) on a throttled first load.
- The installed service worker caching the fonts and serving them offline (unit-tested with a fake Cache Storage, not run in a real browser).
- The brand "Brew" outline in the logo (UI's TODO) is not an app asset.

## 9. Questions and assumptions

1. **Service-worker cache is new behaviour.** The brief said to add the fonts to the SW's cache list, but `sw.js` had no cache (push only, "no offline caching" in `main.tsx` and the build notes). I added a fonts-only cache as patterns.md §21 asks. Owner: DS and Chief of Staff. Default: keep it; if you want strictly no fetch handler, remove it and rely on the HTTP cache (the fonts are also preloaded).
2. **T2 page heading "Order 42, Sam".** `PageLayout`'s `h1` (Heading) now renders in Fraunces, including the order number digits. The Display-role order number is Public Sans, but this heading is static text (the digits do not change while shown). Owner: UI or Design Systems. Default: leave it as it is. If the number should be Public Sans there too, the heading needs a span.
3. **`SOFT` 100 on the order number.** The base rule that sets `font-variation-settings` also applies to the `h1` that holds the order number (Public Sans, no `SOFT` axis, so it has no effect). Harmless. Default: leave.
4. **Fraunces copyright year.** The font file says "Copyright 2020 The Fraunces Project Authors"; the `OFL.txt` in `google/fonts` says 2018. `NOTICE` uses the font file's 2020 (as patterns.md §21 words it); the license text file is verbatim. Owner: owner/legal.
5. **Dead failed run folder** (section 5) and the untracked `e2e/runs` record: your call.
6. **`icons` needs Chromium**, so it is a developer step, not part of `pnpm build`. The check does not.

## 10. Files created or changed (main ones)

Created: `packages/design-system/src/fonts/` (4 files and a README), `src/styles/fonts.css`, `scripts/copy-fonts.ts`, `src/fonts.test.ts`, `apps/phone/public/fonts/`, `apps/tablet/public/fonts/`, `apps/tablet/public/favicon.{svg,ico}`, `apps/phone/scripts/icons.lock.json`, this report. Changed: `packages/design-system/{package.json,scripts/token-pipeline.ts,src/{version.ts,index.ts,tailwind.test.ts,styles/*,tokens/*,components/OrderCard.tsx,components/OptionChooser.tsx,__tests__/*}}`, `apps/phone/{package.json,index.html,public/*,scripts/*,src/**}`, `apps/tablet/{package.json,index.html,src/**}`, `apps/server/src/**` (scope and log line), `packages/orders/src/**`, `scripts/{lan.ts,dev-lan.ts}`, `e2e/**`, root `package.json`, `README.md`, `NOTICE`, `eslint.config.js`, `pnpm-lock.yaml`, `docs/build/**`, `docs/plan/order-ahead-work-plan.md` (heading).

## QA fixes 2026-12-14

From QA's review `docs/qa/level-brew-brand/reviews/2026-12-14-rebrand.md` (issues 1 and 3) plus two follow-ups.

1. **Option rows overflowed at 320 px and 200% text (13 px, Major).** Cause: the row was a no-wrap flex row with a `shrink-0` price, so the label's minimum plus the price no longer fit once the Public Sans digits were wider. Fix in `OptionChooser.tsx` and `styles/utilities.css`: the row is a wrapping flex row (`flex-wrap`, `max-w-full min-w-0`, `gap-x-3`); the text span uses the new `option-text` utility (`flex: 1 1 calc(var(--type-body-size) * 6)`, `min-width: 0`, built from the token, no arbitrary value); the price is `flex-none ms-auto py-2`. When the price does not fit beside the label it wraps under it, at the inline end. The label keeps `wrap-anywhere` as before (components.md §3 allows a break for a word longer than the row). Tests: `OptionChooser.test.tsx` (class contract: wrap, `max-w-full`, `min-w-0`, `option-text`, no nowrap); the layout itself is covered by QA's two checks.
2. **Blocked option names.** `rowClasses` for a blocked row now uses `text-text` (12.06:1 on `--color-surface-disabled`); the reason line stays `text-text-muted`; the control and the price keep the disabled colors. Selected, focus and pressed unchanged. New test pins it.
3. **Numerals in headings.** New `Numeral` and `fillWithNumerals` (`components/Numeral.tsx`, exported): the number is a `span` with `font-base font-numeric` inside the `h1`; text content and accessible names are unchanged. Used in the tablet T2 heading ("Order 42, Sam") and the phone's order number heading ("Order 42", `OrderScreen.tsx`). Checked every other `h1`/`h2`: no other heading holds a number or a price (the phone order card's number was already base family). This closes question 2 in section 9. Tests: `Numeral.test.tsx`, `apps/tablet/src/App.test.tsx`.

Results: `pnpm test` all packages green (design-system 247, phone 188, tablet 171, orders 132, server and scripts included); `pnpm typecheck`, `pnpm lint` (0 errors, 19 existing warnings), `pnpm build`, `pnpm tokens:check` green; `pnpm test:e2e` 19 of 19 (`e2e/runs/2026-12-14_0728_2f50c5f`); `pnpm test:e2e:passcode` 7 of 7. QA's phone suite `npm --prefix tests/qa run qa -- order-ahead-phone`: 63 of 63, run `2026-12-14_072948`, including `large-text.spec.ts:52` and `screens.spec.ts:41`, unchanged. That run wrote `docs/qa/order-ahead-phone/runs/2026-12-14_072948/`; it is QA's and not committed, and `e2e/runs/2026-12-14_0728_2f50c5f` is also left uncommitted. No new Playwright e2e was added (it would change the 19 count); the class contract plus QA's layout checks cover it.

## Issue 8 fix (QA final re-check 2026-12-14, Major, WCAG 1.4.10)

Blocked option groups were 4 px wider than the screen at 320 px and 200% text (group 32 to 324 px). Cause: the row's inner width at that size is 188 px, and the `Unavailable` tag (longest word plus its padding) is 224 px; `badge-text` uses `overflow-wrap: break-word`, which keeps the word whole in the row's minimum width, so the tag set the row's smallest width, and every row in the group (and the fieldset) grew to match. Wrapping the tag onto its own line was not enough on its own (the tag alone is wider than the row).

Fix: the tag is wrapped in `<span data-part="option-tag" class="option-tag">` inside the text span (still next to the label; no colour or blocked-name change). New `option-tag` utility in `styles/utilities.css` (no raw values): `display: flex; min-width: 0; max-width: 100%`, the tag may shrink (`min-width: 0`), and its text may break as a last resort (`overflow-wrap: anywhere`, the components.md §3 rule for a word longer than the row). Where the word fits (at 188 px the tag now holds `Unavailable` whole, tag width 188 in QA's annotation) nothing breaks; tags elsewhere are unchanged. An arbitrary-variant version was tried first and rejected by `tailwind.test.ts`, hence the utility.

Tests: `OptionChooser.test.tsx` new class-contract test (wrapper present, `option-tag`, inside the text span, tag inside). Results: `pnpm test` all green (design-system 248), `pnpm typecheck`, `pnpm lint` (0 errors, 19 warnings), `pnpm build`, `pnpm tokens:check` green; `pnpm test:e2e` 19 of 19; `pnpm test:e2e:passcode` 7 of 7; QA `level-brew-brand --grep final-recheck` 14 of 14 (both checks pass at 320 px). The QA runs wrote folders under `docs/qa/**/runs`; they are QA's and not committed, nor is `e2e/runs/2026-12-14_0802_28ab268`.
