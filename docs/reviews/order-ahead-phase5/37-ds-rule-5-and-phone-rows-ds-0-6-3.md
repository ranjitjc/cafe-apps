**Agent role:** design-systems  
**Task:** rule 5 and phone rows, DS 0.6.3  
**Final status:** Final report saved  
**Date:** 2026-12-07

---

Both follow-ups are in and the design system is now at 0.6.3. Rule 5 and the five-step main-action order are in the system, and the phone spec has a row for every 2026-12-07c state. `tokens.css` was not touched.

## Sections changed

**`/Users/ranjit/dev/git/cafe-apps/docs/design-system/patterns.md`** (version line now 0.6.3)
- §18 "Inline order messages", **Focus** bullet: "the order's main action" is now a numbered list in the order rule 2 gives: a usable primary, then "Got it", then the blocked primary, then any other action in reading order, then the "Order {n}" link or the T2 `<h1>`. It also says offline doesn't change the choice, and that the rule applies only while the card is on the board or in T2.
- §18, new bullet **"When a card leaves the board while focus is in it"** (rule 5):
  - Focus goes to the first of these still on T1: the next card, the previous card, the group heading (for Later today, its show and hide button), then the T1 `<h1>` "Orders".
  - On a card, focus lands on its "Order {n}" link.
  - Headings take focus with `tabindex="-1"` and the standard focus ring tokens.
  - The move scrolls the target clear of the sticky header (§1).
  - If focus wasn't in the card, it stays where it is.
  - In T2, the order leaving doesn't close T2; "Close" then places focus on T1 by this rule.
- §5 and §8 already point to §18, so they pick this up with no edit.

**`/Users/ranjit/dev/git/cafe-apps/docs/design-system/components.md`** (version line now 0.6.3)
- §7 Order card, **"Action refused"** row: the main-action wording now uses the five-step order, and there is a new sentence pointing to rule 5 (patterns.md §18, "When a card leaves the board").

**`/Users/ranjit/dev/git/cafe-apps/docs/design-system/features/order-ahead-tablet.md`**
- Header: now cites §2.15 at 07e, which brings in rule 2's order (07d) and rule 5 (07e). Added a "Changed in 0.6.3" line.
- Rules: the "Inline order messages" bullet uses the five-step order, and there is a new bullet, "Focus when a card leaves the board".
- Rows that now point to rule 5: T2 (the "Close" behaviour), OC-18, OC-23 (which covers OC-20, OC-24, OC-43 and OC-44), OC-29, OC-30 and OC-34.

**`/Users/ranjit/dev/git/cafe-apps/docs/design-system/features/order-ahead-phone.md`**
- Header: now cites 07c. Added a "Changed in 0.6.3" line, and the 0.6.2 note now says the 07c states are listed row by row.
- New rows:
  - **P2-13**: no look of its own. "Swapping…" stays while the order is fetched again, then swap mode closes to P6 (not the picker). Focus goes to the message.
  - **P3-11**: a focused Warning banner, with `unavailable` tags on the failing items and "Choose pickup time" blocked with `blocked.basket_unavailable`. If a menu item is gone, its row shows only "Remove"; "Change" isn't drawn.
  - **P3-11a**: a focused Warning banner, nothing marked, and "Choose pickup time" usable. If the cart is empty, the banner sits above P3-3.
  - **P5-13**: now also routes `invalid` to P3-11 or P3-11a.
  - **New subsection "P6 Order page: change didn't go through"**:
    - **P6-27**: a focused Error banner, `action.not_applied`.
    - **P6-28**: the loading state stays during the fetch. Then (a) is the usual success row, (b) a focused Error banner with `action.failed`, (c) the same as P6-27, and offline goes to P6-N4.
    - **P6-29**: the P6-0c empty-state layout, with the message as `<h1 tabindex="-1">` taking focus, plus the empty-state and focus-ring tokens.
  - **P6-C9**: "Canceling…" stays during the fetch, then the dialog closes to P6-27, P6-28 or P6-29. Focus goes to the message, not to "Cancel order".
- "Proposed additions": says the 07c rows add no new part.

**`/Users/ranjit/dev/git/cafe-apps/docs/design-system/README.md`**
- Version is 0.6.3, and `tokens.css` is listed as unchanged in 0.6.3.
- "Built against" now cites tablet §2.15 at 07e and the phone 07c states.
- New changelog row for 0.6.3, a patch.

## Reuse ladder
Nothing new was added; every row uses existing parts as they are (step 1). I checked these existing parts first:
- the Warning banner (as in P3-8 to P3-10, patterns.md §10);
- the Error banner (as in P6-18 and P6-26, components.md §9);
- the P6-0c empty state (patterns.md §3);
- the focusable `<h1>` already named in components.md §9;
- for the tablet: the open link, the collapsible group button, and the `<h1 tabindex="-1">` precedent in patterns.md §1.

## How each "Done means" is met
- **Rule 5 pointer and main-action order:** in patterns.md §18, components.md §7 "Action refused", and the tablet spec.
- **Phone rows:** every 07c state has a row: P3-11, P3-11a, P6-27, P6-28, P6-29, P6-C9 and P2-13.
- **Version and changelog:** 0.6.3 and the changelog row are in README, and components.md and patterns.md headers read 0.6.3. `tokens.css` was not edited.

## For other specialists
- **UI (one preview finding):** in `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/p6-order-page.html`, the P6-27 frame (line 1005) and the P6-28 frame (line 1055) put `role="alert"` on a banner that takes focus. That breaks components.md §9, "How a banner is announced", Focused mode. They are fixed when they keep `tabindex="-1"` and drop the `role`. The P6-18 frame (line 668) and the P6-26 frame (line 963) have the same leftover from 0.6.2. P3-11, P3-11a and P6-C9 are already correct. The spec now says "no `role`", so these four frames don't match it.
- **Build:**
  - Tablet: move focus by rule 5 when a card leaves the board, including from T2 "Close", and choose the main action in the five-step order. No token or component API change.
  - Phone: the new rows match the existing Banner `focusable` mode and the empty-state heading.
- **UX:** nothing new is needed. The phone flow is moving to 07d on announcements in parallel. If 07d changes how `refusal.invalid*` or `action.*` are announced, the new phone rows need a re-check.

## Assumptions
- For rule 5 step 3, when the last Later today card leaves, the group is no longer drawn (T1c-3). I read "still on T1" as: skip to the list heading. This is written into patterns.md §18 and the tablet spec.
- I added no announcement rule for rule 5; announcements stay as the flow sets them.

No open questions and no deprecations.
