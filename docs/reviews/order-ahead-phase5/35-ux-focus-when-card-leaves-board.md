**Agent role:** ux  
**Task:** focus when card leaves board  
**Final status:** Final report saved  
**Date:** 2026-12-07

---

I've added the rule as §2.15 focus rule 5, aligned OC-24 and OC-34 with it, and moved the revision to 2026-12-07e with a change-log entry. The only file I changed is `/Users/ranjit/dev/git/cafe-apps/docs/ux/order-ahead-tablet/flow.md`. It now explicitly covers every §2.15 case where a successful action takes the card off the board. Three small calls are mine, not the brief's (listed under "Decisions to confirm").

## The rule, exactly as written (§2.15, "Focus when an inline order message appears")

5. **If the card leaves the board while focus is in it, with no page-level message (2026-12-07e).** When an order's card leaves T1 while focus is on the card or a control in it, and rule 3 doesn't apply, focus moves to the first of these still on T1:
   1. **the next card in the same group**, that is the card that now follows the place where the removed card was, in the group's sort order (2.3);
   2. **the previous card in that group**, if the removed card was the last one;
   3. **that group's heading**, which stays when the group is empty (2.3 rule 7); for Later today, its show and hide button;
   4. **the list heading** ("Orders", the T1 heading), for example when the board now shows its empty state (T1-3, T1-4).

   On a card, focus lands on its "Order {n}" link, the card's first control, so a screen reader names the order. A heading that takes focus this way is made focusable for it (`tabindex="-1"`). This is the same move as OC-18 and applies whatever took the card off the board, including when that action also cleared a message: "Got it", or "Try again" after a failed "Got it", on a Canceled order (OC-19, OC-20, OC-24, OC-43, OC-44); "Mark picked up", or "Try again" after a failed "Mark picked up" (T1f-3), on a Ready order, including one showing "Too late to undo. Order {n} is Ready." (OC-15) or "It's now Ready." (OC-16, T3-6); the state fetched after a reconnect (OC-34); and the closing sweep (OC-29, OC-30). If focus wasn't in the card (for example the barista had moved on to another card), focus stays where it is.

   **In T2:** the order leaving the board doesn't close T2 (2.16). T2 shows the final state, read-only, and focus follows rule 2 (preference 5, the T2 heading). When the barista then taps "Close", the card is no longer there, so focus on T1 goes where this rule would have sent it, from the place the card had.

To fit the new rule in, I added one sentence each to two existing rules:
- **Rule 2:** it applies only while the card is still on the board or in T2. If the action took the card off the board, rule 5 applies instead.
- **Rule 4:** a card leaving the board takes its message with it. That isn't "a message clearing", and rule 5 decides where focus goes.

## Other cases that remove the card on success
- **Canceled orders:** "Got it" or "Try again" on OC-19, OC-20, OC-24, OC-43 and OC-44.
- **Ready orders:** "Mark picked up", or "Try again" after a failed one (T1f-3). This includes a Ready order showing OC-15, OC-16 or T3-6 ("It's now Ready.").
- **Also covered:** the fetch after a reconnect (OC-34) and the closing sweep (OC-29, OC-30).

## Row changes
- **OC-24:** while the message shows, focus stays on the tapped "Got it", or on "Try again" after a repeat failure (rule 1). When the retry succeeds, the card leaves the board and focus follows rule 5. In T2, focus goes to the T2 heading. The Action column now reads "Try again or Got it", because both retry, as UI drew it.
- **OC-34:**
  - If the card is still on the board, the message shows on the card and focus follows rules 1 and 2.
  - If the order has left the board (for example swept), the message is page-level and takes focus (rule 3, as OC-31).
  - If the action went through and removed the card, there's no message and focus follows rule 5.
  - The result can arrive long after the tap, so rules 2, 3 and 5 only move focus if it's still on that order's card.
- **OC-18:** I wrote its focus move into the flow. Until now it was only in the UI annotation.
- **Section 9 Build note:** rule 5 added.
- **Header and change log:** revision 2026-12-07e, with a change-log entry. No copy, contract string, status, flag, alert or timer changed.

## How this meets "Done means"
- **The rule is written:** §2.15 focus rule 5, in the order you asked for and consistent with OC-18.
- **OC-24 and OC-34 agree with it:** both rows cite rules 1, 2, 3 and 5 as they apply.
- **The revision is bumped:** the header says 2026-12-07e and the change log has a new row.

## Decisions to confirm
1. **Where focus lands on the next card:** I chose its "Order {n}" link. It's the card's first control, so a screen reader names the order, and it matches rule 2's last fallback. The other option would be the card's main action. Recommendation: keep the link.
2. **The rule covers every way a card leaves, not just the ones that clear a message:** that includes a plain "Mark picked up" (OC-18) and the closing sweep, so Build has one rule. You could narrow it to the cases in the brief if you prefer, but I recommend keeping it general.
3. **OC-34 and rule 3:** I extended "only if focus is still on that card" to the page-level message too, but only for OC-34, so a late result doesn't pull focus away while the barista works on another card. The message still announces itself. Recommendation: keep it.

## For other specialists
- **Build needs to:**
  - remember each card's group and position, so focus can still be placed after the card is gone, including on "Close" from T2;
  - add `tabindex="-1"` to the group headings and the T1 heading;
  - leave focus alone if it wasn't in the removed card.
- **Design System:** patterns.md §18 and components.md §7 "Action refused" don't mention a card leaving the board. They need a line pointing to rule 5.
- **UI:** the OC-24 and OC-34 frame notes can now cite focus rule 5. OC-24's current note ("If the tapped control is gone… rule 2") should point to rule 5 for the success case.
