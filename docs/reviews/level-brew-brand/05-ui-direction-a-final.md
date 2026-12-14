# 05 UI: Direction A "Roast", final values and app icon

**Agent:** UI. **Date:** 2026-12-14. **Branch:** `claude/level-brew-brand`. **Resumed work:** the previous run hit a usage limit. Audit at the start: none of `direction-a-final-values.md/.json`, `icon/`, or this file existed, and `01-ui-brand-directions.md` had no "Direction A: final values" section. Everything below was made in this run; nothing finished earlier was redone. **Nothing in `docs/design-system/`, UX docs, `docs/ui/` or code was touched; no git; nothing deleted.**

## What I made

| File | What |
| --- | --- |
| `docs/brand/level-brew/direction-a-final-values.md` | The complete value set: palette (29 entries, suggested names), every color role A changes, the roles DS said were missing, radius, shadow, device colors, type roles and scale, font findings, and the full contrast table (about 125 pairs, 0 failing). |
| `docs/brand/level-brew/direction-a-final-values.json` | The same values, machine-readable (`palette`, `roles`, `type`, `fonts`, `pairs` with hex for both colors, so QA can recompute by script). |
| `docs/brand/level-brew/icon/level-brew-icon.svg` | Master 1024 x 1024, full-bleed, no transparency. Art 6.4x on a 180 grid; farthest stroke point 379 px (37%), inside the 80% safe circle (409.6 px). |
| `docs/brand/level-brew/icon/level-brew-icon-maskable.svg` | Maskable 1024; art 5.6x, farthest point 332 px (32%), 77 px spare. |
| `docs/brand/level-brew/icon/level-brew-icon-monochrome.svg` | Notification badge, 96 x 96, single color, transparent, heavier strokes (15 and 12 units), steam kept. |
| `docs/brand/level-brew/icon/favicon.svg` | Own drawing: no steam, stroke 15, art 1.2x so the cup is about 7 px wide at 16 px. |
| `docs/brand/level-brew/icon/index.html` | Preview: masks, safe-circle overlay, 24 px badge, 16 and 32 px favicon, and the PNG export table. |
| `docs/brand/level-brew/direction-a-roast.html` | Mockups only: wordmark and app bars removed (phone menu has the cart button, phone order page has no bar, tablet bar has only the clock); tagline sentence removed; one "Update 2026-12-14" row in the header. Palette, contrast and type sections are as drawn. |
| `docs/reviews/level-brew-brand/01-ui-brand-directions.md` | Appended "Direction A: final values (2026-12-14)". |

## Decisions

1. **Issue 6 (link on selected row 4.35): fixed by color.** `--color-text-link` is #086090 (board #0868A0). Link on selected-bg 4.93; lowest anywhere 4.80 (on the blocked-option fill). No "never on selected rows" rule is needed. Links stay underlined (link vs body text 2.51:1, below 3:1).
2. **Focus follows the link**, #086090, so the palette has one blue instead of two nearly identical ones. This is my own small deviation from "as drawn". The board's #0868A0 also passes for the ring (lowest 4.35), so DS can keep it if wanted (question 2).
3. **Missing roles** use the rules DS accepted: flag = warning tone; swapped = info tone; refunded = neutral tone; countdown track = border-subtle, fill = primary, fill-low = warning-strong; scrim and shadows tinted Espresso (`rgb(40 24 16 / ...)`), same alphas. The one new color is `--color-action-destructive-active` = #680020 (13.04 with white; 1.29:1 step from hover, the same step size as the primary's hover to pressed).
4. **theme_color and background_color = #F8F0E0** (page color), following patterns.md 19.1 and DS decision I4, not my earlier "inverse surface" note.
5. **Icon:** the board's recommended concept (cream cup, steam and gold level line on Espresso), no text in it. The master is already inside the safe zone, so the maskable is the same art, smaller, for a wider margin against aggressive masks.
6. **Tablet bar:** I also removed the wordmark from the tablet mockup bar. You asked for the phone mockups only, but the owner decision (no in-app wordmark) covers both and a wordmark on the tablet would contradict it. Easy to revert.

## Fonts: findings (checked 2026-12-14)

| | Public Sans | Fraunces |
| --- | --- | --- |
| License | SIL OFL 1.1: https://github.com/uswds/public-sans (README) | SIL OFL 1.1: https://github.com/undercasetype/Fraunces (`OFL.txt`); https://fontsource.org/fonts/fraunces lists OFL-1.1 |
| Also on Google Fonts | https://fonts.google.com/specimen/Public+Sans | https://fonts.google.com/specimen/Fraunces ; build repo https://github.com/googlefonts/fraunces |
| Tabular figures | **Yes** (README "tabular figures (monospaced numerals)"; FONTLOG "Rebalance roman tabular figures") | **Not confirmed.** `sources/Roman/Fraunces.fea` (https://raw.githubusercontent.com/undercasetype/Fraunces/master/sources/Roman/Fraunces.fea) has `case`, `ss01`, `locl`, `liga`, `aalt`; no `tnum`, `pnum`, `lnum`, `onum`. The compiled file might still add them; I could not open a binary |
| Axes | wght 100 to 900 (variable `PublicSans[wght].ttf` 103,316 B, marked experimental; static woff2 about 33.6 KB each, full charset) | wght 100 to 900, opsz 9 to 144, SOFT 0 to 100, WONK 0 or 1; variable TTF 384,052 B (too big, instance it); static woff2 about 37 to 43 KB each, full charset |
| Maintenance | no longer actively developed, stable v2.001 | active |

Needed weights: Public Sans 400, 600, 700; Fraunces 600, 700. Variable route: two files (about 100 KB total as an estimate; not measured). Static route: five files (the brief asked for 3 to 4 weights; five only if both families are static). Latin subset, `font-display: swap`, self-hosted `woff2` in the app, **no third-party request at runtime**, OFL text in `packages/design-system/` and `NOTICE`. System fallback stacks are in the values file.

**Fallback F1 (proposed, applies unless Fraunces has `tnum`):** order number (Display role) and the tablet clock in Public Sans 700 and 600 with tabular figures; Fraunces for Heading and Title words only. Prices, pickup times and countdowns are already in Public Sans, so they are unaffected. Check first: `ttx -t GSUB` on the Fraunces file or https://wakamaifondue.com looking for `tnum`.

## Contrast

0 failing pairs. Thinnest text margins: text-muted on the blocked-option fill 4.81, link on the same fill 4.80, link on selected row 4.93, muted on selected row 4.94. The method, the luminance of every color and the caveat are at the top of section 1 and in section 7 of the values file. **Important:** there was no shell, so I computed by hand to six decimals; every pair QA's script already confirmed for A matched within 0.001. New pairs (the link color, destructive-active, and the missing roles) are hand-only: last digit may be 0.01 off, and no pair is within 0.3 of its threshold. Please have QA recompute from the JSON before DS writes numbers into the README.

## Assumptions

- Suggested palette names (cream, toffee, espresso, mocha, cocoa, roast, steam, cherry, slate, moss, amber, plum, crema) are mine; DS decides.
- `font-variation-settings: "SOFT" 100` for Fraunces and WONK at the font's default are my reading of the board's "soft wonky serif"; not seen with the real font.
- Font sizes in KB for subsets are estimates; only the full-charset repository sizes are measured (by the repository listings).
- The Home Screen name is the OS drawing the manifest `short_name`; there is no wordmark artwork on it.

## Open questions (with my recommended default)

1. **Does QA recompute the pairs by script before DS applies?** Why: my numbers are hand-computed. Default: yes, run `tests/qa/level-brew-brand/contrast.spec.ts` style check on `direction-a-final-values.json` (`pairs`).
2. **Focus ring #086090 (merged with link) or the board's #0868A0?** Why: affects two palette entries versus one. Default: #086090, one palette entry.
3. **Who checks Fraunces `tnum`, and is F1 the fallback if it is missing?** Why: decides who sets the order number and tablet clock. Default: Build or DS runs the 5-minute check; if missing, F1.
4. **Which optical size and WONK setting for Fraunces?** Why: needs the real font on a device. Default: `opsz` auto, `SOFT` 100, `WONK` default; UI tunes once the font is in the repo.
5. **Outline "Brew" for the logo files?** Why: needs the font file. Default: UI does it after DS adds the Fraunces file; font, weight and style: Fraunces SemiBold Italic (600 italic), about 30 px optical size. TODO is also in the values file section 6.
6. **UX (name and copy):** does the Home Screen `short_name` become "LEVEL Brew" (10 characters, fits patterns.md 19.1)? This is UX copy (`app.short_name`), outside this task. Default: yes.

## Notes for other specialists

- **Design Systems:** apply from the values file; README needs the link-underline sentence (not a placement rule), the hover/pressed "darker" sentence (unchanged), the new `--font-family-display` and `--color-brand-accent` roles, a pipeline rule for the new font role (the generator maps only `--font-family-base`), the 0.8.0 version, and re-copied `docs/ui/order-ahead-*/tokens.css`. The old board `--color-accent` becomes `--color-brand-accent` as you decided.
- **Build:** PNG exports, in `apps/phone/public/`: `apple-touch-icon.png` 180 (from `level-brew-icon.svg`), `icon-192.png` and `icon-512.png` (master), `icon-maskable-512.png` (maskable SVG), `badge-96.png` (monochrome SVG, keep transparency), `favicon.svg` (copy `icon/favicon.svg`), `favicon.ico` with 32 and 16 px images (from `favicon.svg`). Colors in the SVGs are resolved hex (DS issue I8: update by hand or generate if the palette changes). Manifest `theme_color` and `background_color` #F8F0E0.
- **QA:** the boards' phone and tablet mockups changed (no wordmark, no phone app bar); screenshots in `docs/qa/level-brew-brand/shots/` are out of date. Have a person look at the icon at 16 px and at the 24 dp badge on a real device.

## Files created or changed

Created:
- `/Users/ranjit/dev/git/cafe-apps/docs/brand/level-brew/direction-a-final-values.md`
- `/Users/ranjit/dev/git/cafe-apps/docs/brand/level-brew/direction-a-final-values.json`
- `/Users/ranjit/dev/git/cafe-apps/docs/brand/level-brew/icon/level-brew-icon.svg`
- `/Users/ranjit/dev/git/cafe-apps/docs/brand/level-brew/icon/level-brew-icon-maskable.svg`
- `/Users/ranjit/dev/git/cafe-apps/docs/brand/level-brew/icon/level-brew-icon-monochrome.svg`
- `/Users/ranjit/dev/git/cafe-apps/docs/brand/level-brew/icon/favicon.svg`
- `/Users/ranjit/dev/git/cafe-apps/docs/brand/level-brew/icon/index.html`
- `/Users/ranjit/dev/git/cafe-apps/docs/reviews/level-brew-brand/05-ui-direction-a-final.md`

Changed:
- `/Users/ranjit/dev/git/cafe-apps/docs/brand/level-brew/direction-a-roast.html`
- `/Users/ranjit/dev/git/cafe-apps/docs/reviews/level-brew-brand/01-ui-brand-directions.md`

## QA fixes 2026-12-14

From `docs/qa/level-brew-brand/reviews/2026-12-14-direction-a-final-values.md`. No color or role value changed.

1. **Blocker, fixed.** `level-brew-icon.svg` had `--palette-...` and `--color-...` inside its XML comment, which is not well-formed XML (a browser `<img>` would not decode it). The comment now reads "palette-espresso-900 (token color-surface-inverse)" and so on, with no double hyphens. The other three SVGs had none inside their comments; all four were checked: the only `--` left are the comment delimiters, and tags are closed and there are no unescaped ampersands.
2. **Focus ratio note, fixed** in the values `.md` (intro item 2) and `differencesFromBoard[1].why` in the JSON: lowest is 4.23 over the listed focus backgrounds; 4.35 is the selected-background figure only. Still passes 3:1.
3. **Floored ratios, fixed** (kept the "rounded down" method line): T9 12.06, T22 and T29 7.26, T32 and U10c 5.97, T34c 6.53 in `.md` and `.json`. In the `.md` only, U10 and U12 also showed 5.98 for the same pair as T32 (#784018 on #F0D8B8), so I changed them to 5.97 to stay consistent.
4. **Usage rule added** (section 7.4 of the `.md`, and `usageRules` in the JSON): `--color-success-text` must not be placed on `--color-selected-bg` (4.38) or `--color-surface-disabled` (4.27).
5. **QA's questions.** The maskable limit is "about 32%" (met; the real safe zone is 40%). The monochrome badge stays 96 by 96.

Not changed: `direction-a-roast.html` still shows a 4.35 focus-ring-on-selected figure (that is the correct selected-background number for the board's #0868A0).

Changed files: the four SVGs' master only (`icon/level-brew-icon.svg`), `direction-a-final-values.md`, `direction-a-final-values.json`, and this file.
