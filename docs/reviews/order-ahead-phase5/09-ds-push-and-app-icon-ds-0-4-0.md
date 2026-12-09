**Agent role:** design-systems  
**Task:** push and app icon, DS 0.4.0 (resume)  
**Final status:** Final report saved  
**Date:** 2026-12-07

---

## Summary
I've decided and written up the manifest, app icon, notification and favicon spec as **patterns.md §19 "App icon and notifications (phone; placeholder until the rebrand)"**. It's marked as a placeholder until the rebrand. The design system is now **0.4.0**: a minor bump, because the README versioning rule says adding a pattern is minor. **`tokens.css` has not changed.** One piece of copy needs UX to confirm (below).

## Audit of the interrupted run
I had no shell, so I couldn't run `git diff`. Instead I read every file in `docs/design-system/` and searched them for the new content.

- **What was already there:** §19 in `patterns.md` was complete (19.1 to 19.6). The patterns header read 0.4.0 and §19 was in the table of contents.
- **What was missing:** the README hadn't been touched. The version, changelog, reuse-ladder table, Icons table and open questions were all still at 0.3.2.
- **What I checked in §19:** every token it names exists, and the ratios match the README contrast table. The flow references are right (4.15, PN-1 to PN-10, U11, the `order-{orderId}` tag, `push.title`). The safe-zone geometry holds (I recomputed it from the `coffee` paths).
- **One fix:** a sentence wrongly said the cup's corners reach the safe circle at 75%. It's actually the top of the left steam line, at 39.6% of the canvas. I corrected it.
- **Kept as is:** the 0.3.2 changes from earlier today.

## Files changed
- `/Users/ranjit/dev/git/cafe-apps/docs/design-system/patterns.md`: §19 kept as written, with the safe-zone sentence corrected.
- `/Users/ranjit/dev/git/cafe-apps/docs/design-system/README.md`:
  - version 0.4.0
  - a 0.4.0 changelog row
  - a new "Reuse-ladder decisions (0.4.0)" table
  - a `coffee` row in the Icons table for the app icon, badge and favicon
  - the file table now mentions §19
  - "Open questions (0.4.0)" lists the name check for UX
- `components.md` is unchanged and its header stays 0.3.2. I didn't touch `tokens.css`, the feature specs or anything outside `docs/design-system/`.

## Table for Build
Files go in `apps/phone/public/`. Colours are tokens: resolve them to their current values when you generate the files, and include the files in the drift check so a rebrand regenerates them.

| Item | Spec |
| --- | --- |
| Manifest `name` / `short_name` | "Kirk's Cafe" / "Kirk's Cafe" (copy, waiting for UX to confirm) |
| `theme_color`, `background_color` | `--color-bg-page`, for both |
| `display` | `standalone` |
| `orientation` | Don't set it (WCAG 1.3.4) |
| `lang`, `dir` | `en-GB`, `ltr` |
| `start_url`, `scope`, `id` | The phone app's root (you confirm the route) |
| `icons` entries | `icon-192.png` (purpose `any`), `icon-512.png` (`any`), `icon-maskable-512.png` (`maskable`). List `any` and `maskable` as separate entries, never `"any maskable"` |
| `<head>` tags | `meta theme-color` = `--color-bg-page`; `link rel="apple-touch-icon"` → `apple-touch-icon.png` (180); `apple-mobile-web-app-title` = short_name; `apple-mobile-web-app-status-bar-style` = `default`. No add-to-home-screen prompt |
| App icon artwork (192, 512, maskable 512, Apple 180) | PNG, opaque, sRGB, full-bleed square fill in `--color-action-primary`. No rounded corners, transparency or shadow. Glyph: Lucide `coffee` in `--color-text-on-fill`, stroke-only, `stroke-width` = `--icon-stroke-width` in viewBox units, round caps and joins. The glyph's 24-unit box is 60% of the canvas width, centred |
| Safe zone | Everything inside a centred circle 80% of the canvas wide. At 60% the glyph's farthest point is about 32% of the canvas from the centre. Never make the box bigger than 60% |
| Contrast | Glyph on fill: 6.70:1. Fill on splash `--color-bg-page`: 6.09:1. Both are existing pairs |
| Notification `icon` | `icon-192.png` |
| Notification `badge` | `badge-96.png`: 96 x 96, transparent background, `coffee` alone in one opaque colour (`--color-text-on-fill`), the glyph box filling the canvas, the same stroke rules. No fill square |
| `vibrate` | Don't set it (the phone's own alert settings decide; this respects the reduced-motion expectation) |
| `tag` / `renotify` | `order-{orderId}` (UX 4.15) / `true` |
| `silent`, `requireInteraction`, `image`, `actions` | Leave unset |
| Notification `lang`, `dir` | `en-GB`, `auto` |
| `favicon.svg` | Same fill and glyph, with the glyph box at 75% of the canvas, square. Include a one-line comment naming Lucide (ISC) and Feather (MIT) |
| `favicon.ico` | A 32 x 32 rendering of the SVG. Link it with `sizes="32x32"` before the SVG link |
| Licence | `coffee` is Feather-derived, so keep both the Lucide ISC and Feather MIT notices with the icon source in `packages/design-system/` |

## Reuse ladder
- **Rung 1 (existing parts) for everything:**
  - Colours: `--color-action-primary`, `--color-text-on-fill` and `--color-bg-page`, with existing contrast pairs only.
  - Glyph: Lucide `coffee`, which is already in the set.
- **Ruled out:**
  - A new `--color-brand*` token: there's no brand to base it on.
  - A violet icon: it would tie the app to the "Being made" status.
  - A monogram: it needs a font baked into the artwork and reads badly at badge size.
  - A blue `theme_color`: it would draw a status-bar band the screens don't have.
  - A custom vibration pattern: it adds haptics beyond the customer's own settings.
- **Not tokens:** sizes and safe-zone percentages are file specs that no screen uses, so they aren't in `tokens.css`.

There are no proposed additions pending and no deprecations. Nothing in `docs/ui/` is affected.

## Done means
- **Every value Build needs is specified with tokens:** yes, in §19 and the table above.
- **Version and changelog updated:** yes, 0.4.0 with a changelog row and a reuse-ladder table.
- **`tokens.css` changed:** no.
- **Copy needing UX:** yes, the manifest `name` and `short_name`.

## Open questions
1. **For UX:** is "Kirk's Cafe" right for both the manifest `name` and `short_name`? It's 11 characters, so it fits under a Home Screen icon. Recommended default: yes, the same for both. Build can use it until UX confirms.

## Assumptions
- The icon is a neutral placeholder under brief decision 10, not a new visual direction. It only reuses the existing primary blue, white and an icon already in the set, so I didn't treat it as a product-look decision.

## For Build
Build needs to do two things:
- Generate the icon and manifest files from tokens.
- Check that `coffee` in the pinned Lucide 1.88.0 matches the geometry above, then re-check the safe circle.

Build should also test on an iPhone Home Screen app and on Android Chrome. Flow item U11 already says notifications may stack instead of replacing on some phones, and that's accepted.
