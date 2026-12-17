> Part of [Build notes: order-ahead](../order-ahead.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

## 8. Gaps, assumptions and open questions

| # | Gap or assumption | Owner | What the code does now |
| --- | --- | --- | --- |
| 1 | In the pinned Lucide (1.88.0) the canonical name of `triangle-alert` is now `triangle-exclamation-point`; `triangle-alert` survives only as an alias. Every other README icon name is canonical. | Design Systems (README "Icons" table) | **Resolved (DS 0.3.2):** canonical `triangle-exclamation-point` / `TriangleExclamationPoint` in `icons.tsx`, the flag map and the warning banner. |
| 2 | components.md doesn't size the radio dot (option chooser, selected) or set the start screen block width. | Design Systems | **Resolved (DS 0.3.2):** dot = `calc(var(--icon-size) / 2)` (`size-radio-dot`), centred, `--color-selected-border`; start screen on the 12-column grid, columns 5 to 8, centred vertically; `max-w-layout-content-max-width` and `pt-7` removed. |
| 3 | "{count} changes to check" (T1b): count of orders with changes, or of changes? Tablet flow §2.1 says "a count of orders with changes". | UX | **Resolved (tablet 2026-12-05a):** counts orders; `changes.one` "1 order to check", `changes.many` "{count} orders to check". `ordersWithChanges()` unchanged. |
| 4 | Phone announcement wording is given as examples ("Order 42, Being made.", "Order 42, Cancelled, Cancelled by you."), not keys. | UX | **Resolved (phone 2026-12-05a, copy deck §5.4):** `a11y.status_with_label` replaced by `a11y.cancelled`, `a11y.unavailable`, `a11y.running_late`, `a11y.time_added`, `a11y.pickup_overdue`, `a11y.payment`, `a11y.back_online`, `a11y.basket_unavailable`; `a11y.status` kept; priorities and the four rules as data (§3.4). |
| 5 | The closing sweep cancels orders that still have changes waiting for "Got it"; §5.4 sends swept orders straight to Finished today with no "Got it". | UX | **Resolved:** confirmed by the contract's Phase 5 clarification (2026-12-05). The sweep clears `changesToCheck`; an order already Cancelled before closing is not swept and stays marked until "Got it". Tested in `machine.test.ts`, the server's S4 test and `persistence.test.ts` (cleared state survives a restart and a tablet reload). The code was already right; no fix needed. |
| 6 | Should "Just in" / "Time to start" survive a tablet reload? Ground rule 4 stores only "Got it" on the server. | UX | **Resolved (tablet 2026-12-05a, §2.5 rule 8, TA9):** kept in the tablet's browser storage for today, restored silently after a reload; no record means no arrival or start-by cues. Helper `cues.ts` (§10.2). The earlier plan to mark every unseen Received order "Just in" is dropped. |
| 7 | A Mark ready that crosses with B6/B8 is refused with the general refusal, which reads "It's now Being made." (the status didn't change; an item did). | UX | **Resolved (tablet 2026-12-05a, §2.15, OC-48):** `refusal.barista` then `blocked.mark_ready` as a second line; the refusal carries `blocked: 'mark_ready'` (§10.3). |
| 8 | Proposals applied as defaults: OQ 1, 2, 5, 6, 8, 9, 10, 11, 12, 13, 15 (contract still labels them proposals). OQ 3 follows the tablet flow (B6 applied as B8). | Chief of Staff / UX | All values in `OrdersConfig`, one place to change. |
| 9 | Opening hours (A1) are a placeholder: 07:30 to 17:00. Currency (A9) is US dollars (§11.1). Time zone (A8) confirmed by the user on 2026-12-07: the cafe is in New York, `America/New_York` (default in `OrdersConfig` and `.env.example`). | Chief of Staff (owner) | Env `CAFE_OPENS`, `CAFE_CLOSES`, `CAFE_TIME_ZONE`; currency is US dollars in `formatMoney` (§11.1). |
| 10 | `node:sqlite` is experimental in Node 22 (one warning at start). | Build (step 2) | Used; all SQL is in `apps/server/src/store.ts`. |
| 11 | No screens yet, so no comparison with `docs/ui/`. | Build (steps 3, 4) | Shell placeholders marked `TODO(phase5-step3)`. |

No question blocks step 3. Step 2's own gaps and assumptions are in §9.11.

---
