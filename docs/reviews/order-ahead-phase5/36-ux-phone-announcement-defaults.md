**Agent role:** ux  
**Task:** phone announcement defaults  
**Final status:** Final report saved  
**Date:** 2026-12-07

---

I've written all three accepted defaults into the phone flow, made §5.4 match the Design System 0.6.2 rule, and bumped the revision to 2026-12-07d with a change-log entry. No copy text changed, no key was added or renamed, and nothing was deleted. I only edited `/Users/ranjit/dev/git/cafe-apps/docs/ux/order-ahead-phone/flow.md`.

**Sections changed**
- **Header status:** now revision 2026-12-07d. 2026-12-07c is listed as the previous revision.
- **§5.4 rules:**
  - Rule 3 now says that when focus moves to a message, focus does the announcing. The message has no live role, and nothing for it goes to either live region.
  - Rule 3 also explains that "Urgent (focus)" means the customer hears it at once because focus moves. It does not mean the urgent (assertive) live region.
  - Rule 4 now makes clear that plain "Urgent" means the urgent (assertive) live region.
  - New rule 5: an announcement that follows a focused message is sent only after focus has moved, and always politely, never urgently.
- **§5.4.1, `a11y.cancelled`:** stays urgent for P6-22 to P6-25. After P6-26 (also reached from P6-C6 or P2-12) it is now polite, sent after focus has moved.
- **§5.4.2:**
  - The `conflict.system_cancelled` row now says the `a11y.cancelled` that follows it is polite and waits for focus.
  - New row: `checkout.connection_dropped`, P3-7 (also reached from P5-15), "Urgent (focus)".
  - `refund.already` (P6-18) changes from "Polite" to "Urgent (focus)".
  - `refund.window_ended` (P6-17) changed too; see the first note below.
- **§6 item 4 (announcement priorities):**
  - Each focused message in the urgent list is now marked "(focus)", with a line explaining what that means.
  - P3-7 and P6-18 are added to that list.
  - `a11y.cancelled` after P6-26 is now listed under polite.
- **§6 item 6 (focus):** three new bullets:
  - P3-7 takes focus, like P3-8.
  - P6-18 takes focus however it's reached, including straight from "Refund this item".
  - The general rule: a focused message has no live role, focus moves to it after any dialog, picker or swap mode has closed, and any follow-on announcement is polite and waits for focus.
- **§11 change log:** new 2026-12-07d entry.

**Done means**
- **All three defaults are in the flow:**
  - `a11y.cancelled` is polite and waits for focus (§5.4.1, §5.4.2, §6 item 4).
  - P3-7 is "Urgent (focus)" (§5.4.2, §6 items 4 and 6).
  - P6-18 is "Urgent (focus)" (§5.4.2, §6 items 4 and 6).
- **§5.4 matches DS 0.6.2:** rules 3 to 5 say focus does the announcing, nothing for a focused message goes to a live region, and a follow-on waits for focus.
- **Revision bumped:** 2026-12-07d in the header and the change log.

**Notes**
1. **One small change beyond the three items.** §5.4.2 listed `refund.window_ended` (P6-17) only as polite, but §6 item 6 already moves focus to that message when it closes a swap picker or swap mode (P6-S4, P2-10). That would have meant reading it twice, which 0.6.2 rules out. The row now says: polite when no picker or swap mode was open, "Urgent (focus)" when it closes one, decided when the message appears. This matches what Design Systems says about P6-17. Say if you'd rather I take it out.
2. **`a11y.cancelled` also covers P2-12.** The 5.4.2 row already used it there, so the polite, wait-for-focus rule applies to P2-12 too.

**For other specialists**
- **Design Systems:**
  - README "Open questions (0.6.2)" Q1 to Q3 can be marked answered by phone flow 2026-12-07d.
  - components.md §12 lists, under the urgent (assertive) region, messages that now take focus instead: the too-late message, the system-cancellation conflict, Payment failed and refused before payment. It should say these are read by focus and never sent to the urgent region. That's their file, so I didn't edit it.
- **Build:**
  - P3-7 and P6-18 banners take focus: no live role, rendered first, then focused.
  - `a11y.cancelled` after P6-26, P6-C6 and P2-12 goes to the polite region after focus has moved. It stays urgent for P6-22 to P6-25.
  - P6-17 uses the focused or polite mode depending on whether a picker or swap mode was open when it appeared.
- **QA:** check with screen readers that P3-7 and P6-18 are each read once and in full when focused, and that `a11y.cancelled` doesn't cut off the P6-26 message.
- **Translation:** nothing, since no copy changed.

No open questions.
