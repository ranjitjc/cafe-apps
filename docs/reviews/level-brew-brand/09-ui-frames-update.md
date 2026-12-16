# 09 UI: phone and tablet frames updated for LEVEL Brew (design system 0.8.0, direction A "Roast")

**Date:** 2026-12-14. **Author:** UI. **Branch:** `claude/level-brew-brand`. No code, UX docs, design-system docs, brand boards or the two `tokens.css` copies were touched. No git; nothing deleted. No browser: nothing was rendered.

## 1. What changed, per file

| File | Change |
| --- | --- |
| `docs/ui/order-ahead-phone/index.html` | h1 "Kirk's Cafe order-ahead" to "LEVEL Brew order-ahead". |
| `.../p2-item-options.html` (line 408) | Title note "Order 42 · LEVEL Brew". |
| `.../p3-basket.html` (line 24) | "Your cart · LEVEL Brew". |
| `.../p6-order-page.html` (lines 999, 1129) | "Order 42 · LEVEL Brew" (both). |
| `.../p6c-cancel-confirmation.html` (line 236) | "Order 42 · LEVEL Brew". |
| `docs/ui/order-ahead-tablet/passcode.html` (lines 124, 141, 164, 193, 417, 540, 874) | "Orders · LEVEL Brew counter" (124, 141, 874) and "Barista passcode · LEVEL Brew counter" (164, 193, 417, 540). Matches the UX deck wording. |
| `.../order-ahead-tablet/preview.css` | Line 2 comment now "LEVEL Brew"; 0.8.0 note added to the header; F1 rules and link rule (see 2 and 3). |
| `.../order-ahead-phone/preview.css` | F1 rules and link rule (see 2 and 3). |

`grep -ri kirk docs/ui` now finds nothing (including both `tokens.css` copies). No history note was needed in `docs/ui`; the old name is only in git history and the UX rename list.

## 2. F1 type faces

Before: no frame set any family but `--font-family-base`, so the order number and the clock were already Public Sans, but headings were too (no Fraunces anywhere in the frames). So F1 was met by default, and Heading and Title words were not yet in Fraunces.

Now (rules marked "0.8.0" in both `preview.css` files, tokens only):
- **Order number (Display):** phone `.t-display`, tablet `.ocard__num` and `.ocard__open`: `font-family: var(--font-family-base)`, bold, `font-variant-numeric: var(--font-numeric)` (tabular-nums). Set explicitly so it can never inherit the display family.
- **Tablet clock** `.app-header .clock`: base family, semibold, tabular (the weight was already semibold; kept).
- **Digits elsewhere** (prices, totals, countdown, timestamps, stepper value, `.num`, `time`, `[role=timer]`): base family, so a Fraunces Title such as "Total $4.30" keeps its figure in Public Sans.
- **Fraunces (`--font-family-display`)** only on Heading and Title words: phone `.t-heading`, `.t-title`, `.empty__title`, `.card__title`, `.dialog__title`, `.order-card__for` (the first name); tablet `.app-header h1`, `.start__title`, `.empty__title`, `.group__title`, `.later__head h2`, `.ocard__name` (first name as Title), `.panel__title`, `.dialog h2`.
- Preview chrome (frame labels, notes, doc headings) was left in the base family; it is not part of the design.

## 3. Links, success-text, radii, colors

- **Links underlined:** inline `<a>` links in the frames had no `text-decoration: none`, so they already underline. "As link" buttons (`<a class="btn ...">`, many quiet "Back" and secondary links) had `text-decoration: none` from `.btn`; both `preview.css` files now add `a.btn { text-decoration: underline; thickness: --border-width-control; offset: --space-1 }`. Left as is on purpose: whole-row links (`a.row` on the phone, `a.ocard--summary` on the tablet; components.md and the tablet spec say the summary card is not an open link), and the tablet toast quiet button (already underlined). Tablet `.ocard__open` was already underlined.
- **`--color-success-text`:** not used in any frame or `preview.css`. `--color-success-strong` is used (phone `preview.css` lines ~221, 252, 253; `p6-order-page.html` ~300) as an edge or icon color, not on a selected or disabled fill.
- **Radius:** no hard-coded radius anywhere in `docs/ui/**` (grep for `border-radius: <digit>` finds none; all use `--radius-*`).
- **Hard-coded colors:** grep for `#hex`, `rgb(`, `rgba(`, `hsl(` in all `docs/ui` HTML and CSS found none outside the two `tokens.css` copies. Nothing to rule on.
- Other raw px values are layout geometry of the preview (frame widths 390, 1194 x 834, grid and keyboard sizes), unchanged.

## 4. Status colors

Phone and tablet `preview.css` both color badges with `--color-status-received`, `-being-made`, `-ready`, `-picked-up`, `-cancelled` (role variables, no copies), so Being made (plum) and Picked up (brown) follow `tokens.css`. All 140 `class="badge..."` instances across the 11 frames that use them start with an `<svg>` icon followed by the text label, so Ready, Being made and Picked up still carry icon and label. Not verified: the rendered contrast and look (needs a browser).

## 5. Needs Design Systems or UX

1. **Design Systems:** rule "as link" buttons: I underlined every `<a class="btn">` (quiet and secondary look), reading README "Color rules" literally. If only inline text links and the order-number open link are meant, remove the `a.btn` rule from both `preview.css` files (one line each). Recommended: keep it.
2. **Design Systems:** Titles that contain digits ("Total $4.30", "Order for Sam" is fine). I kept digits in Public Sans inside Fraunces Titles. Confirm or say the whole Title is Fraunces.
3. **Design Systems:** `a.row` (phone navigation rows) and `a.ocard--summary` are left not underlined (the whole row or card is the link, with a chevron). Confirm that is not covered by "links always underlined".
4. **Stale doc strings (not mine):** `docs/ui/order-ahead-phone/preview.css` header comment still says design system 0.3.1 (not changed; comment only). Both `index.html` headers may still cite 0.3.x; I did not retitle them.

## 6. Assumptions and not verified

- Assumed the replacement text of each string is the plain swap "Kirk's Cafe" to "LEVEL Brew", as the UX list says (title strings, no grammar change was needed; the only grammar change in the UX list, "on my way to LEVEL Brew", is not in `docs/ui`).
- Not verified without a browser (QA to render): that the fallback stacks look acceptable; Fraunces fallback (Georgia/Palatino) metrics in the narrow tablet cards and 390 px phone; that the underlined `a.btn` does not look odd on full-width secondary links; wrapping of the long first names in Title; focus rings on underlined links. Both `preview.css` edits are CSS only; I could not run a visual diff.

## 7. Files changed

- `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/index.html`
- `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/p2-item-options.html`
- `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/p3-basket.html`
- `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/p6-order-page.html`
- `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/p6c-cancel-confirmation.html`
- `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/preview.css`
- `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-tablet/passcode.html`
- `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-tablet/preview.css`
- `/Users/ranjit/dev/git/cafe-apps/docs/reviews/level-brew-brand/09-ui-frames-update.md`

## QA fixes 2026-12-14

From `docs/qa/level-brew-brand/reviews/2026-12-14-rebrand.md` (issues 3, 4, 5, 6).

- **Issue 3 (decided): blocked option name.** A blocked option's name is `--color-text` on `--color-surface-disabled` (12.06:1); the reason line (`.option__sub`) stays `--color-text-muted`; only the control (`.option__ind`) and the price (`.option__price`) use disabled colors. Changed in `order-ahead-phone/preview.css` (the `.option.is-blocked` / `:has(> input:disabled)` rules) and the P2-2 component note in `p2-item-options.html`. The frames themselves needed no markup change (they already use `.option__name`). Design Systems records the rule; Build changes code.
- **Issue 6: stale version text.** Header and index text only, no values. Both `preview.css` headers now say design system 0.8.0 (originally 0.3.1). Every phone and tablet frame header "Design system" line says 0.8.0 (2026-12-14) with its first-built version kept as history; "contract rev 5" and "contract revision 5" became rev 6 (brand name only); banner-announcement lines cite the rule's origin (0.6.2 or 0.6.5) but state 0.8.0. Both `index.html` files updated; the tablet index paragraph about `tokens.css` "unchanged since 0.3.1" was replaced by the 0.8.0 statement. Glossary stays "rev 5" (UX did not revise it). Frames were not re-reviewed for a rev 6 change; rev 6 changed the name only (UX rename note).
- **Issue 5 follow-through: link underlines.** Confirmed in both `preview.css`: `a.btn` is underlined (`text-decoration: underline`, thickness `--border-width-control`, offset `--space-1`); `a.row` (phone) and `a.ocard--summary` (tablet) are `text-decoration: none` (whole-row and whole-card links, exempt). Tablet "Open link" and `.toast .btn--quiet` keep their underline. No change needed.
- **Issue 4: board.** See `01-ui-brand-directions.md` ("QA fixes 2026-12-14").
- **Files changed (this pass):** `docs/ui/order-ahead-phone/preview.css`, `docs/ui/order-ahead-tablet/preview.css`, `docs/ui/order-ahead-phone/{index,p0-ordering-banners,p1-menu,p2-item-options,p3-basket,p4-pickup-time,p5-check-and-pay,p6-order-page,p6c-cancel-confirmation,p6s-swap-picker,p7-your-orders}.html`, `docs/ui/order-ahead-tablet/{index,start,order-list,order-list-connection,order-list-messages,order-card,order-card-unavailable,order-detail,finished-today,menu,mark-unavailable-menu,mark-unavailable-order,passcode}.html`.
- **Not verified:** no browser or shell; the blocked-option look (dark name on the disabled fill, with the disabled control) was not rendered.
