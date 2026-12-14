# End-to-end run 2026-12-14_0705_602ff55

- **Result:** passed
- **Passed 19, failed 0, skipped 0, flaky 0**
- **Duration:** 29.0 s (tests only, not the build)
- **Started:** 2026-12-14 07:05 (local time of the machine that ran it)
- **Git commit:** 602ff55, working tree not clean (125 changed files)
- **Node:** v22.23.5
- **Playwright:** 1.65.2; **browser:** Chromium 159.0.8154.6
- **Command:** `pnpm test:e2e`; exit code 0
- **HTML report:** `report/index.html` (598 KB without `data/`).
- **Failed-test traces, videos and screenshots:** `artifacts/` and `report/data/` (local only, ignored by git).

<details><summary>Changed files at the start of the run</summary>

- `M .env.example`
- ` M README.md`
- ` M apps/phone/index.html`
- ` M apps/phone/package.json`
- ` M apps/phone/scripts/generate-icons.ts`
- ` M apps/phone/scripts/icons.ts`
- ` M apps/phone/src/App.test.tsx`
- ` M apps/phone/src/App.tsx`
- ` M apps/phone/src/app/PhoneProvider.tsx`
- ` M apps/phone/src/app/checkout.ts`
- ` M apps/phone/src/app/orderEffects.ts`
- ` M apps/phone/src/app/orderSessions.ts`
- ` M apps/phone/src/config.ts`
- ` M apps/phone/src/index.css`
- ` M apps/phone/src/push/push.test.tsx`
- ` M apps/phone/src/screens/BasketScreen.tsx`
- ` M apps/phone/src/screens/DevPanel.tsx`
- ` M apps/phone/src/screens/ItemScreen.tsx`
- ` M apps/phone/src/screens/MenuScreen.tsx`
- ` M apps/phone/src/screens/NotificationsCard.tsx`
- ` M apps/phone/src/screens/OrderScreen.tsx`
- ` M apps/phone/src/screens/PayScreen.tsx`
- ` M apps/phone/src/screens/PickupScreen.tsx`
- ` M apps/phone/src/screens/SwapPickerScreen.tsx`
- ` M apps/phone/src/screens/YourOrders.tsx`
- ` M apps/phone/src/screens/basket.test.tsx`
- ` M apps/phone/src/screens/menu.test.tsx`
- ` M apps/phone/src/screens/order.test.tsx`
- ` M apps/phone/src/screens/pay.test.tsx`
- ` M apps/phone/src/screens/swap.test.tsx`
- ` M apps/phone/src/state/menuModel.ts`
- ` M apps/phone/src/state/saved.ts`
- ` M apps/phone/src/sync/SyncClient.test.ts`
- ` M apps/phone/src/sync/SyncClient.ts`
- ` M apps/phone/src/test/harness.tsx`
- ` M apps/phone/src/ui/parts.tsx`
- ` M apps/phone/src/ui/screen.tsx`
- ` M apps/server/package.json`
- ` M apps/server/src/config.ts`
- ` M apps/server/src/index.ts`
- ... and 85 more

</details>

## Tests

| Contract rows | Test | File | Result | Time |
| --- | --- | --- | --- | --- |
| C3 | the customer cancels while Received; both apps say Canceled, with the right reason and refund | cancel.spec.ts | passed | 1.6 s |
| C4 | a cancel that reaches the server after Start making is refused as too late, and both apps agree it is Being made | cancel.spec.ts | passed | 1.1 s |
| §5.7 | a double tap on Pay places one order | checkout.spec.ts | passed | 3.3 s |
| §5.7 | the same checkout sent twice on the wire (same request, same key) is one order | checkout.spec.ts | passed | 1.3 s |
| C2 | a declined payment places no order and shows nothing on the tablet; Try again then succeeds | checkout.spec.ts | passed | 1.0 s |
| §5.5 phone offline | it says so, and on reconnect catches up with a full snapshot and matches the tablet | connection.spec.ts | passed | 1.2 s |
| §5.5 tablet offline | it says so, and on reconnect shows the cancel and the new order the phone made meanwhile | connection.spec.ts | passed | 1.6 s |
| - | US wording on every phone screen of an order, and "Canceled" on both apps | copy.spec.ts | passed | 1.0 s |
| C1 + B1 + B3 + S10 + B5 | place, start, ready, ready confirmed, picked up; phone and tablet agree at every step | lifecycle.spec.ts | passed | 1.3 s |
| B2 | Undo Start making puts the order back to Received on both, and cancel is offered again | lifecycle.spec.ts | passed | 1.0 s |
| B2 + B3 + B4 | the Undo window on Start making ends after 10 s; Undo Mark ready brings the ready-by line back | lifecycle.spec.ts | passed | 1.2 s |
| S2 + B7 | Running late on both apps; Add 5 min moves the ready-by time, and the flag goes when it is no longer late | time.spec.ts | passed | 1.3 s |
| S3 | Pickup overdue 15 minutes after Ready; the tablet flags it and the phone says the order is waiting | time.spec.ts | passed | 1.2 s |
| S4 | the closing sweep cancels what was not made or not picked up, with the right reason on each app | time.spec.ts | passed | 1.8 s |
| S5 + S6 + S9 | ordering pauses after 2 minutes without a tablet and resumes when it is back; closing ends ordering | time.spec.ts | passed | 1.6 s |
| B6 + C5 | the tablet marks the latte unavailable, the phone swaps it, the tablet reacts and Mark ready opens up | unavailable.spec.ts | passed | 1.7 s |
| B6 + C6 | the customer refunds the unavailable item; the tablet reacts and the rest of the order goes on | unavailable.spec.ts | passed | 1.4 s |
| B6 + C6 | refunding the last item cancels the order as All items unavailable on both apps | unavailable.spec.ts | passed | 1.3 s |
| S1 | when the 5-minute choice window ends the item is refunded by the system on both apps | unavailable.spec.ts | passed | 1.4 s |
