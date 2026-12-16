# 02 Design Systems: LEVEL Brew brand directions, fit with the design system

**Agent:** Design Systems. **Branch:** `claude/level-brew-brand`. **System reviewed against:** design system 0.7.0, `tokens.css` header 0.3.1. **Status:** review only. Nothing in `docs/design-system/` was edited, nothing applied; the boards were not edited. All decisions below are **pending the owner's choice of direction**.

## 1. Summary

- **All three directions fit the system's role structure.** Every color value maps to an existing role. No role name has to change, so nothing in `docs/ui/` or in the code breaks by name.
- **Contrast:** I recomputed every ratio in all three boards (WCAG 2.x, linearized sRGB, luminance to 6 decimals, ratio truncated to 2). UI's numbers all agree with mine within 0.01. No pair is within 0.1 of its threshold. The closest relied-on text pairs are A 4.81, B 4.97, C 4.89. I also computed 60+ pairs UI did not list (section 4.3); all pass, except one rule the system must add for A (a link must never sit on the selected-row fill, 4.35).
- **Status colors:** all five keep icon plus label in every direction; the eight slots of the shared order-status component map without change (section 5). B keeps the five confirmed hues; A and C change one or two hues.
- **Additions:** `--color-accent` accepted with a change (`--color-brand-accent`, marks and assets only); `--color-accent-2` rejected (C: only if the icon uses it); `--font-family-display` rejected for B, accepted for A and C with conditions; B's "lighten on hover" accepted as a rule, not a token; radius values accepted as value changes; icon, manifest and notification art accepted as a spec change in patterns.md section 19 (section 3).
- **Cheapest and safest to apply: B (Graphite)**, as UI recommends (section 7). B needs the fewest decisions, no hue changes to confirmed status colors, and (if UI's "soften a step" lands on today's 4/8/12) no radius change.
- **Version:** minor bump to **0.8.0** for any direction (no role removed or renamed; palette entries are private).

## 2. What I checked

- UI's report, all three boards (`:root` role blocks, contrast tables, mockup CSS in `brand.css`), `index.html`.
- `docs/design-system/tokens.css`, `README.md` (Color, contrast pairs, Decisions, changelog), `components.md` (order status section, button states), `patterns.md` section 19.
- Token pipeline: `packages/design-system/scripts/token-pipeline.ts` and `generate-tokens.ts`, the version tests in `packages/design-system/src/tailwind.test.ts`, `src/version.ts`, `package.json`.
- Where values live outside the source: `docs/ui/**` (grep for hex, rgb, font-family, `--palette-`), `apps/phone/public/*`, `apps/phone/index.html`, `apps/*/src`.
- Facts found: `--palette-*` is used nowhere outside `tokens.css` and its generated copies (and a test that asserts it is not mapped into Tailwind). `docs/ui/**` frames contain no hex literals outside the two `tokens.css` copies and use only role tokens for font and color. The phone app's `favicon.svg`, `manifest.webmanifest` and `index.html` hold resolved hex literals (`#1d4ed8`, `#ffffff`, `#f4f4f5`). `tests/qa/level-brew-brand/contrast.spec.ts` already exists, so QA will re-run the board numbers by script.

## 3. Role mapping and decisions on proposed additions

### 3.1 Color roles (hex values from each board's `:root`)

Today's values are zinc-neutral plus blue/violet/green/amber/red. All three directions fill the **same role names**.

| Role | A Roast | B Graphite | C Sunshine |
| --- | --- | --- | --- |
| `--color-bg-page` | F8F0E0 | F0F0F8 | E8F8F0 |
| `--color-surface` | FFF8F0 | FFFFFF | FFFFFF |
| `--color-surface-sunken` | F0E8D8 | E8E8F0 | D8F0E8 |
| `--color-surface-disabled` | E0D8C8 | D8D8E0 | D0E0E0 |
| `--color-surface-inverse`, `--color-text` | 281810 | 101018 | 082830 |
| `--color-text-muted` | 685848 | 484858 | 305858 |
| `--color-text-disabled` | 887058 | 707080 | 508080 |
| `--color-text-on-fill` | FFFFFF | FFFFFF | FFFFFF |
| `--color-text-inverse` | F8F0E0 | FFFFFF | FFFFFF |
| `--color-text-link`, `--color-focus` | 0868A0 | 2840D8 | 3830B8 |
| `--color-focus-inverse` | 88C8E8 | C8F038 | FFC830 |
| `--color-border-control` | 887058 | 707080 | 508080 |
| `--color-border-subtle` | E8D8C0 | D0D0E0 | C0E0D8 |
| `--color-action-primary` / `-hover` / `-active` | 784018 / 603010 / 482008 | 101018 / 303048 / 484858 | 006880 / 005068 / 003850 |
| `--color-action-primary-subtle`, `--color-selected-bg` | F0D8B8 | E0E8F8 | D0F0F0 |
| `--color-selected-border` | 784018 | 101018 | 006880 |
| `--color-action-destructive` / `-hover` | B00030 / 880028 | B81028 / 901020 | B81028 / 901020 |
| `--color-info-strong` = `-text` / `-subtle` | 305890 / E0E8F0 | 2840D8 / E0E8F8 | 2858D0 / E0E8FF |
| `--color-success-strong` = `-text` / `-subtle` | 307028 / E8F0E0 | 087840 / E0F8E8 | 107838 / D8F8E0 |
| `--color-warning-strong` / `-text` / `-subtle` | 985000 / 804000 / F8E8B8 | 985000 / 804000 / F8F0C8 | 985000 / 804000 / FFF0C0 |
| `--color-error-strong` = `-text` / `-subtle` | B00030 / F8E0D8 | B81028 / F8E0E8 | B81028 / F8E0E0 |
| `--color-neutral-strong` = `-text` / `-subtle` | 685848 / F0E8D8 | 484858 / E8E8F0 | 305858 / D8F0E8 |
| `--color-attention-border` / `-bg` | 985000 / F8E8B8 | 985000 / F8F0C8 | 985000 / FFF0C0 |
| `--color-status-received` | 305890 | 1868C8 | 2858D0 |
| `--color-status-being-made` | 883878 (plum) | 7830C8 (violet) | B04800 (rust orange) |
| `--color-status-ready` | 307028 | 087840 | 107838 |
| `--color-status-picked-up` | 685848 | 484858 | 305858 |
| `--color-status-cancelled` | B00030 | B81028 | B81028 |
| `--color-item-unavailable-bg` / `-text` | = error subtle / error | same rule | same rule |

**Roles the boards did not give a value for** (UI said they "follow the tone"; I accept that rule and derive them at apply time): `--color-action-destructive-active` (today equals hover), `--color-flag-bg/-border/-icon` (= warning subtle / strong / strong), `--color-item-swapped-*` (= info subtle / text), `--color-item-refunded-*` (= neutral subtle / text), `--color-countdown-track/-fill/-fill-low`, `--color-scrim`, and the two shadow tokens (they hold raw `rgb(24 24 27 / ...)` literals that are zinc-tinted today). Derived values and ratios are in section 4.3.

**Roles with no board value and no proposal, unchanged:** all size, spacing, target, layout, motion, timing tokens; font weights; type sizes and line heights (the boards keep the scale).

### 3.2 Radius and type

| Role | Today | A | B | C |
| --- | --- | --- | --- | --- |
| `--radius-sm` / `-md` / `-lg` | 4 / 8 / 12 px | 6 / 12 / 20 | 3 / 6 / 10 | 8 / 14 / 24 |
| `--radius-pill` | 999px | unchanged | unchanged | unchanged |
| `--font-family-base` | system stack | Public Sans | Inter | Nunito |
| Heading, Title, Display face | system | Fraunces (proposed role) | Space Grotesk (proposed role) | Fredoka (proposed role) |

`--radius-pill` stays: the status badge must remain the only pill so its shape is recognizable (README, Shape and depth). No direction's `-md` (buttons, 48 px high) comes near a pill.

### 3.3 Decisions on each proposed addition (reuse ladder)

| Proposed | Decision (pending the owner's pick) | Ladder step reached and why earlier steps fail | Conditions |
| --- | --- | --- | --- |
| `--color-accent` (A Crema E8A838, B Volt C8F038, C Sunshine FFC830) | **Accept with a change: name it `--color-brand-accent`.** | Step 5. Steps 1 to 4: no component or variant needs it; no existing role fits (the tones and status roles are semantic; `--color-focus-inverse` is a state role that merely shares the value in B and C, and must not be coupled to the logo). What uses it: **only the wordmark, app icon, favicon and notification art** (in the boards it appears only in `svg.wm`, the icon tiles and logo chips; no app screen draws with it). patterns.md section 19 already says icon files take their colors from tokens, so the generator needs a role. | "Brand" in the name keeps it from being used as a UI highlight. Rule to write: never text, never a control fill, never carries meaning. Not relied on for contrast (1.97, 1.31, 1.54 on white; logotypes are exempt from WCAG 1.4.3). The Tailwind theme will generate a `brand-accent` utility automatically (every `--color-*` is mapped); that is acceptable and the rule covers it. |
| `--color-accent-2` (C Coral F86048) | **Reject.** C only: reopen if UI shows the **app icon or in-app wordmark** uses Coral. | Step 5 fails the test "what in the apps uses it": the board says "logo and marketing only". Marketing-only values do not belong in the app's token file. | If reopened, accept as `--color-brand-accent-2` under the same rule. |
| `--font-family-display` (A Fraunces, B Space Grotesk, C Fredoka) | **B: reject. A and C: accept** (step 5), as the heading face is part of what those directions are. | Step 4 (change the value of `--font-family-base`) covers a single-family look, which is B's cheap option (Inter only, or keep the system stack). A and C use two faces by design. Cost: the system has no web-font loading today (no `@font-face` in the repo). | For A and C: self-hosted woff2 subsets, `font-display: swap`, a fallback stack, OFL license files in `packages/design-system/` and `NOTICE`, tabular figures verified (`--font-numeric` is required for prices, times, order numbers; UI left this unverified, least certain for Fredoka and Nunito), weights 400, 600, 700 all loaded (Title is 600), a new pipeline rule (`token-pipeline.ts` maps only `--font-family-base`, so a new font role is silently skipped today) and a README Typography update. If the owner picks A or C but wants no web fonts, the faces live only in the outlined logo and this addition is rejected too. |
| B: primary hover and pressed get lighter | **Accept as a rule, no new token.** | Step 2 (existing roles `-hover`, `-active` with different values). `components.md` states "Hover: `--color-action-primary-hover`", it never says darker. | Add one sentence to README Color and the Button states table: hover and pressed move the fill a visible step, darker or (near-black base) lighter. Required: label contrast on every state at least 4.5:1; pressed differs from hover and default. B: Ink to Graphite 1.48:1, Graphite to Slate 1.43:1, Ink to Slate 2.11:1; label contrast on all three 18.93, 12.79, 8.96. Hover is not a WCAG requirement; the pressed step is visible on touch. |
| New `--radius-*` values | **Accept** as value changes of existing roles. | Step 4 is not even needed; role names exist. | Check nothing relies on 4/8/12 (only comments do). Border 2 px on a 3 px radius (B) leaves a 1 px inner radius; fine. |
| Logo, app icon, favicon, manifest `theme_color`, notification icon | **Accept as a spec change to patterns.md section 19 (2, 4, 6 and the contrast rows), not a token or component.** | Step 1/3: section 19 already says "Replace the artwork, keep file names, sizes, purposes and the 80% safe circle" (19.6). | A monochrome Android badge is required (19.6; `badge-96.png` exists). Keep `theme_color` = `--color-bg-page` (19.1); see issue I4. |
| (not proposed) in-app wordmark in an app bar | **Not accepted as a component.** The boards' phone mockup draws one, but README Layout says there is no app header on P1 and P6. | Needs UX: where, if anywhere, the wordmark appears. If UX adds it to the tablet T1 header, it is an image in an existing header, not a new component. | Question Q3. |

## 4. Contrast, recomputed

### 4.1 Method

WCAG 2.x: channel s = byte / 255; linear = s / 12.92 if s is 0.04045 or less, else ((s + 0.055) / 1.055)^2.4; L = 0.2126 R + 0.7152 G + 0.0722 B; ratio = (L1 + 0.05) / (L2 + 0.05), truncated to 2 decimals as the README requires. I worked by hand to 6 decimals of luminance, so my own error is under 0.0001 in L (about 0.01 in a ratio near 15, under 0.005 near 5). QA's script is the authority.

Linearized values I used (byte: linear): 8: 0.002428, 16: 0.005182, 24: 0.009134, 40: 0.021219, 48: 0.029557, 56: 0.039546, 64: 0.051269, 72: 0.064803, 80: 0.080220, 88: 0.097588, 96: 0.116971, 104: 0.138431, 112: 0.162033, 120: 0.187821, 128: 0.215862, 136: 0.246206, 144: 0.278894, 152: 0.313989, 160: 0.351533, 168: 0.391572, 176: 0.434147, 184: 0.479319, 192: 0.527114, 200: 0.577580, 208: 0.630756, 216: 0.686686, 224: 0.745403, 232: 0.806950, 240: 0.871369, 248: 0.938686, 255: 1.

**Result against UI's numbers:** I checked every number in all three boards (A 41, B 39, C 41 figures). The largest difference is 0.01 (UI truncates, I carry more digits: for example A Espresso on Oat 15.08 vs UI 15.09, A Steam blue on Steamed milk 5.69 vs 5.70, B Steel on Fog 4.29 vs 4.28, C Lagoon on Paper 4.43 vs 4.42). **No figure is off by more than 0.05; none is within 0.1 of its threshold.** UI's own "margin of at least 0.3" claim holds. (Here "within 0.1" counts pairs the system relies on.)

### 4.2 Closest pairs, with working

| Pair | Working | Ratio | Need | Margin |
| --- | --- | --- | --- | --- |
| A Mocha 685848 on Dust E0D8C8 (reason text on a can't-be-used option) | L(Mocha) = 0.2126(0.138431) + 0.7152(0.097588) + 0.0722(0.064803) = 0.029430 + 0.069795 + 0.004679 = 0.103904. L(Dust) = 0.2126(0.745403) + 0.7152(0.686686) + 0.0722(0.577580) = 0.158473 + 0.491117 + 0.041701 = 0.691291. (0.741291) / (0.153904) | **4.81** | 4.5 | 0.31 |
| A Mocha on Toffee tint F0D8B8 (price on a selected row) | L(Toffee) = 0.185253 + 0.491117 + 0.0722(0.479319) = 0.710977. (0.760977) / (0.153904) | **4.94** | 4.5 | 0.44 |
| B Signal green 087840 on success tint E0F8E8 | L(green) = 0.2126(0.002428) + 0.7152(0.187821) + 0.0722(0.051269) = 0.000516 + 0.134329 + 0.003702 = 0.138547. L(tint) = 0.158473 + 0.7152(0.938686) + 0.0722(0.806950) = 0.158473 + 0.671348 + 0.058262 = 0.888083. (0.938083) / (0.188547) | **4.97** | 4.5 | 0.47 |
| C Leaf 107838 on success tint D8F8E0 | L(leaf) = 0.001102 + 0.7152(0.187821) + 0.0722(0.039546) = 0.001102 + 0.134329 + 0.002855 = 0.138286 (note: 0.2126 x 0.005182 = 0.001102). L(tint) = 0.145990 + 0.671348 + 0.053820 = 0.871158. (0.921158) / (0.188286) | **4.89** | 4.5 | 0.39 |
| C Deep sea 082830 on Coral F86048 (only if Coral is ever used) | L(sea) = 0.000516 + 0.015176 + 0.002134 = 0.017826. L(coral) = 0.199564 + 0.7152(0.116971) + 0.0722(0.064803) = 0.199564 + 0.083659 + 0.004679 = 0.287902. (0.337902) / (0.067826) | **4.98** | 4.5 | 0.48 |
| C Lagoon 508080 on Mint D8F0E8 (control border, UI part) | L(lagoon) = 0.017055 + 0.154384 + 0.015585 = 0.187024. L(mint) = 0.145990 + 0.623203 + 0.058262 = 0.827455. (0.877455) / (0.237024) | **3.70** | 3 | 0.70 |
| A Cocoa 887058 on Parchment F0E8D8 (control border) | L(cocoa) = 0.052344 + 0.115886 + 0.007046 = 0.175276. L(parchment) = 0.185253 + 0.577131 + 0.049579 = 0.811963. (0.861963) / (0.225276) | **3.82** | 3 | 0.82 |

### 4.3 Every pair per direction (mine, UI's figure in brackets where it differs)

Text pairs need 4.5; UI parts 3. "New" marks pairs UI did not list. Ratios are truncated.

**A Roast**

| Pair | Ratio | Notes |
| --- | --- | --- |
| text on surface 16.23, page 15.08 [15.09], sunken 14.03, selected-bg 12.39, info tint 13.81, success tint 14.63, warning tint 14.02, error tint 13.55 | all pass | |
| text-muted on surface 6.47, page 6.02, sunken 5.60, selected-bg 4.94, warning tint 5.59, disabled bg 4.81 | pass | lowest text pair 4.81 |
| text-muted on info tint 5.51, success tint 5.83, error tint 5.40 | pass | new |
| text-on-fill on primary 8.25, hover 10.89, active 14.13; destructive 7.26, hover/active 10.10 | pass | destructive-active new (derived = hover) |
| action-primary as text on surface 7.83, on selected-bg 5.97 [5.98]; on info tint 6.66, success tint 7.06, error tint 6.54, neutral tint 6.77, warning tint 6.76 | pass | tints new |
| text-link on surface 5.69 [5.70], page 5.29, sunken 4.92, warning tint 4.92; **on selected-bg 4.35 fails as text** | see I5 | links on sunken/warning new |
| text-inverse on inverse 15.08 | pass | |
| info-text on tint 5.80; on surface 6.81, page 6.33 | pass | surface and page new |
| success-text on tint 5.17; on surface 5.73, page 5.33 | pass | surface and page new |
| warning-text on tint 6.49; on surface 7.52, page 6.99 | pass | surface and page new |
| error-text on tint 5.76; on surface 6.90; on page 6.41 | pass | surface and page new |
| text on accent Crema 8.21 | pass | |
| text-disabled Cocoa on surface-disabled Dust 3.29 | exempt | new; today 3.80 (exempt, 1.4.3) |
| control border on surface 4.42, page 4.11, sunken 3.82 | pass (3) | |
| focus ring on page 5.29, surface 5.69, sunken 4.92, selected-bg 4.35, warning tint 4.92; success tint 5.13, info tint 4.85, error tint 4.75; disabled bg 4.23 | pass (3) | last four rows new |
| focus-inverse 88C8E8 on inverse 9.34 | pass | |
| primary fill on page 7.28, surface 7.83, selected-bg 5.97, warning tint 6.76 | pass | |
| warning-strong 985000 (flag icon, attention edge) on tint 4.94, surface 5.72, page 5.32 | pass | |
| info 305890 on tint 5.80; success on tint 5.17; error on tint 5.76 | pass | |
| status fills vs white 7.18 / 7.28 / 6.04 / 6.82 / 7.26; vs surface 6.81 / 6.91 / 5.73 / 6.47 / 6.90; vs page 6.33 / 6.42 / 5.33 / 6.02 / 6.41; vs attention tint 5.89 / 5.97 / 4.95 / 5.59 / 5.96 | pass | order: received, being made, ready, picked up, canceled |
| Ready fill vs success tint 5.17 | pass | new |
| countdown (derived): fill Roast on track Biscuit 5.89; fill-low warning on track 4.31 | pass (decorative) | new |

**B Graphite**

| Pair | Ratio | Notes |
| --- | --- | --- |
| text on surface 18.93, page 16.69 [16.69], sunken 15.53, selected-bg 15.38, success tint 16.91, warning tint 16.48, error tint 15.16; disabled bg 13.36 | pass | disabled bg new |
| text-muted on surface 8.96, page 7.90, sunken 7.35, selected-bg 7.28, warning tint 7.80, disabled bg 6.32; error tint 7.17, success tint 8.00 | pass | last two new |
| text-on-fill on primary 18.93, hover 12.79 [12.78], active 8.96; destructive 6.68, hover 9.20 | pass | |
| action-primary (Ink) as text: same as `--color-text`, 15.38 or more everywhere | pass | |
| text-link Cobalt on surface 7.45, page 6.58, selected-bg 6.06, sunken 6.12 | pass | sunken new |
| link vs body text (not contrast of text): Cobalt vs Ink 2.54:1, under 3:1 | **needs underline** | new; see I6 |
| info-text on tint 6.06; surface 7.45, page 6.58 | pass | |
| success-text on tint 4.97; surface 5.56, page 4.91 | pass | page 4.91 is the thinnest relied-on page pair |
| warning-text on tint 6.89; surface 7.92, page 6.98 | pass | surface and page new |
| error-text on tint 5.35; surface 6.68; page 5.89 | pass | page new |
| text on accent Volt 14.40 | pass | |
| text-disabled Steel on Ash 3.43 | exempt | new |
| control border on surface 4.86, page 4.29 [4.28], sunken 3.99 | pass (3) | |
| focus ring Cobalt on page 6.58, surface 7.45, sunken 6.12, selected-bg 6.06, warning tint 6.49; success tint 6.66, error tint 5.97; disabled bg 5.26 | pass (3) | last three new |
| focus-inverse Volt on Ink 14.40 | pass | |
| primary fill on page 16.69, surface 18.93, selected-bg 15.38 | pass | |
| selected-border Ink on selected-bg 15.38, surface 18.93 | pass | |
| warning-strong on tint 5.25, surface 5.72, page 5.31 | pass | |
| status fills vs white 5.45 / 6.87 / 5.56 / 8.96 / 6.68; vs surface same; vs page 4.80 / 6.06 / 4.91 / 7.90 / 5.89; vs attention tint 4.74 / 5.98 / 4.85 / 7.80 / 5.81 | pass | |
| Ready fill vs success tint 4.97 | pass | new |
| countdown (derived): fill Ink on track Haze 12.4; fill-low on track 3.95 | pass (decorative) | fill-low is the same thin 3.95 as today |

**C Sunshine**

| Pair | Ratio | Notes |
| --- | --- | --- |
| text on surface 15.48, page 14.09, sunken 12.93, selected-bg 12.82, info tint 12.64, success tint 13.58, warning tint 13.62, error tint 12.33 | pass | |
| text-muted on surface 7.88 [7.88], page 7.18 [7.17], sunken 6.59, selected-bg 6.53, warning tint 6.94 [6.93], disabled bg 5.79; info tint 6.44, success tint 6.54, error tint 6.28 | pass | last three new |
| text-on-fill on primary 6.38, hover 8.94, active 12.48; destructive 6.68, hover 9.20 | pass | |
| action-primary Peacock as text on selected-bg 5.28; page 5.80; on info tint 5.21, success tint 5.59, error tint 5.08, neutral tint 5.33, warning tint 5.61 | pass | tints new |
| text-link Indigo on surface 9.19, page 8.37, selected-bg 7.62, sunken 7.68 | pass | sunken new |
| link vs body text: Indigo vs Deep sea 1.68:1 | **needs underline** | new; I6 |
| info-text on tint 5.05; surface 6.18, page 5.62 | pass | |
| success-text on tint 4.89; surface 5.57, page 5.07 | pass | |
| warning-text on tint 6.96; surface 7.92, page 7.21 | pass | |
| error-text on tint 5.32; surface 6.68; page 6.08 | pass | page new |
| text on accent Sunshine 9.99; Sunshine on Deep sea 9.99; Deep sea on Coral 4.98 | pass | |
| text-disabled Lagoon on Fog 3.25 | exempt | new; lowest of the three |
| control border on surface 4.43 [4.42], page 4.03, sunken 3.70 | pass (3) | |
| focus ring Indigo on page 8.37, surface 9.19, sunken 7.68, selected-bg 7.62, warning tint 8.09; info 7.51, success 8.07, error 7.33; disabled bg 6.75 | pass (3) | last four new |
| focus-inverse Sunshine on Deep sea 9.99 | pass | |
| primary fill on page 5.80, surface 6.38, selected-bg 5.28 | pass | |
| warning-strong on tint 5.30, surface 5.72, page 5.48 | pass | |
| status fills vs white 6.18 / 5.56 / 5.57 / 7.88 / 6.68; vs surface same; vs page 5.62 / 5.06 / 5.07 / 7.17 / 6.08; vs attention tint 5.43 / 4.89 / 4.90 / 6.93 / 5.87 | pass | |
| Ready fill vs success tint 4.89 | pass | new |
| countdown (derived): fill Peacock on track Reef 4.52; fill-low on track 4.27 | pass (decorative) | new |

### 4.4 Large text and non-text, stated separately

- **Large text (3:1):** the system never relies on it. Display (32/40 px bold), Heading (24/28 px bold) and Title (20/24 px, 600) are all `--color-text`, at 12.33 or more on every surface in every direction, so the display face does not change any ratio. I treat Title (600) as normal text, not large, because WCAG calls 700 bold and 600 may render as regular in a fallback face. Keep it that way when the apply task writes the README.
- **Non-text (3:1):** control borders (lowest 3.70 C, 3.82 A, 3.99 B, all on the sunken fill, which inputs rarely sit on; on the surface 4.42 to 4.86), focus rings (lowest 4.23 A on the disabled fill), selected border, secondary-button edges on tinted banners, status fills, tone icons and edges (lowest 4.89), warning edge (4.94 or more). All pass with at least 0.7 margin.
- **Not relied on** (and must stay that way): Crema 1.97, Volt 1.31, Sunshine 1.54, Coral 3.10 (all against white), `--color-border-subtle`, scrim, shadows.
- **Disabled and placeholder text:** `--color-text-disabled` is exempt (1.4.3 inactive component) but never for text the person must read; today's ratio 3.80 becomes A 3.29, B 3.43, C 3.25. The system has **no placeholder role**: components.md says never use a placeholder as the label, and no color is defined. If a placeholder is ever drawn, use `--color-text-muted` (4.81 or more everywhere above).

## 5. Status colors without color alone

The five badges keep **icon plus label plus fill** in all three boards: Received (`inbox`), Being made (`coffee`), Ready (`bell-ring`), Picked up (`circle-check`), Canceled (`circle-x`); the boards show grayscale rows. The system's rule (README Color: "Color never carries meaning alone") is met by each. Hues:

| Status | Today | A | B | C |
| --- | --- | --- | --- | --- |
| Received | blue | blue | blue | blue |
| Being made | violet | **plum** | violet | **rust orange** |
| Ready | green | green | green | green |
| Picked up | gray | **brown** | gray | **teal-gray** |
| Canceled | red | red (crimson) | red | red |

README Decisions says "Status colors, confirmed: Received blue, Being made violet, Ready green, Picked up gray, Canceled red." **B changes no hue, A changes two, C changes two.** The owner must reconfirm the hue list if A or C is picked (Q2).

**The eight slots of the shared order-status component still map** (components.md, order status, slots 1 to 8): slot 1 (badge: `--color-status-*` fill, `--color-text-on-fill`, all pairs in 4.3), slots 2 to 5 and 8 (`--color-text`, `--color-text-muted` on surface, page, attention tint: all at least 4.81), slot 6 (flag tags: `--color-flag-*` = warning tone, edge and icon 4.94 or more), slot 7 (notices on the warning tint: text 13.62 or more, muted 5.59 or more). No slot needs a new role.

Cautions (not failures): in every direction at least two status fills have near-equal luminance (A Received 0.096 and Being made 0.094; B Received 0.143 and Ready 0.139; C Ready 0.138 and Being made 0.139), as in today's blue and violet. The label and icon carry the difference; do not shrink them. C's rust "Being made" sits on the amber attention card on the tablet; they are different hues with different icons and labels, but UI should look at that frame at arm's length.

## 6. Effort to apply, per direction

**Same for all three (the fixed part):**

| Item | Change |
| --- | --- |
| `docs/design-system/tokens.css` | Replace the `--palette-*` block. The palette names are hue-and-step names (`--palette-blue-700` feeds primary, focus, link, received, info, countdown today) and one entry feeds many roles, while the directions split them (A: primary brown, focus blue; B: primary Ink, info Cobalt, received a different blue). So the apply is not "change a value": palette entries are **renamed** (private, safe: nothing outside `tokens.css`, its generated copies and a test uses them, and `docs/ui/**` uses roles only) and roles **re-pointed**. Rewrite every ratio comment (about 45 lines). Header: version, `Brand:` line, product name. The raw `rgb(24 24 27 / ...)` literals in `--scrim` and the two shadows are zinc today; re-tint them or leave neutral (decorative). |
| Generated files (run `pnpm tokens`, then `pnpm tokens:check`) | `packages/design-system/src/tokens/tokens.css` (byte copy of source), `tokens.ts` (`rootValues`, `roleTokenNames`, `TOKENS_VERSION`), `theme.css` (new `--color-*` roles map automatically). Nothing is edited by hand. |
| Preview copies | Re-copy `docs/ui/order-ahead-phone/tokens.css` and `docs/ui/order-ahead-tablet/tokens.css` (README rule 5: identical below the provenance comment). **No frame HTML needs a value change:** no hex, rgb or font-family literal outside those two files. Frames that draw the app name (about 8 files, mostly in `p2`, `p3`, `p6`, `p6c`, tablet `passcode.html`) need the name only if the name changes (Q1). |
| README | Version, changelog row 0.8.0 (the test requires `| 0.8.0 |`), Decisions ("No brand" and "Status colors"), the whole contrast table (about 60 rows; 27 lines quote ratios in README), Typography and Shape if they change, Color roles table (add the brand accent). |
| `components.md`, `patterns.md`, `features/*.md` | Ratios are quoted in components.md (about 18 lines, e.g. status badge "6.70, 7.10, 5.01, 7.72, 6.47"), patterns.md (2), `features/order-ahead-tablet-passcode.md` (4), `features/order-ahead-phone.md` (1); the word "blue square" and color-name prose in section 19.4 and the 19.2 artwork paragraph change. Button states get the hover-direction sentence. |
| Version | **Minor: 0.8.0.** No role removed or renamed, no component API change, additive role(s). Not a patch (every color changes, a role is added). Not a major (pre-1.0; nothing public breaks). No deprecations; the private palette names go. |
| Tests / code constants (Build) | `packages/design-system/src/tailwind.test.ts` lines 46 to 49 (`'0.3.1'` header assertion becomes the new tokens header version), lines 62 and 76 (`'0.7.0'` becomes `'0.8.0'`); `src/version.ts` (`DESIGN_SYSTEM_VERSION`); `packages/design-system/package.json` `version`. The tailwind test asserts `rounded-md` compiles to `var(--radius-md)`, which still holds. |
| Phone app assets | `apps/phone/public/`: `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png` (180), `badge-96.png` (monochrome), `favicon.ico` (32), `favicon.svg`, `manifest.webmanifest` (`name`, `short_name`, colors), `apps/phone/index.html` (`<title>`, theme-color, `apple-mobile-web-app-title`), `ICONS-LICENSE.md` (the Lucide `coffee` glyph leaves the icon; the Lucide notices stay for in-app icons). The tablet needs no icon files (patterns.md section 19); its `<title>` follows the name. |
| Tests that quote the name | If the product name changes: about 20 test files and `packages/orders/src/strings.ts` (`app.name`, `app.short_name`, `app.title` twice) quote "Kirk's Cafe"; that is UX copy, then Build and QA. |
| Stays unchanged | All role names; sizes, spacing, targets, layout, breakpoints, motion and timing tokens; type scale and weights; component anatomy and states; patterns; the Lucide icon set and every in-app icon; the five status keys and labels; the tablet sound placeholders; the generated `grid`/`zero` utilities. |

**Direction-specific:**

| | A Roast | B Graphite | C Sunshine |
| --- | --- | --- | --- |
| Tokens only, or tokens plus assets? | Tokens plus assets plus font files | Tokens plus assets; fonts optional | Tokens plus assets plus font files |
| New roles | `--color-brand-accent`; `--font-family-display` | `--color-brand-accent` | `--color-brand-accent`; `--font-family-display` |
| Font work | Two families (Public Sans body, Fraunces headings): loading, license, tabular check, pipeline rule | Cheapest: keep the system stack (zero files) or Inter only; Space Grotesk rejected | Two families (Nunito, Fredoka); tabular figures least certain; pipeline rule |
| Radius | 6 / 12 / 20 | 3 / 6 / 10, or **today's 4 / 8 / 12 if UI's "soften a step" tweak lands there (then none)** | 8 / 14 / 24 |
| Status hues | Two change (Being made, Picked up) | **None** | Two change (Being made, Picked up) |
| Button states | darker hover and pressed as today | **lighter hover and pressed** (the rule above) | as today |
| Icon art | Own 16 and 32 px favicon drawing; stamp needs a fill for print | Straight strokes scale down; badge monochrome is easy | Own 16 and 32 px favicon; chunky mark |
| Other | Link must never sit on the selected-row fill (4.35) | Links need an underline (Cobalt vs Ink 2.54); primary equals text color | Two accent colors in the logo; rust Being made next to amber attention |
| Contrast risk | lowest text pair 4.81, one 4.35 trap | lowest 4.91 (green on the page) | lowest 4.89 |
| Relative effort (1 low, 3 high) | 2.5 | **1** | 3 |

## 7. Recommendation

**B (Graphite) is the cheapest and safest to apply.** It changes the fewest decisions the owner has already made (all five status hues stay), needs no new font role if it keeps the system stack or Inter alone, may need no radius change, and has the largest contrast headroom (text 16.69 to 18.93 on surfaces; only the green success text on the page and in tints sits near 4.9). Its one rule change is small and already allowed by the token structure. A is second (warm, but two hue changes, a second font, link trap); C is third (two fonts, two accents, one hue change that touches the attention card).

Caveats on B: UI recommended "B with four tweaks" but **the board shows B untweaked**; the apply step cannot start until UI publishes the final numbers (I1). Primary equals the text color, so "primary" buttons read as black; the one-primary-per-screen rule and the focus ring (Cobalt, 3 px, offset 2) carry hierarchy, and every link needs an underline.

## 8. Issues

| # | Issue | Where | Rule | Owner | Fixed means |
| --- | --- | --- | --- | --- | --- |
| I1 | UI's recommended B tweaks (warm Fog, soften corners, optional italic "Brew") are not drawn or given as numbers; the board and tables show untweaked B | `direction-b-graphite.html` `:root`, contrast tables | README Color: every pair stated | UI | A final `:root` block for the chosen direction (with tweaks) and a re-run contrast table. If "soften a step" means 4 / 8 / 12, say so |
| I2 | Roles without a board value: countdown track, fill, fill-low; flag; item swapped and refunded; destructive-active; scrim; shadow tint | all three boards | tokens.css has these roles | UI (values) then DS | UI confirms my derived values (flag = warning tone, swapped = info, refunded = neutral, active = hover; countdown fill = primary, fill-low = warning-strong, track = border-subtle) or gives its own; DS applies them |
| I3 | Phone mockup draws a wordmark app bar; README Layout says no app header on P1 and P6 | `brand.css` `.device .app-bar`, phone mockups | README Layout | UX (decision), UI (frames) | UX states where the wordmark appears, if at all; mockups match, or the app bar is removed from the mockups |
| I4 | UI's note says manifest `theme_color` should be the inverse surface color; patterns.md 19.1 sets `theme_color` = `--color-bg-page` so the status bar runs into the page | `01-ui-brand-directions.md` "For other specialists" | patterns.md 19.1 | DS (decided) | DS keeps 19.1: `theme_color` and `background_color` = page color. Reopen only if UX adds a dark phone header |
| I5 | In A, `--color-text-link` on `--color-selected-bg` is 4.35, below 4.5. Not a board defect; today no link sits there | A tokens, contrast table | README contrast pairs | DS | README rule added at apply: link text only on surface, page, sunken, tints, never on selected-bg or primary-subtle |
| I6 | Link color vs body text is under 3:1 in all three (A 2.85, B 2.54, C 1.68; today 2.64) | boards' link samples | WCAG 1.4.1 | UI | Link samples in every board are underlined (the existing rule); confirm the boards' inline links show an underline |
| I7 | Fonts: licenses, tabular figures, weights (400, 600, 700) and file size unverified | all three | README Typography, `--font-numeric` | UI, then DS and Build | Verified in the chosen font's own files before `--font-family-display` or a new base face lands |
| I8 | Resolved hex literals in `favicon.svg`, `manifest.webmanifest`, `index.html` theme-color. patterns.md section 19 says a generator resolves tokens and the drift check covers them; I found static files and `tokens:check` covers only `src/tokens/*` | `apps/phone/public/`, `apps/phone/index.html` | patterns.md section 19 | Build | Either a generator plus a check for these files, or section 19 is corrected to say they are updated by hand |
| I9 | Raw `#fff` in logo helper variables (`--lg-on-tile: #fff`, `.lv.one` paper) in all boards | `direction-*.html` `:root` and `.lv.*` rules | token-only rule (board chrome allowed) | UI | Optional: use `--color-text-on-fill` / `--color-surface`; not required for boards, required in anything that ships |
| I10 | Palette entries and README prose name hues (`--palette-blue-700`, "Received blue", "blue square") | `tokens.css`, README, patterns 19.4 | tokens.css header: change values, not roles | DS | At apply: palette renamed, prose updated |

## 9. Apply checklist ("apply the brand", after the owner's pick)

1. **Owner:** pick one direction (B recommended); answer Q1 to Q5.
2. **UI:** deliver the final `:root` values for the chosen direction (I1, I2), final logo, app icon, favicon and monochrome badge as SVG with the wordmark outlined, and a re-run contrast table.
3. **UX:** decide the product name and copy (Q1): `app.name`, `app.short_name` (10 characters, fits 19.1), `app.title`, tablet title; decide whether and where the wordmark appears (I3); reconfirm the status hue list if A or C (Q2).
4. **DS:** run the contrast check by script (QA's `tests/qa/level-brew-brand/contrast.spec.ts` covers the boards; run an equivalent over the new `tokens.css`); rewrite `tokens.css`, README (version 0.8.0, changelog, Decisions, contrast table), components.md and patterns.md ratios and section 19, the feature specs' quoted ratios, the hover-direction sentence, the link-on-selected rule; re-copy the two `docs/ui` token copies note for UI.
5. **Build:** `pnpm tokens`, `pnpm tokens:check`; update `tailwind.test.ts`, `version.ts`, `package.json`; if a display or brand font is accepted, add the pipeline rule, font files, `@font-face`, licenses and `NOTICE`; regenerate icon PNG, ICO and SVG files, manifest, `index.html`, notification badge (I8); update name strings and the tests that quote them.
6. **UI:** re-copy `docs/ui/order-ahead-*/tokens.css`; open every frame once for the new look; update frames that show the app name; add an app-icon frame if wanted.
7. **QA:** re-run contrast by script on the final `tokens.css`; accessibility pass (focus, underline on links, status without color, 200% text with the new fonts); check Home Screen install on iPhone and Android (safe circle, maskable, badge); run the full suites.
8. **Owner:** review the result.

## 10. Questions

1. **Does the product name change to "LEVEL Brew"?** It changes strings in about 70 files, the manifest and many tests, and the design system's name. Recommended: yes, as one UX copy change in the apply task. (UX)
2. **If A or C: do you accept new status hues** (A: Being made plum, Picked up brown; C: Being made orange, Picked up teal-gray)? Recommended: pick B and avoid the question.
3. **Does the wordmark appear inside the apps** (and where)? README says no app header on P1 and P6. Recommended: icon and Home Screen only for now; the wordmark on the tablet T1 header only if UX wants it. (UX)
4. **One font or two?** Recommended: B with the system stack for v1 (no font files), Inter later if wanted.
5. **Is C's Coral needed in the app icon?** Only matters if C is picked. Recommended: no, reject `--color-brand-accent-2`.

## Assumptions

- "Soften corners a step" for B is read as possibly 4 / 8 / 12; UI must say (I1).
- Derived values for undefined roles (flag, swapped, refunded, countdown, destructive-active) follow today's rules in tokens.css.
- `--color-info-strong` equal to `--color-info-text` (all three boards) is allowed; only the pair ratios matter.
- Version number 0.8.0 assumes no other change lands first.

## Files

Created: `/Users/ranjit/dev/git/cafe-apps/docs/reviews/level-brew-brand/02-design-systems-review.md`. No other file was created, changed or deleted.
