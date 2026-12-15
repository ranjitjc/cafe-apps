# 07 Design Systems: direction A "Roast" applied, design system 0.8.0

**Date:** 2026-12-14. **Author:** Design Systems. **Branch:** `claude/level-brew-brand`. No code, UX docs, UI frames (other than the two `tokens.css` copies) or brand boards were touched; no git; nothing deleted.

## 1. What changed, per file

| File | Change |
| --- | --- |
| `docs/design-system/tokens.css` | Header 0.8.0 (also fixes the old UK spellings in comments). Palette renamed to Roast names (`--palette-white`, `-cream-50/100/200/300/400`, `-toffee-100`, `-espresso-900`, `-mocha-600`, `-cocoa-500`, `-roast-600/700/800`, `-steam-700/300`, `-cherry-700/800/900/50`, `-slate-700/50`, `-moss-700/50`, `-amber-700/800/100`, `-plum-700`, `-crema-500`, `-scrim`). Every color role re-pointed per the values file. New roles `--color-brand-accent` and `--font-family-display`. `--color-action-destructive-active` now cherry-900. Radius 6/12/20. Both shadows and the scrim tinted `rgb(40 24 16)`. `--font-family-base` stack starts with "Public Sans", "Public Sans Fallback"; display stack "Fraunces", "Fraunces Fallback", Iowan Old Style, Palatino Linotype, Palatino, Georgia, serif. Ratio comments rewritten from QA's numbers. All `var(--palette-*)` references checked against definitions: none undefined. All role names that existed still exist (59 colour roles plus the two new ones). |
| `docs/ui/order-ahead-phone/tokens.css`, `docs/ui/order-ahead-tablet/tokens.css` | Re-copied from `tokens.css` (344 lines each, same line count as the source; written from the same text). **No provenance comment this time:** you asked for byte-identical, and the old README rule 5(a) allowed a header comment; I changed rule 5(a) to "byte-identical, no extra comment". The old copies had different headers; both now match. Cannot run a diff (no shell): please run `cmp` on the three files. |
| `docs/design-system/README.md` | Title and version 0.8.0; "Built against" (contract revision 6, rename list, brand and QA files, Build fonts report); rule 5(a) for preview copies; "Decisions this system stands on" (brand A, no in-app wordmark, status hues reconfirmed, accent decoration-only); Typography rewritten (two faces, Display = Public Sans bold tabular decision F1, Fraunces for Heading and Title only, `font-heading`, delivery summary); Color roles gain brand accent; new "Color rules" list (links always underlined, one blue, hover/pressed darken, `--color-success-text` placement, accent never for text, status colors with icon and label, exempt and not-relied pairs); both contrast tables replaced from QA's `a-final-values.md` (QA ids in a column; floor values used for the six pairs); Shape and depth (radius values, shadow tint); phone and tablet guidance; Icons table row for `coffee`; changelog row 0.8.0; new "Reuse-ladder decisions (0.8.0)" table. Old dated history rows keep "Kirk's Cafe". |
| `docs/design-system/components.md` | Header 0.8.0 plus a "Type faces in components" note; button contrast and the hover and pressed note (they darken, as before; destructive pressed now its own step); every cited ratio updated (text-muted, option rows, banners, flags, toast, countdown, spinner, order card, status table, Ready alert, item tags); order-card header and "open link" use Public Sans for the order number (Display role); first name named as a Title word (Fraunces); status color notes for plum and brown with the icon-and-label caution. |
| `docs/design-system/patterns.md` | Header 0.8.0; §1 clock face (Public Sans, tabular); §12.1 sounds note (unchanged placeholder); **§19 rewritten**: real icon spec (sources in `docs/brand/level-brew/icon/`, master, maskable, monochrome, favicon; export list: apple-touch 180, 192, 512, maskable 512, badge 96 from the monochrome, favicon.svg and favicon.ico with 32 and 16), manifest `name`/`short_name` "LEVEL Brew", `theme_color` and `background_color` `#F8F0E0`, `<meta theme-color>`, contrast, the **drift risk and the Build action**, license note (not Lucide any more), device checks still to do; **new §21 Fonts**: delivery, fallback faces with the `size-adjust` numbers flagged as estimates, do and don't. |
| `docs/design-system/features/order-ahead-phone.md`, `-tablet.md`, `-tablet-passcode.md` | Header notes for 0.8.0; the passcode spec's "Kirk's Cafe counter" titles now "LEVEL Brew counter"; passcode and phone contrast numbers recomputed; tablet spec notes F1. No state, row or rule changed. |
| `docs/reviews/level-brew-brand/07-design-systems-apply.md` | This file. |

## 2. Decisions I made

1. **Tailwind utility for the display font: `font-heading`** (CSS var `--font-heading`, generated from `--font-family-display`). `font-display` is also a CSS property name; `font-heading` is clearer. Recorded in `tokens.css`, README and the changelog.
2. **Fonts section lives in patterns.md §21** (delivery and fallback), with a short summary in README "Typography". components.md only carries the type-face rule.
3. **Fallback face numbers are estimates** (Build's letter-frequency measurement) and are said so in README and §21; they live in `fonts.css`, not in `tokens.css`, so tuning them does not change the token file.
4. **First name on the tablet card** stays a Title word (Fraunces), per the Title row; no digits there. If UI sees problems with names, the change is one row in the type table.
5. **Reuse-ladder results** are in README "Reuse-ladder decisions (0.8.0)": accent (rung 5, accepted, decoration only), display family (rung 5, accepted), serif order number rejected (F1), second blue rejected, destructive pressed (rung 1), icon artwork (rung 1).
6. **Link and focus are one blue `#086090`.** The 4.23 note is in README: the board's `#0868A0` would have a lowest focus ratio of 4.23 (not 4.35), still passing; not used.
7. **Version 0.8.0 (minor)** because roles were added and every visual value changed; no deprecations because no role was renamed or removed.

## 3. Build checklist for 0.8.0

Code today: `packages/design-system` is at **0.7.0** (`src/version.ts` line 7, `package.json` lines 3 and 5, `src/tailwind.test.ts` lines 62 and 76).

1. **Tokens.** Regenerate from `docs/design-system/tokens.css`: `pnpm tokens` writes `packages/design-system/src/tokens/*` (`tokens.css`, `theme.css`, `tokens.ts`, and the list at `tokens.ts` lines about 203 and 355). Run `pnpm tokens:check`. The old palette names are gone: grep the package and both apps for `--palette-` (the review 02 search found none outside `tokens.css`; confirm).
2. **Pipeline: new branch.** `packages/design-system/scripts/token-pipeline.ts` near line 141: `--font-family-display` maps to `--font-heading` and Tailwind utility `font-heading`, next to the existing `--font-family-base` to `--font-base` / `font-base` branch. Also make sure `--color-brand-accent` becomes a color utility like the other `--color-*` roles (it is a new role, even if unused in screens).
3. **Version.** `src/version.ts` to `0.8.0`; `package.json` version `0.8.0` and the description text ("Kirk's Cafe design system 0.7.0" becomes "LEVEL Brew design system 0.8.0"); `src/index.ts` header comment; the two literals in `src/tailwind.test.ts` (`describe('design-system version (0.7.0)'` line 62, `toBe('0.7.0')` line 76) to 0.8.0; the version test also needs the README changelog row for 0.8.0 (present).
4. **Fonts.** Create `packages/design-system/src/fonts/` with the two latin variable woff2 files (Public Sans `wght` 400 to 700; Fraunces `wght` 600 to 700, `SOFT` 100, `opsz` kept; Build's instanced files are in its scratchpad `out/`), `OFL-Fraunces.txt`, `OFL-PublicSans.txt`, a README with sources and the subset commands. Add `src/styles/fonts.css` (the `@font-face` rules with `font-display: swap`, plus the three fallback faces from patterns.md §21.2) and import it from `src/styles/index.css`. Add a **copy script with a `--check`** that puts the files into each app's `public/fonts/` under fixed names (phone has `public/`; tablet needs one created). Add both OFL texts and copyright lines to the root `NOTICE`.
5. **Base styles.** `src/styles/base.css`: headings use the display family (`font-family: var(--font-family-display); font-optical-sizing: auto; font-variation-settings: "SOFT" 100;`); body keeps `--font-family-base`. **Order number and tablet clock use `--font-family-base` with `--font-numeric`** (do not apply the display family to the order card header or the T1 clock). Utility `font-heading` available.
6. **Preload and cache.** Add `<link rel="preload" ... as="font" type="font/woff2" crossorigin>` for both files in `apps/phone/index.html` and `apps/tablet/index.html` (href equal to the `@font-face` URL); add both files to the cache list in `apps/phone/public/sw.js`. No third-party font request anywhere.
7. **Radius, shadows, status colors.** No code beyond the regenerated tokens (components use the role tokens). Re-check tests that pin literal colors, radii or ratios (`grep` the package and apps for `#`, `4px`, `8px`, `12px` expectations and the old contrast numbers).
8. **Icons and manifest.** Export from `docs/brand/level-brew/icon/` sources (after UI fixes the master's XML comment, QA issue 1): `apple-touch-icon.png` 180, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `badge-96.png` (from the monochrome, transparent), `favicon.svg`, `favicon.ico` with 32 and 16 images. Update `apps/phone/public/manifest.webmanifest`: `name` and `short_name` "LEVEL Brew", `theme_color` and `background_color` `#F8F0E0`, the four icon entries (any and maskable separate); `apps/phone/index.html`: `<meta name="theme-color" content="#F8F0E0">`, `apple-mobile-web-app-title` "LEVEL Brew", `<title>`; run the icons script and `icons:check`.
9. **Drift check (new, not covered by `tokens:check`).** The icon SVGs, PNGs, `favicon.ico`, manifest colors and `<meta theme-color>` hold resolved hex values (`#281810`, `#F8F0E0`, `#E8A838`). Add a check in the icons script or `tokens:check` that these equal the resolved role values and that the PNGs are not older than their SVG source (patterns.md §19 intro).
10. **Name strings** (UX rename list section 2): `packages/orders/src/strings.ts` (`app.name`, `app.short_name`, `app.title` phone and tablet "LEVEL Brew counter"), `apps/tablet/index.html` title, `apps/phone/public/sw.js` comment, tests that pin the old name.
11. **Tests.** Add: `@font-face` rules and both preload targets exist; the Public Sans subset keeps `tnum`; `font-heading` utility exists; `--color-brand-accent` exists; the success-text placement rule can be a lint note only.
12. **Real-render checks (QA/Build/UI):** fallback `size-adjust` numbers on a rendered page and a throttled first load; Fraunces `opsz` and `SOFT` look at 20 to 48 px; maskable crops, iPhone Home Screen, Android badge tint, favicon in light and dark tabs.

## 4. Issues for UI

UI owns these; none is edited by me.

1. **F1 frames:** every frame that draws the order number (Display role) or the tablet clock in a serif or `--font-family-display`: draw them in Public Sans, bold (order number) and semibold (clock), tabular. The brand board's phone mockup "Order 42" and the tablet cards (per the values file section 5.2); in `docs/ui/`, check `order-ahead-tablet/` order cards, T2, T4 and the T1 header clock, and `order-ahead-phone/p6-order-page.html`; `preview.css` rules for the order heading and clock may point at a display family if they were changed already.
2. **Product name in `docs/ui/**`** (strings containing "Kirk"; the tokens copies no longer do):
   - `docs/ui/order-ahead-phone/index.html:12` (h1 "Kirk's Cafe order-ahead")
   - `docs/ui/order-ahead-phone/p2-item-options.html:408`
   - `docs/ui/order-ahead-phone/p3-basket.html:24`
   - `docs/ui/order-ahead-phone/p6-order-page.html:999` and `:1129`
   - `docs/ui/order-ahead-phone/p6c-cancel-confirmation.html:236`
   - `docs/ui/order-ahead-tablet/passcode.html:124`, `:141`, `:164`, `:193`, `:417`, `:540`, `:874` (titles "Orders · Kirk's Cafe counter" become "Orders · LEVEL Brew counter"; "Barista passcode · LEVEL Brew counter")
   - `docs/ui/order-ahead-tablet/preview.css:2` (comment)
3. **Links underlined** everywhere (inline links, "as link" buttons). Check any frame where a link has `text-decoration: none`.
4. **`--color-success-text`** is not to sit on selected rows or disabled fills.
5. **Radius:** frames that hard-code 4, 8 or 12 px must use the tokens (now 6, 12, 20). Previews that link `tokens.css` pick it up by name.
6. **Brand board notes (not mine):** `docs/brand/level-brew/direction-a-final-values.md` and `.json` still print six rounded-to-nearest ratios and the 4.35 focus note (UI is correcting them in parallel); README already uses the floor values (12.06, 7.26 twice, 5.97 twice, 6.53) and 4.23.

## 5. How this meets "Done means"

- `tokens.css` complete: every role in the values file (3.1 to 3.5, section 4, section 5) is present; every `var(--palette-*)` resolves; no undefined `var()`; the only new roles are `--color-brand-accent` and `--font-family-display` (QA's "extra role" list: brand-accent plus the display family; QA found none missing).
- Version, changelog and headers all 0.8.0 in `tokens.css`, README, `components.md`, `patterns.md` (feature specs carry a 0.8.0 note, since their rows did not change).
- README contrast tables match QA's `a-final-values.md` (the six floor values used; QA ids in the table).
- The two `docs/ui` copies are the same text as the source (same line count; please `cmp` to confirm).
- No "Kirk's" in `docs/design-system/**` outside dated history rows (README lines for 0.4.0 and 0.5.0, and the 0.8.0 row itself quoting what was replaced).
- Build checklist: section 3.

## 6. Open questions and assumptions

1. **Byte-identical vs provenance comment.** I removed the provenance comment from the copies (your brief said byte-identical; old rule 5(a) allowed a header). Recommended: keep byte-identical, so a plain `cmp` is the check. If you want the comment back, rule 5(a) returns and the copies differ by its lines.
2. **No shell:** I could not run `cmp`, `tokens:check` or the pipeline. Recommended: Build runs `pnpm tokens` and `pnpm tokens:check`; QA re-runs the contrast spec against the final `tokens.css`.
3. **UX copy for the manifest:** `name` and `short_name` are "LEVEL Brew" from the UX rename list (`app.name`, `app.short_name`). No open copy question.
4. **First name in Fraunces** (assumption 4 above). Recommended: keep; revisit after a real render.
5. **Fonts license wording** in `NOTICE` and the README trademark line: legal, for the owner (UX rename list, open question 2).
6. **`components.md` still has a few `colour`-free but UK-looking words?** None found in the parts I touched; one comment line in `tokens.css` ("-text colour") still uses the UK spelling; it is comment-only and fixing it later forces another re-copy, so I left it (recommend fixing at the next real token change).

## 7. Files created or changed

- `/Users/ranjit/dev/git/cafe-apps/docs/design-system/tokens.css`
- `/Users/ranjit/dev/git/cafe-apps/docs/design-system/README.md`
- `/Users/ranjit/dev/git/cafe-apps/docs/design-system/components.md`
- `/Users/ranjit/dev/git/cafe-apps/docs/design-system/patterns.md`
- `/Users/ranjit/dev/git/cafe-apps/docs/design-system/features/order-ahead-phone.md`
- `/Users/ranjit/dev/git/cafe-apps/docs/design-system/features/order-ahead-tablet.md`
- `/Users/ranjit/dev/git/cafe-apps/docs/design-system/features/order-ahead-tablet-passcode.md`
- `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/tokens.css`
- `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-tablet/tokens.css`
- `/Users/ranjit/dev/git/cafe-apps/docs/reviews/level-brew-brand/07-design-systems-apply.md`

## Follow-up 2026-12-14 (apply review)

**Author:** Design Systems. Rewritten after the original section was lost in an overwrite; reconstructed from a summary, so wording differs from the first version. Version stays **0.8.0**. Nothing rendered, no git, nothing deleted.

| # | What | Decision | Where it went |
| --- | --- | --- | --- |
| 1 | Underline rule | Every `<a class="btn">` is underlined. Whole-row and whole-card links (`a.row`, `a.ocard--summary`) are exempt, because the row or card is the link; they keep the focus ring and the chevron. | README Color rules; `components.md` header note, §1 "Option: as link", §6 navigation row, §7 summary variant |
| 2 | Numerals | Numbers always use the base family with tabular figures, including inside Fraunces headings, with the number wrapped in its own element. The tablet order-detail `h1` "Order 42, Sam" was a known gap (Build has since fixed it with `Numeral`). | README Typography; `components.md` header note; `patterns.md` §21.3 do and don't table |
| 3 | Fonts cache | A fonts-only service-worker cache `level-brew-fonts-v1`. Bump the number when the font files change. Old `level-brew-fonts-*` caches are deleted on activate. Other requests are untouched. The HTTP cache and preload also cover the fonts. The tablet has no service worker. | `patterns.md` §21.1 "Offline"; README font-delivery section |
| 4 | Package scope | Code packages are `@levelbrew/*`. Only history rows mention `@kirks` (the 0.6.0 row is annotated "package is `@levelbrew/design-system` since 2026-12-14"). Storage keys keep the `kirks.*` prefix on purpose, so devices stay signed in. | README 0.8.0 follow-up row |
| 5 | Fraunces copyright year | `NOTICE` says 2020; the Google Fonts `OFL.txt` says 2018. Not resolved by Design Systems; open item for the owner. | README "Font delivery"; `patterns.md` §21.1 "License" |
| 6 | Icons (§19) | The export tool is Chromium via Playwright (not resvg or sharp). Command: `pnpm --filter @levelbrew/phone icons`. It is a developer step, needs `pnpm test:e2e:install`, and is not part of `pnpm build`. File names as specified; the tablet also gets the two favicon files. `icons:check` replaces the old "Action for Build" text. It runs inside `pnpm tokens:check` and is tested in `App.test.tsx`. It covers the generated text files, SVG hex colours against token roles, source hashes in `icons.lock.json`, and the committed PNG and ICO pixels. | `patterns.md` §19 |
| 7 | This report | Section rewritten (this one). | This file |

**Owners and open items**
- Build: wrap the number in the tablet order-detail `h1`. Since done.
- Owner or legal: Fraunces copyright year (2020 vs 2018).
- UI: `docs/ui/order-ahead-phone/preview.css` header said 0.3.1. Since fixed.
- Cleanup: QA specs asserting the old name have since been updated. The untracked failed e2e run folder `e2e/runs/2026-12-14_0656_56a7102/` is still there; delete only with the Chief of Staff's go-ahead.
- Not verified: nothing was rendered.

**Files changed:** `docs/design-system/README.md`, `docs/design-system/components.md`, `docs/design-system/patterns.md`, and this report.

## Follow-up 2 2026-12-14 (QA rebrand checkpoint)

**Author:** Design Systems. Source: `docs/qa/level-brew-brand/reviews/2026-12-14-rebrand.md`, issues 2, 3 and 5. Version stays **0.8.0**: wording only. `tokens.css` not touched. No git, nothing deleted.

| QA issue | Decision or fix | Where recorded |
| --- | --- | --- |
| 2 (stale version) | README header now says code is at 0.8.0 (Build bumped it), docs and code at the same version; the old "when Build carries it" text is gone. Other "built against" lines name specs, not code versions, so they are unchanged. Every remaining `@kirks` in `docs/design-system/**` is a history row with a note (0.6.0 row; the 0.8.0 row's "was `@kirks/*`"). The header names `@levelbrew/*`. | README header (line 3) |
| 3 (blocked option name colour; Chief of Staff's decision) | A blocked option's **name is `--color-text` on `--color-surface-disabled`** (12.06, T9); the **reason is `--color-text-muted`** (4.81, T15); **only the control and the price use `--color-text-disabled`** (exempt, they carry no reason). T9 and T57 rows and the "Disabled text" rule say so. | README Color rules, table rows T9 and T57; components.md §3 "Can't be chosen" and Accessibility; README 0.8.0 changelog row |
| 5 (underline) | Checked, no change in meaning: README Color rules (first bullet), components.md header note, §1, §6, §7 and the tablet spec's open link all agree: every `<a class="btn">` underlined; `a.row` and `a.ocard--summary` exempt (focus ring and chevron carry the affordance); a link inside a row or card still underlined. | README Color rules (first bullet); components.md header, §1, §6, §7 |

**Checked against the preview rules (read only):** `docs/ui/order-ahead-phone/preview.css` line 106 and `docs/ui/order-ahead-tablet/preview.css` line 29 underline `a.btn`; `a.row` (phone, line 164, `text-decoration: none`) and `a.ocard--summary` (tablet, line 298, `text-decoration: none`) are exempt. **They match the rules; no change to `preview.css` or code for issue 5.**

**For Build (issue 3):** `OptionChooser.tsx` `rowClasses(disabled)`: name `text-text`, reason `text-text-muted`, control and price `text-text-disabled`. Keep the reason in the accessible name or description. Update the test that asserts the name colour.

**For UI (issue 3):** `docs/ui/order-ahead-phone/p2-item-options.html`, blocked rows: `.option__name` uses `--color-text` (not `--color-text-disabled`); reason `--color-text-muted`; control and price stay disabled. Also not mine: QA issue 6 (frame headers still cite 0.3.x).

## Follow-up 3 2026-12-14 (option row large-text fix)

**Author:** Design Systems. Source: Build's "QA fixes 2026-12-14" in `docs/reviews/level-brew-brand/08-build-rebrand.md` (item 1), read with `packages/design-system/src/components/OptionChooser.tsx` and `packages/design-system/src/styles/utilities.css` (`option-text`), read only. Version stays **0.8.0**: wording only. `tokens.css`, UX docs, UI frames and code not touched. No git, nothing deleted.

**Decisions (Chief of Staff), as recorded in components.md §3 "Option row layout and large text":**
1. **Wrapped price position.** The row wraps. The price stays on the label's line when it fits (pushed to the inline end); when it doesn't, it wraps **beneath the label at the inline end** of the row, not under the label's start. The old wording ("at the label's inline start") is replaced. This matches the built code: price `flex-none ms-auto`, text span `option-text`.
2. **Last-resort break kept.** Labels wrap between words first. Only a single word longer than the row may break inside the word (`overflow-wrap: anywhere`, built as `wrap-anywhere` on the label), because it would otherwise overflow.

**Utility documented:** README, in the same sentence as `grid-single-column` (Layout, 0.7.0 rule): `option-text` = `flex: 1 1 calc(var(--type-body-size) * 6)` and `min-width: 0`, built from the token.

**Note on "the 0.7.0 large-text option-row sentence":** no option-row sentence exists in the 0.7.0 changelog row. The only option-row large-text wording is components.md §3 (from 0.6.7), which is the text updated. The README 0.6.7 row still says "at the label's inline start"; it is a history row and was left as written.

**For UI:** `docs/ui/order-ahead-phone/p2-item-options.html` has **no large-text or 200% frame**, so no frame draws the price at the label's start. Its `.option` rule in `preview.css` is a non-wrapping row with a `white-space: nowrap` price (`.option__price`), unlike §3 (wrapping row, no nowrap anywhere). Only matters if UI adds a large-text frame (the 0.6.7 changelog row asked for one "if they have a large-text frame"): then the preview rule must wrap and draw the price beneath the label at the inline end.

**For Build:** code already matches; nothing to change.

**Files changed in this follow-up**
- `/Users/ranjit/dev/git/cafe-apps/docs/design-system/components.md` (§3 option row layout, two bullets)
- `/Users/ranjit/dev/git/cafe-apps/docs/design-system/README.md` (line 74, `option-text` sentence)
- `/Users/ranjit/dev/git/cafe-apps/docs/reviews/level-brew-brand/07-design-systems-apply.md` (see the restore note at the top)

## Follow-up 4 2026-12-14 (issue 8)

**Author:** Design Systems. Source: Build's "Issue 8 fix" in `docs/reviews/level-brew-brand/08-build-rebrand.md` (commit c9fdbc2; QA final re-check, Major, WCAG 1.4.10). Version stays **0.8.0**: wording only. `tokens.css`, UX docs, UI frames and code not touched. No git, nothing deleted.

**The built behavior.** At 320 px wide and 200% text a blocked option row's inner width is 188 px, and the "Unavailable" tag (longest word plus padding) needs 224 px. The tag set the row's smallest width, so the rows and the fieldset grew 4 px past the screen. Build wrapped the tag in `<span data-part="option-tag" class="option-tag">` inside the row's text span, and added the `option-tag` utility (`display: flex; min-width: 0; max-width: 100%; overflow-wrap: anywhere`, no raw values). Where the word fits, it stays whole (188 px at that size).

**Decision (wording only).** A tag in an option row may shrink to the row and may break inside its word only as a last resort, so a tag never makes a row wider than its container. It extends the existing last-resort rule for labels; no color, token or blocked-name rule changes.

| Where | Change |
| --- | --- |
| `docs/design-system/components.md` §3, "Option row layout and large text" | Added the tag rule after the "Labels wrap between words first" bullet, with the Build markup and utility. |
| `docs/design-system/README.md`, Layout (tablet guidance, utilities sentence) | `option-tag` named next to `option-text`. |

**For UI:** `docs/ui/order-ahead-phone/p2-item-options.html` has no large-text frame (see follow-up 3), so no frame shows the tag shrinking. A 320 px, 200% text frame of a blocked option group (P2-2 or P2-8) would show it; optional, and the preview `.option` rule would first need to wrap (follow-up 3).
**For Build:** code already matches; nothing to change.

**Files changed in this follow-up**
- `/Users/ranjit/dev/git/cafe-apps/docs/design-system/components.md`
- `/Users/ranjit/dev/git/cafe-apps/docs/design-system/README.md`
- `/Users/ranjit/dev/git/cafe-apps/docs/reviews/level-brew-brand/07-design-systems-apply.md`
