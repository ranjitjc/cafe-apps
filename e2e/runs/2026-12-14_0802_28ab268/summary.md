# End-to-end run 2026-12-14_0802_28ab268

- **Result:** passed
- **Passed 19, failed 0, skipped 0, flaky 0**
- **Duration:** 35.0 s (tests only, not the build)
- **Started:** 2026-12-14 08:02 (local time of the machine that ran it)
- **Git commit:** 28ab268, working tree not clean (52 changed files)
- **Node:** v22.23.5
- **Playwright:** 1.65.2; **browser:** Chromium 159.0.8154.6
- **Command:** `pnpm test:e2e`; exit code 0
- **HTML report:** `report/index.html` (598 KB without `data/`).
- **Failed-test traces, videos and screenshots:** `artifacts/` and `report/data/` (local only, ignored by git).

<details><summary>Changed files at the start of the run</summary>

- `M docs/qa/level-brew-brand/contrast/a-contrast.json`
- ` M docs/qa/level-brew-brand/contrast/a-contrast.md`
- ` M docs/qa/level-brew-brand/reviews/2026-12-14-rebrand.md`
- ` M docs/qa/level-brew-brand/runs/index.md`
- ` M docs/qa/level-brew-brand/shots/a-fullpage.jpg`
- ` M docs/qa/level-brew-brand/shots/a-icon-1.jpg`
- ` M docs/qa/level-brew-brand/shots/a-icon-2.jpg`
- ` M docs/qa/level-brew-brand/shots/a-icon-3.jpg`
- ` M docs/qa/level-brew-brand/shots/a-icon-4.jpg`
- ` M docs/qa/level-brew-brand/shots/a-icon-5.jpg`
- ` M docs/qa/level-brew-brand/shots/a-logo-1-full.jpg`
- ` M docs/qa/level-brew-brand/shots/a-logo-1-one.jpg`
- ` M docs/qa/level-brew-brand/shots/a-logo-1-rev.jpg`
- ` M docs/qa/level-brew-brand/shots/a-logo-2-full.jpg`
- ` M docs/qa/level-brew-brand/shots/a-logo-2-one.jpg`
- ` M docs/qa/level-brew-brand/shots/a-logo-2-rev.jpg`
- ` M docs/qa/level-brew-brand/shots/a-logo-3-full.jpg`
- ` M docs/qa/level-brew-brand/shots/a-logo-3-one.jpg`
- ` M docs/qa/level-brew-brand/shots/a-logo-3-rev.jpg`
- ` M docs/qa/level-brew-brand/shots/a-mock-phone-1-menu.jpg`
- ` M docs/qa/level-brew-brand/shots/a-mock-phone-2-order.jpg`
- ` M docs/qa/level-brew-brand/shots/a-mock-tablet-counter.jpg`
- ` M docs/qa/level-brew-brand/shots/rebrand/phone-order-1-received.jpg`
- ` M docs/qa/level-brew-brand/shots/rebrand/phone-order-2-being-made.jpg`
- ` M docs/qa/level-brew-brand/shots/rebrand/phone-order-3-ready.jpg`
- ` M docs/qa/level-brew-brand/shots/rebrand/phone-order-4-picked-up.jpg`
- ` M docs/qa/level-brew-brand/shots/rebrand/phone-order-5-canceled.jpg`
- ` M docs/qa/level-brew-brand/shots/rebrand/tablet-order-detail.jpg`
- ` M docs/qa/order-ahead-phone/runs/index.md`
- ` M docs/qa/order-ahead-tablet/runs/index.md`
- ` M docs/qa/order-ahead/runs/index.md`
- ` M packages/design-system/src/__tests__/OptionChooser.test.tsx`
- ` M packages/design-system/src/components/OptionChooser.tsx`
- ` M packages/design-system/src/styles/utilities.css`
- `?? docs/qa/level-brew-brand/runs/2026-12-14_074930/`
- `?? docs/qa/level-brew-brand/runs/2026-12-14_075032/`
- `?? docs/qa/level-brew-brand/runs/2026-12-14_075106/`
- `?? docs/qa/level-brew-brand/runs/2026-12-14_075647/`
- `?? docs/qa/level-brew-brand/runs/2026-12-14_075701/`
- `?? docs/qa/level-brew-brand/runs/2026-12-14_075902/`
- ... and 12 more

</details>

## Tests

| Contract rows | Test | File | Result | Time |
| --- | --- | --- | --- | --- |
| C3 | the customer cancels while Received; both apps say Canceled, with the right reason and refund | cancel.spec.ts | passed | 1.6 s |
| C4 | a cancel that reaches the server after Start making is refused as too late, and both apps agree it is Being made | cancel.spec.ts | passed | 1.4 s |
| §5.7 | a double tap on Pay places one order | checkout.spec.ts | passed | 3.6 s |
| §5.7 | the same checkout sent twice on the wire (same request, same key) is one order | checkout.spec.ts | passed | 1.6 s |
| C2 | a declined payment places no order and shows nothing on the tablet; Try again then succeeds | checkout.spec.ts | passed | 1.2 s |
| §5.5 phone offline | it says so, and on reconnect catches up with a full snapshot and matches the tablet | connection.spec.ts | passed | 2.3 s |
| §5.5 tablet offline | it says so, and on reconnect shows the cancel and the new order the phone made meanwhile | connection.spec.ts | passed | 2.7 s |
| - | US wording on every phone screen of an order, and "Canceled" on both apps | copy.spec.ts | passed | 1.3 s |
| C1 + B1 + B3 + S10 + B5 | place, start, ready, ready confirmed, picked up; phone and tablet agree at every step | lifecycle.spec.ts | passed | 1.5 s |
| B2 | Undo Start making puts the order back to Received on both, and cancel is offered again | lifecycle.spec.ts | passed | 1.3 s |
| B2 + B3 + B4 | the Undo window on Start making ends after 10 s; Undo Mark ready brings the ready-by line back | lifecycle.spec.ts | passed | 1.5 s |
| S2 + B7 | Running late on both apps; Add 5 min moves the ready-by time, and the flag goes when it is no longer late | time.spec.ts | passed | 1.6 s |
| S3 | Pickup overdue 15 minutes after Ready; the tablet flags it and the phone says the order is waiting | time.spec.ts | passed | 1.5 s |
| S4 | the closing sweep cancels what was not made or not picked up, with the right reason on each app | time.spec.ts | passed | 2.0 s |
| S5 + S6 + S9 | ordering pauses after 2 minutes without a tablet and resumes when it is back; closing ends ordering | time.spec.ts | passed | 1.1 s |
| B6 + C5 | the tablet marks the latte unavailable, the phone swaps it, the tablet reacts and Mark ready opens up | unavailable.spec.ts | passed | 2.0 s |
| B6 + C6 | the customer refunds the unavailable item; the tablet reacts and the rest of the order goes on | unavailable.spec.ts | passed | 1.7 s |
| B6 + C6 | refunding the last item cancels the order as All items unavailable on both apps | unavailable.spec.ts | passed | 1.6 s |
| S1 | when the 5-minute choice window ends the item is refunded by the system on both apps | unavailable.spec.ts | passed | 1.7 s |
