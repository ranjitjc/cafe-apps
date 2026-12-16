# QA review: Direction A final values and icons (script re-check)

Date: 2026-12-14. Reviewer: QA.

## 1. Verdict

**Fail** (one blocker, in the master icon file only). The numbers are sound: all 121 pairs recompute with no difference over 0.01 from UI's printed ratio, no pair fails its threshold, and four of UI's five claims hold. Design Systems can apply the values to `tokens.css` now. The master icon SVG is not well-formed XML and must be fixed before it is exported to PNG.

## 2. What was reviewed

- `docs/brand/level-brew/direction-a-final-values.json` (palette 27 entries, 60 roles, 121 pairs, exempt, notRelied, linkVsBodyText), read against `docs/brand/level-brew/direction-a-final-values.md` and `docs/design-system/tokens.css` 0.3.1 (colour roles section).
- `docs/brand/level-brew/icon/`: `level-brew-icon.svg` (master), `level-brew-icon-maskable.svg`, `level-brew-icon-monochrome.svg`, `favicon.svg`.
- Against: WCAG 2.2 SC 1.4.3 (4.5:1 text) and 1.4.11 (3:1 UI parts), the brief of 2026-12-14, and the header comments in each icon file.

## 3. Checks run

- Command: `npm --prefix tests/qa run qa -- level-brew-brand`. Run folder: `docs/qa/level-brew-brand/runs/2026-12-14_062704/summary.md` (earlier run, before I added the XML check and fixed the monochrome viewBox expectation: `runs/2026-12-14_062630/`). **52 passed, 4 failed.**
- The four failures:
  1. `contrast.spec.ts` "Direction A Roast: recompute every ratio": the **board's** old link value `#0868A0` on selected-bg is 4.351 (known issue 6; the final value `#086090` fixes it). Not a new finding.
  2. `final-values.spec.ts` "the claims UI made": claim 5 is wrong (see issue 2).
  3. `final-values.spec.ts` "roles": `--color-brand-accent` is in the file and not in `tokens.css` (expected new role, see section 6).
  4. `icon.spec.ts` master: the file is not well-formed XML (issue 1).
- Added: `tests/qa/level-brew-brand/final-values.spec.ts` (pairs, claims, palette, roles) and `tests/qa/level-brew-brand/icon.spec.ts` (icon markup, rendered geometry, favicon at 16 and 32 px). Changed: none of the existing specs. I could not run `node -v` (guard), so I did not confirm the Node version used by the runner; the checks need no Node 22 features.
- Evidence: `docs/qa/level-brew-brand/contrast/a-final-values.md` (all 121 rows with UI number, exact number, difference, result), `a-final-values-roles.md`, and `docs/qa/level-brew-brand/icon/` (`*.json` measurements, `favicon-16.png`, `favicon-32.png`, `-x8.png` enlargements).

## 4. Requirements check (the brief)

| Requirement | Result |
| --- | --- |
| Every pair recomputed, differences over 0.01 flagged, threshold checked | Met: 121 pairs, 0 mismatches over 0.01 (largest 0.0099), 0 below threshold |
| Roles exist in the palette, no duplicate names, hex format | Met: 60 of 60 roles resolve (scrim is an rgb value by design), 27 unique names, 26 unique hex values, all valid, all 27 entries used, listed luminances match (under 0.0001) |
| Roles compared with `tokens.css` | Met, see section 6 |
| The five claims | Four met, one not met (issue 2) |
| Icon sizes and geometry measured | Met, see section 7 (issue 1 on the master) |
| Run saved, review written | Met |

## 5. Issues

| # | Severity | What's wrong | Where | Breaks | Owner | Fixed means |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Blocker | The master icon is not well-formed XML: its header comment contains `--` twice (`--palette-espresso-900`, `--color-surface-inverse`, and similar). XML forbids `--` inside a comment, so a browser `<img>` cannot decode it ("EncodingError") and a strict exporter (rsvg, resvg, sharp) will refuse it. It is the stated source for `apple-touch-icon.png`, `icon-192.png` and `icon-512.png`. The maskable, monochrome and favicon files are fine. | `docs/brand/level-brew/icon/level-brew-icon.svg`, lines 4 to 16, the "Colors" lines in the comment | Brief ("icon files with resolved hex colors" usable as the source); XML 1.0 section 2.5 | UI | No `--` inside any comment (write `palette espresso-900` or put the token in quotes with a space); the file decodes in an `<img>` and `icon.spec.ts` "master" passes. |
| 2 | Minor | UI's claim "focus: the board value `#0868A0` passes, lowest 4.35" is wrong. 4.35 is the value on selected-bg only; the lowest over the listed focus backgrounds (U5 to U8) is **4.23** (on surface-disabled). It still passes (3:1). The final value `#086090` has a lowest of 4.80, so the claim "4.35+" for the final value holds. | `docs/brand/level-brew/direction-a-final-values.md` line 10, item 2 (`If Design Systems prefers the board's #0868A0 ... lowest 4.35`) and `direction-a-final-values.json` `differencesFromBoard[1].why` ("lowest 4.35") | Accuracy of the record | UI | The text says 4.23 for `#0868A0`, or drops the number. |
| 3 | Minor | Six printed ratios are rounded to nearest, not rounded down as the stated method says. All are within 0.0004 of the next hundredth, so no pass or fail changes. T9 printed 12.07 (floor 12.06, exact 12.0696); T22 and T29 7.27 (7.26, 7.2697); T32 and U10c 5.98 (5.97, 5.9798); T34c 6.54 (6.53, 6.5399). | `direction-a-final-values.json`, `pairs` rows T9, T22, T29, T32, T34c, U10c | `contrastMethod` field ("rounded down") and the README convention | UI (Design Systems should copy the floor values into the README) | The six numbers use the rounded-down value, or the method line says "nearest" for them. |
| 4 | Minor | Three combinations of existing roles fall below 4.5 and are not in UI's list: `--color-success-text` (#307028) on `--color-selected-bg` / `--color-action-primary-subtle` (4.38) and on `--color-surface-disabled` (4.27). No board use of them was found in the pair list. | `docs/qa/level-brew-brand/contrast/a-final-values.md`, "Role matrix" table | WCAG 1.4.3 if ever used | Design Systems | The README colour rules say success-text is only for success-subtle, surface, page and sunken (as T46 and T47 list), or the combination is explicitly forbidden. |

## 6. Roles

- **Missing from the values file** (in `tokens.css` colour roles, absent from the file): **none** (59 of 59 present).
- **Extra in the values file**: `--color-brand-accent` (declared in `newRoles`; decorative only; needs a Design Systems decision and an entry in the colour rules). `--font-family-display` is the other declared new role; it is a type role and is in `type`, not `roles`, so it is not in the colour comparison.
- New roles that carry new derived values are listed by UI (`rolesWithNewDerivedValues`); I did not find a role there that is not also in `tokens.css`.
- No role mapping problem found (every role resolves to a palette entry, and every pair colour is a palette hex), so no issue is raised for Design Systems on mapping beyond issue 4 and the new role.

## 7. The five claims

| Claim | Result |
| --- | --- |
| Link `#086090` on selected-bg is 4.93 | Met (rounds down to 4.93; exact in `contrast/a-final-values.md`, T39) |
| Lowest link ratio on any surface is 4.80 | Met (rounds down to 4.80, on surface-disabled, T42; same over every light palette surface) |
| `--color-action-destructive-active` `#680020` vs white is 13.04 | Met (13.0478; role maps to cherry-900) |
| Muted on blocked-option fill (surface-disabled) is 4.81 | Met (4.8166, T15) |
| Focus `#086090` lowest 4.35 or more | Met (lowest 4.80). The companion claim for the board value `#0868A0` is wrong, 4.23 (issue 2) |

Thinnest margin over a threshold anywhere in the 121 pairs: 0.3039 (T42, link on surface-disabled, 4.80 against 4.5). Also checked: exempt T57 (3.29), the three "not relied on" pairs (1.97, 1.83, 1.32) and link vs body (2.51) all match, and link vs body is below 3:1, so the always-underline rule is required (WCAG 1.4.1), as UI says.

## 8. Icon findings (measured from rendered pixels)

| File | viewBox | Farthest drawn pixel from centre | Result |
| --- | --- | --- | --- |
| `level-brew-icon.svg` (master) | 0 0 1024 1024 | 37.0% (header says 37%) | Within 40%. Colors #281810, #F8F0E0, #E8A838 only. Fails XML check (issue 1) |
| `level-brew-icon-maskable.svg` | 0 0 1024 1024 | 32.4% (about 332 px; header says about 32%) | Within the 80% circle (40%). 32.4% is 0.4 points over a strict 32%; I read "about 32%" as met and used 33% as the check limit. Full-bleed Espresso, no transparent pixels |
| `level-brew-icon-monochrome.svg` | **0 0 96 96** | bounding box 9.3 to 86.5 by 7.3 to 88.5 of 96 (7 px or more clear, as its header says) | One colour (#000000), 70% transparent, corner alpha 0. The brief said 1024; UI's header says a 96 by 96 notification badge, which is the usual Android size. I tested it against 96 |
| `favicon.svg` | 0 0 180 180 (width/height 32) | art within the square, 22 px margin at 256 px | Renders at 16 and 32 px (see `favicon-16.png`, `favicon-32.png`, `-x8.png`): cup outline, gold line and handle stay distinct at both sizes; no steam by design |

Contrast against Espresso (#281810), non-text UI 3:1: cup and steam #F8F0E0 is 15.09:1; gold level line #E8A838 is 8.21:1. Both pass 1.4.11. All icon files use resolved hex, no `var()` or `currentColor`, no external references, no script, no text (no font dependency). Each has a `<title>` and `<desc>`.

## 9. Not checked

- **Exported PNGs and `.ico`:** none exist yet (apple-touch-icon, 192, 512, maskable-512, badge-96, favicon.ico). Re-check after export, and after issue 1 is fixed.
- **Real device masks:** circle, squircle and rounded-square crops on Android, iOS Home Screen rendering, and the Android badge tinting. A person should look on a device or in Chrome DevTools "Manifest" maskable preview.
- **The favicon in a real tab** (light and dark browser chrome) and at 16 px on a standard-density screen. I only rendered it at 1x in Chromium.
- **Perceived colour** and whether the palette looks right in the app (this check is arithmetic only).
- Whether the pairs list is complete for every real screen use. I checked the role matrix (text roles on surfaces, fills, UI parts), which found only issue 4; screens drawn later may combine roles UI did not list.
- Fonts (Public Sans, Fraunces) and the tabular-figures question are not part of this check.
- The apps and `tokens.css` itself: not changed yet, so not reviewed.

## 10. Questions

1. Should the maskable limit be 32% strictly, or "about 32%"? Why it matters: the measured 32.4% passes the real safe zone (40%) with 7.6 points to spare and only misses a strict 32%. Recommended: treat it as met, no change.
2. Is the monochrome badge meant to be 96 by 96 (as its header says) or 1024? Recommended: keep 96 (Android notification badge); tell the brief author.

## 11. Notes (optional)

- Design Systems should write the floor values from issue 3 into the README, since the README convention is round-down.
- The `contrast.spec.ts` Direction A board check will keep failing on `#0868A0` until the board file takes `#086090`. If UI does not update the board, I will mark that one pair as superseded in the spec once told.
