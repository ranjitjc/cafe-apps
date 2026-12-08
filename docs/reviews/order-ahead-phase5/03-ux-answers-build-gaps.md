**Agent role:** ux  
**Task:** answers Build gaps (round 1)  
**Final status:** Final report saved  
**Date:** 2026-12-07

---

I've settled all five gaps in the UX docs. Two of Build's defaults are right as they stand (gaps 1 and 3). Three need code changes: the summary words in gap 1, the cue storage in gap 4 and an extra message line in gap 5. On the phone (gap 2), the derived announcement keys need replacing. I edited only `docs/ux/`; nothing was deleted or committed.

**Files changed**
- /Users/ranjit/dev/git/cafe-apps/docs/ux/order-ahead-tablet/flow.md, now rev **2026-12-05a**, with a change-log entry in §10.
- /Users/ranjit/dev/git/cafe-apps/docs/ux/order-ahead-phone/flow.md, now rev **2026-12-05a**, with a change-log entry in §11.
- /Users/ranjit/dev/git/cafe-apps/docs/ux/order-ahead/order-contract.md: one dated entry, "Revision 4, Phase 5 clarification (2026-12-05)", in the changelog and in §5.4. The revision number is unchanged. **This needs routing through you.**

| # | Decision | Exact wording or keys | Files and sections | Build default |
|---|---|---|---|---|
| 1 | The summary counts **orders**, each once. One "Got it" clears every change on an order, so the words now match what is counted. | `changes.one` "1 order to check"; `changes.many` "{count} orders to check". The keys stay the same. | Tablet §2.1 (T1b), T1b-2, copy deck §4.2 | **Counting is right; the strings need changing.** They are currently "1 change to check" and "{count} changes to check". |
| 2 | Every phone screen-reader announcement now has a key and exact wording, in new copy deck §5.4. There are 9 new strings, plus a list of existing messages that are announced with their own text, each with its priority (urgent or polite). Four usage rules: announce only changes, one announcement per change, no second announcement when focus moves to a message, and urgent versus polite. | New: `a11y.status` "Order {n}, {status}."; `a11y.cancelled` "Order {n}, Cancelled, {customer reason label}."; `a11y.unavailable` "Order {n}, {status}, Swap or refund needed. Unavailable: {item}."; `a11y.running_late` "Order {n}, {status}, Running late."; `a11y.time_added` "Order {n}, {status}. Now ready around {time}."; `a11y.pickup_overdue` "Order {n}, Ready. Your order is waiting at the counter."; `a11y.payment` "Order {n}, {payment state}."; `a11y.back_online` "Back online."; `a11y.basket_unavailable` "{menu item} in your basket is unavailable." | Phone header (placeholders), §6 item 4, new §5.4, §10 | **`a11y.status` is confirmed word for word. Replace `a11y.status_with_label`** with `a11y.cancelled` (same text on screen), `a11y.unavailable` (now also names the item) and `a11y.running_late` (same text on screen). The other new keys need adding. |
| 3 | **Confirmed.** The closing sweep clears any change still waiting for "Got it" on a swept order: the cue goes, the order leaves the count, and the reminder stops if nothing else is waiting. The server records this, so a reload doesn't bring the change back. A new point Build should check: an order that was **already Cancelled** before closing and still waiting for "Got it" is not swept. It stays marked until the barista taps "Got it", and only then does the list show its empty state. | No new copy. | Tablet §2.3 rule 3, §2.13 steps 2 and 4, OC-29, OC-30, `cue.change` note, §9; contract changelog and §5.4 | **Right.** Build and the server should make sure the cleared change is stored on the server, and that already-Cancelled orders still need "Got it" at closing. |
| 4 | Both cues ("Just in", "Time to start") **survive a reload**. They are kept in the tablet's own browser storage for today, not on the server. After a reload, cues come back as they were, with no sound replayed. An order that arrived during the reload gets the normal arrival alert and "Just in", as after being offline. An order that reached its start time during the reload gets the start-by alert and "Time to start". If the tablet has no record (browser data cleared, or a replacement tablet), open orders show no arrival or start-by cues, so the list is never flooded. Later today's collapsed or expanded state stays session-only. | No new copy. | Tablet §2.2 entry 1, §2.5 table and new rule 8, `cue.arrival` and `cue.start_by` notes, new assumption TA9, §9 | **Needs changing.** Session-only memory loses cues on reload and misses arrivals during the reload. The build doc's plan to mark every unseen Received order "Just in" after a reload should **not** be done. |
| 5 | The general refusal message stays, because the contract (§5.8) has only one exception (late Undo). A second line explains why. No extra alert. In the reverse case (Mark ready reaches the server first), the existing refusal in the mark-unavailable dialog (T3-6, "It's now Ready.") already covers it. | Message strip: "Order {n} changed before your tap went through. It's now Being made." then, as the second line, "Can't mark ready until {first name} chooses a swap or refund." (`refusal.barista` + `blocked.mark_ready`) | Tablet §2.15 (new row and the note on when messages clear), new row OC-48, `blocked.mark_ready` note, §9 | **Needs a small change:** add `blocked.mark_ready` as the second line. It clears on the barista's next action, never on a timer. |

**Done-means check**
- All five gaps have a firm decision in the docs, with exact copy wherever copy is involved.
- Both flow revisions are bumped to 2026-12-05a, and each has a change-log entry. The contract got a dated clarification entry.
- Build defaults needing changes: gap 1 strings, gap 2 phone keys, gap 4 cue storage, gap 5 second line. Gap 3 only needs confirming.
- No status, transition, status wording, flag, reason, item state or glossary term changed.

**For you and other specialists**
- **Contract (gap 3):** I added the clarification because ground rule 4 promises a reload never loses an unacknowledged change, and that could be read as conflicting with §5.4. It says nothing new about behaviour. Please route it, and pass it to the server Build agent, since the sweep runs on the server.
- **Glossary:** "acknowledge" already says it isn't used for closing-sweep cancellations. I left the glossary alone; a usage note could mirror the clarification if you want one.
- **Translation:** the two changed tablet strings, phone §5.4.1, and the new phone placeholders `{status}` and `{payment state}`.
- **QA:** the tablet ID range is now OC-1 to OC-48.
- **New assumption TA9:** storing cues in the browser only works while there's one shared tablet. Build should check that storage survives a reload and a browser restart on the target tablet. If a second tablet is ever added, the cues would need to move to the server.

No open questions.
