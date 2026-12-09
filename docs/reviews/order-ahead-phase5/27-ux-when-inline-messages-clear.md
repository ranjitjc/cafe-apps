**Agent role:** ux  
**Task:** when inline messages clear  
**Final status:** Final report saved  
**Date:** 2026-12-07

---

I've written the clearing rule and the focus rule into §2.15 of the tablet flow, bumped the revision to 2026-12-07c and added a change-log row. The rule covers every inline order message, not only OC-48. Your recommended behaviour holds: an action on this order in T2 clears the message, and just opening T2 doesn't. Your focus approach is confirmed, with fallbacks added for when the tapped control is gone.

## File changed
/Users/ranjit/dev/git/cafe-apps/docs/ux/order-ahead-tablet/flow.md (nothing else edited)

## Sections changed
- **Header status line:** revision 2026-12-07c; 07b is now listed as "Previous".
- **§2.15 "When these messages clear" paragraph:** now says the inline-message rule below decides wherever Design System patterns.md §18 says less.
- **§2.15, two new rule lists:** "Inline order messages: what clears them (2026-12-07c)" and "Focus when an inline order message appears (2026-12-07c)".
- **§3.3 OC-48 row:** "What the barista sees" now says the message also shows in T2, focus stays on the blocked "Mark ready", and when both lines clear and don't.
- **§9 Build:** new "Inline order messages" bullet with the implementation rule.
- **§10 Change log:** new 2026-12-07c row.

No copy and no contract or locked strings changed.

## The rule as written in §2.15

**Inline order messages: what clears them (2026-12-07c).** This applies to every refusal or failure message shown inline for one order, on its card (T1a) or in T2: the barista refusal message (T1f-1, OC-16, OC-20, OC-34, T3-6), its two-line form with `blocked.mark_ready` (OC-48), "Too late to undo. Order {n} is {status}." (OC-15) and "Couldn't update Order {n}. Try again." (T1f-3, OC-24). OC-48 follows the same rule as the others; both of its lines always clear together.

1. **One message per order, wherever that order is shown.** The message belongs to the order, not to the screen it appeared on. It shows on the order's card on T1 and, while that order is open, in T2, in the same place (above the actions). Opening T2 and closing it again doesn't clear it. A new message for the same order replaces the old one, so an order never shows more than one. Different orders can each show their own message at the same time.
2. **The barista's next action on the same order, on the card or in T2, clears it.** An "action" is a control that sends a request for this order: "Start making", "Mark ready", "Mark picked up", "Undo", "Add 5 min", "Got it", "Try again", and confirming "Mark unavailable" in T3 for one of its items. The message stays while that action is in progress (so a "Try again" inside it keeps its place and shows its progress), then:
   - the action succeeds, or is refused quietly as a duplicate (§5.7): the message clears;
   - the action is refused or fails: the new message replaces the old one (rule 1).
3. **These are not actions and leave the message in place:** opening T2 (the card, the "Order {n}" link or the changes summary), "Close", opening T3 and then "Keep item", expanding or collapsing Later today, going to T4 or T5 and back, scrolling, moving focus, and tapping a blocked (`aria-disabled`) control, which sends nothing. So tapping the blocked "Mark ready" again on OC-48 keeps the message; its reason is shown beside it anyway.
4. **An action on a different order doesn't clear it.** Baristas work across several cards at once, and a message on Order 40 mustn't vanish unread because they started Order 41. Menu actions (B8 and B9 on T5 and T6) aren't actions on the order either; if B8 changes this order, rule 5 applies.
5. **The order changing on its own clears it only when the message is no longer true.** When the order changes after the message appeared, by something other than the barista's own action on it (C3, C5, C6, S1, S4, B8 from the Menu screen, or the state fetched after a reconnect), the message clears, with no announcement of its own, if:
   - the order's status is no longer the `{status}` the message names (barista refusal message, "Too late to undo…"); or
   - for OC-48, "Mark ready" is no longer blocked (every Unavailable item has been swapped or refunded); or
   - for "Couldn't update Order {n}. Try again.", the order's status has changed (the retry no longer applies to it).

   The change brings its own alert, cue and "Got it" where it has one (2.5, OC-40 to OC-43, OC-19), so the barista still learns what happened. Changes that leave the message true don't clear it: Running late (S2), Pickup overdue (S3), the minutes left counting down, a refund being confirmed (S7), or a swap that leaves another item on the order still Unavailable. Example: OC-48 is showing and Priya swaps the latte (C5): the swap's change alert plays, "Mark ready" can be used again, and both message lines go.
6. **A reload clears it.** Messages aren't kept through a reload (unlike cues, 2.5 rule 8). The reloaded card shows the server's current state, including any blocked control with its reason, so nothing the barista needs is lost. Going offline and reconnecting doesn't clear a message by itself; rule 5 applies to the state fetched on reconnect.
7. **Never a timer**, as above.

**Focus when an inline order message appears (2026-12-07c).** Confirmed: focus is never moved to an inline message. It announces itself once through its own `role="alert"` (DS patterns.md §18), and keeping focus where it was keeps the board steady while the barista works (section 9, "keep the list stable while it's being touched").

1. **Focus stays on the control the barista tapped, while it is still on screen**, whether it can still be used (T1f-1 "Start making") or is now blocked, when it stays focusable as `aria-disabled` and is described by its blocked reason (OC-48 "Mark ready"). For T3-6, the tapped control is the item's "Mark unavailable" in T2 that opened T3, as for any dialog closing.
2. **If that control is gone** (OC-20: "Start making" replaced by "Got it"; OC-16 and OC-15: "Undo" gone; "Try again" after it succeeds; T3-6 when the item row no longer has "Mark unavailable"), focus moves to the order's main action now shown in the same card or T2 (its primary button). If the order has no action left, focus moves to the card's "Order {n}" link on T1, or the T2 heading in T2.
3. **If the card has left the board** (the page-level message, OC-31), focus moves to that page-level message, made focusable for this (`tabindex="-1"`), so focus is never lost. This is the only case where focus goes to a message.
4. **A message clearing never moves focus.** No scroll position changes because a message appears or clears.

## Key decisions
- **Clears when the action finishes, not when it's tapped.** This matches the existing OC-24 frame, where "Try again" shows its progress inside the banner, and the Design System's "next successful action" wording.
- **A change the barista didn't make clears the message only if it makes it untrue.** Otherwise OC-48 would keep saying "Can't mark ready…" after the customer had already swapped the item.
- **Focus:** confirmed as UI drew it. New are the fallbacks for when the tapped control is gone, and focus on the page-level message, so focus is never lost.

## Done means
- **Rule and focus rule written into the tablet flow:** yes, §2.15, plus the OC-48 row and a §9 Build note. All six cases you listed are covered: same order on the card and in T2 (rules 1 and 2), just opening T2 (rule 3), a different order (rule 4), the order changing on its own (rule 5) and a reload (rule 6).
- **Revision bumped:** 2026-12-07c in the header and the change log.

## Does the OC-48 preview need changes?
Yes, two small note edits for UI.
- **"Clears" note:** it currently says "on the barista's next action on this card". Suggested replacement: "both lines together, when the barista's next action on this order (on the card or in T2) succeeds; or when Priya's swap or refund stops 'Mark ready' being blocked, or the status changes. Not by opening T2, tapping the blocked 'Mark ready' again or acting on another order. Not kept through a reload. Never on a timer (flow §2.15, 2026-12-07c)."
- **"Focus" note:** correct as it stands. But it cites OC-16 and OC-20 as frames where focus stays on the tapped control. In both, that control ("Undo", "Start making") is gone, so under focus rule 2 focus moves to the card's main action ("Got it" on OC-20). Cite T1f-1 alone, or say "as flow §2.15 focus rule 1".
- **Other frames (optional):** OC-15, OC-16, OC-20 and OC-24 could get a Focus line under rule 2, and OC-31 one under rule 3.

## Open questions
1. **Design System wording:** patterns.md §18 and components.md §7 "Action refused" still say "next action on that card". This doesn't contradict the flow, which now says its rule decides, but it is narrower. Recommended: the Design System owner adds "or in T2, or when the order changes so the message is no longer true; see tablet flow §2.15" at their next revision. Not blocking.
2. **Focus on the page-level message:** this is new, and OC-31 doesn't draw it. Recommended: accept it, and UI adds a Focus note to OC-31. Not blocking.

## Assumptions
None beyond the rule itself, which is all UX decision. QA can trace it by state ID.

## For Build
- The §9 bullet has the implementation rule.
- Keep at most one message per order, held separately from what's on screen.
- On a server update or a reconnect fetch, clear it only if the status differs, or for OC-48 if "Mark ready" is no longer blocked.
- Don't keep it through a reload.
- Focus: the tapped control, then the order's primary action, then the "Order {n}" link or T2 heading. When the message is page-level, focus goes to it with `tabindex="-1"`.
- No new copy, so nothing new to translate.
