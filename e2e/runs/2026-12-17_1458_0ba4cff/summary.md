# End-to-end run 2026-12-17_1458_0ba4cff

- **Result:** passed
- **Passed 19, failed 0, skipped 0, flaky 0**
- **Duration:** 31.5 s (tests only, not the build)
- **Started:** 2026-12-17 14:58 (local time of the machine that ran it)
- **Git commit:** 0ba4cff, working tree not clean (19 changed files)
- **Node:** v22.23.5
- **Playwright:** 1.65.2; **browser:** Chromium 159.0.8154.6
- **Command:** `pnpm test:e2e`; exit code 0
- **HTML report:** `report/index.html` (562 KB without `data/`).
- **Failed-test traces, videos and screenshots:** `artifacts/` and `report/data/` (local only, ignored by git).

<details><summary>Changed files at the start of the run</summary>

- `M apps/phone/public/manifest.webmanifest`
- ` M apps/phone/public/sw.js`
- ` M apps/phone/scripts/icons.ts`
- ` M apps/phone/src/App.test.tsx`
- ` M apps/phone/src/App.tsx`
- ` M apps/phone/src/main.tsx`
- ` M apps/phone/src/push/push.test.tsx`
- ` M apps/phone/src/push/push.ts`
- ` M apps/phone/vite.config.ts`
- ` M apps/tablet/src/App.tsx`
- ` M apps/tablet/src/main.tsx`
- ` M apps/tablet/vite.config.ts`
- `?? .github/workflows/pages.yml`
- `?? apps/phone/src/app/basePath.test.ts`
- `?? apps/phone/src/app/basePath.ts`
- `?? apps/tablet/src/app/basePath.test.ts`
- `?? apps/tablet/src/app/basePath.ts`
- `?? scripts/pages/`
- `?? tests/qa/docs/`

</details>

## Tests

| Contract rows | Test | File | Result | Time |
| --- | --- | --- | --- | --- |
| C3 | the customer cancels while Received; both apps say Canceled, with the right reason and refund | cancel.spec.ts | passed | 1.8 s |
| C4 | a cancel that reaches the server after Start making is refused as too late, and both apps agree it is Being made | cancel.spec.ts | passed | 1.2 s |
| §5.7 | a double tap on Pay places one order | checkout.spec.ts | passed | 3.3 s |
| §5.7 | the same checkout sent twice on the wire (same request, same key) is one order | checkout.spec.ts | passed | 1.5 s |
| C2 | a declined payment places no order and shows nothing on the tablet; Try again then succeeds | checkout.spec.ts | passed | 1.0 s |
| §5.5 phone offline | it says so, and on reconnect catches up with a full snapshot and matches the tablet | connection.spec.ts | passed | 1.6 s |
| §5.5 tablet offline | it says so, and on reconnect shows the cancel and the new order the phone made meanwhile | connection.spec.ts | passed | 2.4 s |
| - | US wording on every phone screen of an order, and "Canceled" on both apps | copy.spec.ts | passed | 1.2 s |
| C1 + B1 + B3 + S10 + B5 | place, start, ready, ready confirmed, picked up; phone and tablet agree at every step | lifecycle.spec.ts | passed | 1.4 s |
| B2 | Undo Start making puts the order back to Received on both, and cancel is offered again | lifecycle.spec.ts | passed | 1.1 s |
| B2 + B3 + B4 | the Undo window on Start making ends after 10 s; Undo Mark ready brings the ready-by line back | lifecycle.spec.ts | passed | 1.2 s |
| S2 + B7 | Running late on both apps; Add 5 min moves the ready-by time, and the flag goes when it is no longer late | time.spec.ts | passed | 1.4 s |
| S3 | Pickup overdue 15 minutes after Ready; the tablet flags it and the phone says the order is waiting | time.spec.ts | passed | 1.3 s |
| S4 | the closing sweep cancels what was not made or not picked up, with the right reason on each app | time.spec.ts | passed | 1.8 s |
| S5 + S6 + S9 | ordering pauses after 2 minutes without a tablet and resumes when it is back; closing ends ordering | time.spec.ts | passed | 1.7 s |
| B6 + C5 | the tablet marks the latte unavailable, the phone swaps it, the tablet reacts and Mark ready opens up | unavailable.spec.ts | passed | 1.8 s |
| B6 + C6 | the customer refunds the unavailable item; the tablet reacts and the rest of the order goes on | unavailable.spec.ts | passed | 1.5 s |
| B6 + C6 | refunding the last item cancels the order as All items unavailable on both apps | unavailable.spec.ts | passed | 1.4 s |
| S1 | when the 5-minute choice window ends the item is refunded by the system on both apps | unavailable.spec.ts | passed | 1.4 s |
