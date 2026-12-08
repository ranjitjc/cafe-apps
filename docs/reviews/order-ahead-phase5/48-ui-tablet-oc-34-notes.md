**Agent role:** ui  
**Task:** tablet OC-34 notes  
**Final status:** Final report saved  
**Date:** 2026-12-07

---

I've updated the OC-34 notes in the tablet previews to match Design System 0.6.4 (patterns.md §18 "OC-34 page-level message" and the OC-34 row in features/order-ahead-tablet.md). Only notes and citations changed. Nothing visual changed, no markup or CSS was touched, and `tokens.css` is untouched.

**Files changed (open the index first):**
- /Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-tablet/index.html
- /Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-tablet/order-card.html

**order-card.html, OC-34 frame:**
- **"Order already left the board" note:** the page-level message looks like OC-31 and clears the same way, on the barista's next action anywhere. Its mode is chosen when it appears and never switched. It is **Focused** when focus rule 3 moves focus to it, meaning focus was still on that order's card when the result arrived. Focused mode uses `tabindex="-1"`, no `role`, and the same markup as OC-31. The message is added, then focused in the next frame, and focus reads it; nothing goes to the live region.
- **"Late result" note:** if the barista has moved on, the page-level message is **urgent live**. That means `role="alert"`, no `tabindex`, never focused, and the container is in the page before its text is set. It looks and clears the same as the focused mode and OC-31. A later message that replaces it is a new element in its own mode.
- **Design system citation in the header:** now reads 0.6.4. It says the OC-34 notes were checked against 0.6.4 and the other notes against 0.6.2, and it describes both OC-34 modes.

**Changes outside the two named paragraphs** (both in the files you named, both notes only):
1. **order-card.html, OC-31 frame Focus note:** it said "This is the only case where focus goes to a message", which is no longer true. It now says OC-31 and OC-34 in its focused mode are the only cases.
2. **index.html, focus summary paragraph:** it said OC-34 always takes focus once the order has left the board. It now says OC-34 takes focus only when focus rule 3 applies, and is urgent live otherwise, citing patterns §18, 0.6.4.

**index.html citations:**
- I added a change-log entry for Design System 0.6.4 that lists the OC-34 note changes and states there is no visual change.
- The general design-system citation now reads 0.6.4, with "tokens.css unchanged in 0.3.2 to 0.6.4". The README confirms tokens.css has not changed since 0.3.1.
- I left the older "Tablet flow 2026-12-07e and Design System 0.6.2" entry as it was, since it records history.

**How this meets "Done means":**
- The OC-34 notes state both modes, when each applies, that the mode is chosen when the message appears and never switched, the focused markup matching OC-31, and the urgent live container being in the page before its text is set. That matches §18.
- No visual changes, and tokens.css is untouched.

**For Build and QA:** the static frame can't show this choice. The mode is decided by where focus is when a late result for an order that has left the board arrives. Whichever mode is picked, never add or remove `role` or `tabindex` on that element afterwards.

No open questions, nothing proposed for the design system, and nothing deleted or renamed.
