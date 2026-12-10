**Agent role:** build  
**Task:** state-ID traceability gaps  
**Final status:** Final report saved  
**Date:** 2026-12-09

---

Every flagged state ID is now classified (a) or (b); nothing is (c). All fixes are committed on `claude/order-ahead-phase6`, not pushed. No app behaviour changed (tests, header comments and notes only), so I did not run e2e. No test needed a behaviour change to pass, and I found no code defects.

Two things need your attention:
- **`packages/orders` has 2 failing tests, and they are not mine.** `strings.test.ts` fails on the copy-deck check because the UX agent's new P3 cart-loading rows (`basket.loading`, `basket.first_load_offline`, `basket.first_load_server`) are in the flow but not yet in the strings. I did not touch `packages/orders` (no diff there). It clears when the cart-loading task adds the strings; `pnpm test` stops at that package.
- **P3-12, P3-12a and P3-12b are in the audit totals but not built.** They are the cart loading states UX added after the audit, so they are the cart-loading task, not part of this one.

## Audit totals (earlier audit versus now)
| | phone, no code ref | phone, no test ref | tablet, no code ref | tablet, no test ref |
|---|---|---|---|---|
| Before | 29 | 15 | 47 | 19 |
| After | 3 (P3-12, P3-12a, P3-12b) | 3 (same) | 0 | 4 (OC-5, OC-6, OC-21, OC-35, see below) |

The phone ID count went from 150 to 153 because of the three new P3 states. With the strict audit (exact ID only, no range credit), every other flagged ID is now referenced in code and in a test.

## What was true for each flagged ID
**(a) built and tested under another name.** I added the ID to the test title and to a header comment in the file that renders it:
- Phone: P5-13 (the R1, R2, R3, R4 and `invalid` tests), P5-15 (the E2 test, unknown outcome → P3-7), P6-3 to P6-5, P6-8 to P6-12a, P6-19, P6-20, P6-C1, P6-C2, P6-P1 to P6-P3, P6-N1a, P6-13, P6-11b, PN-2 (the sw.js tag and `renotify` test), P2-13, P5-5, and P7-1/P7-2.
- PN-6 and PN-7 are the order page's P6-0c and P6-0a reached by a tapped link, so I named them in those tests.
- Tablet: OC-1, OC-7 to OC-14, OC-17 to OC-19, OC-22, OC-25 to OC-30, OC-32 to OC-34, OC-36 to OC-44 and OC-46, T0-1, T1b and T1c, T1f-2.
- Tablet OC-5, OC-6, OC-21 and OC-35 are "nothing reaches the tablet" states, so there is no tablet code. They are tested on the server in `apps/server/src/sync.test.ts` (titles "C2 / OC-5", "C2a / OC-6", "B1 ... OC-21", "C7 / OC-35"). I added the OC-21 assertion that the refused cancel adds no tablet message. The audit script only scans app source, so it still lists these four as having no test; that is expected.

**(b) built but not tested.** I wrote the tests:
- Phone:
  - P0-1a: the closed banner goes, nothing is announced.
  - P1-9: back online the menu stays and updates quietly.
  - P5-14: an order created while ordering pauses goes to Received.
  - P6-21: both flags show, Swap or refund first.
  - P6-C8: the dialog stays open and the order is announced urgently.
  - P6-P4 and P6-P5: a scripted refund shows "Refund in progress" and "Total refunded", then the S7 update shows Refunded and announces "Order 42, Refunded." politely.
  - P6-S3: "Loading swaps…".
  - P7-4: "Ready" in the panel.
  - I added P6-P1 to P6-P3 to existing titles.
- Tablet:
  - OC-2: a scheduled arrival. "Just in" shows once Later today is expanded; an order past its start-by goes straight to Received.
  - OC-3: an arrival with an Unavailable item.
  - OC-4: start-by reached live ("Time to start", moves to Received).
  - OC-10, OC-16 (Undo refused after the sweep) and OC-45 (a swap plus a refund, one Got it sends both change IDs).
  - OC-47: B9 changes nothing on the card.
  - T1-7: ordering ends and starts, nothing changes on the page.
  - T5-1: "Loading menu…".
  - T5-2: "Couldn't load the menu. Try again." with "Try again".
  - I added assertions for "Updating…" and no second tap to the existing tests for OC-17, OC-22 and OC-26, and for the ready-by line and no sound to OC-25.

**(c) not built:** none.
- The P6-P4 and P6-P5 states are built, and now tested with the scripted refund.
- On the tablet, the T0-1 to T6 and OC rows UX listed as having no state have no gap either.

## Notes
The state maps in `docs/build/order-ahead-phone.md` and `docs/build/order-ahead-tablet.md` now name the file, trigger and exact test titles for each row. I updated the test counts (phone 174, tablet 118), and added a follow-up paragraph to `docs/build/order-ahead.md`. No "see tests" placeholders remain.

## Root checks (Node 22)
- `pnpm typecheck`: passes.
- `pnpm lint`: 0 errors, 19 warnings (the known ones).
- `pnpm build`: passes.
- `pnpm tokens:check`: in sync.
- `pnpm test`: all packages pass except `packages/orders` (561 tests there, 2 failing, covered above). The rest pass:

| Package | Tests |
|---|---|
| design-system | 200 |
| server | 102 |
| phone | 174 (was 166) |
| tablet | 118 (was 108) |

## Commits
- `1468c5a`: phone tests and comments.
- `0075db4`: tablet and server tests and comments.
- `a458718`: build notes.

I used explicit paths and did not touch `docs/ux/`, `docs/ui/`, `docs/design-system/`, `docs/qa/`, `tests/qa/` or `BasketScreen.tsx`.

## For QA or UX
No new open questions or decisions for you. The scratchpad scripts `audit.py` and `audit2.py` still work for a re-run.
