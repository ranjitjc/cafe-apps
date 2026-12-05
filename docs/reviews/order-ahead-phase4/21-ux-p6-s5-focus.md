**Agent role:** ux  
**Task:** P6-S5 focus rule (flow 04e)  
**Date:** 2026-12-04

---

The focus rule for P6-S5 is now in the phone flow. I used UI's recommended default and added a few details. I bumped the revision to **2026-12-04e**: my convention is a new label for every change, so UI and QA can point to an exact version.

**File changed (the only one):** /Users/ranjit/dev/git/cafe-apps/docs/ux/order-ahead-phone/flow.md
- Status line: now reads "revision 2026-12-04e (QA Checkpoint 4 fixes; P6-S5 focus rule)".
- P6-S5 row, "What the customer sees" column: the focus rule is appended after the existing "Back online" sentence.
- §6 Accessibility, item 6 (Focus): one new bullet. I added it because that's where every other focus rule lives; it was outside the "row and §10" you named.
- §10 Build note: the existing swap-picker-offline bullet is extended.
- §11 Change log: new row for 2026-12-04e.
- Nothing deleted. No copy keys, statuses, transitions or glossary terms changed.

**Exact wording to pass to UI**

P6-S5 row:
> **Focus on back online:** if the control that had focus is still on screen after the refresh (the same menu item, even if it has moved in the list, or Back), focus stays on it. If it's gone (that menu item is no longer listed, the list changed between P6-S1 and P6-S2, "Refund this item" went away, or the list had not loaded), focus moves to the "Choose a swap for {item}" heading. Moving focus adds no announcement of its own; only the polite back-online announcement is made (section 6, item 4). If P6-S4 applies, focus moves to the message on P6 (section 6, item 6).

§6 item 6, new bullet:
> Swap picker back online (P6-S5): focus stays on the focused control if it's still there; otherwise it moves to the "Choose a swap for {item}" heading, with no extra announcement.

§10 Build note, added to the swap-picker-offline bullet:
> After the refresh, keep focus on the focused control if it still exists (match menu items by identity, not position, so a reordered row keeps focus); otherwise move focus to the "Choose a swap for {item}" heading (focusable from script, not in the tab order), with no extra live-region message. P6-S4 keeps its own rule (focus to the message).

**Key decisions (where I refined UI's default)**
- **A reordered row keeps focus.** It's still the same menu item, so focus follows it. Focus only moves to the heading when the control is actually gone.
- **What counts as "gone":** the menu item is no longer listed; the list switches between P6-S1 and P6-S2; "Refund this item" disappears; or the list hadn't loaded yet (it was P6-S3).
- **What "no announcement" means:** no extra live-region message. The polite back-online announcement already in §6 item 4 still happens. A screen reader will read the heading when focus lands on it, which is normal and not an extra announcement.
- **P6-S4 is unchanged:** the picker closes and focus goes to the message on P6.

**How this meets "Done means":** the focus rule is in the P6-S5 row, in §6 and in §10, with a change-log entry, and the exact wording is quoted above.

**Assumption:** the "Choose a swap for {item}" heading shows in every picker state (P6-S1, S2, S3, S5). It appears 7 times in docs/ui/order-ahead-phone/p6s-swap-picker.html, which fits that. UI should confirm that P6-S2 and P6-S3 show it.

**For other specialists**
- **Build:** the heading must be focusable from script but not in the tab order. Rows must be tracked by which menu item they are, not by their position, so focus survives a reorder.
- **QA:** test four cases on reconnect: the focused row is removed, it's reordered, it stays put, and the list switches from P6-S1 to P6-S2.
- **Translation:** no new copy.

No open questions.
