**Agent role:** ux  
**Task:** QA CP4 fixes  
**Date:** 2026-12-04

---

All five QA Checkpoint 4 fixes are recorded as you decided them, and I don't disagree with any of them. A search of `docs/ux/` now finds no "Refund {item}", "Refund Latte" or "Add 5 minutes".

**Files changed (each has a change-log entry):**
- /Users/ranjit/dev/git/cafe-apps/docs/ux/order-ahead-phone/flow.md (now revision 2026-12-04d)
- /Users/ranjit/dev/git/cafe-apps/docs/ux/order-ahead-tablet/flow.md (now revision 2026-12-04d)
- /Users/ranjit/dev/git/cafe-apps/docs/ux/order-ahead/order-contract.md (added to the existing "Revision 4, Phase 4 clarification" entry; the revision number is unchanged)

No status, flag, reason, item state or glossary term was renamed. Nothing was deleted except text I replaced.

## Changes (file, section: before → after)

**1. QA #1, "Refund this item" accessible name (phone flow)**
- P6-11, Copy column: accessible names "Choose a swap for {item}", "Refund {item}" → "Choose a swap for {item}", "Refund this item, {item}" (tagged QA #1, WCAG 2.5.3).
- P6-S2, Copy column: the accessible name wasn't stated → now says "Refund this item" (accessible name "Refund this item, {item}").
- Copy deck 5.1, `action.refund_item` note: "B6, C6" → adds accessible name "Refund this item, {item}" (e.g. "Refund this item, Latte") on P6-11 and P6-S2.
- Copy deck 5.1, `action.choose_swap` note: adds accessible name "Choose a swap for {item}" (unchanged; now written down).
- §6 item 1 example: "Refund Latte" → "Refund this item, Latte".

**2. QA #9, "Add 5 min" accessible name (tablet flow)**
- Copy deck 4.1, `action.add_time`: "Add 5 minutes, Order {n}" → "Add 5 min, Order {n}" (note: follows the "{visible label}, {target}" pattern). That row was the only place in `docs/ux/` that used the old name.

**3. QA Q1 / #3, "Total refunded" while a refund is in progress**
- Tablet OC-32, "What the barista sees": "Payment label and totals update (T2)" → adds: while a refund is in progress (before S7), T2 shows "Refund in progress" and "Total refunded {amount}", with {amount} as it will be once confirmed, the same as phone P6-P4. S7 then changes only the payment label.
- Tablet 3.2 preamble: "(when above zero)" → "(when above zero, including while a refund is in progress: OC-32)".
- Tablet `pay.total_refunded` note: "Only when above zero" → adds "Shown while 'Refund in progress' too, with {amount} as it will be (OC-32, contract §3)".
- Contract changelog, existing "Revision 4, Phase 4 clarification" entry: adds that "Total refunded {amount}" counts a refund still in Refund in progress, so both apps show the line with the amount as it will be, and S7 changes only the payment state.
- Contract §3, Total refunded row Notes: "Sum of all item refunds, swap price differences and full refunds." → adds "including any still in Refund in progress … S7 changes only the payment state." I also changed this row, not just the changelog, because the row itself was the ambiguous part.
- Phone: no change needed, because P6-P4 already shows the line with the amounts as they will be.

**4. QA #14 and P2-11 (phone flow)**
- P2-11, Action column: "Wait. Back: P6." → "Wait. Back: P6-S ("Back to swaps")."
- New row P6-S5 (full content below).
- Copy deck: `conn.offline` adds P6-S5. `blocked.swap_offline` changes from "P2-11" to "P2-11, P6-S5" (on P6-S5 it is tied to each blocked menu item). `countdown.offline` and `countdown.offline_ended` add P6-S5.
- New key `blocked.refund_offline`: "You can refund once you're back online."
- F36 gets a new sub-bullet for offline in the swap picker. In section 4.14, "P6-S1 to S4" becomes "P6-S1 to S5", and P6-S5 is added to the §5.5 coverage row. Section 10 Build note added.

**5. QA #4, the phone side of tablet OC-44 (phone flow)**
- P6-22, "What the customer sees": adds that if the order is cancelled during swap or refund (C3 while Received with the flag), these are dropped: the "Swap or refund needed" label, every per-item notice, its time left, the 1-minute warning and the buttons, and no choice windows remain. Each item keeps its item state: an Unavailable item still shows "Unavailable", plus "Swapped from {old item}" if it had one (contract §2.4). Items already Swapped or Item refunded keep those labels. Nothing reads as still to be made. Section 10 Build note added.

## New state row for UI to design: P6-S5
- **ID:** P6-S5
- **Screen:** Swap picker
- **State:** Offline
- **Trigger:** The connection drops while the picker is open. It can't be opened while offline, because "Choose a swap" is already blocked on P6-N1.
- **What the customer sees:**
  - The offline notice, as on P6-N1.
  - The list stays as last loaded, so the customer can still look, but no menu item can be chosen. Each is blocked, with the reason next to the list and tied to each menu item as its description.
  - If P6-S2 (nothing to swap) was showing, "Refund this item" is blocked with its own reason.
  - If the list hadn't loaded yet (P6-S3), the notice and the reason replace "Loading swaps…".
  - The item's time left keeps counting down on the phone, with the P6-N1a note, and its "time's up" note if that count ends.
  - Focus doesn't move. The offline notice is announced politely.
  - **Back online:** the block lifts and the list refreshes (availability and prices) to P6-S1 or P6-S2. If S1 or a system cancellation happened meanwhile, P6-S4 applies.
- **Copy:**
  - "You're offline. Last updated {time}." (`conn.offline`) + new: "You can choose a swap once you're back online." (`blocked.swap_offline`).
  - When P6-S2 was showing, instead: new "You can refund once you're back online." (`blocked.refund_offline`).
  - Time left: "Choose within {m} min or we'll refund it." + "You're offline, so this time may be out of date." (`countdown.offline`). After the phone's count ends: "Time's up. We'll show what happened when you're back online." (`countdown.offline_ended`).
- **Action:** Wait; it unblocks on its own. Back goes to P6 ("Back to Order {n}"), which shows P6-N1.
- **Contract ref:** §5.5, §5.1 Time left

## Things to note
1. **The offline notice in P6-S5 is not the P0-4 banner itself.** You recommended P0-4, but P0 banners are defined only for P1 to P5, and the picker sits on P6. So P6-S5 uses the P6-N1 notice, which has the same `conn.offline` text. The text is identical either way; tell me if you want it described as P0-4 instead.
2. **I added one new string, `blocked.refund_offline` ("You can refund once you're back online.").** It covers the no-swaps case (P6-S2), where `blocked.swap_offline` would be wrong. It follows the existing `blocked.order_offline` rule of naming only the actions allowed. If you'd rather not add a string, the default would be the existing "You can swap or refund once you're back online.", but that offers a swap that doesn't exist. My recommendation is to keep the new key.
3. **The change-log entries don't quote the old names.** I described them instead ("Refund" followed by the item name; the spelled-out "minutes" form), so the "Done means" search comes back clean.

## For other specialists (outside `docs/ux/`, not edited by me)
- **Design Systems:** `docs/design-system/components.md` line 462 still says "Refund {item}", and `docs/design-system/features/order-ahead-tablet.md` line 18 still says "Add 5 minutes, Order {n}". Lines 77 of `components.md` and 157 of `docs/design-system/features/order-ahead-phone.md` probably have the same thing, but I couldn't see those lines in full.
- **UI phone:** in `docs/ui/order-ahead-phone/`, `p6-order-page.html` lines 406 and 1048 use `aria-label="Refund Latte"`, and `p6s-swap-picker.html` lines 75 and 80 do too. P6-S5 needs a frame.
- **UI tablet:** in `docs/ui/order-ahead-tablet/`, `order-list.html` line 169 and `order-card.html` lines 195, 350, 355 and 366 use "Add 5 minutes, Order {n}". T2 needs "Total refunded {amount}" in the Refund in progress state.
- **Build:**
  - P6-S5 behaviour: keep the list visible, block the choices, keep Back working, refresh on reconnect.
  - P6-22: drop the flag, notices and windows on a cancel, but keep each item's state.
  - On both apps, `totalRefunded` includes refunds still in progress.
- **Translation:** new key `blocked.refund_offline`, plus the changed accessible names "Refund this item, {item}" and "Add 5 min, Order {n}".
