**Agent role:** qa  
**Task:** review 2: cross-device sync check  
**Final status:** Final report saved  
**Date:** 2026-12-09

---

# QA Checkpoint 6, review 2 of 2: cross-device sync check (order-ahead)

**Verdict: Pass with fixes.** Counts: 0 blockers, 0 major, 1 minor.

The phone and the tablet agreed about every order after every action and crossed request I could drive from a browser. 66 of 67 checks pass: 65 of 66 in the final full run, plus one announcement check added after it and run on its own. The one failure is a real but narrow defect in the phone app (issue 1). No order data ever differed between the two devices.

## Issues

| # | Severity | What's wrong | Where / steps to reproduce | Breaks | Owner | Fixed means |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Minor | The server cannot be reached and the customer opens their order page (a reload or saved link) **on a phone whose own calendar day is not the server's cafe day**. The phone shows "We can't find this order. If you need help, talk to us at the counter." with only "Back to menu". That tells the customer the order doesn't exist, with no sign it is retrying. It recovers by itself once the server answers (about 15 s in my run), and nothing is deleted from the phone. With the same day on both devices the phone shows the right load-failure wording. The tablet and the phone menu are worded correctly in the same situation. | **Steps:** place an order on the phone. Refuse every new connection for 15 s (`stack.dropConnections('all', 15000)`). Reload the phone on `/order/<id>`. **Check:** `tests/qa/order-ahead/offline-and-restart.spec.ts`, "5.5 offline on first load: both apps say so..." (fails). The same-day variant "...phone clock on the same cafe day as the server..." passes, which isolates the cause. **Cause, from reading the code:** before the first snapshot the phone has no server offset, so `useToday()` and `useSavedOrders()` in `apps/phone/src/app/PhoneProvider.tsx` (lines 84 to 100) use the phone's own clock. `savedOrdersFor` in `apps/phone/src/state/saved.ts` then drops the saved order as "an earlier day". `OrderScreen.tsx` lines 224 to 226 (`notFound = !access || ...`) takes the P6-0c branch. In production this needs a phone clock a day off, or the moments around the cafe's midnight. It is certain with the dev clock moved, which is how the QA stack runs checks after 10:00 AM cafe time. | Contract section 5.5, "Offline on first load" (phone). Phone flow P6-0a, P6-0b and F36. P6-0c is only for an order the server says it doesn't have. | Build (phone) | Before the first snapshot the phone never concludes "not found" from a day comparison. With the server unreachable it shows P6-0a or P6-0b, retries by itself, and check OF7 passes. P6-0c only when the server answers "not found" or the order isn't saved on this phone. |

There is no issue against the contract, the glossary or the design system.

## Row coverage (full table in the review, sections 4.1 to 4.5)

Every section 4 and 5 row is covered by a check or listed with a reason. All results are from the final full run unless noted.

- **B1 to B9:** pass.
  - B6 includes its menu effect on other orders and on the phone menu (OQ 3).
  - B8 and B9 are checked with an open order, a cart on another phone, and the phone menu.
- **C1 to C6, C2a:** pass.
  - R1 to R4 pass, each as a checkout crossed on the wire.
  - `invalid` and G1 pass too. I changed the phone's request on the wire to reach them.
  - C3 and C4 pass in both crossed directions.
  - C7 push is not checked.
- **S1 to S10:** pass.
  - S7 is only partly checked. Payment state and totals agree on both devices after every refund. "Refund in progress" never shows, because the stub confirms instantly.
- **Section 5.1 to 5.8:** pass.
  - 5.5 first-load wording fails on the phone in one case (issue 1).
  - In 5.8, one row is not reachable: "Undo refused because the order moved on for another reason". The 10 s window ends before any other event can change a Being made order.
- **Section 5.9 push:** not checked (headless Chromium has no push service).
- **Beyond single rows:**
  - Late and out-of-order delivery of updates passes on both devices.
  - Duplicate requests pass: double checkout, double cancel, double barista tap.
  - Reconnect catch-up passes for the phone, the tablet and both at once.
  - `restartServer` passes: orders, the choice window, an unacknowledged "Got it" and the dev clock survive, and order numbering carries on.
  - Cafe-zone times pass (2:05 PM on both devices with London browsers; narrow no-break space on both).
  - The countdown never shows 0.
  - Three customers at once pass; no phone shows another customer's order.
  - Copy checks pass: "Canceled", "$", 12-hour times, "cart".
  - Both devices announce the same status change in the same words.

**What my checks add to the existing `e2e/` suite:**
- Crossed requests with the request held on the wire.
- Out-of-order delivery.
- Scheduled orders end to end.
- The server-only refusals.
- Server restart.
- Lost replies.
- Both devices offline.
- Offline "Time's up" on both devices.
- First load with the server unreachable, which is where issue 1 was found.

## Runs and failures

- **Final full run:** `/Users/ranjit/dev/git/cafe-apps/docs/qa/order-ahead/runs/2026-12-08_224003/summary.md`. 65 passed, 1 failed (issue 1), about 5 minutes including the check that waits 2 real minutes.
- **Announcement check:** `/Users/ranjit/dev/git/cafe-apps/docs/qa/order-ahead/runs/2026-12-08_224531/summary.md`. 1 passed.
- **Isolating runs:** `.../runs/2026-12-08_223923` (same-day first-load check, passes) and `.../runs/2026-12-08_223952` (`invalid` and G1, pass). First reproduction of issue 1: `.../runs/2026-12-08_223327`.
- **Earlier full runs:** `.../runs/2026-12-08_222627` and `.../runs/2026-12-08_222150`, 61 passed each.
- **All runs:** `/Users/ranjit/dev/git/cafe-apps/docs/qa/order-ahead/runs/index.md`.
- **Check bugs:** eleven earlier failures were bugs in my own checks, each listed in the review with its cause and fix. Examples: Pickup overdue is a tablet flag and only a reminder line on the phone; the compact Finished today card has no timestamps; the T3 dialog has no choice list for an item with no options. Nothing was weakened.

## Not checked (full list in the review, section 7)

- **Real push** (C7, section 5.9), including iPhone Home Screen over HTTPS.
- **Screen readers:** VoiceOver, TalkBack and tablet announcements were not listened to. Only the announcement text was compared between devices.
- **Real tablet:** order sounds, the 60-second reminder sound, vibration, wake lock.
- **Two physical devices on a Wi-Fi network** (`ALLOWED_ORIGINS`, `HOST=0.0.0.0`).
- **Real time passing:** only the tablet's own 2-minute count ran in real time. The undo window, the 5-minute window and the 2-minute pause used the dev clock, and the offline countdown used `page.clock`.
- **A truly stopped server or a phone in airplane mode** on first load. I used the server's refusal switch, so issue 1 may look different in those cases.
- Other browsers and sizes; long-running use and the day roll.

## Notes

1. **Stack start flake (QA setup, `tests/qa/lib/stack.ts`).** While the other QA agent was running, `buildApps` failed with `phone preview exited early (1)` for 9 of my first 16 run starts. There is no detail because the previews run with `stdio: 'ignore'`, and a failed start fails every test in the worker at once. Reruns worked in the end, after up to four failed starts in a row. A retry and capturing the previews' stderr would fix it.
2. **Run summary label.** Summaries say "Target: HTML designs in docs/ui/ (opened from disk)" although the checks ran against the real stack. Cosmetic.
3. **The stack's clock and the phone's "today".** The stack moves the server clock to the next 10:00 cafe time, which is tomorrow when checks run in the afternoon or evening. Any phone behavior that depends on the phone's own date before the first snapshot then differs from a morning run. No stack change is needed. Checks that need matching days can use `page.clock.install({ time: new Date(stack.startedAt) })`.
4. **Phone live region (optional, not an issue).** The visually hidden polite region keeps "Paying… Order 1, Being made." after payment. That is as designed (`pay.paying` is an announcement), but a screen-reader user moving by line may meet "Paying…" later.
5. **Housekeeping.** `tests/qa/order-ahead/zz-probe.spec.ts` is an empty scratch file. I cannot delete files; the Chief of Staff may.

## Questions

1. **Stack start flake:** can the Chief of Staff ask for a retry and for the previews' stderr in `tests/qa/lib/stack.ts`? This matters because a failed start looks like 100 percent failure and costs a rerun. Recommended default: yes, retry up to three times and attach the previews' stderr to the run.
2. **Which first-load wording applies on the phone when the browser is online but the server does not answer:** P6-0a ("Can't load your order. You're offline.") or P6-0b ("Can't load your order right now. We'll keep trying.")? This decides what the fixed phone shows. My check accepts both. Recommended default: P6-0b, as the phone flow's P6-0b row says.

## Files

- **Review:** `/Users/ranjit/dev/git/cafe-apps/docs/qa/order-ahead/reviews/2026-12-08-sync-check.md`
- **Checks:** `/Users/ranjit/dev/git/cafe-apps/tests/qa/order-ahead/` (`helpers.ts`, `ordering-and-tracking.spec.ts`, `cancel.spec.ts`, `unavailable.spec.ts`, `time-and-pause.spec.ts`, `offline-and-restart.spec.ts`, `checkout.spec.ts`, `races-and-edges.spec.ts`)
- **Runs:** `/Users/ranjit/dev/git/cafe-apps/docs/qa/order-ahead/runs/`
