# QA run 2026-12-08_222627: order-ahead

- **Overall:** passed
- **Passed:** 61, **failed:** 0, **skipped:** 0
- **Target:** HTML designs in docs/ui/ (opened from disk)
- **Full results:** [results.json](results.json)

## Checks

| Check | Result | Error | Evidence |
| --- | --- | --- | --- |
| cancel.spec.ts › Cancel and crossed requests (app) › C3 + 5.2: cancel while Received; both devices say Canceled with their own reason wording, the card stays marked until Got it, and Got it survives a tablet reload | passed |  |  |
| cancel.spec.ts › Cancel and crossed requests (app) › C3 during swap or refund (P6-22, OC-44): canceling a Received order that has an Unavailable item drops the flag and the notices on both devices; the item keeps its Unavailable state | passed |  |  |
| cancel.spec.ts › Cancel and crossed requests (app) › C4 / 5.2 / 5.8 crossed: the customer taps Cancel while the barista tapped Start making first; the phone gets the too-late message and both agree on Being made | passed |  |  |
| cancel.spec.ts › Cancel and crossed requests (app) › 5.8 crossed the other way: the customer cancel reaches the server first, the barista Start making is refused, and the tablet shows Canceled with the refusal message | passed |  |  |
| cancel.spec.ts › Cancel and crossed requests (app) › 5.8 undo interplay: a cancel refused as too late is accepted after the barista undoes Start making, and the customer is offered Cancel order again | passed |  |  |
| cancel.spec.ts › Cancel and crossed requests (app) › 5.8 late Undo and general refusal wording: Undo after its window is "Too late to undo." | passed |  |  |
| cancel.spec.ts › Cancel and crossed requests (app) › 5.8 / S4 system cancel first: the customer taps Cancel on a stale screen after the closing sweep; the phone says the order was canceled before the change went through and shows the sweep reason | passed |  |  |
| cancel.spec.ts › Cancel and crossed requests (app) › 5.8 customer first, then the sweep: an order the customer canceled stays "Canceled by you" / "Canceled by customer" and still needs Got it; the sweep skips it | passed |  |  |
| cancel.spec.ts › Cancel and crossed requests (app) › 5.7 duplicate customer cancel on the wire: applied once, the repeat shows the existing result, both devices agree | passed |  |  |
| cancel.spec.ts › Cancel and crossed requests (app) › 5.7 duplicate barista tap on the wire: one transition, no refusal shown, both devices agree | passed |  |  |
| checkout.spec.ts › Checkout outcomes, duplicates and failures (app) › C2 + 5.6: a declined payment shows the locked message on the phone and nothing on the tablet; Try again creates exactly one order that both devices agree on | passed |  |  |
| checkout.spec.ts › Checkout outcomes, duplicates and failures (app) › 5.7 double tap and the same checkout sent twice on the wire: one order, one number, the next order is number 2 on both devices | passed |  |  |
| checkout.spec.ts › Checkout outcomes, duplicates and failures (app) › 5.6 Checking payment, payment had succeeded: the reply was lost; after reconnecting the phone ends on the one order (Received) and the tablet has exactly one | passed |  |  |
| checkout.spec.ts › Checkout outcomes, duplicates and failures (app) › 5.6 Checking payment, the request never arrived: the phone says so, goes back to the cart (kept) and the tablet has no order; paying again makes exactly one | passed |  |  |
| checkout.spec.ts › Checkout outcomes, duplicates and failures (app) › 5.6 Checking payment, payment was tried and declined: the phone ends on Payment failed with the locked message and the tablet has no order | passed |  |  |
| offline-and-restart.spec.ts › Offline and reconnect (app) › 5.5 phone offline: it says so and blocks actions; the order moves on meanwhile; on reconnect the phone gets a full snapshot and matches the tablet exactly | passed |  |  |
| offline-and-restart.spec.ts › Offline and reconnect (app) › 5.5 tablet offline: it says so, blocks every action including Got it with the reason, and keeps a changed order marked; on reconnect it shows what the phones did meanwhile and matches each phone | passed |  |  |
| offline-and-restart.spec.ts › Offline and reconnect (app) › 5.5 "Time's up" while the phone is offline, then reconnect: the phone shows the server's result and matches the tablet | passed |  |  |
| offline-and-restart.spec.ts › Offline and reconnect (app) › 5.5 "Time's up" while the tablet is offline, then reconnect: the tablet shows the server's result and matches the phone | passed |  |  |
| offline-and-restart.spec.ts › Offline and reconnect (app) › 5.5 action sent just before dropping (phone): the cancel was applied but the reply was lost; on reconnect the phone says "Order {n} was canceled: Canceled by you." and shows the Canceled view | passed |  |  |
| offline-and-restart.spec.ts › Offline and reconnect (app) › 5.5 action sent just before dropping (tablet): Start making was applied but the reply was lost; on reconnect the tablet shows the server state, once, with no refusal | passed |  |  |
| offline-and-restart.spec.ts › Offline and reconnect (app) › Reconnect catch-up for both devices at once: both drop, the order changes, both come back and agree | passed |  |  |
| offline-and-restart.spec.ts › Server restart (app) › restart: orders, items, flags, the choice window, Got it and the dev clock survive; both devices reconnect to the same state and keep syncing | passed |  |  |
| ordering-and-tracking.spec.ts › Ordering and tracking (app) › C1 + section 3: a placed ASAP order is the same order on both devices (all 8 slots, wording, prices) | passed |  |  |
| ordering-and-tracking.spec.ts › Ordering and tracking (app) › B1, B2 (Start making and Undo): both devices follow, nothing stale | passed |  |  |
| ordering-and-tracking.spec.ts › Ordering and tracking (app) › B3, B4, S10 (Mark ready, Undo, ready confirmed): the in-page Ready alert waits for confirmation; Undo brings ready-by back | passed |  |  |
| ordering-and-tracking.spec.ts › Ordering and tracking (app) › B4 + section 5.3: Undo of Mark ready for an order past its ready-by time brings Running late back on both | passed |  |  |
| ordering-and-tracking.spec.ts › Ordering and tracking (app) › B5 (Mark picked up) inside the Mark ready undo window: Picked up on both, no ready confirmed, no late Ready alert | passed |  |  |
| ordering-and-tracking.spec.ts › Ordering and tracking (app) › C1 scheduled + S8: a scheduled order waits in Later today and moves into Received at its start-by time; the customer sees no change | passed |  |  |
| ordering-and-tracking.spec.ts › Ordering and tracking (app) › Time: both devices show the cafe clock (New York) although the browsers are on London time | passed |  |  |
| ordering-and-tracking.spec.ts › Ordering and tracking (app) › Reordering: updates that reach a device late and out of order never leave it on a stale status (the version rule), on either device | passed |  |  |
| ordering-and-tracking.spec.ts › Ordering and tracking (app) › P7 "Your orders" panel on the phone agrees with the tablet: live status and, when an item is unavailable, the soonest time left | passed |  |  |
| ordering-and-tracking.spec.ts › Ordering and tracking (app) › Many orders: three customers and the tablet board agree order by order, and no phone sees another customer's order | passed |  |  |
| races-and-edges.spec.ts › More crossed requests and edges (app) › 5.8 sweep first: Mark picked up on the wire loses to the closing sweep; the tablet is told the order is now Canceled and the order is in Finished today as Not picked up, the same as on the phone | passed |  |  |
| races-and-edges.spec.ts › More crossed requests and edges (app) › 5.8 / P6-27: a swap sent while the swap target is marked unavailable first is refused as "no longer fits"; the phone shows the current order, the tablet is unchanged, and both agree | passed |  |  |
| races-and-edges.spec.ts › More crossed requests and edges (app) › 2.2 / 5.2: a scheduled order in Later today can be canceled; the tablet marks it even while the group is collapsed, then Got it clears it; the sweep also cancels an uncanceled scheduled order as Not made before closing | passed |  |  |
| races-and-edges.spec.ts › More crossed requests and edges (app) › 5.6 the customer reopens the app while Paying: the phone checks the same checkout attempt and ends on the one order; the tablet has exactly one order | passed |  |  |
| time-and-pause.spec.ts › Late states and timers (app) › S2 + B7 + 5.3 (ASAP): Running late on both; Add 5 min moves the ready-by time on both; the time-added line replaces "Ready around"; the flag returns when the new time passes | passed |  |  |
| time-and-pause.spec.ts › Late states and timers (app) › B7 + 5.3 (scheduled): "Pickup at {time}" stays and the time-added line goes under it, the same on both devices | passed |  |  |
| time-and-pause.spec.ts › Late states and timers (app) › S3 + 5.4 (ASAP): Pickup overdue starts 15 minutes after Ready on both devices, the phone shows the reminder without a label, and Mark picked up clears it | passed |  |  |
| time-and-pause.spec.ts › Late states and timers (app) › S3 scheduled: Pickup overdue counts from the later of Ready + 15 min or the pickup time + 15 min, the same on both devices | passed |  |  |
| time-and-pause.spec.ts › Late states and timers (app) › S4 + 5.4: the closing sweep cancels every open order with the right reason on both devices; swept orders go to Finished today with no alert and no Got it; a pending change is cleared and does not come back after a reload | passed |  |  |
| time-and-pause.spec.ts › Late states and timers (app) › S9 + R1: ordering hours end 30 minutes before closing and start at opening; the phone shows the closed message and Pay is blocked; the open order is unaffected on both devices; a checkout already on the wire is refused with R1 and creates no order | passed |  |  |
| time-and-pause.spec.ts › Ordering paused and resumed (app) › S5 + S6: the tablet is away for 2 minutes of server time; customers see the paused message and cannot pay; when the tablet is back both say so, the cart is kept and ordering works again | passed |  |  |
| time-and-pause.spec.ts › Ordering paused and resumed (app) › R2: a checkout that reaches the server during a pause is refused with the R2 message, not charged, and the tablet never sees an order | passed |  |  |
| time-and-pause.spec.ts › Ordering paused and resumed (app) › S5 (tablet side): after 2 real minutes offline the tablet adds "Customers can't order ahead until the tablet is back online." | passed |  |  |
| time-and-pause.spec.ts › Ordering paused and resumed (app) › R3 + R4: a checkout crossed with an unavailable item or a pickup time that has gone is refused with the exact message, no order, and the cart marked | passed |  |  |
| time-and-pause.spec.ts › Ordering paused and resumed (app) › C4/5.8 customer cancel on a stale screen after the order is Ready is refused and both devices agree | passed |  |  |
| unavailable.spec.ts › Unavailable items, swap and refund (app) › B6: marking an item unavailable shows the same flag, item state and countdown on both devices, and blocks Mark ready on the tablet only | passed |  |  |
| unavailable.spec.ts › Unavailable items, swap and refund (app) › B6 + C5: the customer swaps; both devices show the swap with "Swapped from", Partly refunded and the refund; the flag and the Mark ready block go; the tablet marks the change | passed |  |  |
| unavailable.spec.ts › Unavailable items, swap and refund (app) › C5 with quantity 2: the swap keeps the quantity and the refund is the per-unit difference times 2, the same amount on both devices; then a refund of a quantity-2 item | passed |  |  |
| unavailable.spec.ts › Unavailable items, swap and refund (app) › B6 + C6: refunding one of two items: both show Item refunded and Partly refunded; the other item carries on to Ready | passed |  |  |
| unavailable.spec.ts › Unavailable items, swap and refund (app) › C6 last item: refunding the only item cancels the order as "All items unavailable" on both; the customer sees only the Canceled view | passed |  |  |
| unavailable.spec.ts › Unavailable items, swap and refund (app) › S1 + 5.1 time left: {m} is whole minutes rounded up and follows the server clock on both devices; when the window ends the system refunds on both | passed |  |  |
| unavailable.spec.ts › Unavailable items, swap and refund (app) › 5.1 two unavailable items: the flag shows once, each item has its own notice and window on the phone, the tablet counts the window that ends soonest | passed |  |  |
| unavailable.spec.ts › Unavailable items, swap and refund (app) › 2.4 / OQ 11: a swapped item marked unavailable again repeats the flow on both devices and keeps "Swapped from Latte" | passed |  |  |
| unavailable.spec.ts › Unavailable items, swap and refund (app) › 5.8 crossed: the customer taps Refund while the choice window ends first; the phone says "We've already refunded Latte." and the money is refunded once on both | passed |  |  |
| unavailable.spec.ts › Unavailable items, swap and refund (app) › 5.8 crossed with a system cancel: the customer chooses on the last item after the window ended and the order was canceled; the phone says so and shows the Canceled view | passed |  |  |
| unavailable.spec.ts › Unavailable items, swap and refund (app) › 5.8 crossed: Mark ready on the wire while another change marks an item unavailable first; the barista is told why and no device shows the order as Ready | passed |  |  |
| unavailable.spec.ts › Unavailable items, swap and refund (app) › B6 under OQ 3 (menu effect): marking an option unavailable from one order also marks the same option on every other open order and on the phone menu, the same on both devices | passed |  |  |
| unavailable.spec.ts › Unavailable items, swap and refund (app) › B8 + B9: the Menu screen changes the phone menu and cart at once, marks matching items in open orders on both devices, and Make available leaves open orders unchanged | passed |  |  |
