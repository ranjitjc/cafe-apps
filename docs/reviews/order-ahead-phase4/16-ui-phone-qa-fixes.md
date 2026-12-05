**Agent role:** ui  
**Task:** Phone QA CP4 fixes  
**Date:** 2026-12-04

---

All five phone fixes (QA items 1 to 5) are done, and every "Done means" check passes. I checked by searching the files and reading the markup and CSS. I couldn't open the pages in a browser, so I haven't seen the 200% text wrapping or the scroll-padding working on screen.

Open first: /Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/index.html. It has a new "QA Checkpoint 4 fixes and notes for Build" section.

| Issue | Fix | How I checked it |
|---|---|---|
| **QA #1** Label in Name (WCAG 2.5.3) | Every "Refund this item" button's `aria-label` is now "Refund this item, {item}". That covers P6-11 (Latte and Almond croissant), P6-11a, P6-12 (Flat white), P6-21, P6-N1a (two disabled buttons) and P6-S2. The P6-S2 note that described the name as "Refund {item}" now gives the new form. "Choose a swap for {item}" is unchanged. | A search for `aria-label="Refund [A-Z]` in the folder finds nothing. The new label appears 8 times: 7 in `p6-order-page.html`, 1 in `p6s-swap-picker.html`. |
| **QA #4** Phone side of tablet OC-44 | New second P6-22 frame (`#f-p6-22b`), "Cancelled by you during a swap or refund". It follows on from P6-12: "2 x Flat white" keeps its "Unavailable" tag and its "Swapped from Latte" line. There is no flag, no notice or countdown, no ready-by line and no "Item refunded" tag. The money section shows Refunded, Total £10.80, Total refunded £10.80 (£1.00 from the earlier swap plus £9.80 on cancel). | Matches the OC-44 row in the tablet spec (`features/order-ahead-tablet.md`) and the tablet OC-44 frame. The copy is the existing P6-22 wording. "Swapped from" is a line under the item name, as in P6-12, not a tag. Linked from the index. |
| **QA #6** Focus Not Obscured (WCAG 2.4.11) | In `preview.css` (next to `.bottom-bar`), `.phone` now has `scroll-padding-top` and `scroll-padding-bottom`, read from `--sticky-top-offset` and `--sticky-bottom-offset`. The values are set when the frame has a sticky banner strip or a sticky bottom bar. They are worked out from tokens: banner strip padding plus a one-line banner; bottom bar border, padding, button height and the safe-area inset; plus the focus ring width and offset in both. The index has a note for Build: put this on the real scroll container (normally `html`) and measure both sticky parts while the app runs, because their height changes with content and text size. | Read the rule against `.page-banners--sticky` and `.bottom-bar`. It uses tokens only. |
| **QA #7** Resize Text (WCAG 1.4.4) | `.badge`, `.tag` and `.flag` no longer use `white-space: nowrap`. Each now has `max-width: 100%` and `overflow-wrap: anywhere`, and its contents align to the top. The top and bottom padding is half the gap between the minimum height and one line of text (the flag also takes off its border), so a one-line label looks the same as before. The icon stays at the start, lined up with the first line. | `nowrap` is gone from all three rules. It remains only on `.sr-only`, `.row__price`, `.row__trail`, `.option__price` and the preview-only slot outlines, and no badge, tag or flag sits inside any of those. |
| **QA #11** P4 page heading (WCAG 1.3.1, 2.4.6) | All 7 P4 frames now use `<legend class="legend"><h1 class="t-heading">When will you pick up?</h1></legend>`. I added `.legend > h1 { margin: 0; display: block; }` so it looks the same as the old span. I kept `class="legend"` on the legend for its bottom spacing. The P4-1 note now gives the markup. | The search finds 7 fieldsets and 7 matching legend headings in `p4-pickup-time.html`. |
| **Item 6** (info only) | The two P2 notes (header and P2-11) now say Back goes to P6-S ("Back to swaps") and that UX is correcting the flow's P2-11 row. I did not add any swap picker offline state. | Read the notes. |
| **Item 7** status class names | Confirmed: badges use the contract key form (`badge--received`, `badge--being_made`, `badge--ready`, `badge--picked_up`, `badge--cancelled`), and the refunded tag is `tag--item_refunded`. Recorded in the index. | Read `preview.css` §8 and the markup. No change. |

Every state ID is still covered: I only added a frame and deleted nothing, and the index's state ID lists are still accurate (the new frame is another P6-22).

Files changed, all in /Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/:
- `preview.css`
- `p6-order-page.html`
- `p6s-swap-picker.html`
- `p4-pickup-time.html`
- `p2-item-options.html`
- `index.html`

I followed design system 0.3.0, didn't touch `tokens.css`, and have no Proposed additions.

**For other specialists:**
- **Build:** the scroll-padding values in the preview only fit the common case (one one-line banner, a bottom bar with one button). Real heights must be measured while the app runs.
- **Design Systems:** the badge/tag/flag wrapping and the scroll-padding approach are worth adding to `components.md` and `patterns.md` so the tablet matches.

No blocking questions.
