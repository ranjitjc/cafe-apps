# QA run 2026-12-08_215958: order-ahead

- **Overall:** failed
- **Passed:** 7, **failed:** 1, **skipped:** 0
- **Target:** HTML designs in docs/ui/ (opened from disk)
- **Full results:** [results.json](results.json)

## Checks

| Check | Result | Error | Evidence |
| --- | --- | --- | --- |
| ordering-and-tracking.spec.ts › Ordering and tracking (app) › C1 + section 3: a placed ASAP order is the same order on both devices (all 8 slots, wording, prices) | passed |  |  |
| ordering-and-tracking.spec.ts › Ordering and tracking (app) › B1, B2 (Start making and Undo): both devices follow, nothing stale | passed |  |  |
| ordering-and-tracking.spec.ts › Ordering and tracking (app) › B3, B4, S10 (Mark ready, Undo, ready confirmed): the in-page Ready alert waits for confirmation; Undo brings ready-by back | passed |  |  |
| ordering-and-tracking.spec.ts › Ordering and tracking (app) › B4 + section 5.3: Undo of Mark ready for an order past its ready-by time brings Running late back on both | passed |  |  |
| ordering-and-tracking.spec.ts › Ordering and tracking (app) › B5 (Mark picked up) inside the Mark ready undo window: Picked up on both, no ready confirmed, no late Ready alert | failed | Error: expect(received).toEqual(expected) // deep equality | [test-failed-1.png](artifacts/order-ahead-ordering-and-t-bfc52-nfirmed-no-late-Ready-alert-chromium/test-failed-1.png), [test-failed-2.png](artifacts/order-ahead-ordering-and-t-bfc52-nfirmed-no-late-Ready-alert-chromium/test-failed-2.png), [error-context.md](artifacts/order-ahead-ordering-and-t-bfc52-nfirmed-no-late-Ready-alert-chromium/error-context.md) |
| ordering-and-tracking.spec.ts › Ordering and tracking (app) › C1 scheduled + S8: a scheduled order waits in Later today and moves into Received at its start-by time; the customer sees no change | passed |  |  |
| ordering-and-tracking.spec.ts › Ordering and tracking (app) › Time: both devices show the cafe clock (New York) although the browsers are on London time | passed |  |  |
| ordering-and-tracking.spec.ts › Ordering and tracking (app) › Many orders: three customers and the tablet board agree order by order, and no phone sees another customer's order | passed |  |  |
