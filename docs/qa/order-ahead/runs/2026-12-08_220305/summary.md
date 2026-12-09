# QA run 2026-12-08_220305: order-ahead

- **Overall:** failed
- **Passed:** 27, **failed:** 1, **skipped:** 0
- **Target:** HTML designs in docs/ui/ (opened from disk)
- **Full results:** [results.json](results.json)

## Checks

| Check | Result | Error | Evidence |
| --- | --- | --- | --- |
| cancel.spec.ts › Cancel and crossed requests (app) › C3 + 5.2: cancel while Received; both devices say Canceled with their own reason wording, the card stays marked until Got it, and Got it survives a tablet reload | passed |  |  |
| cancel.spec.ts › Cancel and crossed requests (app) › C4 / 5.2 / 5.8 crossed: the customer taps Cancel while the barista tapped Start making first; the phone gets the too-late message and both agree on Being made | passed |  |  |
| cancel.spec.ts › Cancel and crossed requests (app) › 5.8 crossed the other way: the customer cancel reaches the server first, the barista Start making is refused, and the tablet shows Canceled with the refusal message | passed |  |  |
| cancel.spec.ts › Cancel and crossed requests (app) › 5.8 undo interplay: a cancel refused as too late is accepted after the barista undoes Start making, and the customer is offered Cancel order again | passed |  |  |
| cancel.spec.ts › Cancel and crossed requests (app) › 5.8 late Undo and general refusal wording: Undo after its window is "Too late to undo." | passed |  |  |
| cancel.spec.ts › Cancel and crossed requests (app) › 5.8 / S4 system cancel first: the customer taps Cancel on a stale screen after the closing sweep; the phone says the order was canceled before the change went through and shows the sweep reason | passed |  |  |
| cancel.spec.ts › Cancel and crossed requests (app) › 5.8 customer first, then the sweep: an order the customer canceled stays "Canceled by you" / "Canceled by customer" and still needs Got it; the sweep skips it | passed |  |  |
| cancel.spec.ts › Cancel and crossed requests (app) › 5.7 duplicate customer cancel on the wire: applied once, the repeat shows the existing result, both devices agree | passed |  |  |
| cancel.spec.ts › Cancel and crossed requests (app) › 5.7 duplicate barista tap on the wire: one transition, no refusal shown, both devices agree | passed |  |  |
| ordering-and-tracking.spec.ts › Ordering and tracking (app) › C1 + section 3: a placed ASAP order is the same order on both devices (all 8 slots, wording, prices) | passed |  |  |
| ordering-and-tracking.spec.ts › Ordering and tracking (app) › B1, B2 (Start making and Undo): both devices follow, nothing stale | passed |  |  |
| ordering-and-tracking.spec.ts › Ordering and tracking (app) › B3, B4, S10 (Mark ready, Undo, ready confirmed): the in-page Ready alert waits for confirmation; Undo brings ready-by back | passed |  |  |
| ordering-and-tracking.spec.ts › Ordering and tracking (app) › B4 + section 5.3: Undo of Mark ready for an order past its ready-by time brings Running late back on both | passed |  |  |
| ordering-and-tracking.spec.ts › Ordering and tracking (app) › B5 (Mark picked up) inside the Mark ready undo window: Picked up on both, no ready confirmed, no late Ready alert | passed |  |  |
| ordering-and-tracking.spec.ts › Ordering and tracking (app) › C1 scheduled + S8: a scheduled order waits in Later today and moves into Received at its start-by time; the customer sees no change | passed |  |  |
| ordering-and-tracking.spec.ts › Ordering and tracking (app) › Time: both devices show the cafe clock (New York) although the browsers are on London time | passed |  |  |
| ordering-and-tracking.spec.ts › Ordering and tracking (app) › Many orders: three customers and the tablet board agree order by order, and no phone sees another customer's order | passed |  |  |
| unavailable.spec.ts › Unavailable items, swap and refund (app) › B6: marking an item unavailable shows the same flag, item state and countdown on both devices, and blocks Mark ready on the tablet only | passed |  |  |
| unavailable.spec.ts › Unavailable items, swap and refund (app) › B6 + C5: the customer swaps; both devices show the swap with "Swapped from", Partly refunded and the refund; the flag and the Mark ready block go; the tablet marks the change | passed |  |  |
| unavailable.spec.ts › Unavailable items, swap and refund (app) › B6 + C6: refunding one of two items: both show Item refunded and Partly refunded; the other item carries on to Ready | passed |  |  |
| unavailable.spec.ts › Unavailable items, swap and refund (app) › C6 last item: refunding the only item cancels the order as "All items unavailable" on both; the customer sees only the Canceled view | passed |  |  |
| unavailable.spec.ts › Unavailable items, swap and refund (app) › S1 + 5.1 time left: {m} is whole minutes rounded up and follows the server clock on both devices; when the window ends the system refunds on both | passed |  |  |
| unavailable.spec.ts › Unavailable items, swap and refund (app) › 5.1 two unavailable items: the flag shows once, each item has its own notice and window on the phone, the tablet counts the window that ends soonest | timedOut | Error: locator.click: Target page, context or browser has been closed | [test-failed-2.png](artifacts/order-ahead-unavailable-Un-aa439-he-window-that-ends-soonest-chromium/test-failed-2.png), [test-failed-1.png](artifacts/order-ahead-unavailable-Un-aa439-he-window-that-ends-soonest-chromium/test-failed-1.png), [error-context.md](artifacts/order-ahead-unavailable-Un-aa439-he-window-that-ends-soonest-chromium/error-context.md) |
| unavailable.spec.ts › Unavailable items, swap and refund (app) › 2.4 / OQ 11: a swapped item marked unavailable again repeats the flow on both devices and keeps "Swapped from Latte" | passed |  |  |
| unavailable.spec.ts › Unavailable items, swap and refund (app) › 5.8 crossed: the customer taps Refund while the choice window ends first; the phone says "We've already refunded Latte." and the money is refunded once on both | passed |  |  |
| unavailable.spec.ts › Unavailable items, swap and refund (app) › 5.8 crossed with a system cancel: the customer chooses on the last item after the window ended and the order was canceled; the phone says so and shows the Canceled view | passed |  |  |
| unavailable.spec.ts › Unavailable items, swap and refund (app) › 5.8 crossed: Mark ready on the wire while another change marks an item unavailable first; the barista is told why and no device shows the order as Ready | passed |  |  |
| unavailable.spec.ts › Unavailable items, swap and refund (app) › B8 + B9: the Menu screen changes the phone menu and cart at once, marks matching items in open orders on both devices, and Make available leaves open orders unchanged | passed |  |  |
