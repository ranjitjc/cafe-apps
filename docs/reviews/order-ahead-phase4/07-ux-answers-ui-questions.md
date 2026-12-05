**Agent role:** ux  
**Task:** Answer UI questions, contract clarification C1  
**Date:** 2026-12-04

---

## Summary
I answered all 9 questions (C1, phone P1/P2/P3/P5, tablet T1/T2/T5/T8) in the UX docs. Every answer is in the file's copy deck where it is copy, and each file I touched has a change-log entry. I accepted UI's recommended default in every case, but four answers add something to it: T1 got a new state ID, T5 a new string, T2 a Label-in-Name fix, and P2 a definition of {count}. I did not rename or delete any status, transition, status wording, flag, reason, item state or glossary term. I did not touch `docs/design-system/` or `docs/ui/`.

**Files changed**
- `/Users/ranjit/dev/git/cafe-apps/docs/ux/order-ahead/order-contract.md`: new changelog entry "Revision 4, Phase 4 clarification (2026-12-04)" (the revision number is unchanged), and the §3 Pickup time and Ready-by time rows.
- `/Users/ranjit/dev/git/cafe-apps/docs/ux/order-ahead-phone/flow.md`: now revision 2026-12-04c; change log in §11.
- `/Users/ranjit/dev/git/cafe-apps/docs/ux/order-ahead-tablet/flow.md`: now revision 2026-12-04c; change log in §10.

## Answers to pass to UI (question → decision → where)

**C1. Ready-by line in later statuses** → The ready-by line shows only while the status is Received or Being made. On ASAP orders that is "Ready around {time}" or the time-added line; on scheduled orders it is the time-added line under the pickup line, when it applies. It is hidden on Ready, Picked up and Cancelled on both apps. On the tablet that includes Cancelled cards waiting for "Got it" and T4 Finished today. If Undo of Mark ready (B4) puts the order back to Being made, the line comes back, with Running late if the ready-by time has passed. The pickup line ("ASAP" / "Pickup at {time}") is unchanged and shows in every status. `readyBy` stays in the data.
→ Contract: changelog "Revision 4, Phase 4 clarification" and §3 Ready-by time row.
→ Phone: 3.2 step 9, 4.7 preamble ("Ready-by line" paragraph), P6-5, P6-6, `detail.ready_around` location note, §10 Build note.
→ Tablet: 3.2 preamble, OC-12, OC-13, notes on `order.ready_by.asap` and `line.time_added`.
→ This also answers phone UI Q6 and the tablet's ready-by question: Ready cards no longer show both "Ready around {time}" and "Ready {time}".

**P1. Back action label** → The visible text is "Back" (new key `common.back`). The accessible name starts with "Back" and says where it goes:
- P2 add mode and P3: "Back to menu"
- P2 edit mode and P4: "Back to basket"
- P2 swap mode: "Back to swaps"
- P5: "Back to pickup time"
- P6-S: "Back to Order {n}"

P5 has no back action while Paying or Checking payment (this confirms what UI already built).
→ Phone F1, copy deck §5.2 `common.back`, §6 item 1.

**P2. Singular count** → The accessible name is "Basket, 1 item" when {count} is 1 and "Basket, {count} items" otherwise. An empty basket is just "Basket". {count} is the number of items (basket lines, per the glossary meaning of "item"), not the total quantity, so 2 x Latte plus 1 croissant is 2. UI should check its P1 sample values: "Basket, 3 items" looks like it was counted by quantity.
→ Phone P1-2, copy deck `menu.basket_button`.

**P3. Two "Change" links on P5** → Accessible names are "Change items" and "Change pickup time" (new key `pay.change`). In P5-3 the visible "Change pickup time" (`pay.change_pickup`) uses the same name.
→ Phone P5-1, copy deck `pay.change` and `pay.change_pickup`, §6 item 1.

**P5. P4-7 Closed, "Later today" blocked** → No new string. "ASAP" stays chosen and "Later today" can't be chosen, so no times are offered. The P0-1 closed banner is the reason, and it is tied to "Later today" as its accessible description. "Continue" still works. This is recorded as an explicit exception to the blocked-controls rule.
→ Phone P4-7.

**T1. Empty Received / Being made / Ready group** → The group keeps its heading in place with no cards and no text under it, and nothing is announced. When all three groups are empty, T1-3 or T1-4 applies as before. The frame UI marked "[COPY NEEDED]" under T1b-1 should be relabelled T1-9.
→ Tablet 2.3 rule 7 (new) and new row T1-9.

**T2. Accessible names for repeated buttons**
- "Start making, Order {n}", "Mark ready, Order {n}", "Mark picked up, Order {n}".
- "Mark unavailable, {menu item}" on a T2 item row and on T5 entries; "Mark unavailable, {option}" on T5 option entries.
- The T3 and T6 dialog confirms keep the plain name "Mark unavailable".
- **Change you didn't ask for:** the "Make available" accessible name is now "Make available, {menu item}" / "Make available, {option}", replacing "Make {menu item} available". The old name didn't contain the visible text "Make available", which fails WCAG 2.5.3 Label in Name. The T1f-4 shortcut uses the same name.

→ Tablet copy deck 4.1 (`action.start_making`, `action.mark_ready`, `action.mark_picked_up`, `action.mark_unavailable`, `action.make_available`), §5 item 8.

**T5. T1-6 Refreshing after reconnect** → "Can't be used while the tablet is offline." was misleading there, so there is a new string, `blocked.refreshing`: "Can't be used until the tablet is back online." The glossary defines "back online" as connected and fetched, so the wording is true while the fetch runs. It applies to every order and menu action and "Got it", on T1, T2 and T5.
- Once connected, the "Tablet offline…" banner line goes.
- "Reconnecting…" stays until the fetch finishes.
- Any paused line also stays until then, because ordering only resumes after the fetch (S6).
- After the fetch, T1d-4 or T1d-5 shows as before.

`blocked.offline` is still used while there is no connection.
→ Tablet 2.14 step 5, T1-6, copy deck 4.2 (`blocked.refreshing` is new; the `blocked.offline` note is updated).

**T8. OC-44, item keeps "Unavailable" after a cancel** → As designed. Contract §2.4 gives no way out of Unavailable on a cancel, so the item keeps "Unavailable" (and its "Swapped from" line) on the Cancelled order. The status says nothing is to be made. The phone (P6-22) shows the same, and the same applies to a closing sweep (OC-29).
→ Tablet OC-44.

## What Design Systems must change in its specs
1. **components.md §8, slot 5 "Shown when" and the "Ready-by line rule":** add that slot 5 shows only when `status` is `received` or `being_made`. It is empty for `ready`, `picked_up` and `cancelled`, and comes back after B4. Slot 4 (pickup line) stays "Always". The slots table currently says "See rule below", and the rule has no status condition.
2. **features/order-ahead-phone.md and the tablet features file:** anywhere a Ready, Picked up or Cancelled state lists slot 5 content, remove it.
3. **Tablet features spec, empty group (patterns §3):** for a group that is empty while others aren't, it currently calls for an empty-state title. Change it to heading only, no title.
4. **Tablet features spec, accessible names:** if it records "Make {menu item} available", change it to "Make available, {menu item}" / "Make available, {option}".
5. **Tablet features spec, T1-6:** add the new `blocked.refreshing` reason and the banner behaviour (offline line drops; "Reconnecting…" and any paused line stay until the fetch finishes).

## Notes for other specialists
- **Build:** keep slot 5 visibility tied to status (show it again on B4). Plural rules for the basket name. Swap the blocked reason when the tablet is connected but still fetching.
- **Translation:** new keys are phone `common.back` (and its five accessible names) and `pay.change`, and tablet `blocked.refreshing`. The accessible names in tablet 4.1 are new or changed. The basket name needs real plural forms.
- **QA:** check the new tablet state T1-9, and check that the ready-by line is absent on Ready, Picked up and Cancelled on both apps and comes back after B4.

## Open questions and assumptions
None blocking. One thing UI should look at: the P1 sample basket counts may use total quantity rather than lines (see P2).
