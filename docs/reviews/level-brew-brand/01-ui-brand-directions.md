# 01 UI: LEVEL Brew brand directions

**Agent:** UI specialist. **Branch:** `claude/level-brew-brand`. **Design system followed:** 0.7.0 (2026-12-10), `tokens.css` 0.3.1. **Status:** three boards done; nothing applied to the apps or the design system.

## What I made

Open `docs/brand/level-brew/index.html` first (overview, comparison, recommendation, links to the three boards).

| Direction | File |
| --- | --- |
| A. Roast (warm, craft) | `docs/brand/level-brew/direction-a-roast.html` |
| B. Graphite (modern, clean) | `docs/brand/level-brew/direction-b-graphite.html` |
| C. Sunshine (bright, energetic) | `docs/brand/level-brew/direction-c-sunshine.html` |
| Shared styles | `docs/brand/level-brew/brand.css` |

Each board has: three logo concepts as inline SVG (full color, one color, reversed, plus a minimum-size render and note), app icon at 180 x 180 (plus rounded-mask view) and favicon at 32 and 16, a named palette with the role each color fills, computed contrast tables (text, UI parts, and the five status fills), a type pairing with licenses and fallback stacks, a 390 px phone mockup (menu card, unavailable tag, cart "Pay and place order", order page "Ready"), a 1194 x 834 tablet mockup (order cards with "Start making", "Mark ready", "Mark picked up", "Got it", a "Back online." banner and a "Check this order" card), sample voice, and dos and don'ts. Everything is offline: no scripts, no network, no external fonts or images. Mockups use only the role variables defined at the top of each board (non-brand tokens are copied unchanged from `tokens.css` into `brand.css`).

## Recommendation

**B. Graphite**, with four tweaks (warm the Fog page slightly; soften corners a step; Volt on dark surfaces and the icon only; optionally borrow A's italic "Brew"). Reasons: "LEVEL" is literally a flat line and B turns that into the identity; most contrast headroom for the tablet used at arm's length; cheapest to produce and print (straight strokes, one ink plus one spot color); stands out from warm-brown cafes. A is the runner-up if the owner wants warmth over precision; C only if playful and high-energy is the goal. Full comparison table is on the index page.

## Mapping to design-system roles

Every proposed color fills an existing role in `tokens.css`; role names are unchanged. Each board's `:root` lists the roles with values. Palette sharing is deliberate (for example Ink is text, inverse surface and primary action in B; the Ready status color is also `--color-success-*`).

## Contrast (hand-computed: please re-run by script)

I had no shell, so the ratios were calculated by hand with the WCAG 2.x formula (sRGB linearization, luminance to five decimals, ratio truncated to two decimals, never rounded up). Every pair on every board passes AA with margin (lowest text pair: A 4.81, B 4.97, C 4.89; lowest UI pair 3.70). Because they were done by hand, a scripted re-check is recommended before any value goes into `tokens.css`; I kept margins of at least 0.3 above each threshold so a small slip would not flip a result. The same figures are shown in each board's tables. Status colors are always label plus icon (inbox, coffee, bell-ring, circle-check, circle-x, the existing Lucide set), and each board shows the chips again in grayscale.

Pairs deliberately **not** relied on (and marked in the boards): the accent colors (Crema gold 1.97, Volt 1.31, Sunshine 1.54, Coral 3.10 on white), decorative `border-subtle`, and the control-border color used as text.

## Proposed addition (for Design Systems)

| Proposed | What | Why existing parts don't fit | Boards |
| --- | --- | --- | --- |
| `--color-accent` | A brand accent fill (A Crema gold `#E8A838`, B Volt `#C8F038`, C Sunshine `#FFC830`). Decorative: logo, app icon, chips; text on it uses `--color-text`. Never the only carrier of meaning. | No role for a non-action, non-status brand color. `--color-action-primary-subtle` and the tones are semantic. | A, B, C |
| `--color-accent-2` | Second decorative accent (C only: Coral `#F86048`). Logo and marketing only. | Same as above. Only needed if C is chosen. | C |
| `--font-family-display` | A second font role for Display, Heading and Title (A Fraunces, B Space Grotesk, C Fredoka); body, label and caption stay on `--font-family-base`. | The system has one font role. Not needed if the owner picks a single family (cheapest: B with Inter only). | A, B, C |
| Primary hover and pressed lighten (B only) | `--color-action-primary-hover` and `-active` get lighter than the base because the base is near-black. | A rule, not a token. `components.md` assumes darker on hover and press. | B |
| Radius values | New values for existing `--radius-sm/md/lg` (A 6/12/20, B 3/6/10, C 8/14/24 px). | Role names exist; only values change. | A, B, C |
| Decide where the logo, app icon, favicon, manifest `theme_color` and notification icon live | The icon spec in `patterns.md` §19 is a placeholder (Lucide `coffee`) until the rebrand. | New artwork files, not tokens. | A, B, C |

No existing role failed to map: the tones, the five status roles, attention, focus (including `-inverse`), selected, item states and the countdown roles can all take brand values. I did not draw the countdown, flag or "refunded" roles; they follow the tone values (flag = warning, refunded = neutral) in the same way.

## Key visual decisions

- LEVEL is drawn from straight strokes in all nine logo concepts (no font dependency); only "Brew" is live text, so final artwork must outline the chosen font.
- Each direction has a different shape language: A soft and rounded with a serif, B square and sharp with a grotesque, C chunky and rounded with a bouncy "step up" wink.
- Status colors differ in hue, but never rely on it: all five chips keep icon and text label, and each board shows a grayscale row.

## Assumptions

1. Sample copy (voice lines, menu names, prices, "7:45 AM", names "Maya", "Priya" and so on) is invented for the preview. Button and status words come from the glossary. The UX copy for the Ready push, closed message and empty state is not replaced by my samples.
2. The tablet button for Being made to Ready is the glossary's "Mark ready", not just "Ready" as in the brief.
3. Opening hour "7:00 AM" in the closed message is a placeholder.
4. Light theme only, as in the design system.
5. Fonts are all SIL OFL (Fraunces, Public Sans, Space Grotesk, Inter, Fredoka, Nunito) but I did not verify the license files, tabular-figure support (needed for prices, times, order numbers; least certain for Fredoka and Nunito) or the final file size. Pages render the system fallback stack.
6. Lucide icons are copied from memory of the ISC-licensed set (inbox, coffee, bell-ring, circle-check, circle-x, info, eye, ban, bag); compare with the pinned Lucide version before reuse.

## Open questions (with my recommended default)

1. **Which direction, or which mix?** Default: B with the four tweaks.
2. **Is "Brew" in title case in the wordmark?** The brief says "LEVEL Brew"; I kept "Brew" in title case. Default: yes.
3. **Does the owner want the app to be warmer than B's cool neutral?** Default: warm the Fog page and soften corners (tweaks a and b).
4. **One font family or two?** Default: B with Inter only for v1 (no extra font to ship), add Space Grotesk later if wanted.
5. **UX: new copy needed?** The app name appears in `app.name` and `app.short_name` (the 0.4.0 copy check). Route to UX. Also confirm the tagline ideas ("Brewed steady.", "Raise the standard.", "Level up your morning.") are wanted at all.

## For other specialists

- **Design Systems:** after the owner picks, update `--palette-*` values and re-run the contrast table by script (tokens.css and README "Color" table), add the proposed roles, and update patterns.md §19 (icon, manifest, favicon, notification) and the tablet order sounds placeholder if a brand sound is wanted. Re-copy `tokens.css` into `docs/ui/` previews (README rule 5).
- **Build:** nothing yet. When chosen, the icon art in each board is a plain SVG (full-bleed 180 x 180) ready to export to PNG sizes; the 16 and 32 px favicon is its own drawing in A and C. Manifest `theme_color` and `background_color` should be the chosen board's inverse surface and page colors.
- **UX:** shortened or alternative copy is not needed for layout (nothing was cut), but voice lines are samples, not replacements.
- **Print note (not a design-system matter):** B's wordmark and tile are square stroke shapes that vinyl-cut well; A's stamp and C's sticker need a fill.

## Files created

- `/Users/ranjit/dev/git/cafe-apps/docs/brand/level-brew/index.html`
- `/Users/ranjit/dev/git/cafe-apps/docs/brand/level-brew/direction-a-roast.html`
- `/Users/ranjit/dev/git/cafe-apps/docs/brand/level-brew/direction-b-graphite.html`
- `/Users/ranjit/dev/git/cafe-apps/docs/brand/level-brew/direction-c-sunshine.html`
- `/Users/ranjit/dev/git/cafe-apps/docs/brand/level-brew/brand.css`
- `/Users/ranjit/dev/git/cafe-apps/docs/reviews/level-brew-brand/01-ui-brand-directions.md`

## QA fixes 2026-12-12

Source: `docs/qa/level-brew-brand/reviews/2026-12-12-brand-boards.md`. No palette values, role names, copy or logo/icon art changed. QA issue 6 (A link on selected row) is not touched: it is for Design Systems if A is chosen.

| QA # | Fix | Selectors / values changed |
| --- | --- | --- |
| 1 Ready badge icon invisible | Banner icon colour now applies only to the banner's own direct icon, so the badge icon keeps `currentColor` (white, `--color-text-on-fill`). Also removes the stray 2 px top margin the rule gave the badge icon. Checked every other chip: badges, `.tag-unavailable`, `.tag-check` and the tablet order badges are not inside a banner, so no other clash. | `brand.css`: `.device .banner .ic` to `.device .banner > .ic`; `.device .banner-success .ic` to `.device .banner-success > .ic` |
| 2 Tablet clipped (A, C) | Tighter order cards on the tablet mockup; badges never wrap. Frame stays 1194 x 834. | `brand.css`: `.device .badge` adds `white-space: nowrap`; `.device .o-card .top` adds `flex-wrap: nowrap`, gap `--space-3` to `--space-2`; new `.device .o-card { padding: var(--space-4) }` (was 24 px card padding on tablet); new `.device .o-card .top .t-display { font-size: var(--type-heading-size); white-space: nowrap }` (order numbers 28 px, was 40 px); new `.device .t-main { gap: var(--space-3) }` and `.device .col-stack { gap: var(--space-3) }` (were `--space-4`). Estimated saving in the tallest column: about 60 to 70 px against the 29 px needed. These apply to all three boards (B only gets tighter). |
| 3 Printed numbers | Warning vs Paper 5.72 to 6.03 on B and C. Also Cobalt on Paper 7.45 to 7.46 on B (two rows: text row and focus-ring row), the one other number QA noted as 0.01 low. A unchanged (its 5.72 is right). | `direction-b-graphite.html`, `direction-c-sunshine.html` contrast tables |
| 4 `<main>` | One `<main>` after the crumbs, wrapping header and all sections and the back link, on all four pages. | all four HTML files |
| 5 320 px sideways scroll | Phone frames (two 390 px) are wrapped in a focusable scroll region like the tablet (`div.scroll-x`, `role="region"`, label "Phone mockups, scroll sideways on small screens"). The index 17 px cause was `.grid-3 { minmax(300px, 1fr) }`: 300 px plus 37 px of page and panel padding is 337 px. Grids now use `minmax(min(Npx, 100%), 1fr)`. | `brand.css`: `.grid-3`, `.grid-2`, `.voice`, `.dd`; the three direction files (wrapper only) |
| 7 (QA's 7th row, "Ready badge stretches") | Badge keeps its own width. | `brand.css`: new `.device .banner .banner-body > .badge { justify-self: start }` |

Not verified (no browser here; QA please re-run `boards.spec.ts` and `contrast.spec.ts`):
- Tablet `scrollHeight <= clientHeight` on A and C, and that "Order 41" and "Being made" sit on one line. This is from arithmetic on the fallback fonts, not a measurement; with the real fonts it may differ.
- Nothing sideways at 320 px on all four pages (the 109 px is consistent with the phone frame plus 37 px padding, and the 17 px with the grid minimum, so these are the expected causes).
- The Ready badge icon at 3:1 or better (it is now the badge text colour on the badge fill, the same pair as the label).
- Screenshots in `docs/qa/level-brew-brand/shots/` are of the old version.

## Direction A: final values (2026-12-14)

The owner chose Direction A "Roast" as drawn. Full report: `docs/reviews/level-brew-brand/05-ui-direction-a-final.md`.

- **Values:** `docs/brand/level-brew/direction-a-final-values.md` and `.json`: 29 palette entries (suggested names), every color role A changes (including the roles the board did not draw: countdown, flag, swapped, refunded, destructive-active, scrim), radius 6 / 12 / 20, type roles and scale (unchanged sizes), shadow tint, `theme_color` and `background_color` (#F8F0E0), and about 125 contrast pairs. **0 failing pairs.**
- **Issue 6 (link on the selected row, 4.35) fixed by color, not by rule:** `--color-text-link` is now #086090 (4.93 on the selected row; lowest anywhere 4.80). Links stay underlined (link vs body text is 2.51:1). `--color-focus` follows to #086090 (one blue instead of two).
- **Fonts:** both SIL OFL 1.1. Public Sans has tabular figures (confirmed). Fraunces tabular figures are **not confirmed** (the source feature file has no `tnum`); fallback F1 proposed: set the order number and clock in Public Sans. Delivery: self-hosted `woff2`, no runtime third-party request.
- **App icon:** `docs/brand/level-brew/icon/`: master 1024 SVG, maskable, monochrome badge, favicon, and a preview page with the PNG export list.
- **Board mockups:** the wordmark and app bars are removed from the phone and tablet mockups in `direction-a-roast.html` (owner: wordmark only on the icon and Home Screen); the voice section no longer carries a tagline.
- **Still open:** Fraunces `tnum` check; outlining "Brew" in the logo files (Fraunces SemiBold Italic 600); QA to re-run the contrast pairs by script (hand-computed here, no shell).

## QA fixes 2026-12-14

QA issue 4: `docs/brand/level-brew/direction-a-roast.html` still drew link and focus as #0868A0 (4.35 on the selected row). Now `--color-text-link` and `--color-focus` are #086090 (matches the shipped 0.8.0 value), in the `:root`, the Link swatch, and the board's notes. Figures recomputed by hand (truncated): inline links 6.45 on Steamed milk / 6.00 on Oat; focus ring 6.00 / 6.45 / 5.58 on Oat / Steamed milk / Parchment; on Toffee tint / warning tint 4.93 / 5.58. The rest of the board is unchanged. Hand-computed: QA's `contrast.spec.ts` should confirm.
