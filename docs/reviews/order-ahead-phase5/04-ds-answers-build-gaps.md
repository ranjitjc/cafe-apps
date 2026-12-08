**Agent role:** design-systems  
**Task:** answers Build gaps (DS 0.3.2)  
**Final status:** Final report saved  
**Date:** 2026-12-07

---

## Design system 0.3.2: Build's two gaps settled

I decided both gaps and wrote them into the system as a patch, 0.3.2, with a changelog row. **`tokens.css` did not change**, so the copies in `docs/ui/*/tokens.css` and the code's drift check are still valid. **Build's code does need to change in three small places**: its defaults don't match my decisions. The reason is that the approved UI previews (which passed QA) already draw these parts a different way, and the system now records what the previews draw.

### Decisions

| # | Gap | Decision | Files and sections changed |
|---|---|---|---|
| 1 | Lucide 1.88.0 renamed `triangle-alert` | Use the new name, **`triangle-exclamation-point`**. I checked the installed `lucide-react@1.88.0`: `triangle-alert.mjs` only re-exports `triangle-exclamation-point`, which lists `triangle-alert` and `alert-triangle` as aliases. The glyph is the same. The alias isn't good enough because the README rule is to use the canonical names, and Lucide can drop an alias in a later release. | `README.md` "Icons": the flags row, the banners row (warning), and the Build note, which now says to use canonical names, not aliases, plus a note about the rename. `components.md` §8: the flag table, `swap_or_refund_needed` row. `components.md` §9: the Warning tone row. |
| 2a | Radio dot size | Diameter is **`calc(var(--icon-size) / 2)`**: 10 px on the phone, 12 px on the tablet. It is centred in the circle and filled with `--color-selected-border` (6.15:1 on `--color-selected-bg`, 6.70:1 on `--color-surface`). This uses an existing token as a ratio of the indicator it sits in, so it grows with the tablet's larger `--icon-size`. `--space-2` doesn't fit: it is a gap role, and it is 8 px on both devices. The phone previews already draw it this way (`docs/ui/order-ahead-phone/preview.css:292`). | `components.md` §3 Option chooser: a new "Radio dot" paragraph after the option-row rule; the Selected state row points to it. |
| 2b | Start screen block width | The block spans **the middle 4 of the tablet's 12 columns (columns 5 to 8)**, with `--layout-grid-gap` between columns and `--space-page-margin` outside, the same grid as the board. That is about 310 to 420 px across 1024 to 1366 px, and never narrower than `--layout-order-card-min-width`. The block is **centred vertically**. "Like the empty state" refers to its contents, not to the empty state's `--space-7` top spacing. `--layout-content-max-width` doesn't fit: it is the phone's 480 px column (README "Layout"), and it is wider than the approved design. `--dialog-max-width` was already ruled out by QA #8. This matches the approved T0 preview (`docs/ui/order-ahead-tablet/preview.css:122-123`, `.cols--start > * { grid-column: 5 / span 4; }`). | `patterns.md` §17: a new "Block width" bullet. `README.md` "Layout" table: the tablet content-width cell now notes this, and that `--layout-content-max-width` is phone-only. |

Both size decisions use existing tokens only, with no new token (rung 1 of the reuse ladder). I also ruled out new tokens `--option-dot-size` and `--layout-start-max-width` (rung 5), because no role is missing.

### Do Build's defaults match?

No. All three need a small fix in `packages/design-system/`:
1. **Icons:** import `TriangleExclamationPoint` instead of the `TriangleAlert` alias. Rename the icon key `'triangle-alert'` to `'triangle-exclamation-point'` in `src/icons.tsx`, `components/Tags.tsx`, `components/Banner.tsx`, and in the tests `Icons.test.tsx`, `Banner.test.tsx` and `Tags.test.tsx`.
2. **Radio dot:** change it from `--space-2` to `calc(var(--icon-size) / 2)`. You'll find it wherever the option chooser draws the dot.
3. **Start screen:** in `src/patterns/StartScreen.tsx`, replace `max-w-layout-content-max-width` and `pt-7` with a 12-column grid (`--layout-tablet-columns`, `--layout-grid-gap`, margins `--space-page-margin`), with the block in columns 5 to 8 and centred vertically on the full-height page.

None of these touch token values, so the drift check is unaffected.

### Other files and specialists
- **`tokens.css`:** not touched. Its header still reads 0.3.1, which is correct because 0.3.1 was the last version that changed it. Nothing needs re-copying.
- **`docs/ui/`:** no change needed. The previews already draw the 10/12 px dot and the 4-column T0 block. They inline the warning-triangle paths under the id `i-triangle-alert`, which only names the drawing inside the preview file and draws the right icon.
- **Why it's still a patch even though code changes:** nothing in the system was added, renamed or retired. The changes record what the approved designs already show, and the code fixes bring Build in line with those designs. No deprecations.
- **Feature specs** (`features/order-ahead-*.md`) are unchanged and still say 0.3.1 in their headers. None of them mention the icon, the dot or the start-screen width.

### Files changed
- /Users/ranjit/dev/git/cafe-apps/docs/design-system/README.md: version line (0.3.2, 2026-12-05), Layout table, Icons table and notes, "Open questions (0.3.2)" heading, a 0.3.2 changelog row, and a new "Reuse-ladder decisions (0.3.2)" section.
- /Users/ranjit/dev/git/cafe-apps/docs/design-system/components.md: version 0.3.2, §3 radio dot, §8 flag icon, §9 Warning icon.
- /Users/ranjit/dev/git/cafe-apps/docs/design-system/patterns.md: version 0.3.2, §17 block width and vertical centring.

### Done means
- **Both gaps decided and written in the system:** yes, see the decisions table.
- **Version and changelog updated:** yes, 0.3.2 with a changelog row.
- **Clear about `tokens.css` and code:** `tokens.css` did not change; the code needs the three fixes above.

### Open questions
None. One assumption: the approved UI previews are the reference for these sizes, because QA reviewed them (including the QA #8 change to T0).
