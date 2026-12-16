# QA review: LEVEL Brew brand boards (index + directions A, B, C)

Date: 2026-12-12. Reviewer: QA. Branch `claude/level-brew-brand`.

## 1. Verdict

**Pass with fixes.** All four pages open offline in a browser with no network, no console errors, working SVG logos and icons, a clean axe WCAG 2.2 AA scan and visible focus. The scripted contrast recompute agrees with UI's hand numbers to within 0.01 on all but one row. Three real defects remain, none of them stopping a reader from using the boards: the "Ready" status icon is invisible on all three boards (1.00:1), the tablet mockup is clipped by 29 px on boards A and C, and one printed ratio (5.72) is wrong on B and C.

## 2. What was reviewed

- `docs/brand/level-brew/index.html`, `direction-a-roast.html`, `direction-b-graphite.html`, `direction-c-sunshine.html`, `brand.css`
- UI report `docs/reviews/level-brew-brand/01-ui-brand-directions.md` (its claims: offline and self-contained, 390 px phone and 1194 x 834 tablet mockups, logos and app icon, "every row passes" AA)
- Against: WCAG 2.2 AA (1.3.1, 1.4.3, 1.4.10, 1.4.11, 2.4.1, 2.4.7, 2.5.8), the design system's 44 px target rule (`docs/design-system/README.md`), and the board header text. There is no UX doc or project brief for the rebrand, so "Done means" is the task brief from the Chief of Staff.
- Opened with `file://` in Chromium (Playwright), 1280 px wide. Fonts are not loaded: the fallback stack renders on every board.

## 3. Checks run

- Command: `npm --prefix tests/qa run qa -- level-brew-brand`
- Final run: `docs/qa/level-brew-brand/runs/2026-12-12_173807/summary.md`. **32 passed, 13 failed** (45 checks). Every failure is a finding below, not a broken check.
- Earlier runs `2026-12-12_173604`, `_173659`, `_173709`, `_173728` are my development runs. I fixed my own check bugs in them (a stylesheet check that cannot work on `file://`, a `.page` selector, and a parser that dropped the first colour in a row). I added an icon-contrast check before the last run. They are kept as the record. `_173709` has no summary because I ran it with a different reporter.
- Specs added in `tests/qa/level-brew-brand/`: `boards.spec.ts`, `contrast.spec.ts`, `helpers.ts` (own `file://` helper, because `designUrl` only maps `docs/ui/<feature>/`). Nothing changed in `tests/qa/lib/`. No spec removed.
- Evidence written outside the run folder:
  - Contrast tables: `docs/qa/level-brew-brand/contrast/{a,b,c}-contrast.md` (and `.json`). These hold every printed number, the role audit, every text style sampled, the focus ring and the icons.
  - Screenshots: `docs/qa/level-brew-brand/shots/` (JPEG): `{index,a,b,c}-fullpage.jpg`, `{a,b,c}-mock-phone-1-menu.jpg`, `-mock-phone-2-order.jpg`, `-mock-tablet-counter.jpg`, `{a,b,c}-logo-{1..3}-{full,one,rev}.jpg`, `{a,b,c}-icon-{1..5}.jpg`. I did not measure the folder size; the images are JPEG at quality 55 to 85, so it should be well under 6 MB.

### What the checks cover, per page

| Check | Index | A | B | C |
| --- | --- | --- | --- | --- |
| No network, no console or page errors, only files from the brand folder, `brand.css` applied | pass | pass | pass | pass |
| No horizontal overflow at 1280 px | pass | pass | pass | pass |
| axe WCAG 2.2 A/AA scan (board chrome included) | pass | pass | pass | pass |
| Target size 24 px and 44 px | pass | pass | pass | pass |
| Tab order shows a visible focus ring on every stop | pass | pass | pass | pass |
| One `h1`, no skipped heading levels, `lang`, `title` | pass | pass | pass | pass |
| One `<main>` landmark | FAIL | FAIL | FAIL | FAIL (issue 4) |
| Reflow at 320 px | FAIL (17 px) | FAIL (109 px) | FAIL (109 px) | FAIL (109 px) (issue 5) |
| Phone frames 390 px wide (2), tablet frame 1194 x 834 | n/a | pass width; content clipped (issue 2) | pass | pass width; content clipped (issue 2) |
| 9 logos and 5 icon figures render (non-zero size, `<use>` has a bounding box, no dangling ids) | n/a | pass | pass | pass |
| Logos and icons have accessible names | n/a | pass | pass | pass |
| Index links the three boards, targets exist, each board links back, clicking works | pass | | | |

## 4. Requirements check (task brief)

| Requirement | Status |
| --- | --- |
| Boards open offline, self-contained, no external requests | Met (no network requests on any page) |
| Mockup frames are 390 px (phone) and 1194 x 834 (tablet) | Met for width and height on all three. Content is clipped inside the tablet frame on A and C (issue 2) |
| SVG logos and icons render | Met (all 9 logos and 5 icons per board render; screenshots saved) |
| WCAG 2.2 AA, "every text and UI pair passes" (index header, board contrast intro) | Partly met. All text pairs pass. One icon pair is 1.00:1 (issue 1). One link-on-selected-row pair is 4.35 (issue 6). |
| Contrast numbers printed on the boards are correct | Partly met. 198 of 199 numbers within 0.02 (issue 3) |
| Status always shown with icon and label, not colour alone | Partly met. Label is always there. The Ready icon in the banner is invisible (issue 1) |
| Screenshots of the boards for the owner | Met |

## 5. Issues

| # | Severity | What's wrong | Where | Breaks | Owner | Fixed means |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Major | The icon inside the **Ready** status badge in the Order page phone mockup is invisible: the rule for banner icons also colours it with the same green as the badge fill (computed 1.00:1 on A `#307028`, B `#087840`, C `#107838`). The badge shows only the label, so "icon and label, not colour alone" is not true here. Seen in `shots/{a,b,c}-mock-phone-2-order.jpg`. | `docs/brand/level-brew/brand.css` line 165 `.device .banner .ic { ... color: var(--color-info-strong) }` and line 167 `.device .banner-success .ic { color: var(--color-success-strong) }` hit the badge's `svg.ic` (it sits inside the banner). Markup: each board's second phone frame, `.banner-success > .banner-body > span.badge.st-ready`. Evidence: `contrast/{a,b,c}-contrast.md` section 5 | WCAG 1.4.11, 1.4.1; board claim "Status colors are always paired with an icon and a label" | UI | The badge icon is white (the badge's `color`) in all three boards, for example by scoping the banner icon rule to a direct child (`.banner > .ic`). Section 5 of the contrast tables shows no icon under 3:1. |
| 2 | Major | The 1194 x 834 tablet mockup is clipped on A and C: content is 863 px tall, so the bottom 29 px of the "Order 43" attention card (button padding and card edge) is cut off by `overflow:hidden`. "Order 41" wraps to two lines and the "Being made" badge wraps to two lines on A and C (with fallback fonts). B fits. | `direction-a-roast.html` and `direction-c-sunshine.html`, section "6. Mockups", tablet `div.device.device-tablet` (inline `style="width:1194px;height:834px;overflow:hidden"`). Frame check: run `_173807`, "phone frames are 390 px wide, the tablet frame is 1194 x 834..." (scrollHeight 863 vs 834). Picture: `shots/a-mock-tablet-counter.jpg`, `shots/c-mock-tablet-counter.jpg` | Brief: the tablet frame is 1194 x 834 and shows the screen; the board's own sample is cut off | UI | All content of the tablet mockup fits inside 1194 x 834 on A and C: the "Order 43" card shows its full bottom edge and, ideally, order numbers and the "Being made" badge stay on one line. Check by `scrollHeight <= clientHeight`. |
| 3 | Minor | One printed ratio is wrong. "Warning #985000 vs Paper" is printed 5.72, the exact value is **6.03** on B and C (white). A prints 5.72 against Steamed milk `#FFF8F0` and is right. This looks like a copied number. The error is on the safe side and no AA verdict changes. | `direction-b-graphite.html` Contrast table, row "Warning #985000 vs warning tint / Paper / Fog" (second number). `direction-c-sunshine.html`, same row ("Paper" is the second number). Other 198 printed numbers are within 0.01 of the exact value and none is rounded up. | Board's own "computed" claim; WCAG 1.4.11 (no change in outcome) | UI | The number reads 6.03 on B and C (to two decimals, truncated). |
| 4 | Minor | None of the four pages has a `<main>` landmark. The pages have a `header` inside a `div`, no `nav`, and `section`s with names. Page content is not reachable via the "main" landmark by screen reader users. axe does not flag it because `region` is a best-practice rule. | `index.html`, `direction-a-roast.html`, `direction-b-graphite.html`, `direction-c-sunshine.html`: `<div class="page">` wrapper | WCAG 1.3.1, 2.4.1 (as good practice) | UI | Each page has one `<main>` around the content after the crumbs and header (or equivalent). `boards.spec.ts` "page basics" passes. |
| 5 | Minor | Boards do not reflow at 320 px: the page scrolls sideways by 109 px (A, B, C) and 17 px (index). On the boards the 390 px phone frames sit outside a scroll region; only the tablet frame is wrapped in a scrollable `role="region"`. | `direction-*.html`, `div.stage > figure > div.frame` (phone frames, fixed `width:390px`); `index.html`, `table.cmp td { min-width: 200px }` in `brand.css` line 105 (the table is already inside `.tbl-wrap`, so the 17 px comes from elsewhere on the page and needs a look) | WCAG 1.4.10 (applies to the board page itself; the 390 px frame is intentionally fixed) | UI | At 320 px the page body does not scroll sideways: the phone frames are inside a keyboard-reachable scroll region like the tablet frame, or the frame scales. Only the frame scrolls, not the page. |
| 6 | Minor | On A, a link on the selected-row colour (Steam blue `#0868A0` on Toffee tint `#F0D8B8`) is 4.35:1, below 4.5 for text. The board lists this pair only as a focus ring (needs 3), so it passes as printed. It is a trap if a link ever sits on a selected row or a tinted secondary hover. No mockup does this today. | `direction-a-roast.html` `--color-text-link` / `--color-selected-bg` (`:root`). `contrast/a-contrast.md` section 2, row `text-link` on `selected-bg` | WCAG 1.4.3 (potential) | Design Systems (when A is adopted); UI for the board note | Either a rule "no text links on selected-bg or action-primary-subtle", or a darker link colour. Not needed if A is not chosen. |
| 7 | Minor | Inside the success banner the "Ready" badge stretches to the full banner width (grid item stretch), unlike the chips on the status row. Cosmetic, the same markup on all boards. | `brand.css` line 168 `.device .banner .banner-body` with class `stack` (grid) in each board's second phone frame; see `shots/b-mock-phone-2-order.jpg` | Polish | UI | The badge keeps its own width (for example `justify-self:start`). |

## 6. Contrast recomputed by script

Formula: WCAG 2.x relative luminance, `(L1+0.05)/(L2+0.05)`, exact (untruncated). UI's numbers are truncated, so a correct UI number is 0.00 to 0.01 below exact. Full tables with every pair are in `docs/qa/level-brew-brand/contrast/`.

### Summary per board

| Board | Printed numbers checked | Differ by more than 0.02 | Printed above exact (rounded up) | Fail AA though marked Pass | Role pairs from `:root` | Below need | Rendered text styles | Below need | Focus rings (as drawn) | Below 3:1 | Icons | Below 3:1 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A Roast | 66 | 0 | 0 | 0 | 86 | 1 (issue 6) | all sampled | 0 | all stops | 0 | all `svg.ic` | 1 (issue 1) |
| B Graphite | 64 | 1 (issue 3) | 0 | 0 | 86 | 0 | 493 elements, 48 combinations | 0 | 18 stops | 0 | all `svg.ic` | 1 (issue 1) |
| C Sunshine | 69 | 1 (issue 3) | 0 | 0 | 86 | 0 | all sampled | 0 | all stops | 0 | all `svg.ic` | 1 (issue 1) |

Notes on method: "printed numbers" are every number in the two contrast tables of each board (text and UI parts, order status fills), matched to the exact ratio of the colours named in the same row. "Rendered text" is the computed `color` and the nearest opaque ancestor background of every text element on the page (board chrome and mockups), with 3:1 used for large text. Focus rings are measured while Tabbing: ring colour against the parent's background. Disabled controls, SVG text in logos and the grayscale duplicate are skipped.

### Pairs under 4.5 for text or 3 for large text and UI parts

- Text: none on any board as rendered. The lowest are A Mocha on Dust 4.817 (printed 4.81), A Mocha on Toffee tint 4.944, B Signal green on its tint 4.975, B Slate-based and white-on-fill pairs 5.4 or more, C Cobalt on tint 5.05, C Leaf on tint 4.89, C Deep sea on Coral 4.98.
- Text, unused role pair: A link `#0868A0` on selected row `#F0D8B8` = 4.351 (issue 6).
- UI parts and icons: all 3:1 or better except the Ready badge icon at 1.00 (issue 1). Lowest otherwise: B Steel edge on Mist 3.990, A Cocoa edge on Parchment 3.826, C Lagoon edge on Mint 3.70, A focus ring on Toffee tint 4.351.
- Board notes about "not claimed" pairs hold: B Volt on Paper is 1.31 and on Fog 1.15; C Sunshine on white is 1.54 and Coral on white is 3.10.

### Sample of UI's numbers against the script (B, hand-picked; all rows are in `b-contrast.md`)

| Pair | UI printed | Script exact | Result |
| --- | --- | --- | --- |
| Ink `#101018` on Paper | 18.93 | 18.930 | ok |
| Slate `#484858` on Fog | 7.90 | 7.905 | ok |
| Cobalt `#2840D8` on Paper | 7.45 | 7.460 | ok (0.010 lower, not truncated from 7.4601: should read 7.46; no effect) |
| Signal green `#087840` on `#E0F8E8` | 4.97 | 4.975 | ok |
| Steel `#707080` vs Mist | 3.99 | 3.990 | ok |
| Warning `#985000` vs Paper | **5.72** | **6.030** | wrong (issue 3) |
| Received `#1868C8` vs attention tint | 4.74 | 4.747 | ok |

## 7. Not checked

- Real fonts. Fraunces, Public Sans, Space Grotesk, Inter, Fredoka and Nunito are not installed, so the fallback stack rendered. Wrapping and clipping in issue 2 may change with the real fonts, and the "Brew" wordmark is live text in a fallback font. A person should re-check the boards once the fonts are chosen.
- Whether "Brew" is legible at the stated minimum logo sizes: at 96 px (A and B) the word is about 7 px tall in the screenshots (`shots/a-logo-1-full.jpg`, `shots/b-logo-1-full.jpg`). A person should judge whether that is acceptable.
- Real devices: iPhone and iPad Home Screen icon masks, counter tablet at arm's length, bright light.
- Screen reader output (names on the logos, `role="img"` frames, the scroll region). Only the markup was read.
- Colour-vision simulation. Only the board's own grayscale strip was viewed in the screenshots (status chips are told apart by icon and label), and the Ready icon is the exception (issue 1). No protanopia, deuteranopia or tritanopia simulation was run.
- Zoom to 200% and text spacing overrides in a real browser.
- Background images, gradients and `opacity` are not part of the effective-background walk; the boards use none.
- Printing, vinyl and one-colour reproduction claims (stamp, sticker, "one colour" modes). I looked at the one-colour logo screenshots only for rendering, not for print suitability.
- Brand and design judgement (which direction is best, the recommendation on the index page).

## 8. Questions

1. Should the boards themselves be accessible at 320 px, or are they desktop-only review documents? This changes issue 5 from Minor to a note. Recommended: desktop-only is fine, but put the phone frames in a scroll region so the page does not scroll sideways.
2. Which direction will be adopted? Issue 6 only matters for A. Recommended: carry issue 6 into the Design Systems token step only if A is chosen.

## 9. Notes (optional)

- UI's hand calculation was careful: 198 of 199 printed numbers match the script within 0.01, and none is rounded up. The index page's own advice to "re-run by script before values go into `tokens.css`" is now done. The tables in `docs/qa/level-brew-brand/contrast/` can be reused for the token step.
- The board recommended on the index (B) passes all my checks except issues 1, 3, 4, 5 and 7, which are shared by all boards. B is also the only board whose tablet mockup fits its frame.
- The spec `tests/qa/level-brew-brand/contrast.spec.ts` can be re-run after the fixes; it rewrites the contrast tables.

## 10. Re-check 2026-12-12

Run: `docs/qa/level-brew-brand/runs/2026-12-12_174146/summary.md`. Command: `npm --prefix tests/qa run qa -- level-brew-brand`. **44 passed, 1 failed** (45 checks). The one failure is the A contrast spec, which reports only issue 6 (A link `#0868A0` on selected row `#F0D8B8` = 4.351 < 4.5), left open on purpose. No spec was changed this time. The earlier run `_173807` stays as the record. Screenshots in `shots/` and tables in `contrast/` were rewritten under the same file names, so no old file is stale.

| # | Status | Evidence |
| --- | --- | --- |
| 1 Ready badge icon | Fixed | Icon rows for `span.badge.st-ready` are white on the fill: A `#FFF` on `#307028` = 6.05, B `#FFF` on `#087840` = 5.57, C `#FFF` on `#107838` = 5.58. Section 5 of all three contrast tables: 17 icons, 0 below 3:1. The icon is visible in `shots/a-mock-phone-2-order.jpg` and `shots/b-mock-phone-2-order.jpg`. |
| 2 Tablet clipped | Fixed | Frame check, all three boards: tablet 1194 x 834, `scrollHeight` 834 vs `clientHeight` 834 (was 863 on A and C), `scrollWidth` 1194. The "Order 43" card now shows its full bottom edge. "Order 41" and "Being made" are on one line on A and C (screenshots `a-`, `b-`, `c-mock-tablet-counter.jpg`). Spacing looks balanced, not cramped. Buttons are still about 60 px tall. |
| 3 Printed numbers | Fixed | 0 printed numbers flagged on A (66 checked), B (64) and C (69). B and C "Warning vs Paper" now 6.03 (exact 6.030); B Cobalt on Paper 7.46 (exact 7.460). |
| 4 `<main>` landmark | Fixed | `main` count = 1 on index, A, B and C (landmarks annotation, check "page basics" passes on all four). |
| 5 Reflow at 320 px | Fixed | The 320 px check passes on all four pages (index, A, B, C): no horizontal page scroll (was 17, 109, 109, 109 px). Phone frames now sit in a keyboard-reachable `div.scroll-x` region (focus stops "Phone mockups, scroll si..." and "Tablet mockup, scrolls s..." pass the ring check, 6.70:1). Frames are still exactly 390 px wide (phone) and 1194 x 834 (tablet). |
| 6 A link on selected row 4.35 | Open, as agreed | Still 4.351. Not a regression. Carry into the Design Systems token step only if A is chosen. |
| 7 Ready badge stretched | Fixed | The badge keeps its own width in the success banner on A and B (`shots/a-mock-phone-2-order.jpg`, `shots/b-mock-phone-2-order.jpg`). |

Regressions: none found. All other checks still pass (offline load, axe, target size, focus, headings, logos and icons render and have names, index links).

Closing verdict: **Pass with fixes** (issues 1 to 5 and 7 are fixed; issue 6 stays open by agreement and only matters if direction A is chosen).

Still not checked (unchanged): real fonts, real devices, screen reader, 200% zoom, colour-vision simulation. Optional note: in the A and C tablet top bar the "Brew" part of the logo is about 7 px tall (see `shots/a-mock-tablet-counter.jpg`); B's is larger. I did not compare with the earlier screenshots, so I cannot say if the compaction changed it. A person should judge whether that is acceptable.
