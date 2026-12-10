# QA run 2026-12-08_215859: order-ahead

- **Overall:** failed
- **Passed:** 0, **failed:** 8, **skipped:** 0
- **Target:** HTML designs in docs/ui/ (opened from disk)
- **Full results:** [results.json](results.json)

## Checks

| Check | Result | Error | Evidence |
| --- | --- | --- | --- |
| ordering-and-tracking.spec.ts › Ordering and tracking (app) › C1 + section 3: a placed ASAP order is the same order on both devices (all 8 slots, wording, prices) | failed | Error: phone preview exited early (1): | [error-context.md](artifacts/order-ahead-ordering-and-t-9d983-all-8-slots-wording-prices--chromium/error-context.md) |
| ordering-and-tracking.spec.ts › Ordering and tracking (app) › B1, B2 (Start making and Undo): both devices follow, nothing stale | failed | Error: phone preview exited early (1): | [error-context.md](artifacts/order-ahead-ordering-and-t-89626-evices-follow-nothing-stale-chromium/error-context.md) |
| ordering-and-tracking.spec.ts › Ordering and tracking (app) › B3, B4, S10 (Mark ready, Undo, ready confirmed): the in-page Ready alert waits for confirmation; Undo brings ready-by back | failed | Error: phone preview exited early (1): | [error-context.md](artifacts/order-ahead-ordering-and-t-c07a6-n-Undo-brings-ready-by-back-chromium/error-context.md) |
| ordering-and-tracking.spec.ts › Ordering and tracking (app) › B4 + section 5.3: Undo of Mark ready for an order past its ready-by time brings Running late back on both | failed | Error: phone preview exited early (1): | [error-context.md](artifacts/order-ahead-ordering-and-t-0e5c0-s-Running-late-back-on-both-chromium/error-context.md) |
| ordering-and-tracking.spec.ts › Ordering and tracking (app) › B5 (Mark picked up) inside the Mark ready undo window: Picked up on both, no ready confirmed, no late Ready alert | failed | Error: phone preview exited early (1): | [error-context.md](artifacts/order-ahead-ordering-and-t-bfc52-nfirmed-no-late-Ready-alert-chromium/error-context.md) |
| ordering-and-tracking.spec.ts › Ordering and tracking (app) › C1 scheduled + S8: a scheduled order waits in Later today and moves into Received at its start-by time; the customer sees no change | failed | Error: phone preview exited early (1): | [error-context.md](artifacts/order-ahead-ordering-and-t-39f14-the-customer-sees-no-change-chromium/error-context.md) |
| ordering-and-tracking.spec.ts › Ordering and tracking (app) › Time: both devices show the cafe clock (New York) although the browsers are on London time | failed | Error: phone preview exited early (1): | [error-context.md](artifacts/order-ahead-ordering-and-t-bd44a-browsers-are-on-London-time-chromium/error-context.md) |
| ordering-and-tracking.spec.ts › Ordering and tracking (app) › Many orders: three customers and the tablet board agree order by order, and no phone sees another customer's order | failed | Error: phone preview exited early (1): | [error-context.md](artifacts/order-ahead-ordering-and-t-c4f4c-es-another-customer-s-order-chromium/error-context.md) |
