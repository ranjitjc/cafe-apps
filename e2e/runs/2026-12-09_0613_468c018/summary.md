# End-to-end run 2026-12-09_0613_468c018

- **Result:** passed
- **Passed 19, failed 0, skipped 0, flaky 0**
- **Duration:** 30.8 s (tests only, not the build)
- **Started:** 2026-12-09 06:13 (local time of the machine that ran it)
- **Git commit:** 468c018, working tree not clean (34 changed files)
- **Node:** v22.23.5
- **Playwright:** 1.65.2; **browser:** Chromium 159.0.8154.6
- **Command:** `pnpm test:e2e`; exit code 0
- **HTML report:** `report/index.html` (598 KB without `data/`).
- **Failed-test traces, videos and screenshots:** `artifacts/` and `report/data/` (local only, ignored by git).

<details><summary>Changed files at the start of the run</summary>

- `M .env.example`
- ` M apps/phone/src/app/PhoneProvider.tsx`
- ` M apps/phone/src/screens/OrderScreen.tsx`
- ` M apps/phone/src/screens/order.test.tsx`
- ` M apps/phone/src/test/harness.tsx`
- ` M apps/server/src/config.test.ts`
- ` M apps/server/src/config.ts`
- ` M apps/server/src/push.test.ts`
- ` M apps/server/src/push.ts`
- ` M apps/server/src/server.ts`
- ` M apps/server/src/test/harness.ts`
- ` M docs/build/order-ahead-phone.md`
- ` M docs/build/order-ahead-tablet.md`
- ` M docs/build/order-ahead.md`
- ` M docs/design-system/README.md`
- ` M docs/design-system/components.md`
- ` M docs/design-system/features/order-ahead-phone.md`
- ` M docs/design-system/patterns.md`
- ` M packages/design-system/src/__tests__/Banner.test.tsx`
- ` M packages/design-system/src/__tests__/OptionChooser.test.tsx`
- ` M packages/design-system/src/components/Banner.tsx`
- ` M packages/design-system/src/components/OptionChooser.tsx`
- ` M packages/design-system/src/components/OrderCard.tsx`
- ` M packages/orders/src/checkout.test.ts`
- ` M packages/orders/src/checkout.ts`
- ` M packages/orders/src/protocol.test.ts`
- ` M packages/orders/src/protocol.ts`
- ` M tests/qa/README.md`
- ` M tests/qa/lib/stack.ts`
- ` M tests/qa/lib/summary-reporter.ts`
- `?? docs/qa/`
- `?? tests/qa/order-ahead-phone/`
- `?? tests/qa/order-ahead-tablet/`
- `?? tests/qa/order-ahead/`

</details>

## Tests

| Contract rows | Test | File | Result | Time |
| --- | --- | --- | --- | --- |
| C3 | the customer cancels while Received; both apps say Canceled, with the right reason and refund | cancel.spec.ts | passed | 1.6 s |
| C4 | a cancel that reaches the server after Start making is refused as too late, and both apps agree it is Being made | cancel.spec.ts | passed | 1.1 s |
| §5.7 | a double tap on Pay places one order | checkout.spec.ts | passed | 3.3 s |
| §5.7 | the same checkout sent twice on the wire (same request, same key) is one order | checkout.spec.ts | passed | 1.4 s |
| C2 | a declined payment places no order and shows nothing on the tablet; Try again then succeeds | checkout.spec.ts | passed | 1.0 s |
| §5.5 phone offline | it says so, and on reconnect catches up with a full snapshot and matches the tablet | connection.spec.ts | passed | 1.6 s |
| §5.5 tablet offline | it says so, and on reconnect shows the cancel and the new order the phone made meanwhile | connection.spec.ts | passed | 2.4 s |
| - | US wording on every phone screen of an order, and "Canceled" on both apps | copy.spec.ts | passed | 1.1 s |
| C1 + B1 + B3 + S10 + B5 | place, start, ready, ready confirmed, picked up; phone and tablet agree at every step | lifecycle.spec.ts | passed | 1.3 s |
| B2 | Undo Start making puts the order back to Received on both, and cancel is offered again | lifecycle.spec.ts | passed | 1.2 s |
| B2 + B3 + B4 | the Undo window on Start making ends after 10 s; Undo Mark ready brings the ready-by line back | lifecycle.spec.ts | passed | 1.2 s |
| S2 + B7 | Running late on both apps; Add 5 min moves the ready-by time, and the flag goes when it is no longer late | time.spec.ts | passed | 1.4 s |
| S3 | Pickup overdue 15 minutes after Ready; the tablet flags it and the phone says the order is waiting | time.spec.ts | passed | 1.3 s |
| S4 | the closing sweep cancels what was not made or not picked up, with the right reason on each app | time.spec.ts | passed | 1.9 s |
| S5 + S6 + S9 | ordering pauses after 2 minutes without a tablet and resumes when it is back; closing ends ordering | time.spec.ts | passed | 1.2 s |
| B6 + C5 | the tablet marks the latte unavailable, the phone swaps it, the tablet reacts and Mark ready opens up | unavailable.spec.ts | passed | 1.8 s |
| B6 + C6 | the customer refunds the unavailable item; the tablet reacts and the rest of the order goes on | unavailable.spec.ts | passed | 1.5 s |
| B6 + C6 | refunding the last item cancels the order as All items unavailable on both apps | unavailable.spec.ts | passed | 1.4 s |
| S1 | when the 5-minute choice window ends the item is refunded by the system on both apps | unavailable.spec.ts | passed | 1.5 s |
