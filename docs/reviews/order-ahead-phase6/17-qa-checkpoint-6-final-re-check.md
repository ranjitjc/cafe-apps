**Agent role:** qa  
**Task:** checkpoint 6 final re-check  
**Final status:** Final report saved  
**Date:** 2026-12-09

---

**Checkpoint 6 final verdict: Pass with fixes.** Nothing blocking and no major issue is open. All 16 carried issues are closed: code review 1-15 and sync issue 1. Two new minor phone issues were found (N1, N2), both owned by Build.

This verdict supersedes both earlier Checkpoint 6 verdicts (`2026-12-08-code-review-rerun.md` and `2026-12-08-sync-check.md`).

**Open now: 0 blocker, 0 major, 2 minor.**

**Runs** (all three suites ran, some at the same time, with no start-up failures)

| Suite | Result | Summary |
| --- | --- | --- |
| Tablet | 11 passed, 0 failed | `/Users/ranjit/dev/git/cafe-apps/docs/qa/order-ahead-tablet/runs/2026-12-09_062312/summary.md` |
| Cross-device | 67 passed, 0 failed (5.5 minutes) | `/Users/ranjit/dev/git/cafe-apps/docs/qa/order-ahead/runs/2026-12-09_062312/summary.md` |
| Phone | 25 passed, 3 failed (28 checks) | `/Users/ranjit/dev/git/cafe-apps/docs/qa/order-ahead-phone/runs/2026-12-09_063354/summary.md` |

- The three phone failures are real defects: N1 (two checks) and N2 (one check).
- Earlier phone runs from today are kept as the record: 062312, 062604, 062849 and 063303.
- Three failures in my own new checks were bugs in the checks, and I fixed them. Two were in the P2 Tab check (it counted the "Back to menu" link inside the sticky header as hidden). One was the P6-N9 banner width assertion, where I had invented a 40% width threshold with no source. I removed the threshold and now record the width as an annotation. No assertion was weakened otherwise.

**Carried issues**

| Issue | Status | Evidence |
| --- | --- | --- |
| Sync 1 (phone says "not found" on first load with a wrong clock) | Closed | Cross-device OF7 passes. New phone checks pass at phone clock +1 day, -1 day and +2 days: P6-0b wording, the order returns on its own. P6-0c still shows for an order the phone never saved. |
| Code review 10 (banner Close at 200% text) | Closed | `Banner.tsx` wraps. The P6-N9 check passes at 390 and 320 wide. |
| Code review 11 (option rows at 320 / 200%) | Closed | `OptionChooser.tsx` wraps. P2 checks pass at both sizes, and the radio dot still shows. |
| Code review 12 | Closed | The TODO is gone from `OrderCard.tsx` lines 262-264. |
| Code review 13 | Closed | See push endpoint below. |
| Code review 14 | Closed | The T2-1, T2-2, P6-11b and P6-12a rows are in the notes. I did not open the tests the notes name for them. |
| Code review 15 | Closed | `checkout.ts` checks R1, R2, `invalid`, R3, R4, G1. `checkout.test.ts` has a test for it. Contract section 5.6 states the order. |
| Setup S-1, S-2, S-3 | Closed | Nine runs today with overlapping suites and no start failure. |

Also closed or accepted:
- Code review issues 1-9: unchanged, nothing I read reopened them.
- Code review question 2 (my phone `target-size` change): accepted by the user.
- Sync setup notes 1 to 3 (stack flake, summary label, stack clock): closed.

**New issues (both minor, Build)**

- **N1: the cart page says "Your cart is empty." on first load.**
  - It happens when the server is unreachable and the phone's date is a day off the server's.
  - The saved cart returns once the server answers (about 15 s in my run), so nothing is lost.
  - Cause: `useBasket` in `PhoneProvider.tsx` (lines 109-120) reads the cart by the phone's own day before the first snapshot. `BasketScreen.tsx` line 149 then shows the empty cart. It is the same cause as sync issue 1.
  - It breaks phone flow F7, "no screen says something untrue", and contract section 5.5.
  - Check: `tests/qa/order-ahead-phone/first-load-cart.spec.ts` (two checks).
  - Fixed means: before the first snapshot the cart page keeps the saved lines or shows a loading state, never "empty".
- **N2: focus partly hidden on P2 at 320 / 200% text.**
  - On P2 the Extra shot and Vanilla syrup rows are tall, and tabbing to them leaves the top of the row under the sticky header.
  - The hidden 1 px input sits at the row's vertical middle, and the browser scrolls to the input, not the row (`OptionChooser.tsx` lines 146-169).
  - The row is not entirely hidden, so WCAG 2.4.11 AA holds. My AA-level check passes at 390 and 320.
  - The stricter focus check in `screens.spec.ts` ("320 wide with text at 200%") fails. It surfaced only because rows now wrap since issue 11 was fixed.
  - It breaks `patterns.md` section 1 (sticky parts and scroll padding).
  - Fixed means: the whole focused row, or at least its top edge and focus ring, shows below the header. Design Systems can add a rule to `components.md` section 3.

**Push endpoint (issue 13)**

- `isAllowedPushEndpoint` requires a safe shape (https, no credentials, not an IP, not single-label, not `.local`/`.internal`/`.localhost`) and a host that equals a known suffix or is a sub-domain on whole labels.
- Look-alikes are refused in `protocol.test.ts` and `push.test.ts`, including `fcm.googleapis.com.evil.example`, `notfcm.googleapis.com`, `evilpush.apple.com`, `evilnotify.windows.com`, a host in a path or in user-info, and `http:`.
- The check runs at `push_subscribe` (`server.ts`) and again before every send (`PushService.send`).
- The cap of 5 subscriptions per order holds: the test subscribes 7 times and only endpoints 3 to 7 are sent to.
- The one unconfirmed entry is `jmt17.google.com` (Chromium Beta, Dev, Canary). Build marks it as not confirmed against Chromium's source. It is a Google host, and the owner decides whether to keep it.

**Reading**

- Closed: `board.ts`, `menu.ts`, `OrderStatus.tsx` after line 260, `Toast`, `LiveRegion`, `PageLayout.tsx` (holds `PhonePage` and `TabletPage`), the Tailwind theme (every default cleared, only role tokens mapped, the one raw value is the documented breakpoint), `BasketScreen.tsx` and the tablet `MenuScreen.tsx`.
- I had no search tool (no Grep or Glob, and my shell only runs the QA commands). For stale text I used the runtime US-conventions check on every screen and state my specs reach, plus reading about 30 files. I found no `£`, `GBP`, `en-GB`, "Cancelled", UI-text "basket", `TODO(design-gap` or deprecated names.
- Still unread: some design-system components and patterns (`EmptyState`, `CollapsibleGroup`, `StartScreen`, `Tags`, `ListRow`, `Button`, `TextInput`, `Countdown`, `QuantityStepper`), the generated `tokens.ts`, and most other phone and tablet screens and their tests. The review lists them.
- The state-inventory comparison is done only from the preview indexes against the notes' maps (the four missing rows are now present). I did not do a line-by-line comparison against the state tables in the two flows. The review explains why and says what a person with a search tool should do.

**Not checked, open decisions and notes** (the review carries the full lists)

- **Needs a person:** screen readers, voice control, real zoom and OS text size, real devices, real push over HTTPS and the iPhone Home Screen, tablet sounds, wake lock, the LAN setup with `ALLOWED_ORIGINS`, and real time passing.
- **Not run by me:** `pnpm test`, `pnpm lint`, `pnpm build`, the token drift check and the repo's `e2e` suite.
- **Open user decisions:**
  - a passcode for the barista role;
  - opening hours, sample menu and time zone placeholders;
  - keep or remove `jmt17.google.com`.
- **Notes:**
  - `version.ts` says 0.6.6 and the `index.ts` header says 0.6.3, but the docs and the banner and row wrapping changes are 0.6.7.
  - The build-notes test counts are stale (14 push tests, notes say 11).
  - There is no direct test of the send-time endpoint recheck.
  - The "Received" badge splits mid-word at 320 / 200% ("Recei / ved").
  - The `/basket` URL path shows in the address bar.
  - The contract change (the Phase 6 clarification in section 5.6) is uncommitted.

**Questions** (the review has both with reasons)

1. What should the cart page show before the first snapshot when the server is unreachable? Recommended: keep the saved lines visible, or show a loading state, never "empty".
2. Should N2 become a design-system rule? Recommended: Build fixes it in `OptionChooser.tsx`, and Design Systems adds one line to `components.md` section 3.

I left `tests/qa/order-ahead/zz-probe.spec.ts` untouched, as asked. I changed nothing outside `tests/qa/order-ahead-phone/` and `docs/qa/`.

**Files**
- Review: `/Users/ranjit/dev/git/cafe-apps/docs/qa/order-ahead/reviews/2026-12-09-checkpoint-6-final.md`
- New specs: `/Users/ranjit/dev/git/cafe-apps/tests/qa/order-ahead-phone/large-text.spec.ts` (12 checks) and `/Users/ranjit/dev/git/cafe-apps/tests/qa/order-ahead-phone/first-load-cart.spec.ts` (2 checks)
