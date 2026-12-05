**Agent role:** ui  
**Task:** Tablet fix pass after DS review  
**Date:** 2026-12-04

---

## Tablet UI fix pass (Phase 4): done

All of T-1 to T-11 are fixed, and every UX answer (C1, T1, T2, T5, T8) and Design Systems decision (1 to 6) is applied. I only edited files in `docs/ui/order-ahead-tablet/`. No file was deleted, and I didn't touch the phone folder, `docs/design-system/` or `docs/ux/`. I had no shell or browser here, so I couldn't open the pages to look at them rendered. All checks below are text searches and counts.

**Open first:** `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-tablet/index.html`

**Files changed:** `index.html` (rewritten), `preview.css`, `tokens.css` (header comment only), `order-list.html`, `order-list-connection.html`, `order-list-messages.html`, `order-card.html`, `order-card-unavailable.html`, `order-detail.html`, `mark-unavailable-order.html`, `menu.html`, `mark-unavailable-menu.html`, `finished-today.html` and `start.html` (meta only), all in `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-tablet/`.

**Design system followed:** 0.3.0. **Proposed additions:** none. PA-1 is marked "Accepted (components.md §7, Open link)", and the dashed marks and their CSS are gone.

### Issue → fixed (file) → how I checked it

| # | Fixed (file) | How I checked it |
|---|---|---|
| T-1 | Every full card and T2 now has one timestamp line, last inside the order status after the flags, in time order (e.g. "Placed 10:02 · Started 10:05 · Ready 10:12"). The separate line after the items and T2's right-column copy are removed. In `preview.css`, `.ts` (and `.panel .ts`) are merged into one `.os-ts` rule with gap `--space-3`. Files: all card files, `order-detail.html`, `mark-unavailable-order.html`, `preview.css`. | A search for `class="ts"` and `\.ts\b` finds nothing. Every file has as many `<div class="ostatus">` as `<p class="os-ts">` (order-list 28/28, order-card 29/29, unavailable 12/12, connection 7/7, messages 6/6, T2/T3 4/4). |
| T-2 | "Ready around" is removed from every Ready and Cancelled card: Jo, Order 35, Order 42 at Ready, Kofi, Ade, Noor, Leo-cancelled, Tom-cancelled. "ASAP" / "Pickup at" are kept. OC-13 still shows "Ready around 10:38" with Running late. | A search for a Ready, Cancelled or Picked up badge followed by "Ready around" or "Now ready around" on the same card returns nothing. |
| T-3 | `order-list.html` T1-6: the banner shows only the spinner and "Reconnecting…". The three reasons read "Can't be used until the tablet is back online." with the same ids. A note says T2 and T5 behave the same, and the "question" note is gone. I also added the refreshing behaviour to `order-detail.html` and `menu.html` meta. | Read back the frame. |
| T-4 | `menu.html`, `mark-unavailable-menu.html` and the T1f-4 toast now use "Make available, Oat milk" / "Make available, Banana bread". | A search for `Make [A-Z].* available` across the folder returns nothing. |
| T-5 | `order-list.html`: the frame is now labelled "T1b-1 + T1-9" (two ID tags, with `id="T1-9"` on its label). The Ready group shows its heading only and nothing is announced. The placeholder is removed. `index.html` lists T1-9, the total is now 94, and open question 1 shows its answer. | The search for `copy-needed` / `COPY NEEDED` returns nothing. There are 94 frame anchors and 94 ID labels, each ID once. |
| T-6 | `menu.html` T5-2 now uses `role="status"` and the note is updated. | Read back. |
| T-7 | `preview.css` `.banner--offline` now has the `--border-width` `--color-border-subtle` edge, plus the `--border-width-accent` `--color-neutral-strong` left edge. | Read back the rule. |
| T-8 | The raw widths are gone: the inline `48rem` on T1-2 and T5-2, and `.menu-intro`'s `60rem`. These blocks now sit on the 12-column grid instead: new `.cols` / `.cols--centred` rules (8 of 12 columns, centred for T1-2), and `.menu-intro` uses the same grid. No new token is needed. | A search for `max-width: 48` and `rem;` outside `tokens.css` finds nothing. |
| T-9 | `preview.css` now uses `.banner[tabindex="-1"]:focus`, with an offset. | Read back. |
| T-10 | `order-card.html`: the OC-26 note now says the primary ignores taps at once and turns grey only after `--loading-show-delay`. The file's assumptions are updated to match. | Read back. |
| T-11 | Every doc-meta points at 2026-12-04c and 0.3.0. The `.proposed` / `.proposed-label` / `.copy-needed` rules and their labels are removed. The deviations list says "None". All 9 questions show their answers. Accessible names are cited to copy deck 4.1. The "copy deck gives none" notes in `order-list.html` and `order-detail.html` are gone. | A search for `2026-12-04b`, `0.2.0`, `proposed-label`, `PROPOSED` and `gives none` finds nothing in the HTML or `preview.css`. The only hits are in `tokens.css`, which is meant to keep the source's own "0.2.0" line. |

### Other decisions applied
- **Badge gap:** the icon-to-label gap was already `--space-1`. I checked the rule and nothing overrides it.
- **Q3, shared options:** the T5 notes say the rows change and load together, with one toast and one announcement, and focus stays on the tapped button.
- **Q7, two retry buttons:** added to T3-5, T6-5 and OC-24. Whichever is tapped shows loading, the other and the dismiss are blocked, and the banner goes on success or when the dialog closes.
- **T6-4:** the toast is message only. The spec now matches, so there is no deviation.
- **OC-44:** the "assumption" label is removed and the note says the answer is confirmed.
- **T2:** says there is no open link, because the order number is the screen's heading.

### Couldn't fix, or notes for others
- Nothing is left unfixed.
- **Design Systems:** the new grid rules use plain column positions (`1 / span 8`, `3 / span 8`) with `--layout-tablet-columns`. I don't think these count as raw design values, but if they want them named I'd suggest they add something like `--layout-reading-columns: 8`.
- **`tokens.css`:** below the header comment it is still identical to the source. The source's own header still reads "Version 0.2.0", and my header note explains that.
- **Cross-device sync (QA):** the timestamp line uses the same structure as the phone's: spans with gap `--space-3` and no visible separator. I put a space between the spans so screen readers keep them apart. If the phone agent changes its markup, the two should be checked against each other.
- **Build:** T1-9 keeps an empty `<ul>` under the heading so the column doesn't jump. If screen readers announcing "list, 0 items" is a concern, Build may want to leave the list out.

### Open questions
None.
