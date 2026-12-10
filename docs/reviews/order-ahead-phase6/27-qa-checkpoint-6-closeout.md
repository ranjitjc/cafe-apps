**Agent role:** qa  
**Task:** checkpoint 6 closeout  
**Final status:** Final report saved  
**Date:** 2026-12-09

---

## QA Checkpoint 6 closeout: verdict is **Pass with fixes**

This verdict supersedes the final review (`2026-12-09-checkpoint-6-final.md`), the code review rerun (`2026-12-08-code-review-rerun.md`) and the sync check (`2026-12-08-sync-check.md`). Phase 6 can go to a PR. Both open issues are minor documentation fixes.

Open now: **0 blocker, 0 major, 2 minor.**

### Runs (all three suites ran and are saved)

| Suite | Run | Result |
| --- | --- | --- |
| Phone | `docs/qa/order-ahead-phone/runs/2026-12-09_074138/summary.md` | 63 passed, 0 failed |
| Tablet | `docs/qa/order-ahead-tablet/runs/2026-12-09_073135/summary.md` | 14 passed, 0 failed |
| Cross-device | `docs/qa/order-ahead/runs/2026-12-09_072717/summary.md` | 67 passed, 0 failed (5.7 min) |

Earlier phone runs today are kept as the record. The 55/0 run is `docs/qa/order-ahead-phone/runs/2026-12-09_073135/`. In run `2026-12-09_073533` (60/3), all three failures were bugs in my own checks:
- Two in the new design spec: I looked up the frame by the id on its heading, not on the frame.
- One in the P5-12 focus check: a race, because Banner focuses the message one frame after inserting it. It passed 8 of 8 on a repeat (`docs/qa/order-ahead-phone/runs/2026-12-09_074048/`).

I fixed both in my specs. No assertion was weakened or removed.

### N1 and N2 are closed
- **N1:** `PhoneProvider.tsx` `useBasket` reads the saved cart whatever day it carries until the first snapshot. Both `first-load-cart.spec.ts` checks now pass. Phone clock equal, +1 day and −1 day all show P3-12, never "empty", then P3-1.
- **N2:** `OptionChooser.tsx` anchors the hidden input at the row top, adds the scroll margin, and scrolls the whole row on keyboard focus. The `screens.spec.ts` "320 wide / 200% text" check passes.
- **New N2 coverage:** 6 new option-row checks (Tab and Shift+Tab at 320, 390 and a 320×360 short window) all pass. In each, the top edge of every focused row is clear of the sticky header.
- **Other earlier issues:**
  - Code review 1–15, setup S-1 to S-3 and sync issue 1 stay closed.
  - Badge mid-word split: closed.
  - Version marks: closed.
  - Send-time push recheck test: exists at `push.test.ts` line 152.
  - Still open but optional: the `/basket` URL path, reduced motion not run, and the contract change still uncommitted.

### New checks (35 new checks, plus 3 tablet)
- **Phone:**
  - **P3-12, P3-12a, P3-12b (15 app checks, 3 design-frame checks):** exact copy; the blocked "Choose pickup time" with its description; focus stays on the heading; the failure message is one `role="status"` element, added once, never assertive, and "Try again" leaves it alone; "Your cart is empty." never shows with saved lines; the move to P3-1 and to P3-4; 320 and 390 wide at 200% text.
  - **Button labels (8):** per-letter checks at 320 and 390 with 200% text. "Try again" (P1-7, P1-8, P3-12a, P3-12b) and "Close" (P6-N9) break only between words, and "Received" never splits on the order page or in "Your orders".
  - **Label-check self-test (3):** it flags a split word and passes a clean break.
- **Tablet:** "Turn on sounds" at 390, 1024 and 1194 wide (3 checks). The 320 px case is deliberately not asserted, per the accepted scope.

### Issues still open (both minor)
- **C1, owner Design Systems:** `docs/design-system/features/order-ahead-phone.md` has no rows for P3-12, P3-12a and P3-12b. The P3 table (lines 95–110) jumps from P3-11a to P4. The header is also stale (0.6.5, flow 07b; the tablet spec says 0.6.4). I re-read the file after my last run and the rows were still absent. Fixed means three rows with parts, copy keys and announcement mode, plus current headers.
- **C2, owner Build:** stale build notes.
  - `docs/build/order-ahead.md` §12.9 says the cart has no loading state and that P3-12 to P3-12b "are not built yet".
  - The header of that file still says Phase 5 and design system 0.6.6; `order-ahead-phone.md` line 5 says 0.6.6.
  - The `describe` title at `checkout.test.ts` line 40 omits `invalid`.

### Reading and spot check
I had no search tool, so I read the files by path. I finished reading the design-system parts I had listed as unread (all of `EmptyState`, `CollapsibleGroup`, `StartScreen`, `Tags`, `ListRow`, `Button`, `TextInput`, `Countdown`, `QuantityStepper`, plus `tokens.ts` lines 1–90). I also read these phone and tablet screens:
- Phone: `MenuScreen`, `YourOrders`, `PickupScreen`, `NotificationsCard`, `SwapPickerScreen`.
- Tablet: `OrderList`, `OrderDetail`, `FinishedToday`.

I spot-checked 23 state IDs against the flows' tables and the notes' maps, and opened the test for 11. Phone IDs P0-1a, P1-7, P1-8, P1-9, P7-4, P7-5, P7-7 and P6-11b are checked against `menu.test.tsx`. The server-tested OC-5, OC-6 and OC-21 are checked against `sync.test.ts` titles and assertions. P3-12 to P3-12b and T1-8 are checked against my own browser checks. The rest were checked against the flow row and the notes' map row only. None was missing from its map.

### Not checked (full list in the review)
- **Screen readers.** A `role="status"` element inserted with its text already in it (P3-12a, P3-12b, P1-7, P1-8) is not reliably announced by every screen reader. The quantity stepper's `<output>` plus `announce()` may speak twice.
- Voice control.
- Real zoom and OS text size.
- Real devices.
- Real push over HTTPS and on the iPhone Home Screen.
- Tablet sounds and wake lock.
- The LAN setup.
- Real time passing.
- Reduced motion.
- Root test, lint, build and e2e suites: not run by me; I rely on Build's reported 1,176 passed and e2e 19 of 19.

### Open user decisions
1. A passcode for the barista role.
2. Placeholder opening hours, sample menu and time zone.
3. Keeping `jmt17.google.com` (a Google push host, not confirmed against Chromium's source).
4. Deleting the empty `tests/qa/order-ahead/zz-probe.spec.ts`; I left it.

### Questions
1. Should the three cart states go into the phone feature spec before the PR (C1)? Recommended: yes. It is a documentation-only edit and needs no further QA run.
2. Delete `zz-probe.spec.ts`? Recommended: yes (the Chief of Staff can; the guard stops me).

Review: `/Users/ranjit/dev/git/cafe-apps/docs/qa/order-ahead/reviews/2026-12-09-checkpoint-6-closeout.md`

New specs, all in `/Users/ranjit/dev/git/cafe-apps/tests/qa/`:
- `order-ahead-phone/cart-loading.spec.ts`
- `order-ahead-phone/cart-loading-design.spec.ts`
- `order-ahead-phone/button-labels.spec.ts`
- `order-ahead-phone/option-row-focus.spec.ts`
- `order-ahead-phone/labels.ts` and `order-ahead-phone/labels-selftest.spec.ts`
- `order-ahead-tablet/sound-banner.spec.ts`

`order-ahead-phone/states.spec.ts` was also changed (P5-12 focus poll).
