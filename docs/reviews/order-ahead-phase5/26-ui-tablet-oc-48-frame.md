**Agent role:** ui  
**Task:** tablet OC-48 frame  
**Final status:** Final report saved  
**Date:** 2026-12-07

---

I added the OC-48 frame (Mark ready lost to Mark unavailable) as `#OC-48` in /Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-tablet/order-card-unavailable.html. It's linked from index.html, and the OC-48 bullet is gone from "Not yet applied". I only checked the markup by reading it; the page hasn't been opened in a browser.

**Files changed (all in `docs/ui/order-ahead-tablet/`):**
- `order-card-unavailable.html`
  - The frame sits after OC-47, under a new section heading, "Barista action refused".
  - Also updated: the page's table of contents, its title and heading (now "OC-36 to OC-48"), and the "Built from" and "Design system" lines. Those now cite flow 2026-12-05a §2.15 and design system 0.5.0 (the OC-48 row in `features/order-ahead-tablet.md`, components.md §7 "Action refused", patterns.md §18).
- `index.html`
  - The screens row and the coverage row now include OC-48.
  - The total now reads 47 + 48 = 95 IDs.
  - The Sources line says OC-48 now has its frame.
  - I removed the OC-48 bullet from "Not yet applied". That bullet also noted that the "1 order to check" wording is already applied. That note went with it, but the Sources line still says the same thing.
- `order-list-messages.html`: T1f-1's list of other refusal examples now links to OC-48. This wasn't in the brief; it's one cross-link inside the allowed folder.

**What the frame shows:**
- **Card:** the same as OC-36. Order 40 for Priya is Being made, with the flag "Swap or refund needed." and "Waiting for Priya (5 min left)."; 2 x Latte is tagged Unavailable and 1 x Croissant is normal. "Mark ready" is `aria-disabled` and its reason sits beside it.
- **Message strip:** one inline Error banner above the actions, the same markup as OC-16 and T1f-1. Both lines sit as two `<p>` in one `banner__body`, using the copy word for word:
  - "Order 40 changed before your tap went through. It's now Being made."
  - "Can't mark ready until Priya chooses a swap or refund."
- **No extra signals:** the card has no change outline, no "Check this order" cue, no extra alert and no retry.
- **Notes on the frame:**
  - **Focus:** it doesn't move, as with the other inline card refusals. It stays on the tapped "Mark ready", which can still be focused and is described by the blocked reason.
  - **Announcements:** the banner's `role="alert"` reads both lines once. The usual `a11y.unavailable` announcement ("Order 40, Being made, Swap or refund needed.") still goes through the app's live region.
  - **Clearing:** both lines clear together on the barista's next action on that card, never on a timer.

**Done means:**
- The frame exists, uses the exact copy, and is linked from index.html.
- No new styles: nothing in `preview.css` changed, and the two-line banner uses the existing `.banner__body` gap.
- `tokens.css` is untouched.
- Nothing was deleted or renamed, and there are no proposed design-system additions.

**What I couldn't match exactly:**
1. **What counts as the "next action" (UX question).** Mark ready is blocked, and the flow lists "Mark unavailable on others" as an action, which is only in order detail (T2). The flow doesn't say whether opening the order with the "Order 40" link, or acting in T2, counts as the next action on this card. My note gives only the general rule. My recommendation is that any barista action on this order clears the message, including actions in T2, but opening T2 alone doesn't. QA should check this against the code rather than the preview.
2. **Focus (assumption).** Neither the flow nor the design system says where focus goes for inline card refusals; only the page-level ones move focus. I followed the existing inline frames: focus stays on the tapped button.
3. **Same sentence twice on screen.** The second banner line and the blocked reason beside "Mark ready" are the same sentence. That's what the flow and the design system specify, so I kept both.
