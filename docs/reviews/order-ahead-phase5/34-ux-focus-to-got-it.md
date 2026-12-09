**Agent role:** ux  
**Task:** focus to Got it  
**Final status:** Final report saved  
**Date:** 2026-12-07

---

I've settled it: "Got it" counts as the main action when there's no primary button the barista can use, as Design Systems recommended. Rule 2 now lists a clear order of preference. I made the edits by reading the file only; nothing was rendered or run.

**File changed:** /Users/ranjit/dev/git/cafe-apps/docs/ux/order-ahead-tablet/flow.md (nothing else was edited or deleted).

**Focus rule 2, exactly as written (§2.15):**

```
2. **If that control is gone** (OC-20: "Start making" replaced by "Got it"; OC-16 and OC-15: "Undo" gone; "Try again" after it succeeds; T3-6 when the item row no longer has "Mark unavailable"), focus moves to the order's main action now shown in the same card or T2 (2026-12-07d). The main action is the first of these that the order shows, in this order of preference:
   1. **its primary button, if it can be used** ("Start making", "Mark ready" or "Mark picked up");
   2. **"Got it"**, whenever the order shows it, even though it isn't a primary button (OC-20 and T3-6 on a Canceled order waiting for "Got it": focus goes to "Got it");
   3. **its primary button shown blocked** (`aria-disabled`, described by its blocked reason, as in rule 1; for example "Mark ready" on OC-36 with no "Got it");
   4. **any other action left for the order**, the first in reading order (for example "Add 5 min" on the card, or another item's "Mark unavailable" in T2);
   5. **if the order has no action left**, the card's "Order {n}" link on T1, or the T2 heading in T2 (for example T3-6 when T2 is read-only).

   Offline (2.14) doesn't change the order: blocked controls stay focusable, so the same choice is made.
```

**Key decisions:**
- **"Got it" counts as the main action.** It comes right after a usable primary button. When an order shows both (OC-40: a swap with "Mark ready" usable), the primary button wins.
- **I added one step the brief didn't mention: a primary button that can't be used comes after "Got it".** Example: "Mark ready" blocked until the customer picks a swap or refund. Focus should land where the barista can act. A blocked button still comes before other actions because, when focused, it reads out why it's blocked.
- **The heading or link is the last resort.** It's used only when the order has no action left, for example T3-6 when T2 is read-only.

**Done means:**
- **Rule 2 states the order of preference:** yes, the five steps above.
- **OC-20 and T3-6 agree with it:**
  - OC-20 now says focus moves to "Got it" (preference 2).
  - T3-6 now says T3 closes and the message shows inline in T2, matching DS 0.6.1. Focus goes back to the item's "Mark unavailable" if it's still there (rule 1); otherwise it follows rule 2, with examples ("Got it" on a Canceled order, "Mark picked up" on a Ready order, the T2 heading when no action is left).
  - I also changed T3-6's Action column from "Close" to "The order's current actions in T2 (for example Got it); Close".
- **Revision bumped:** the header status is now 2026-12-07d, with 07c moved to "Previous", and there's a new change-log row for 2026-12-07d in section 10.

**One edit you didn't ask for:** the section 9 Build note on inline order messages still said "else the order's primary action", which contradicted the new rule. I replaced that with the same five-step order. The change log lists it.

**Open questions:** none. The only judgement call is where the blocked primary button sits (step 3); tell me if you'd rather it went somewhere else.

**For other specialists:**
- **Build:** use the five-step order exactly as written, both for T1 cards and for T2. T3-6 is an inline order message in T2, so the clearing rules in 2.15 apply to it as well.
- **Design Systems:** check that patterns.md §18 and components.md §7 ("Action refused") match this order, including "Got it" and the blocked-button step.
- **No copy changed,** so there's nothing new to translate.
