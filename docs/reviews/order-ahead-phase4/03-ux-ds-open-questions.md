**Agent role:** ux  
**Task:** Finish DS 0.2.0 open questions, tablet state IDs  
**Date:** 2026-12-04

---

All 8 decisions are now written into both flow files, and all 93 rows in the tablet state inventory have unique IDs. I only edited the two flow files. The contract, the glossary, `docs/design-system/` and `docs/ui/` are untouched, nothing was deleted, and no status, transition, status wording, flag, reason, item state or glossary term was renamed or changed.

Files changed:
- /Users/ranjit/dev/git/cafe-apps/docs/ux/order-ahead-tablet/flow.md
- /Users/ranjit/dev/git/cafe-apps/docs/ux/order-ahead-phone/flow.md

## Audit of the interrupted run (tablet)
These were already done, and I didn't add them again:
- the status line;
- §2.1 T1f: refusals and failures clear on the barista's next action (decision 5);
- §2.3 Later today collapsed on load (decision 4);
- §2.9 step 3 ASAP ready-by line (decision 3);
- §2.14 step 2 time's-up text (decision 2);
- §2.15 "When these messages clear" (decision 5).

These were missing or half-done, and I finished them:
- No row IDs at all, although §2.14 already pointed to "OC-38". My numbering makes that reference correct.
- The copy deck note for the time's-up line still said it "replaces ({m} min left)".
- No `finished.empty` key.
- The §3.2 preamble was not fixed.
- TA8 was cited in §2.3 but didn't exist.
- The status line says "see the change log at the end", but there was no change log.

## Changes, tablet flow (before → after)
1. **Note above §3.1 (new):** explains the ID scheme `{screen or component}-{n}`, mirroring the phone's P-IDs. OC rows are numbered in one run across §3.2 and §3.3, and so are T1f rows across §3.1 and §3.3. IDs never show on screen and are never renumbered. A second note says refusals and failures clear on the barista's next action, never by a timer (decision 5).
2. **§3.1, §3.2, §3.3 tables:** no ID column → a new first "ID" column on every row (decision 1).
3. **T1c-1 Collapsed:** trigger "Scheduled orders before their start-by time" → adds "the app has just loaded (collapsed is the default on load) or the barista collapsed it". What the barista sees adds "Stays collapsed until the barista expands it" (decision 4).
4. **T1c-2 Expanded:** what the barista sees adds "Stays expanded until the barista collapses it or the app is reloaded (then collapsed again)" (decision 4).
5. **T1f-1 Conflict refused and T1f-3 Action failed:** add "Message stays until the barista's next action (T1f-3: or a successful retry), never on a timer" (decision 5).
6. **T4-1 Empty:** copy now also names the key `finished.empty` (decision 7).
7. **§3.2 preamble:**
   - Before: timestamps were listed under "Added in T2".
   - After: timestamps (and the ASAP ready-by line, plus "Start by" on scheduled orders) are listed as shown in every state on the board card (T1a) and in T2. Only the payment state, "Total" and "Total refunded" are T2-only ("money never shows on the board card") (decision 8).
8. **OC-25 Running late:** adds that the time-added line goes. On ASAP orders the line shows "Ready around {time}" with the current (moved) ready-by time; scheduled orders show "Pickup at {time}" only. The copy column adds "Ready around {time}" (ASAP) (decision 3).
9. **OC-38 Time's up while offline:**
   - Before: "flag line shows the waiting text", with copy "Time's up. Waiting to reconnect."
   - After: the exact string "Swap or refund needed. Waiting for {first name}" (no minutes, no full stop), with "Time's up. Waiting to reconnect." as the next line of the flag detail (decision 2).
10. **§4.2 copy deck:**
    - new key `offline.times_up.flag` = "Swap or refund needed. Waiting for {first name}";
    - the `offline.times_up` note changed from "Replaces ({m} min left)" to "the next line of the flag detail, directly under offline.times_up.flag";
    - new key `finished.empty` = "No finished orders yet today." (decisions 2 and 7).
11. **§4.1 `order.ready_by.asap` note:** "ASAP only" → adds that {time} is the current ready-by time and the line returns with the moved time when it passes (decision 3).
12. **§6:** new TA8. The collapsed or expanded state of Later today is kept on the tablet for the session only, not on the server.
13. **§9 QA note:** now points to the IDs.
14. **New §10 Change log:** one entry listing every change above, including the ones from the earlier run.

## Changes, phone flow (before → after)
1. **Status line:** "Phase 2, second draft … Not yet reviewed." → "Phase 4, revision 2026-12-04b … Answers to Design System 0.2.0 open questions 3 and 6 are applied (see section 11, change log)."
2. **F32, third bullet:** "Running late. We're working on it." again → adds that the time-added line goes. On ASAP orders it shows "Ready around {time}" with the moved time alongside the Running late wording; scheduled orders show "Pickup at {time}" only (decision 3).
3. **§4.7 preamble pickup line:** adds "if the moved time passes too, 'Ready around {time}' again with the moved time, P6-19" (decision 3).
4. **P6-19:** what the customer sees adds the same ASAP and scheduled rule (decision 3).
5. **P6-14 and P6-16:**
   - Action "—" → "Close" on the confirmation (accessible name "Close message").
   - What the customer sees adds "It stays until the customer closes it, another outcome replaces it, or the customer leaves the order page" (decision 6).
6. **Copy deck:**
   - `common.close_message` location "P0-3, P6-N9" → "P0-3, P6-N9, P6-14, P6-16";
   - `detail.ready_around` location adds "shown again with the moved time if that time passes, P6-19".
7. **§10 Build notes:** added the ready-by rule after the moved time passes, and that P6-14 and P6-16 get "Close".
8. **New §11 Change log:** one entry that names "DS 0.2.0 OQ 3 and 6".

## Tablet ID map
**§3.1**
- **T0-1** Start / Ready to open
- **T1-1** Order list / Loading, first load
- **T1-2** Order list / Error, first load offline
- **T1-3** Order list / Empty
- **T1-4** Order list / Empty now, Later today has orders
- **T1-5** Order list / Populated
- **T1-6** Order list / Refreshing after reconnect
- **T1-7** Order list / Ordering hours end or start
- **T1-8** Order list / Sound blocked
- **T1b-1** Changes summary / Hidden
- **T1b-2** Changes summary / Shown
- **T1c-1** Later today / Collapsed with orders
- **T1c-2** Later today / Expanded
- **T1c-3** Later today / Empty
- **T1d-1** Connection banner / Offline
- **T1d-2** Connection banner / Reconnecting
- **T1d-3** Connection banner / Offline, ordering paused
- **T1d-4** Connection banner / Back online after a pause
- **T1d-5** Connection banner / Back online, no pause
- **T1f-1** Message strip / Conflict refused
- **T1f-2** Message strip / Duplicate refused
- **T1f-3** Message strip / Action failed
- **T4-1** Finished today / Empty
- **T4-2** Finished today / Populated
- **T5-1** Menu screen / Loading
- **T5-2** Menu screen / Load error
- **T5-3** Menu screen / All available
- **T5-4** Menu screen / Some unavailable
- **T5-5** Menu screen / Make available in progress
- **T5-6** Menu screen / Made available
- **T5-7** Menu screen / Menu action failed
- **T5-8** Menu screen / Offline
- **T6-1** Menu dialog / Asking, open orders affected
- **T6-2** Menu dialog / Asking, no open orders affected
- **T6-3** Menu dialog / In progress
- **T6-4** Menu dialog / Done
- **T6-5** Menu dialog / Error

**§3.2 (all Order card)**
- **OC-1** Arrived, ASAP
- **OC-2** Arrived, scheduled
- **OC-3** Arrived with an Unavailable item
- **OC-4** Start-by reached
- **OC-5** No order: payment failed
- **OC-6** No order: refused before payment
- **OC-7** Start making in progress
- **OC-8** Being made, Undo open
- **OC-9** Back to Received
- **OC-10** Being made
- **OC-11** Mark ready in progress
- **OC-12** Ready, Undo open
- **OC-13** Back to Being made
- **OC-14** Ready confirmed
- **OC-15** Undo too late
- **OC-16** Undo refused, order moved on
- **OC-17** Mark picked up in progress
- **OC-18** Picked up
- **OC-19** Cancelled by customer
- **OC-20** Start making lost to a cancel
- **OC-21** Customer cancel refused
- **OC-22** Got it in progress
- **OC-23** Acknowledged
- **OC-24** Got it failed
- **OC-25** Running late
- **OC-26** Add 5 min in progress
- **OC-27** Time added
- **OC-28** Pickup overdue
- **OC-29** Swept, not made
- **OC-30** Swept, not picked up
- **OC-31** Sweep wins over a tap
- **OC-32** Payment state changes
- **OC-33** Offline
- **OC-34** Action sent before dropping
- **OC-35** Notifications setting changed

**§3.3**
- **T2-1** Item row / Can mark unavailable
- **T2-2** Item row / Can't mark unavailable
- **T3-1** Order dialog / Choosing
- **T3-2** Order dialog / Item has no options
- **T3-3** Order dialog / Choice made, showing effect
- **T3-4** Order dialog / In progress
- **T3-5** Order dialog / Error
- **T3-6** Order dialog / Refused
- **T1f-4** Message strip / Menu result after B6
- **OC-36** Swap or refund needed
- **OC-37** Time left updates
- **OC-38** Time's up while offline
- **OC-39** Swapped item Unavailable again
- **OC-40** Swap chosen
- **OC-41** Item refunded by the customer
- **OC-42** Item refunded, no answer
- **OC-43** All items unavailable
- **OC-44** Customer cancels during swap or refund
- **OC-45** Several changes waiting
- **OC-46** Partial: some items refunded, rest still to make
- **OC-47** Made available again

Count: 1 + 8 + 2 + 3 + 5 + 4 + 2 + 8 + 5 + 2 + 6 + 47 = 93. A check confirmed no inventory row is left without an ID.

## How this meets "Done means"
- **All 8 decisions are in.** Decisions 1, 2, 4, 5, 7 and 8 are in the tablet flow; decision 3 is in both flows; decision 6 is in the phone flow.
- **Every tablet row has a unique ID** (93 rows).
- **No contract term changed.** `offline.times_up.flag` uses the contract flag wording with only "({m} min left)." dropped, as you approved. "Ready around {time}" is existing contract copy.

## Open questions and assumptions
- No open questions.
- New assumption TA8: the Later today collapsed or expanded state is kept on the tablet for the session only, not stored on the server. Build should confirm, and it should be revisited if a second tablet is ever added.

## For other specialists
- **Design Systems:** `features/order-ahead-tablet.md` currently refers to tablet rows by their state text. It can now use these IDs; that is your change to make, as I didn't edit `docs/design-system/`. Design Systems should also switch P6-14 and P6-16 to dismissible success banners.
- **UI:** P6-14 and P6-16 now have "Close" (`common.close_message`). The time's-up text on the tablet is two lines.
- **Build:** the session-only Later today state (TA8). The ASAP ready-by line uses the current `readyBy` value on both apps.
- **Translation:** two new tablet keys, `offline.times_up.flag` and `finished.empty`. No new placeholders.
