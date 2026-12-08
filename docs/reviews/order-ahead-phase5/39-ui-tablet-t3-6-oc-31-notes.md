**Agent role:** ui  
**Task:** tablet T3-6, OC-31, notes  
**Final status:** Final report saved  
**Date:** 2026-12-07

---

I've updated the tablet previews to Design System 0.6.2 and tablet flow 2026-12-07e, and every "Done means" item is met. T3-6 is now drawn inline in T2, OC-31 has no `role`, and no tablet banner has both a `role` and a `tabindex`. I checked the last one with a search for either attribute order across `docs/ui/order-ahead-tablet/`; the only `tabindex` left in markup is on OC-31's banner. I added no new styles and did not touch `tokens.css` or `preview.css`. I deleted and renamed nothing, and edited nothing outside `docs/ui/order-ahead-tablet/`.

Open first: `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-tablet/index.html`

**Frames changed**

| Frame | Change |
| --- | --- |
| T3-6 | Redrawn |
| OC-31 | Markup and notes |
| OC-18 | Notes only |
| OC-24 | Notes only |
| OC-34 | Notes only |

**T3-6** (`/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-tablet/mark-unavailable-order.html`)
- The page-level banner under the header is gone. The Error banner now sits in T2's right column, after the money block and above the actions, with `role="alert"` and no `tabindex`. It uses the same markup as the inline messages on the cards.
- The "out of date" note is removed.
- Focus note: focus goes back to the item's "Mark unavailable" if it's still there (rule 1). Otherwise rule 2 applies in its five-step order; in this example it goes to "Got it" on the Canceled order.
- Clears note: cites 2026-12-07e and adds "Keep item" as a non-action. It also says what happens when "Got it" succeeds: T2 stays open read-only with focus on the T2 heading, and on "Close" focus moves per rule 5.

**OC-31** (`/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-tablet/order-card.html`)
- The page-level banner keeps `tabindex="-1"` and no longer has `role="alert"`.
- The note now says "focus reads it, no live role" and cites components.md §9.

**OC-18:** the focus note now matches rule 5. Focus goes to the next card in the same group, else the previous card, else the group heading (for Later today, its show and hide button), else the list heading. It lands on the card's "Order {n}" link, and a heading that takes focus gets `tabindex="-1"`. If focus wasn't in the card, it stays where it is.

**OC-24:**
- While the message shows, rule 1 applies.
- When the retry succeeds, the card leaves the board with its message, so rule 5 applies (as OC-18).
- In T2, focus goes to the T2 heading.
- I removed the old sentence about "if the tapped control is gone", because no 2026-12-07e case reaches it.

**OC-34:** new Focus and Clears notes, one per case in its flow row:
- Card still on the board (the case drawn): rules 1 and 2. Focus goes to "Got it".
- Order already left the board: a page-level message as in OC-31, rule 3.
- Action went through and removed the card: no message, rule 5.
- Late result: rules 2, 3 and 5 move focus only if it is still on that order's card.
- Clears: for an inline message, the usual inline rules. For a page-level one, the next action anywhere.

**Header and citation updates**
- `order-list-messages.html`: the "Focus rule" note now says the page-level message has `tabindex="-1"` "and no role". I also brought it up to 2026-12-07e by adding rule 2's five-step order and rules 4 and 5. Its Design system entry now reads 0.6.2.
- `order-card.html` and `mark-unavailable-order.html`: their headers cite DS 0.6.2 and flow 2026-12-07e. They note that frames I didn't touch were last checked against 0.3.1.
- `index.html`:
  - a new Sources entry listing these changes;
  - the Design system entry is now 0.6.2;
  - the T3-6 difference between flow and component spec is marked resolved;
  - the open-question line now says it's answered;
  - the Build note on inline order messages now has the rule 2 order, rule 5, the late-result rule and the "never `role` and `tabindex` together" rule.

**Proposed additions:** none.

**Assumption:** the other preview files still cite DS 0.3.1 and flow 2026-12-07c in their headers. I updated only `index.html` and the files I touched, as briefed.

**Question** (for Design Systems, with UX):
1. In OC-34, when the order has already left the board, how should the page-level message be marked up if focus has moved elsewhere? Rule 3 won't move focus to it then. The flow's "(the message still announces itself, `role="alert"`)" reads as covering only the inline case. Under components.md §9's "render it in the mode that applies at the moment it appears", a page-level message that doesn't take focus would be `role="alert"` with no `tabindex`. Why it matters: Build needs one markup for each case, and it decides whether this message is read at all. My recommendation is that default: urgent live when focus isn't moved, focused (`tabindex="-1"`, no role) when it is. I didn't draw this case and didn't write it into the OC-34 notes.

**For Build and QA:** in OC-31, insert the banner and then focus it in the next frame, so it is read once, by focus. Rule 5 and the late-result rule are behaviour a static frame can't show, so they are written in the OC-18, OC-24 and OC-34 notes and in the index.html Build notes.
