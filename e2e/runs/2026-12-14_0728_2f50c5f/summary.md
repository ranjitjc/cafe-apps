# End-to-end run 2026-12-14_0728_2f50c5f

- **Result:** passed
- **Passed 19, failed 0, skipped 0, flaky 0**
- **Duration:** 35.7 s (tests only, not the build)
- **Started:** 2026-12-14 07:28 (local time of the machine that ran it)
- **Git commit:** 2f50c5f, working tree not clean (74 changed files)
- **Node:** v22.23.5
- **Playwright:** 1.65.2; **browser:** Chromium 159.0.8154.6
- **Command:** `pnpm test:e2e`; exit code 0
- **HTML report:** `report/index.html` (598 KB without `data/`).
- **Failed-test traces, videos and screenshots:** `artifacts/` and `report/data/` (local only, ignored by git).

<details><summary>Changed files at the start of the run</summary>

- `M apps/phone/src/screens/OrderScreen.tsx`
- ` M apps/tablet/src/App.test.tsx`
- ` M apps/tablet/src/screens/OrderDetail.tsx`
- ` M docs/brand/level-brew/direction-a-roast.html`
- ` M docs/design-system/README.md`
- ` M docs/design-system/components.md`
- ` M docs/design-system/patterns.md`
- ` M docs/qa/level-brew-brand/contrast/a-final-values-roles.md`
- ` M docs/qa/level-brew-brand/contrast/a-final-values.md`
- ` M docs/qa/level-brew-brand/icon/level-brew-icon.json`
- ` M docs/qa/level-brew-brand/runs/index.md`
- ` M docs/qa/order-ahead-phone/runs/index.md`
- ` M docs/qa/order-ahead-tablet/runs/index.md`
- ` M docs/qa/order-ahead/runs/index.md`
- ` M docs/reviews/level-brew-brand/04-ux-rename.md`
- ` M docs/reviews/level-brew-brand/07-design-systems-apply.md`
- ` M docs/ui/order-ahead-phone/index.html`
- ` M docs/ui/order-ahead-phone/p0-ordering-banners.html`
- ` M docs/ui/order-ahead-phone/p1-menu.html`
- ` M docs/ui/order-ahead-phone/p2-item-options.html`
- ` M docs/ui/order-ahead-phone/p3-basket.html`
- ` M docs/ui/order-ahead-phone/p4-pickup-time.html`
- ` M docs/ui/order-ahead-phone/p5-check-and-pay.html`
- ` M docs/ui/order-ahead-phone/p6-order-page.html`
- ` M docs/ui/order-ahead-phone/p6c-cancel-confirmation.html`
- ` M docs/ui/order-ahead-phone/p6s-swap-picker.html`
- ` M docs/ui/order-ahead-phone/p7-your-orders.html`
- ` M docs/ui/order-ahead-phone/preview.css`
- ` M docs/ui/order-ahead-tablet/finished-today.html`
- ` M docs/ui/order-ahead-tablet/index.html`
- ` M docs/ui/order-ahead-tablet/mark-unavailable-menu.html`
- ` M docs/ui/order-ahead-tablet/mark-unavailable-order.html`
- ` M docs/ui/order-ahead-tablet/menu.html`
- ` M docs/ui/order-ahead-tablet/order-card-unavailable.html`
- ` M docs/ui/order-ahead-tablet/order-card.html`
- ` M docs/ui/order-ahead-tablet/order-detail.html`
- ` M docs/ui/order-ahead-tablet/order-list-connection.html`
- ` M docs/ui/order-ahead-tablet/order-list-messages.html`
- ` M docs/ui/order-ahead-tablet/order-list.html`
- ` M docs/ui/order-ahead-tablet/passcode.html`
- ... and 34 more

</details>

## Tests

| Contract rows | Test | File | Result | Time |
| --- | --- | --- | --- | --- |
| C3 | the customer cancels while Received; both apps say Canceled, with the right reason and refund | cancel.spec.ts | passed | 1.9 s |
| C4 | a cancel that reaches the server after Start making is refused as too late, and both apps agree it is Being made | cancel.spec.ts | passed | 1.5 s |
| §5.7 | a double tap on Pay places one order | checkout.spec.ts | passed | 3.7 s |
| §5.7 | the same checkout sent twice on the wire (same request, same key) is one order | checkout.spec.ts | passed | 1.6 s |
| C2 | a declined payment places no order and shows nothing on the tablet; Try again then succeeds | checkout.spec.ts | passed | 1.3 s |
| §5.5 phone offline | it says so, and on reconnect catches up with a full snapshot and matches the tablet | connection.spec.ts | passed | 1.7 s |
| §5.5 tablet offline | it says so, and on reconnect shows the cancel and the new order the phone made meanwhile | connection.spec.ts | passed | 2.7 s |
| - | US wording on every phone screen of an order, and "Canceled" on both apps | copy.spec.ts | passed | 1.4 s |
| C1 + B1 + B3 + S10 + B5 | place, start, ready, ready confirmed, picked up; phone and tablet agree at every step | lifecycle.spec.ts | passed | 1.6 s |
| B2 | Undo Start making puts the order back to Received on both, and cancel is offered again | lifecycle.spec.ts | passed | 1.3 s |
| B2 + B3 + B4 | the Undo window on Start making ends after 10 s; Undo Mark ready brings the ready-by line back | lifecycle.spec.ts | passed | 1.5 s |
| S2 + B7 | Running late on both apps; Add 5 min moves the ready-by time, and the flag goes when it is no longer late | time.spec.ts | passed | 1.6 s |
| S3 | Pickup overdue 15 minutes after Ready; the tablet flags it and the phone says the order is waiting | time.spec.ts | passed | 1.5 s |
| S4 | the closing sweep cancels what was not made or not picked up, with the right reason on each app | time.spec.ts | passed | 2.1 s |
| S5 + S6 + S9 | ordering pauses after 2 minutes without a tablet and resumes when it is back; closing ends ordering | time.spec.ts | passed | 1.2 s |
| B6 + C5 | the tablet marks the latte unavailable, the phone swaps it, the tablet reacts and Mark ready opens up | unavailable.spec.ts | passed | 2.0 s |
| B6 + C6 | the customer refunds the unavailable item; the tablet reacts and the rest of the order goes on | unavailable.spec.ts | passed | 1.8 s |
| B6 + C6 | refunding the last item cancels the order as All items unavailable on both apps | unavailable.spec.ts | passed | 1.6 s |
| S1 | when the 5-minute choice window ends the item is refunded by the system on both apps | unavailable.spec.ts | passed | 1.8 s |
