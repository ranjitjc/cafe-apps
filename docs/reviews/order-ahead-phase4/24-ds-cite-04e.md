**Agent role:** design-systems  
**Task:** Cite phone flow 04e  
**Date:** 2026-12-04

---

I've updated the design-system references for phone flow revision 2026-12-04e. Both files now cite 04e and the P6-S5 row has the back-online focus rule. I only edited `docs/design-system/`. `tokens.css` is untouched, the version stays 0.3.1 and nothing was deleted except the wording I replaced.

**Changes**
1. `/Users/ranjit/dev/git/cafe-apps/docs/design-system/README.md`
   - **"Built against" (line 6):** it now says the phone flow is at **2026-12-04e** (change log §11, adds the P6-S5 back-online focus rule) and the tablet flow stays at **2026-12-04d** (change log §10). The text after that is unchanged.
   - **Changelog, 0.3.1 row:** I added a "Phone flow 2026-12-04e (same version)" note. It covers the 04e references (tablet stays 04d), the P6-S5 focus rule, the new line in patterns.md §15, and why this is a clarification only: no part, token or code value changes.
2. `/Users/ranjit/dev/git/cafe-apps/docs/design-system/features/order-ahead-phone.md`
   - **Header (line 3):** it now cites the source flow at **2026-12-04e**, noting that 04e adds only the P6-S5 focus rule.
   - **P6-S5 row:**
     - The "Back online" cell now says P6-S4 keeps its own focus rule.
     - A new "Focus back online" entry cites flow 2026-12-04e, §6 Accessibility, "Swap picker back online (P6-S5)".
     - Focus stays on the focused control if it still exists after the refresh. Menu-item rows are matched by identity (menu item ID), not position.
     - Otherwise focus moves to the "Choose a swap for {item}" heading (`tabindex="-1"`), with no extra announcement.
     - The entry links to patterns.md §15 "A blocked list".
3. `/Users/ranjit/dev/git/cafe-apps/docs/design-system/patterns.md`, §15 "A blocked list"
   - **Added one sentence:** when the list unblocks and refreshes, focus stays on the focused control if it still exists (rows matched by item identity, not position). Otherwise it moves to the list's heading (`tabindex="-1"`) with no extra announcement (phone flow 2026-12-04e, P6-S5).
   - **Why I added it:** the next bullet ("the control becomes usable in place") doesn't cover a list whose rows can change when it refreshes. Without the line, a future blocked list could get a different rule.

**Done means**
- README "Built against" and the phone spec header both cite phone flow 2026-12-04e; the tablet stays at 04d.
- The P6-S5 spec row has the focus rule and cites the flow.

**For others**
- **UX:** the flow's focus bullet (flow.md line 770) says only "if it's still there". It doesn't say rows are matched "by identity, not position" or give the heading `tabindex="-1"`. Those two details come from your brief. Please check they appear elsewhere in flow 04e (I didn't search the rest of the flow for them); if they don't, UX may want to add them there.
- **Build:** no change to tokens or components. When the P6-S5 list refreshes, the code needs to keep track of the focused row by menu item ID, and fall back to the heading, which must be focusable from script (`tabindex="-1"`).
- **UI:** if the P6-S5 preview has notes on focus behaviour, they should match this rule.
- **No other changes:** no additions or deprecations, and no open questions.
