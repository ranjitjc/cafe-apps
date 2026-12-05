**Agent role:** ui  
**Task:** Tablet N1, N4 fixes  
**Date:** 2026-12-04

---

I fixed both issues in `docs/ui/order-ahead-tablet/` only. `tokens.css` and `docs/design-system/` are untouched, nothing was deleted and no frame IDs changed. I checked the result by reading the markup and CSS and working through the widths by hand. I did not open the files in a browser at 100% or 200% text, so that check is still to do.

**N1: live region in every T1 frame**

I added the same element as T1-5 at the end of `<main>`: `<div class="sr-only" aria-live="polite" aria-atomic="true"></div>`. Each one has a comment saying why it is empty.
- `order-list.html`: T1-1, T1-2, T1-3, T1-4, T1-6, T1-8, the shared T1b-1 / T1-9 frame, T1b-2, T1c-1, T1c-2 and T1c-3. T1-7 shows no screen, only a note, so the element sits inside that note and the note now says the region stays empty.
- `order-list-connection.html`: T1d-2, T1d-3 and T1d-5.
- **Beyond your list:** `order-list-messages.html` T1f-1, T1f-2 and T1f-3. These are also T1 frames and none had a region, so "every T1 frame" wasn't met without them. T1f-2 shows nothing, so like T1-7 its region sits in the note. Remove these if you want to keep strictly to the two files.
- All of them are empty. On T1-1 the loading indicator's own `role="status"` already announces "Loading orders…". On T1-2, T1-6, T1-8, T1d-2, T1d-3 and T1d-5 a banner with `role="status"` speaks; on T1f-1 and T1f-3 it's a banner with `role="alert"`. I followed the T1d-1 / T1d-4 pattern and didn't repeat any banner text. On T1b-2 the count itself is never announced.
- **Check:** in `order-list.html` there are 13 frames and 13 regions, one per frame. The line-50 statement is now true. The connection file has 5 of 5 and the messages file 3 of 3.

**N4: 200% text, in `preview.css`**

- **`.btn`:** I removed `white-space: nowrap` and added `max-width: 100%`, `flex-shrink: 0`, `text-align: center` and `overflow-wrap: break-word`. Padding changed from `0 var(--space-4)` to `var(--space-2) var(--space-4)`.
  - At 100% a button is still exactly `--control-height` tall. The tallest one-line case is the Later today button: 30 px of text plus 16 px of padding plus 4 px of border is 50 px, which is under 60.
  - `flex-shrink: 0` keeps a button from being squeezed onto two lines in rows that don't wrap while it still fits. One example is the toast with "Make available". Without nowrap that button could have wrapped at 100%.
- **`.ocard__num`:** I removed `nowrap` and added `max-width: 100%` and `overflow-wrap: break-word`. At 200% "Order 40" (about 350 px) wraps to "Order" / "40" inside the roughly 318 px card. At 100% it still fits on one line.
- **Actions row:** it already wraps. I added `.actions > .blocked { min-width: calc(var(--type-body-size) * 6); }`, which is 108 px at 100%.
  - At 100% the blocked reason still sits beside the widest single button, "Mark picked up": about 316 px minus 175 px minus a 16 px gap leaves about 125 px, which is more than 108.
  - At 200% the minimum becomes 216 px. That no longer fits beside an enlarged button, so the reason takes its own line and the button drops below it, right-aligned.
  - Without this, the old `flex: 1 1 0; min-width: 0` let the reason shrink to a sliver and run into the button. No card has a blocked reason with two buttons; the only such case is a dialog, which has its own rule.
- **Look at 100%:** the new button and card-number rules only take effect once text is too wide to fit, so the 100% layout should be unchanged. I worked through the other places buttons sit (header, banners, menu rows, T2 item rows, Later today, dialogs, toast) and none should change.
- **Check:** a search for `nowrap` finds the declaration only on `.sr-only`. The other matches are comments and the index text. Everything uses tokens; the one multiplier, `calc(--type-body-size * 6)`, is built from a token.

**`index.html`:** I added two rows to the "QA Checkpoint 4 fixes" table (N1 and N4). Under "Notes for Build" I added a note on buttons, order number and card actions at 200% text, with a check at 200% in a 366 px column, and a note on the live region.

**94 IDs:** no frame IDs or anchors were added, removed or renamed. The only markup changes are the empty live regions and the note text, so coverage is unchanged.

**Open point:** the 108 px minimum and the "it still fits at 100%" figures come from estimated system-font widths. A quick look at T1d-1 Order 37 ("Mark picked up" with its offline reason) at 100% and at 200% would confirm it.

Files changed:
- /Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-tablet/order-list.html
- /Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-tablet/order-list-connection.html
- /Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-tablet/order-list-messages.html
- /Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-tablet/preview.css
- /Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-tablet/index.html (open this first)
