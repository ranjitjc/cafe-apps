**Agent role:** design-systems  
**Task:** live regions and OC-34, DS 0.6.4 (resume)  
**Final status:** Final report saved  
**Date:** 2026-12-07

---

## Design system 0.6.4: the follow-ups are finished

All four "Done means" items are met. `tokens.css` was not touched.

**What I found from the interrupted run.** It had already rewritten the components.md §9 "How a banner is announced" Focused and Urgent live rows for phone flow 07d and OC-34. That covers P3-7, P6-18 however it's reached, P6-17's two modes, and the "wait for UX" note, which was already gone. I checked it against the flow and kept it. Nothing else had been done: the version headers still said 0.6.3, and there was no changelog row and no README, §12, patterns or spec edits.

### Files changed (all in `/Users/ranjit/dev/git/cafe-apps/docs/design-system/`)

**`components.md`** (header now 0.6.4)
- **§12 Live region**
  - "Not for" now says messages that take focus are read by focus and never sent to either live region (phone flow §5.4 rule 3).
  - The Variants line is replaced by a table:
    - The assertive region (phone only) gets only the flow's plain "Urgent" announcements: Ready, Swap or refund needed, the 1-minute warning, and Canceled for P6-22 to P6-25.
    - Every "Urgent (focus)" message is listed as never going to a live region. That covers the too-late message, the system-cancellation conflict, P6-N4, Payment failed, P3-7, refused before payment (P3-8 to P3-11a, P4-6), P6-18, P6-27 to P6-29, and P6-17 when it closes a picker or swap mode.
  - New "Follow-on announcements" rule: `a11y.cancelled` after P6-26 (also reached from P6-C6 or P2-12) is polite, is set only after focus has moved, and is never assertive.
- **§9 rules**
  - "Never switch modes" now names P6-17's two modes and OC-34's two modes, and says P6-18 is always focused.
  - "Follow-on announcements" now says polite and points to §5.4 rule 5. It no longer leaves the priority to UX.
- **§8 Accessibility:** the line about announcing changes now matches §12.

**`patterns.md`** (header now 0.6.4)
- **§5 refused row:** OC-34's late result is focused only if focus was still on that card; otherwise it is `role="alert"`.
- **§18 table row:** the page-level message now covers OC-34 as well as OC-31.
- **§18 "Inline order messages":** the focus sentence now includes OC-34 when focus rule 3 applies.
- **§18, new bullet "OC-34 page-level message":** the mode is chosen when the message appears and never switched.
  - **Focused** (`tabindex="-1"`, no `role`, the same markup as OC-31) when focus rule 3 moves focus to it.
  - **Urgent live** (`role="alert"`, no `tabindex`, never focused, container in the page before its text is set) when the barista has moved on.
  - It looks the same either way and clears the same way as OC-31.

**`features/order-ahead-tablet.md`** (now 0.6.4)
- New "Changed in 0.6.4" note.
- The inline-messages rule now mentions OC-34.
- Row OC-34 is rewritten to cover all three cases: inline, page-level (in one of its two modes), and the action applied with the card leaving the board.

**`features/order-ahead-phone.md`** (now 0.6.4)
- The header cites flow 07d.
- New "Changed in 0.6.4" note.
- The announcement rule now matches §12.
- The focused-banner rule lists P3-7, P6-18 and P6-17's two modes.
- Rows updated: P3-7, P6-17 (both modes), P6-18 (focused however it's reached) and P6-26 (polite follow-on after focus).

**`README.md`** (now 0.6.4)
- The version line lists 0.6.4 as one of the versions that left `tokens.css` unchanged.
- "Built against" now cites phone flow 2026-12-07d.
- "Open questions (0.6.2)" is now "all answered", with a table: Q1 polite after focus, Q2 P3-7 focused, Q3 P6-18 focused, plus P6-17's two modes. The original questions are kept as history.
- New 0.6.4 changelog row (patch).

### Reuse ladder, additions and deprecations
- Every part used is an existing one (rung 1). The OC-34 rule applies §9's existing four-mode rule to an existing banner.
- No additions were proposed, accepted or rejected, and there are no deprecations.
- Why it's a patch: no token, part, variant or option changed.

### What UI needs to change
- `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-tablet/order-card.html`, OC-34 frame notes (lines 478 and 480): the "Order already left the board" and "Late result" paragraphs should say which mode the page-level message takes. That is focused (no `role`) when focus rule 3 moves focus to it, and `role="alert"` with no `tabindex` when the barista has moved on. The drawn card frame (inline `role="alert"`) is already correct.
- The phone previews already match, so they need no change. I checked three frames:
  - P3-7 in `p3-basket.html` has `tabindex="-1"` and no role.
  - P6-18 in `p6-order-page.html` is focused.
  - The P6-17 notes in the same file already describe both modes.

### What Build needs to change or confirm
- **Phone live regions:**
  - No "Urgent (focus)" key may reach the assertive region.
  - `a11y.cancelled` after P6-26, P6-C6 or P2-12 goes to the polite region, after focus has moved.
  - P6-17 is focused when it closes a picker or swap mode; otherwise it is a silent banner announced through the polite region.
  - The uncommitted `packages/orders/src/strings.ts` already has this shape (`announcementPriority` with `followOnAfterFocus`, and `announcementDelivery` with `closesSwap`). Build should check that the apps use it this way.
- **Tablet:** the page-level `MessageBanner` used for OC-34 has to choose focused (no role, `tabindex="-1"`) or `role="alert"` when it is rendered, and never switch on the same element.
- No token or component API changes.

### Open questions and assumptions
None open. One wording choice: I wrote OC-34's "focus rule 3 applies" as "focus was still on that order's card when the result arrived", which is the tablet flow's OC-34 wording. The flow doesn't say what happens when T2 is open on that order, so I didn't add a T2 case. If UX moves the phone flow to 07e (P6-14, P6-16, P6-N9), I'll check it against §9 and §12 in a later pass.
