**Agent role:** ux  
**Task:** P6-14/16 focus, P6-N9 (resume)  
**Final status:** Final report saved  
**Date:** 2026-12-07

---

I've settled both gaps in the phone flow and bumped it to 2026-12-07e. For P6-14 and P6-16 I went further than your recommended default, for a reason you need to confirm (question 1).

**Audit:** the flow was still at 2026-12-07d, with no changes to the P6-14, P6-16 or P6-N9 rules, so the interrupted run left nothing to keep. All edits were made fresh.

**File changed:** /Users/ranjit/dev/git/cafe-apps/docs/ux/order-ahead-phone/flow.md (nothing else edited). Sections touched: header status, rows P2-9, P6-S2, P6-14, P6-15, P6-16 and P6-N9, §5.4.2 (two rows plus a new "Not announced" note), §6 items 4 and 6, and a change-log entry for 2026-12-07e. No copy changed and no keys were added or renamed.

**Where I differ from your default:** you suggested keeping P6-15 → P6-16 polite and silent. But on that route the focused "Refunding…" button sits in the item's notice, and the notice goes away when the refund succeeds, so focus would be lost there too. The checks behind this: the P6-16 frame in the preview has no notice, the flag goes, and the phone app removes the notice. The phone code also confirms that "Refund this item" in the picker closes it straight away into P6-15. So I made both confirmations focused on every route. This also fits components.md §9, which says "every phone message about the customer's own action takes focus", and matches P6-18 and P6-27 to P6-29.

**Decisions as written:**

§5.4.2 rows:
- `| swap.success | P6-14, on every route (swap mode always closes on success) | Urgent (focus) (2026-12-07e) |`
- `| refund.item_success | P6-16, on every route (from P6 or from the picker, P6-S2 → P6-15; the "Refunding…" button goes away on success) | Urgent (focus) (2026-12-07e) |`

§5.4.2 note: "**Not announced (2026-12-07e):** `order.saved_here` (P6-N9). It shows only as part of the order page's first load after placing (rule 1), so it has no live role, nothing is sent to a live region for it, and it doesn't take focus; screen-reader users reach it in page order."

§6 item 6, three new bullets:
- "**Swap and item-refund confirmations (P6-14, P6-16) take focus on every route** (2026-12-07e). Every way to reach them removes the control that had focus: swap mode closes on a successful swap (P2-9 → P6-14), and the item's notice, with its "Refunding…" button, goes away on a successful refund (P6-15 → P6-16). This includes the result arriving after P6-28 (a) or after reconnecting (P6-N3). Render the confirmation, then move focus to it once swap mode has closed. It's Urgent (focus): no live role, nothing sent to a live region (5.4 rule 3). This matches the rule that every message about the customer's own action takes focus (P6-18, P6-27 to P6-29). After "Close", focus moves to the "Order {n}" heading. P6-17 keeps its own rule (above), because it isn't the result of the customer's action."
- ""Refund this item" in the swap picker (P6-S2) closes the picker straight away. Focus moves to that item's "Refunding…" button on P6 (P6-15), the same place it would be after tapping on P6. On success, P6-16 takes focus (above). (2026-12-07e.)"
- "The one-time "saved on this phone" note (P6-N9) never takes focus. After payment, focus starts on the "Order {n}" heading, and the note is reached in page order. After its "Close", focus moves to the "Order {n}" heading. (2026-12-07e.)"

§6 item 4: the swap and item-refund confirmations move from the Polite list to the urgent "(focus)" list. A new line says P6-N9 is not announced.

The P6-14, P6-16 and P6-N9 rows now say the same thing. P2-9, P6-S2 and P6-15 now state where focus goes.

**How this meets "Done means":**
- Both gaps are decided, consistently, in §5.4.2, §6 items 4 and 6, and the state rows.
- The revision is now 2026-12-07e in the header, with a change-log entry that explains why I differ from the default.

**What Design Systems need to change (components.md §9 table):**
- Focused row: add P6-14 and P6-16 ("on every route") to the phone list.
- Silent row: remove P6-14 and P6-16 from its example, leaving "P6-17 when no picker was open".
- P6-N9 fits none of the four ways, because it's present on first load and never announced. Either add a sentence that a banner shown as part of a screen's first load and not announced (phone P6-N9) has no role and no `tabindex` and is read in page order, or widen the Silent row to cover it. Without this, the Polite live row ("Info … banners that don't take focus") would put `role="status"` on it.
- §12 Live region needs no change, since its assertive list doesn't include focused messages.

**What UI needs to change (frames):**
- `docs/ui/order-ahead-phone/p6-order-page.html`:
  - P6-14 banner: add `tabindex="-1"`, no role. Change its "Announce" note to Urgent (focus) and resolve [OPEN: UI Q1].
  - P6-16 banner: the same, and resolve [OPEN: UI Q2].
  - P6-N9 banner (about line 151): remove `role="status"` and add the note "not announced; read in page order; focus after Close: Order {n} heading".
  - P6-15 frame: add the note that from P6-S2, focus lands on "Refunding…".
- `docs/ui/order-ahead-phone/index.html` (about lines 72–75): move P6-14 and P6-16 from Silent to Focused, and remove the "Open (UI Q1, Q2)" paragraph.
- `docs/ui/order-ahead-phone/p6s-swap-picker.html` line 83: add that focus moves to the "Refunding…" button.

**What Build needs:**
- P6-14 and P6-16: render the banner with `tabindex="-1"` and no role, and don't send its text to the live region. Move focus to it once swap mode has closed. The phone currently treats these as polite (order.test.tsx "P6-15 / P6-16 … (polite)"), so those tests need updating.
- P6-S2 → P6-15: move focus to that item's "Refunding…" button.
- P6-N9: no role, no announcement.
- Nothing to translate.

**Assumption (labeled):** I assumed nothing else on the order page should take focus instead, for example the "Order {n}" heading. That would read only the heading and miss the confirmation, so the banner is the better target. Screen-reader testing in QA, per DS §9, confirms each confirmation is read once and in full.

**Questions:**
1. Do you accept focus on every route for P6-14 and P6-16, rather than keeping P6-15 → P6-16 polite? It matters because the polite version leaves focus on a button that disappears. My recommendation is to accept. If you want the original default instead, that route would still need somewhere for focus to land, such as the "Order {n}" heading, with a polite announcement.
2. Is "Order {n}" heading the right place for focus after "Close" on P6-14, P6-16 and P6-N9? It matters because the flow now states it, but the 2026-12-04b decision didn't. My recommendation is yes: it matches the preview notes and DS §9 ("the page heading").
