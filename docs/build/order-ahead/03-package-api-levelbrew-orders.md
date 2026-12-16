> Part of [Build notes: order-ahead](../order-ahead.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

## 3. Package API: `@levelbrew/orders`

`import { ... } from '@levelbrew/orders'`. Pure TypeScript, no I/O; the server is the only caller that changes orders (ground rule 1). Test fixtures (menu from the designs, an order factory, fixed clock): `@levelbrew/orders/test-fixtures`.

### 3.1 Keys and types (`types.ts`)

Contract keys, snake case: `ORDER_STATUSES` (`received`, `being_made`, `ready`, `picked_up`, `cancelled`), `ACTIVE_STATUSES`, `MAKING_STATUSES` (`received`, `being_made`), `CHECKOUT_STATES` (`basket`, `paying`, `checking_payment`, `payment_failed`; phone and server only, never an order), `CANCELLATION_REASONS` (`customer`, `all_items_unavailable`, `not_made_before_closing`, `not_picked_up`), `ITEM_STATES` (`normal`, `unavailable`, `swapped`, `item_refunded`), `PAYMENT_STATES` (`paid`, `partly_refunded`, `refunded`, `refund_in_progress`), `FLAGS` in display order (`swap_or_refund_needed`, `running_late`, `pickup_overdue`), `CHANGE_KINDS` (`cancelled_by_customer`, `item_swapped`, `item_refunded`, `all_items_unavailable`).

`Order` (server record) fields, mapped to contract §3: `id` (order ID), `orderNumber`, `version` (+1 on every change), `customerFirstName`, `items: OrderItem[]`, `pickup` (`{kind:'asap'}` or `{kind:'scheduled', time}`), `readyBy`, `readyByMoved`, `startBy`, `status`, `cancellationReason`, `cancelledFromStatus`, `totalPaid`, `totalRefunded` (includes refunds in progress), `refundInProgress`, `placedAt`, `startedAt`, `readyAt`, `pickedUpAt`, `cancelledAt`, `undo` (`{action, expiresAt}` while the 10 s window is open), `readyConfirmed`, `pickupOverdueNotified`, `startByReached`, `flags` and `timeAdded` (worked out by the server, ground rule 8), `changesToCheck` (tablet "Got it" data, ground rule 4). `OrderItem`: `id`, `menuItemId`, `name`, `options` (`{optionId, groupId, name, price}` in menu order), `quantity`, `unitPricePaid` (net of swap differences already refunded), `state`, `swappedFrom` (`{menuItemId, name}` of the item originally ordered, never chains), `choiceWindowEndsAt`, `refundedBy`. Money is in US cents (type `Cents`, §11.1). Times are ISO UTC strings shown in the cafe's time zone.

`OrderView` = `Order` + `paymentState`. Send with `toCustomerView(order)` (no `changesToCheck`, no `startBy`) or `toBaristaView(order)`. Never put the guest access token or payment details in an order.

### 3.2 State machine (`machine.ts`)

Every function first applies what is already due at `now` (Undo window ending and ready confirmed, choice windows ending with the system refund, start-by reached), then the request, then recomputes flags and bumps `version` once. **A refusal still returns the ticked `order` and its `events`: save them.**

| Function | Contract rows | Returns |
| --- | --- | --- |
| `applyBarista(order, action, ctx)` with `action` = `start_making`, `undo_start_making`, `mark_ready`, `undo_mark_ready`, `mark_picked_up`, `add_time` | B1 to B5, B7, OQ 1, OQ 12, §5.7, §5.8 | `CommandResult` |
| `acknowledge(order, changeIds, ctx)` | "Got it", ground rule 4 | `CommandResult` |
| `applyCustomer(order, cmd, {...ctx, menu})` with `cmd` = `{type:'cancel'}`, `{type:'choose_swap', itemId, menuItemId, optionIds}`, `{type:'refund_item', itemId}` | C3 to C6, §5.1, §5.2, OQ 2 | `CommandResult` |
| `markUnavailable(menu, orders, target, ctx, fromOrder?)` | B8; B6 when `fromOrder` is given (applied exactly as B8, tablet flow §2.7, OQ 3) | `MenuChangeResult` (`menu`, changed `orders`, `events`, `refusal?`) |
| `makeAvailable(menu, target)` | B9 (menu only) | `MenuChangeResult` |
| `affectedByUnavailable(orders, target)` | T3/T6 preview (TA6) | `[{orderId, orderNumber, customerFirstName, itemIds}]` |
| `tick(order, ctx)` | S1, S2, S3, S8, S10, Undo end | `{order, events}` |
| `nextTimerAt(order, config)` | when to call `tick` next | epoch ms or `null` |
| `confirmRefund(order, ctx)` | S7 (call straight after any refund: the stub confirms instantly) | `{order, events}` |
| `closingSweep(order, ctx)` | S4, OQ 4, §5.4 | `{order, events}` |

`ctx: MachineContext = { now: Date, config: OrdersConfig, newId: () => string }`. `EXPECTED_STATUS[action]` lists the status each barista action expects.

Rules enforced (each has tests): Start making only from Received (either board group); Undo only within 10 s and only one step back, clearing `startedAt` / `readyAt`; ready confirmed only when the Mark ready window ends with the order still Ready (never after B4, never after B5 inside the window); Mark ready refused while any item is Unavailable, as `{kind:'conflict', status, blocked:'mark_ready'}` (OC-48, §10.3); Add 5 min only while Running late, +5 min, sets the time-added condition until the new time passes; customer cancel only while Received (including Later today and with Swap or refund needed), full refund, open windows close and items keep their states; B6/B8 mark every Normal or Swapped matching item in Received or Being made orders, each with a new 5-minute window (OQ 5, OQ 11); swap keeps quantity, unit price must be the same or lower, difference × quantity refunded, `swappedFrom` never chains; item refund = amount actually paid; the last item refunded (C6 or S1) cancels with All items unavailable; Pickup overdue at the later of Ready + 15 min or pickup + 15 min, one push; start-by = pickup − 10 min; closing sweep: Received/Being made → Not made before closing (full refund), Ready → Not picked up (no refund), with no "Got it".

`Refusal` kinds and the words to show (strings in §3.4):

| `kind` | When | Shown |
| --- | --- | --- |
| `duplicate` | Repeat of something already done (§5.7) | Nothing; show the current state |
| `conflict` (`status`) | The order changed first (§5.8) | Tablet `refusal.barista` "Order {n} changed before your tap went through. It's now {status}." |
| `undo_too_late` (`status`) | Undo after its 10 s window | Tablet `undo.too_late` |
| `cancel_too_late` (`status`) | Cancel once Being made or later (C4) | Phone `cancel.too_late` |
| `order_cancelled` (`reason`) | Swap/refund/cancel after a cancellation | Phone `conflict.system_cancelled` when `reason` ≠ `customer`, then the Canceled view |
| `already_refunded` (`itemName`) | Choice crossed with the window end | Phone `refund.already` |
| `invalid` (`detail`) | Requests the apps never send (dearer swap, wrong ids) | No customer copy |

The protocol adds `failed` (server error: tablet `action.failed` / `menu.failed` with "Try again") and `not_found`.

`DomainEvent` (`events.ts`), sent with every update: `order_created`, `status_changed` (`from`, `to`, `undo`), `ready_confirmed`, `undo_closed`, `time_added`, `acknowledged`, `item_unavailable`, `item_swapped`, `item_refunded` (`by`), `order_cancelled` (`reason`, `sweep`), `refund_confirmed`, `flag_started` / `flag_stopped`, `pickup_overdue_started`, `start_by_reached`, `menu_changed`. **Push per event** (contract §6, OQ 6): `ready_confirmed` (`push.ready`), `item_unavailable` (`push.item_unavailable`, one per item), `item_refunded` by system on an order not cancelled (`push.window_ended`), `order_cancelled` with reason `all_items_unavailable` after S1 (`push.window_ended_last`) or `sweep` (`push.closing_sweep`), `pickup_overdue_started` (`push.pickup_overdue`). Nothing else pushes.

### 3.3 Checkout, ordering hours, board (`checkout.ts`, `board.ts`, `derive.ts`, `menu.ts`)

- `checkCheckout(request, {now, config, menu, paused})`: R1 (closed, with `opensAt`), R2 (paused), R3 (`first` affected item or option, `lineIndexes` of every affected line), R4 (pickup time), then G1 (`problems` for first name and quantities); `invalid` for malformed requests. The order in the code is R1, R2, `invalid` (empty cart, then lines that can't be priced), R3, R4, G1 (so an empty cart while closed or paused says closed or paused; fixed in the Checkpoint 6 batch, QA review 1 issue 15). On success: priced `lines` and `total`. Runs **before** payment.
- `createOrder({id, orderNumber, request, priced, now, activeOrders, config, itemId})`: the Received order (A2 ready-by rule; start-by for scheduled orders; `startByReached` already true if placed after start-by).
- `orderingState(now, config, paused)` → `{open, paused, opensAt, orderingEndsAt, closesAt}`; `pickupSlots(now, config)` (15-minute steps, earliest +15 min, latest 30 min before closing); `isValidPickupTime`; `readyByFor`.
- `boardGroup(order, now)` → `later_today | received | being_made | ready | finished_today`; `groupBoard(orders, now)` sorted per tablet flow §2.3; `compareInGroup`; `ordersWithChanges(orders)`. Canceled orders waiting for "Got it" stay in the group they were in.
- `computeFlags`, `computeTimeAdded`, `refreshDerived`, `isRunningLate`, `pickupOverdueAt`, `soonestWindowEnd`, `hasItemToMake`, `isMaking`.
- Menu (`Menu`, `MenuItem`, `OptionGroup`, `MenuOption`; one option record per shared option): `resolveOptions` (validate choices, unit price), `firstUnavailable`, `itemMatchesTarget`, `isTargetAvailable`, `setTargetAvailability`, `unavailableCount` ("Menu ({count} unavailable)"), `fromPrice` / `hasPriceOptions` ("from {amount}"), `findMenuItem`, `targetName`. `UnavailableTarget` = `{kind:'menu_item', menuItemId}` or `{kind:'option', optionId}`.
- `OrdersConfig` / `defaultConfig` / `makeConfig()`: time zone, opening hours, and every contract duration (undo 10 s, choice window 5 min, Add 5 min, grace 15 min, pause after 2 min offline, prep 10 min + 2 min per order, pickup step 15 min, quantity 1 to 10, first name 20).
- Time and money: `minutesLeft` (rounded up, never 0 while time remains), `secondsLeft`, `formatTime(iso, {timeZone})`, `formatMoney(cents)` (US dollars, "$4.60", §11.1), `paymentState(order)`, `businessDay`, `zonedParts`, `zonedTime`, `atClockTime`, `toIso`, `addMs`.

### 3.4 Wording (`strings.ts`)

`phoneCopy` (phone copy deck §5.1 + §5.2) and `tabletCopy` (tablet copy deck §4.1 to §4.3), keyed **exactly** as the decks key them (`'status.being_made'`, `'blocked.offline'`, `'a11y.arrived'`). Keys ending `.a11y` (and `common.back.*`) are the accessible names the decks give in their notes ("Choose a swap for {item}", "Refund this item, {item}", "Start making, Order {n}", "Undo, Order {n}, {s} seconds left"). `fill(template, values)` fills the decks' own placeholder names (`{ 'first name': 'Sam', n: 42 }`) and throws on a missing value. Helpers: `phoneText(key, values)`, `tabletText(key, values)`, `statusLabel`, `reasonLabel(reason, audience)` ("Canceled by you" / "Canceled by customer"), `customerDescription`, `flagLabel`, `itemStateLabel`, `paymentStateLabel`, `baristaNextAction`, `baristaRefusalLines` (tablet message strip, §10.3). Phone screen-reader announcements (§5.4, rev 2026-12-05a): the nine `a11y.*` keys word for word, `phoneAnnouncements` (every key the phone may announce, with `priority` polite/assertive and `delivery` live_region/focus), `announcementPriority(key, {status})` (`a11y.status` is assertive only for Ready), `statusChangeAnnouncementKey(before, after)` (rule 2) and `ANNOUNCEMENT_RULES` (the four usage rules, word for word). `push.title` "Order {n}" (§10.4). A test checks that every string appears word for word in its flow document.

---
