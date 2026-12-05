**Agent role:** ui  
**Task:** Tablet QA CP4 fixes (finish)  
**Date:** 2026-12-04

---

## Tablet QA Checkpoint 4 fixes: report

All 8 QA items are fixed in `docs/ui/order-ahead-tablet/`. The previous run had already done some of them (see below), so I checked each one against the files first and only finished what was missing. Everything was checked with searches; I had no browser, so nothing was checked by eye.

**Open this first:** `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-tablet/index.html`. It has a new "QA Checkpoint 4 fixes" table and a "Notes for Build" section.

**Damage from the interrupted run, also repaired:**
- **Missing spaces:** every board card's "Order {n}" link showed as "Order40" with no space. That was about 70 cards across `order-card.html`, `order-card-unavailable.html`, `order-list.html` and `order-list-messages.html`. The `order-card.html` labels also read "Add 5 min,Order 42". All now read "Order 40" and "Add 5 min, Order 42", matching the copy deck.
- **Broken live region:** in `order-list.html` T1-5 the live region held a stray, unclosed `<a class="ocard__open">` (the "extra Order line"). It now holds plain text: "Order 46 for Tom, Received. ASAP."

### Issue → fix → how I checked it

| # | Issue | Fix | How I checked it |
|---|---|---|---|
| 1 | QA #2: "Swapped from" must come before the options line | Already right in OC-23, OC-39, OC-40, OC-45, OC-46, T1d-4 and T1f-1. Fixed the two left: T2-1 and T2-2 in `order-detail.html` | A search for `item__opts` followed by `item__from` on the same line finds nothing in any HTML file |
| 2 | QA #3: OC-32 "Refund in progress" | The 4th OC-32 panel already showed "Total refunded £14.10" (was done). Added a "Money states" note to the T2 header pointing to OC-32, since T2 has no refund-in-progress frame of its own | Read OC-32 against flow line 509 (`pay.total_refunded`) |
| 3 | QA #9: "Add 5 min" names | All 5 buttons now say "Add 5 min, Order {n}": T1-5, OC-13, OC-25 (a) and (b), OC-26 | A search for `aria-label="Add 5…"` finds 5, all in the right form. "Add 5 minutes" finds nothing |
| 4 | QA #5: scroll-padding (WCAG 2.4.11) | Same approach as the phone. `preview.css` sets `scroll-padding-top` and `scroll-padding-bottom` from `--sticky-top-offset` and `--sticky-bottom-offset`, with values built from tokens for the common case: header alone, header plus one one-line banner, and a one-line toast. In the preview they sit on `.screen__scroll`; in Build they go on `html`. The index tells Build to measure `.app-top` and the visible toast at runtime and to set the bottom value to 0 when no toast shows | Read against `docs/ui/order-ahead-phone/preview.css` lines 81–94; every value is a token, `1lh` or `max()` |
| 5 | QA #8: `start.html` spacing | Removed `calc(var(--space-7) * 4)` and `--dialog-max-width`. The block now spans columns 5 to 8 of the 12-column grid and is centred vertically by grid alignment. New classes `.start`, `.cols--start`, `.start__title` and `.start__action` in `preview.css` (tokens only); there's a layout note in the start.html header | Searches find neither value in `start.html`. `--dialog-max-width` is still used by `.dialog`, where it belongs |
| 6 | QA #10: announce once (T1d-1, T1d-4) | Already done: the banner's own `role="status"` reads the banner text, and the live region holds only order changes (it's empty in T1d-1) | Read both frames |
| 7a | T2 had two headings with the same text | Removed the hidden duplicate `<h2>` and gave the visible `<h1>` the id that `aria-labelledby` points to. Done in T2-1, T2-2 and the T2 views in T3-6 and T1f-4 | A search for `class="sr-only"` finds only the two live regions |
| 7b | Board cards labelled by heading id | Already right: every `aria-labelledby` points to the `<h3>` id | A search for `<a … id=` finds nothing |
| 7c | Status classes in contract key form | `badge--being-made` → `badge--being_made` (in `order-list.html`, `order-detail.html`, `mark-unavailable-order.html`, `preview.css`). `badge--picked-up` → `badge--picked_up` (in `finished-today.html`, `preview.css`). `itag--refunded` → `itag--item_refunded` (in `order-card.html`, `order-card-unavailable.html`, `order-detail.html`, `preview.css`) | Searches for the old names find only token names (see note 1) |
| 8 | Badges, tags and flags must wrap | `.badge` and `.tag` (which includes `.tag--flag`, `--new`, `--change` and `.itag`) now align to the top, set `max-width: 100%` and `overflow-wrap: anywhere`, and pad vertically by (min-height − 1lh) / 2. Bordered tags take the border out of that padding, and icons sit on the first line. Same rule as the phone | A search for `nowrap` finds only `.sr-only`, `.btn`, `.ocard__num` and comments |
| — | All 94 IDs still covered | No frames added or removed | Counting frame ids that match `T…`/`OC-…` gives 94 |

### Notes and open points
1. **A "being-made" search still finds two lines.** Outside `tokens.css`, a search for `being-made` (or `picked-up`) still matches two lines in `preview.css`: `var(--color-status-being-made)` and `var(--color-status-picked-up)`. These are the token names, which I can't change. The phone's `preview.css` has the same lines. Every class name is fixed.
2. **Revision labels.** I set the "Built from" revision to 2026-12-04d in the files I edited. `finished-today.html`, `menu.html` and `mark-unavailable-menu.html` still say 04c: I didn't check that 04d leaves T4, T5 and T6 unchanged. Only `finished-today.html` had an edit there, the class rename.
3. **Design system.** I followed 0.3.0. There are no proposed additions. When Design Systems publishes 0.3.1, the new class forms (`badge--being_made`, `badge--picked_up`, `itag--item_refunded`) and the tag-wrapping rule may need to match its wording.
4. **For Build** (also in the index's "Notes for Build"): measure the sticky top area and the toast at runtime to set the scroll-padding values. Never truncate or put `nowrap` on badge, tag or flag text.

### Files changed (all in `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-tablet/`)
- `preview.css`
- `index.html`
- `start.html`
- `order-card.html`
- `order-card-unavailable.html`
- `order-detail.html`
- `mark-unavailable-order.html`
- `order-list.html`
- `order-list-messages.html`
- `order-list-connection.html` (revision label only)
- `finished-today.html`

`tokens.css` was not touched, and nothing was deleted.
