# QA run 2026-12-08_222129: order-ahead

- **Overall:** passed
- **Passed:** 4, **failed:** 0, **skipped:** 0
- **Target:** HTML designs in docs/ui/ (opened from disk)
- **Full results:** [results.json](results.json)

## Checks

| Check | Result | Error | Evidence |
| --- | --- | --- | --- |
| races-and-edges.spec.ts › More crossed requests and edges (app) › 5.8 sweep first: Mark picked up on the wire loses to the closing sweep; the tablet is told the order is now Canceled and the order is in Finished today as Not picked up, the same as on the phone | passed |  |  |
| races-and-edges.spec.ts › More crossed requests and edges (app) › 5.8 / P6-27: a swap sent while the swap target is marked unavailable first is refused as "no longer fits"; the phone shows the current order, the tablet is unchanged, and both agree | passed |  |  |
| races-and-edges.spec.ts › More crossed requests and edges (app) › 2.2 / 5.2: a scheduled order in Later today can be canceled; the tablet marks it even while the group is collapsed, then Got it clears it; the sweep also cancels an uncanceled scheduled order as Not made before closing | passed |  |  |
| races-and-edges.spec.ts › More crossed requests and edges (app) › 5.6 the customer reopens the app while Paying: the phone checks the same checkout attempt and ends on the one order; the tablet has exactly one order | passed |  |  |
