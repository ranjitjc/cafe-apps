# LEVEL Brew, Direction A "Roast": final values

**Status:** complete, ready for Design Systems to apply to `docs/design-system/tokens.css` (not applied; UI does not edit that folder). **Date:** 2026-12-14. **Author:** UI. **Machine-readable copy:** `direction-a-final-values.json` (same numbers). **Built from:** `direction-a-roast.html` `:root` (A as drawn), `docs/reviews/level-brew-brand/02-design-systems-review.md` (role map, I1 to I10), QA's `docs/qa/level-brew-brand/contrast/a-contrast.md`, and `docs/design-system/tokens.css` 0.3.1 / design system 0.7.0.

**Owner decisions applied:** A as drawn. Status hues as A shows (Being made plum, Picked up brown). Two fonts if licenses and tabular figures check out (see section 5: Public Sans confirmed, Fraunces tabular figures NOT confirmed, fallback proposed). The wordmark is only on the icon and Home Screen (no in-app wordmark, no app bar). No tagline. `--color-brand-accent` is decorative only (logo, icon), never text, controls or meaning. No coral.

**Only two values differ from the board as drawn** (both required to fix QA/DS issue 6, and both are explained in section 3):

1. `--color-text-link` is **#086090** (board: #0868A0).
2. `--color-focus` follows it, **#086090** (board: #0868A0), so the palette keeps one blue for link and ring instead of two nearly identical ones. If Design Systems prefers the board's #0868A0 for the ring, every focus pair in section 7 still passes (lowest 4.23; 4.35 is the selected-background figure only); the link value must stay #086090.

Everything else, including the missing roles, is the board's value or the rule DS accepted ("follows the tone").

## 1. How the numbers were made (read this before trusting the last digit)

- WCAG 2.x: channel = byte / 255; linear = c / 12.92 if c <= 0.04045, else ((c + 0.055) / 1.055)^2.4; L = 0.2126 R + 0.7152 G + 0.0722 B; ratio = (lighter L + 0.05) / (darker L + 0.05). Ratios are **rounded down to two decimals** (the README convention).
- **No shell was available in this run, so the arithmetic was done by hand to six decimals of luminance** (the same method DS used in review 02, section 4.1). Every pair that QA's script had already computed for A (`a-contrast.md`, exact to 3 decimals) was cross-checked against my luminances and agreed within 0.001. The new pairs (the link color, destructive-active, the missing roles) are mine alone: expect the last digit to be off by at most 0.01 against a script. **No pair is within 0.15 of its threshold (the thinnest margin is 0.31, section 7), so no last-digit difference can change a pass.**
- Please have QA re-run the check by script on the JSON (`direction-a-final-values.json`, `pairs[]`). The luminance of every color is listed below so any single ratio can be recomputed with a calculator.

| Color | Hex | L | | Color | Hex | L |
| --- | --- | ---: | --- | --- | --- | ---: |
| white | #FFFFFF | 1.000000 | | slate-700 | #305890 | 0.096215 |
| cream-50 | #FFF8F0 | 0.946861 | | slate-50 | #E0E8F0 | 0.798518 |
| cream-100 | #F8F0E0 | 0.876588 | | moss-700 | #307028 | 0.123702 |
| cream-200 | #F0E8D8 | 0.811963 | | moss-50 | #E8F0E0 | 0.848581 |
| cream-300 | #E8D8C0 | 0.700734 | | amber-700 | #985000 | 0.124131 |
| cream-400 | #E0D8C8 | 0.691291 | | amber-800 | #804000 | 0.082561 |
| toffee-100 | #F0D8B8 | 0.710978 | | amber-100 | #F8E8B8 | 0.811303 |
| espresso-900 | #281810 | 0.011418 | | cherry-700 | #B00030 | 0.094436 |
| mocha-600 | #685848 | 0.103904 | | cherry-800 | #880028 | 0.053876 |
| cocoa-500 | #887058 | 0.175276 | | cherry-900 | #680020 | 0.030473 |
| roast-600 | #784018 | 0.077257 | | cherry-50 | #F8E0D8 | 0.782256 |
| roast-700 | #603010 | 0.046381 | | plum-700 | #883878 | 0.094187 |
| roast-800 | #482008 | 0.024282 | | crema-500 | #E8A838 | 0.454470 |
| steam-700 | #086090 | 0.104310 | | steam-300 | #88C8E8 | 0.523696 |

## 2. Palette (private; names are suggestions, Design Systems decides)

The old hue-and-step names (`--palette-blue-700` and so on) go; nothing outside `tokens.css` and its generated copies uses them (review 02, section 6). Each entry is defined once. Steps are lightness, so one entry can feed several roles.

| Suggested name | Hex | Board name | Feeds roles (section 3) |
| --- | --- | --- | --- |
| `--palette-white` | #FFFFFF | White | text-on-fill |
| `--palette-cream-50` | #FFF8F0 | Steamed milk | surface |
| `--palette-cream-100` | #F8F0E0 | Oat | bg-page, text-inverse |
| `--palette-cream-200` | #F0E8D8 | Parchment | surface-sunken, neutral-subtle, item-refunded-bg |
| `--palette-cream-300` | #E8D8C0 | Biscuit | border-subtle, countdown-track |
| `--palette-cream-400` | #E0D8C8 | Dust | surface-disabled |
| `--palette-toffee-100` | #F0D8B8 | Toffee tint | action-primary-subtle, selected-bg |
| `--palette-espresso-900` | #281810 | Espresso | text, surface-inverse |
| `--palette-mocha-600` | #685848 | Mocha | text-muted, neutral-strong, neutral-text, status-picked-up, item-refunded-text |
| `--palette-cocoa-500` | #887058 | Cocoa | border-control, text-disabled |
| `--palette-roast-600` | #784018 | Roast | action-primary, selected-border, countdown-fill |
| `--palette-roast-700` | #603010 | Dark roast | action-primary-hover |
| `--palette-roast-800` | #482008 | Char | action-primary-active |
| `--palette-steam-700` | #086090 | Steam blue, deepened | text-link, focus |
| `--palette-steam-300` | #88C8E8 | Steam light | focus-inverse |
| `--palette-cherry-700` | #B00030 | Cherry | action-destructive, error-strong, error-text, status-cancelled, item-unavailable-text |
| `--palette-cherry-800` | #880028 | Cherry, dark | action-destructive-hover |
| `--palette-cherry-900` | #680020 | Cherry, deepest (new) | action-destructive-active |
| `--palette-cherry-50` | #F8E0D8 | Error tint | error-subtle, item-unavailable-bg |
| `--palette-slate-700` | #305890 | Slate | info-strong, info-text, status-received, item-swapped-text |
| `--palette-slate-50` | #E0E8F0 | Info tint | info-subtle, item-swapped-bg |
| `--palette-moss-700` | #307028 | Moss | success-strong, success-text, status-ready |
| `--palette-moss-50` | #E8F0E0 | Success tint | success-subtle |
| `--palette-amber-700` | #985000 | Amber | warning-strong, attention-border, flag-border, flag-icon, countdown-fill-low |
| `--palette-amber-800` | #804000 | Amber, dark | warning-text |
| `--palette-amber-100` | #F8E8B8 | Warning tint | warning-subtle, attention-bg, flag-bg |
| `--palette-plum-700` | #883878 | Plum | status-being-made |
| `--palette-crema-500` | #E8A838 | Crema gold | brand-accent |
| `--palette-scrim` | rgb(40 24 16 / 0.6) | (new tint) | scrim |

Retired: `white` stays; `neutral-50/200/500/600/900`, `blue-50/300/700/800/900`, `green-50/700`, `amber-50/700/800` (values change, so reuse of the name is a rename), `red-50/700/800`, `violet-50/700`.

## 3. Color roles (every role A changes)

"New" means the role does not exist in `tokens.css` 0.3.1. All other role names are unchanged; only the palette entry they point to changes. Role names not listed here (spacing, sizes, motion, timing, layout, z-index, border widths, focus ring width/offset, icon stroke) are **unchanged**.

### 3.1 Surfaces, text, borders, focus

| Role | Palette entry | Hex |
| --- | --- | --- |
| `--color-bg-page` | cream-100 | #F8F0E0 |
| `--color-surface` | cream-50 | #FFF8F0 |
| `--color-surface-sunken` | cream-200 | #F0E8D8 |
| `--color-surface-disabled` | cream-400 | #E0D8C8 |
| `--color-surface-inverse` | espresso-900 | #281810 |
| `--color-scrim` | scrim | rgb(40 24 16 / 0.6) |
| `--color-text` | espresso-900 | #281810 |
| `--color-text-muted` | mocha-600 | #685848 |
| `--color-text-disabled` | cocoa-500 | #887058 (exempt, 1.4.3) |
| `--color-text-on-fill` | white | #FFFFFF |
| `--color-text-inverse` | cream-100 | #F8F0E0 |
| `--color-text-link` | steam-700 | **#086090** (board #0868A0; issue 6 fix) |
| `--color-border-subtle` | cream-300 | #E8D8C0 (decorative only) |
| `--color-border-control` | cocoa-500 | #887058 |
| `--color-focus` | steam-700 | **#086090** (board #0868A0) |
| `--color-focus-inverse` | steam-300 | #88C8E8 |
| `--color-brand-accent` (new; DS name for the board's `--color-accent`) | crema-500 | #E8A838 |

### 3.2 Actions and selection

| Role | Palette entry | Hex |
| --- | --- | --- |
| `--color-action-primary` | roast-600 | #784018 |
| `--color-action-primary-hover` | roast-700 | #603010 |
| `--color-action-primary-active` (pressed) | roast-800 | #482008 |
| `--color-action-primary-subtle` | toffee-100 | #F0D8B8 |
| `--color-action-destructive` | cherry-700 | #B00030 |
| `--color-action-destructive-hover` | cherry-800 | #880028 |
| `--color-action-destructive-active` (was missing; today = hover) | cherry-900 | **#680020** (new value; pressed is one visible step darker, the same step size as the primary, 1.29:1 vs hover; primary hover to pressed is 1.30:1) |
| `--color-selected-border` | roast-600 | #784018 |
| `--color-selected-bg` | toffee-100 | #F0D8B8 |

Rule for the hover sentence DS adds: darker on hover and pressed, as today. Links are always underlined.

### 3.3 Tones and attention

| Role | Palette entry | Hex |
| --- | --- | --- |
| `--color-info-strong` / `-text` | slate-700 | #305890 |
| `--color-info-subtle` | slate-50 | #E0E8F0 |
| `--color-success-strong` / `-text` | moss-700 | #307028 |
| `--color-success-subtle` | moss-50 | #E8F0E0 |
| `--color-warning-strong` | amber-700 | #985000 |
| `--color-warning-text` | amber-800 | #804000 |
| `--color-warning-subtle` | amber-100 | #F8E8B8 |
| `--color-error-strong` / `-text` | cherry-700 | #B00030 |
| `--color-error-subtle` | cherry-50 | #F8E0D8 |
| `--color-neutral-strong` / `-text` | mocha-600 | #685848 |
| `--color-neutral-subtle` | cream-200 | #F0E8D8 |
| `--color-attention-border` | amber-700 | #985000 |
| `--color-attention-bg` | amber-100 | #F8E8B8 |

### 3.4 Order status (white label and icon on every fill)

| Role | Palette entry | Hex | Hue change from today |
| --- | --- | --- | --- |
| `--color-status-received` | slate-700 | #305890 | blue, stays blue |
| `--color-status-being-made` | plum-700 | #883878 | violet to plum (owner accepted) |
| `--color-status-ready` | moss-700 | #307028 | green, stays green |
| `--color-status-picked-up` | mocha-600 | #685848 | gray to brown (owner accepted) |
| `--color-status-cancelled` | cherry-700 | #B00030 | red, stays red |

Received and Being made have near-equal luminance (0.0962 and 0.0942); the label and icon carry the difference (DS caution, kept). Do not shrink them.

### 3.5 Roles the board did not draw (the "missing roles"; values follow DS's accepted rule, UI confirms them)

| Role | Palette entry | Hex | Rule it follows |
| --- | --- | --- | --- |
| `--color-flag-bg` | amber-100 | #F8E8B8 | = warning-subtle |
| `--color-flag-border` | amber-700 | #985000 | = warning-strong |
| `--color-flag-icon` | amber-700 | #985000 | = warning-strong |
| `--color-item-unavailable-bg` | cherry-50 | #F8E0D8 | = error-subtle (as drawn) |
| `--color-item-unavailable-text` | cherry-700 | #B00030 | = error-text (as drawn) |
| `--color-item-swapped-bg` | slate-50 | #E0E8F0 | = info-subtle |
| `--color-item-swapped-text` | slate-700 | #305890 | = info-text |
| `--color-item-refunded-bg` | cream-200 | #F0E8D8 | = neutral-subtle |
| `--color-item-refunded-text` | mocha-600 | #685848 | = neutral-text |
| `--color-countdown-track` | cream-300 | #E8D8C0 | = border-subtle |
| `--color-countdown-fill` | roast-600 | #784018 | = action-primary |
| `--color-countdown-fill-low` | amber-700 | #985000 | = warning-strong |
| `--color-action-destructive-active` | cherry-900 | #680020 | see 3.2 |
| `--color-scrim` | scrim | rgb(40 24 16 / 0.6) | same 0.6 alpha as today, tinted Espresso instead of zinc; decorative |

## 4. Shape, shadow, device colors

| Item | Today | Final |
| --- | --- | --- |
| `--radius-sm` | 4px | **6px** |
| `--radius-md` | 8px | **12px** |
| `--radius-lg` | 12px | **20px** |
| `--radius-pill` | 999px | unchanged (status badge stays the only pill) |
| `--border-width*`, `--focus-ring-width` (3px), `--focus-ring-offset` (2px) | | unchanged |
| `--shadow-raised` | `0 1px 2px rgb(24 24 27 / 0.08), 0 1px 3px rgb(24 24 27 / 0.06)` | `0 1px 2px rgb(40 24 16 / 0.08), 0 1px 3px rgb(40 24 16 / 0.06)` (tint only; offsets and alphas unchanged) |
| `--shadow-overlay` | `0 8px 24px rgb(24 24 27 / 0.18)` | `0 8px 24px rgb(40 24 16 / 0.18)` |
| Web app manifest `theme_color` | #f4f4f5 | **#F8F0E0** (= `--color-bg-page`, patterns.md 19.1, DS decision I4) |
| Web app manifest `background_color` | #ffffff | **#F8F0E0** (page color) |
| `<meta name="theme-color">` in `apps/phone/index.html` | #f4f4f5 | **#F8F0E0** |

Shadows and scrim are decorative and never relied on for meaning or contrast. A 12px radius with a 2px control border leaves a 10px inner radius, fine; a 6px tag with a 2px border leaves 4px.

## 5. Typography

Type scale, weights and line heights are **unchanged from the design system** (the board keeps them). The faces change.

| Role | Face | Weight | Phone / tablet size | Line height | Notes |
| --- | --- | ---: | --- | ---: | --- |
| Display (order number) | Fraunces | 700 | 32 / 40 px | 1.15 | tabular figures on, see fallback F1 |
| Heading | Fraunces | 700 | 24 / 28 px | 1.25 | |
| Title | Fraunces | 600 | 20 / 24 px | 1.25 | never below 20 px |
| Body | Public Sans | 400 | 16 / 18 px | 1.5 | |
| Label (buttons, tags, badges) | Public Sans | 600 (buttons and badges 700, as drawn) | 16 / 18 px | 1.5 | |
| Caption | Public Sans | 400 | 14 / 16 px | 1.5 | |
| Prices, times, countdowns | Public Sans | as its parent | | | `font-variant-numeric: tabular-nums` (`--font-numeric`), unchanged |

Roles in `tokens.css`:

```css
--font-family-base: "Public Sans", system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
--font-family-display: "Fraunces", "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif;   /* new role (accepted by DS for A) */
--font-numeric: tabular-nums;   /* unchanged */
```

Display, Heading and Title use `--font-family-display`; everything else `--font-family-base`. Fraunces: `font-optical-sizing: auto; font-variation-settings: "SOFT" 100;` ("soft" is what the board describes; WONK left at the font's default). Never use the display face below 20 px or for buttons and prices.

### 5.1 Font verification (sources checked 2026-12-14)

| Question | Public Sans | Fraunces |
| --- | --- | --- |
| License | SIL Open Font License 1.1 (README of https://github.com/uswds/public-sans; USWDS modified version of Libre Franklin) | SIL Open Font License 1.1 (`OFL.txt` in https://github.com/undercasetype/Fraunces; also listed OFL-1.1 on https://fontsource.org/fonts/fraunces) |
| Official source | https://github.com/uswds/public-sans ; Google Fonts https://fonts.google.com/specimen/Public+Sans | https://github.com/undercasetype/Fraunces ; Google Fonts https://fonts.google.com/specimen/Fraunces ; build repo https://github.com/googlefonts/fraunces |
| Tabular figures (`tnum`) | **Yes, confirmed.** README "Additional features: tabular figures (monospaced numerals)"; the FONTLOG lists "Rebalance roman tabular figures" (v1.007) | **NOT confirmed.** The source feature file `sources/Roman/Fraunces.fea` (checked) defines only `case`, `ss01`, `locl`, `liga`, `aalt`: no `tnum`, `pnum`, `lnum` or `onum`. The README and DESCRIPTION do not mention figures. The compiled Google Fonts file may add them; I could not open a binary here |
| Axes / weights | Weight 100 to 900 (static Thin to Black; variable `PublicSans[wght].ttf`, marked experimental in the repo) | Variable, 4 axes: wght 100 to 900, opsz 9 to 144, SOFT 0 to 100, WONK 0 or 1; static instances exist (9pt, 72pt, 144pt, Soft, SuperSoft) |
| Sizes found | Static woff2 (full glyph set) about 33 KB each (Regular 33,612 B; SemiBold 33,636 B; Bold 33,664 B). Variable TTF 103,316 B | Static woff2 (full glyph set) about 37 to 43 KB each (e.g. 72pt Soft Bold 42,868 B; 9pt Soft SemiBold 42,252 B). Variable TTF 384,052 B (too large; instance it) |
| Maintenance | "No longer actively developed" (README); stable, v2.001 | Active on Google Fonts |

Recommended delivery (both fonts, applies once DS accepts):

- **Self-hosted `woff2` shipped in the app bundle, no third-party request at runtime** (no `fonts.googleapis.com`, no CDN link). Take the files from the official repositories above (or the identical Google Fonts download), keep the OFL text and copyright lines in `packages/design-system/` and `NOTICE`. Check each `OFL.txt` for a Reserved Font Name before renaming or instancing; if one is declared, name the subset files differently.
- **Public Sans: one variable `woff2`, `wght` 400 to 700, latin subset.** Static alternative: Regular 400, SemiBold 600, Bold 700 (three files).
- **Fraunces: two weights only (600 and 700).** Either one variable file instanced with `fonttools varLib.instancer` (pin `SOFT=100`, keep `wght` 600 to 700 and `opsz`) or static SemiBold and Bold from one optical size. UI recommends the instanced variable file and picking the optical size by eye with the real font (the boards render fallback fonts, so it has not been seen). Static is five files if both families are static (3 + 2); the variable route is two files.
- **Estimated payload (estimate, not measured, latin subset):** Public Sans variable about 20 to 30 KB; Fraunces instanced about 30 to 60 KB; static files about 12 to 20 KB each. Target at most about 100 KB of fonts in total. DS or Build to measure.
- `@font-face` with `font-display: swap`; preload the Public Sans file; a fallback `size-adjust` rule is optional. Latin subset covers the cafe's US English copy.

### 5.2 Fallback F1 for tabular figures (proposed; needed unless the Fraunces binary has `tnum`)

The only Fraunces text that carries changing or aligned digits is the **Display role (order number, tablet order cards)** and the **tablet clock (set in the Title role)**. Prices, countdowns and pickup times are already in Public Sans (confirmed `tnum`).

1. **5-minute check first (Build or DS):** open the downloaded Fraunces file with `ttx -t GSUB` (fontTools) or https://wakamaifondue.com and look for `tnum`.
2. **If `tnum` is present:** keep the board as drawn (Fraunces display with `--font-numeric`).
3. **If `tnum` is absent (my expectation from the source feature file):** set the order number and the clock in **Public Sans 700** (`--font-family-base`, `--font-numeric` on), and keep Fraunces for Heading and Title words only. Concretely: Display role uses `--font-family-base`; the tablet clock uses `--font-family-base` weight 600. UI will redraw the three frames that show an order number once DS confirms (the board's phone mockup "Order 42" and the tablet cards currently draw them in the serif fallback). A one-font fallback for the whole product (Public Sans only, no display face) is also acceptable if the owner wants to avoid the second file; the brand loses its serif voice in headings.

## 6. Logo and wordmark note

"LEVEL" is drawn from strokes (no font). "Brew" in the logo files must be **outlined from Fraunces SemiBold Italic (600 italic)**, optical size about 30 px (about 22 pt), `SOFT 100`, `WONK` default: **TODO, final artwork, not done here** because no font files were available offline and the boards draw "Brew" as live text in the fallback serif. The app icon contains no text, so it has no font dependency. The Home Screen label is the OS drawing the manifest `short_name`, not artwork.

## 7. Contrast, every pair (WCAG 2.2 AA; text needs 4.5, UI parts and meaningful fills 3)

Method and caveats: section 1. "QA" in the last column means QA's script already confirmed the pair on the board (`a-contrast.md`, within 0.01); pairs marked "new" are not in QA's list. Where a value is unchanged from the board the number is QA's exact value, rounded down.

### 7.1 Text

| # | Foreground on background | Used for | Ratio | Needs | Pass | Source |
| --- | --- | --- | ---: | ---: | --- | --- |
| T1 | text #281810 on surface #FFF8F0 | body on cards | 16.23 | 4.5 | Pass | QA |
| T2 | text on bg-page #F8F0E0 | body on page | 15.08 | 4.5 | Pass | QA |
| T3 | text on surface-sunken #F0E8D8 / neutral-subtle / refunded-bg | sunken areas, neutral tags | 14.03 | 4.5 | Pass | QA |
| T4 | text on selected-bg / primary-subtle #F0D8B8 | selected row, secondary hover | 12.39 | 4.5 | Pass | QA |
| T5 | text on info-subtle #E0E8F0 / swapped-bg | info banner | 13.81 | 4.5 | Pass | QA |
| T6 | text on success-subtle #E8F0E0 | success banner | 14.63 | 4.5 | Pass | QA |
| T7 | text on warning-subtle #F8E8B8 / attention-bg / flag-bg | warning, attention card, "Check this order" tag, flag tags | 14.02 | 4.5 | Pass | QA |
| T8 | text on error-subtle #F8E0D8 / unavailable-bg | error banner | 13.55 | 4.5 | Pass | QA |
| T9 | text on surface-disabled #E0D8C8 | blocked option name | 12.06 | 4.5 | Pass | QA |
| T10 | text-muted #685848 on surface | hints, meta | 6.47 | 4.5 | Pass | QA |
| T11 | text-muted on bg-page | timestamps on page | 6.02 | 4.5 | Pass | QA |
| T12 | text-muted on surface-sunken / refunded-bg / neutral-subtle | thumb icon, neutral tag | 5.60 | 4.5 | Pass | QA |
| T13 | text-muted on selected-bg | option price on a selected row | 4.94 | 4.5 | Pass | QA |
| T14 | text-muted on attention-bg / warning-subtle | timestamp on attention card | 5.59 | 4.5 | Pass | QA |
| T15 | text-muted on surface-disabled | reason on a blocked option | 4.81 | 4.5 | Pass | QA |
| T16 | text-muted on info-subtle | "Marked at" line in an info banner | 5.51 | 4.5 | Pass | new |
| T17 | text-muted on success-subtle | "Marked ready at" in the Ready banner | 5.83 | 4.5 | Pass | QA |
| T18 | text-muted on error-subtle | meta in an error banner | 5.40 | 4.5 | Pass | new |
| T19 | text-on-fill #FFFFFF on action-primary #784018 | primary button | 8.25 | 4.5 | Pass | QA |
| T20 | white on action-primary-hover #603010 | hover | 10.89 | 4.5 | Pass | QA |
| T21 | white on action-primary-active #482008 | pressed | 14.13 | 4.5 | Pass | QA |
| T22 | white on action-destructive #B00030 | destructive button | 7.26 | 4.5 | Pass | QA |
| T23 | white on destructive-hover #880028 | hover | 10.10 | 4.5 | Pass | QA |
| T24 | white on destructive-active #680020 | pressed (new role) | 13.04 | 4.5 | Pass | new |
| T25 | white on status-received #305890 | badge label and icon | 7.18 | 4.5 | Pass | QA |
| T26 | white on status-being-made #883878 | badge | 7.28 | 4.5 | Pass | QA |
| T27 | white on status-ready #307028 | badge | 6.04 | 4.5 | Pass | QA |
| T28 | white on status-picked-up #685848 | badge | 6.82 | 4.5 | Pass | QA |
| T29 | white on status-cancelled #B00030 | badge | 7.26 | 4.5 | Pass | QA |
| T30 | action-primary #784018 on surface | secondary button label | 7.83 | 4.5 | Pass | QA |
| T31 | action-primary on bg-page | secondary button label on page | 7.28 | 4.5 | Pass | QA |
| T32 | action-primary on primary-subtle #F0D8B8 | secondary hover | 5.97 | 4.5 | Pass | QA |
| T33 | action-primary on surface-sunken | secondary on sunken | 6.77 | 4.5 | Pass | new |
| T34 | action-primary on info-subtle / success-subtle / error-subtle | secondary button on a banner | 6.66 / 7.06 / 6.53 | 4.5 | Pass | new |
| T35 | action-primary on warning-subtle (attention card) | "Got it" button | 6.76 | 4.5 | Pass | new |
| T36 | **text-link #086090 on surface** | inline link | 6.46 | 4.5 | Pass | new |
| T37 | text-link on bg-page | link on page | 6.00 | 4.5 | Pass | new |
| T38 | text-link on surface-sunken | link on sunken | 5.58 | 4.5 | Pass | new |
| T39 | **text-link on selected-bg #F0D8B8** (issue 6: was 4.35) | link on a selected row | **4.93** | 4.5 | **Pass** | new |
| T40 | text-link on info-subtle / success-subtle / error-subtle | link in a banner | 5.49 / 5.82 / 5.39 | 4.5 | Pass | new |
| T41 | text-link on warning-subtle | link on attention card | 5.58 | 4.5 | Pass | new |
| T42 | text-link on surface-disabled | link beside a blocked option | 4.80 | 4.5 | Pass | new |
| T43 | text-inverse #F8F0E0 on surface-inverse #281810 | toast, tablet bar | 15.08 | 4.5 | Pass | QA |
| T44 | info-text #305890 on info-subtle | info text | 5.80 | 4.5 | Pass | QA |
| T45 | info-text on surface / bg-page / surface-sunken | info text on card, page, sunken | 6.81 / 6.33 / 5.89 | 4.5 | Pass | new |
| T46 | success-text #307028 on success-subtle | success text | 5.17 | 4.5 | Pass | QA |
| T47 | success-text on surface / bg-page / surface-sunken | success text on card, page, sunken | 5.73 / 5.33 / 4.96 | 4.5 | Pass | QA, new |
| T48 | warning-text #804000 on warning-subtle | warning text | 6.49 | 4.5 | Pass | QA |
| T49 | warning-text on surface / bg-page / surface-sunken | warning text on card, page, sunken | 7.52 / 6.98 / 6.50 | 4.5 | Pass | new |
| T50 | error-text #B00030 on error-subtle | error text, Unavailable tag | 5.76 | 4.5 | Pass | QA |
| T51 | error-text on surface / bg-page / surface-sunken | error text on card, page, sunken | 6.90 / 6.41 / 5.96 | 4.5 | Pass | QA, new |
| T52 | neutral-text #685848 on neutral-subtle | neutral tag | 5.60 | 4.5 | Pass | QA |
| T53 | item-swapped-text #305890 on swapped-bg #E0E8F0 | "Swapped" tag | 5.80 | 4.5 | Pass | new role |
| T54 | item-refunded-text #685848 on refunded-bg #F0E8D8 | "Refunded" tag | 5.60 | 4.5 | Pass | new role |
| T55 | item-unavailable-text #B00030 on unavailable-bg #F8E0D8 | "Unavailable" tag | 5.76 | 4.5 | Pass | QA |
| T56 | text #281810 on brand-accent #E8A838 | text on an accent chip (board chrome only) | 8.21 | 4.5 | Pass | QA |
| T57 | text-disabled #887058 on surface-disabled #E0D8C8 | disabled labels | 3.29 | exempt (1.4.3 inactive component) | Exempt | QA (same as today's design: 3.80 exempt) |

### 7.2 UI parts, borders, rings, fills (3:1)

| # | Part and background | Used for | Ratio | Needs | Pass | Source |
| --- | --- | --- | ---: | ---: | --- | --- |
| U1 | border-control #887058 vs surface | input, stepper, option edge | 4.42 | 3 | Pass | QA |
| U2 | border-control vs bg-page | edge on page | 4.11 | 3 | Pass | QA |
| U3 | border-control vs surface-sunken | edge on sunken | 3.82 | 3 | Pass | QA |
| U4 | border-control vs selected-bg / warning-subtle / info-subtle | edge on tinted rows | 3.37 / 3.82 / 3.76 | 3 | Pass | new |
| U5 | focus #086090 vs surface / bg-page / sunken | focus ring | 6.46 / 6.00 / 5.58 | 3 | Pass | new |
| U6 | focus vs selected-bg (issue 6: was 4.35) | ring on a selected row | 4.93 | 3 | Pass | new |
| U7 | focus vs warning-subtle / info-subtle / success-subtle / error-subtle | ring on attention card and banners | 5.58 / 5.49 / 5.82 / 5.39 | 3 | Pass | new |
| U8 | focus vs surface-disabled | ring on a blocked option | 4.80 | 3 | Pass | new |
| U9 | focus-inverse #88C8E8 vs surface-inverse #281810 | ring on dark bar, toast | 9.34 | 3 | Pass | QA |
| U10 | action-primary #784018 vs bg-page / surface / selected-bg | button fill, secondary edge, selected border | 7.28 / 7.83 / 5.97 | 3 | Pass | QA |
| U11 | action-primary vs surface-sunken / warning-subtle | button on sunken, on attention card | 6.77 / 6.76 | 3 | Pass | new |
| U12 | selected-border #784018 vs selected-bg / surface | selected option edge | 5.97 / 7.83 | 3 | Pass | QA |
| U13 | attention-border #985000 (also warning-strong, flag-border, flag-icon) vs warning-subtle | card edge, flag icon | 4.94 | 3 | Pass | QA |
| U14 | amber-700 #985000 vs surface / bg-page / surface-sunken | edge and icon on card, page, sunken | 5.72 / 5.32 / 4.95 | 3 | Pass | QA, new |
| U15 | info-strong #305890 vs info-subtle | icon, banner edge | 5.80 | 3 | Pass | QA |
| U16 | success-strong #307028 vs success-subtle | icon, banner edge | 5.17 | 3 | Pass | QA |
| U17 | error-strong #B00030 vs error-subtle | icon, banner edge | 5.76 | 3 | Pass | QA |
| U18 | neutral-strong #685848 vs neutral-subtle | offline banner edge | 5.60 | 3 | Pass | new |
| U19 | status-received #305890 vs surface / bg-page / attention-bg / sunken | badge fill against its background | 6.81 / 6.33 / 5.89 / 5.89 | 3 | Pass | QA, new |
| U20 | status-being-made #883878 vs surface / bg-page / attention-bg / sunken | | 6.91 / 6.42 / 5.97 / 5.97 | 3 | Pass | QA, new |
| U21 | status-ready #307028 vs surface / bg-page / attention-bg / sunken | | 5.73 / 5.33 / 4.95 / 4.96 | 3 | Pass | QA, new |
| U22 | status-ready vs success-subtle | Ready badge inside the success banner | 5.17 | 3 | Pass | new |
| U23 | status-picked-up #685848 vs surface / bg-page / attention-bg / sunken | | 6.47 / 6.02 / 5.59 / 5.60 | 3 | Pass | QA, new |
| U24 | status-cancelled #B00030 vs surface / bg-page / attention-bg / sunken | | 6.90 / 6.41 / 5.96 / 5.96 | 3 | Pass | QA, new |
| U25 | countdown-fill #784018 vs countdown-track #E8D8C0 | countdown bar (decorative; time also shown as text) | 5.89 | 3 | Pass | new role |
| U26 | countdown-fill-low #985000 vs countdown-track | final stretch | 4.31 | 3 | Pass | new role |
| U27 | brand-accent #E8A838 vs surface-inverse #281810 | accent line in the icon and logo on dark | 8.21 | 3 | Pass | QA |

### 7.3 Not relied on (stated so nobody relies on them)

| Pair | Ratio | Why it is fine |
| --- | ---: | --- |
| brand-accent vs surface | 1.97 | decoration only, never text, a control edge, or meaning (logotypes are exempt from 1.4.3) |
| brand-accent vs bg-page | 1.83 | same |
| border-subtle / countdown-track #E8D8C0 vs surface | 1.32 | decorative dividers and card edges only; never the only edge of a control; the countdown time is also text |
| text-disabled vs surface-disabled | 3.29 | exempt disabled text, never used for text a person must read |
| scrim, shadows | n/a | decorative; no text sits on them |

### 7.4 Result and the thinnest margins

**0 failing pairs.** Closest text pairs: text-muted on surface-disabled 4.81 (+0.31), text-link on surface-disabled 4.80 (+0.30), text-muted on selected-bg 4.94 (+0.44), text-link on selected-bg 4.93 (+0.43), success-text on surface-sunken 4.96 (+0.46). Closest UI-part pair: countdown-fill-low on the track 4.31 (+1.31 over 3). Large-text relaxations are not used anywhere; Title (600) is treated as normal text.

**Link rule (issue 6 decision):** links use the deeper blue **#086090** and are **always underlined** (link vs body text is 2.51:1, below the 3:1 needed to tell a link from body text without an underline, WCAG 1.4.1). With #086090 a link passes on every surface, tint and selected row (lowest 4.80), so **no "never on selected rows" placement rule is needed**. DS may still choose to keep one as a belt-and-braces rule; it is no longer required for AA.

**Usage rule for success text (QA finding, 2026-12-14):** `--color-success-text` (#307028) is 4.38 on `--color-selected-bg` and 4.27 on `--color-surface-disabled`, both below 4.5. Do not place success text on those two surfaces. It passes on surface, bg-page, surface-sunken and success-subtle (sections 7.1, T46 and T47). No such placement exists in the current screens; the rule keeps it that way.

## 8. What stays unchanged

All role names; spacing, sizes, targets, layout, breakpoints, motion and timing tokens; border widths; focus ring width and offset; type sizes, weights and line heights; component anatomy and states; the Lucide icon set; the five status keys, labels and icons; `--radius-pill`.

## 9. Open items (also in `docs/reviews/level-brew-brand/05-ui-direction-a-final.md`)

1. Fraunces `tnum` check, then fallback F1 or not (section 5.2). Owner: Build or DS, 5 minutes.
2. Outline "Brew" for logo files (section 6). Owner: UI, when font files are in the repo.
3. QA to re-run contrast by script on the JSON.
4. DS decides palette names and the exact README wording of the link rule.
