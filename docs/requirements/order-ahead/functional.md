# Functional requirements: order-ahead

Status: proposed draft, 2026-12-17. Found in the code and tests on `main`, not yet decided by the owner. Each row is one testable statement. The checks under each table are what a test can confirm, mostly quoting a test row id (for example P5-2 or C2).

Priority: **must** for behavior the order flow depends on, **should** for behavior that improves it, **could** for tooling and extras. These are a first guess.

## Menu (FR-MENU)

### Menu browsing and live availability

The phone app shows the cafe menu from the server snapshot, with prices, and keeps each menu item's and option's availability current while the customer browses. Contract §2.5.

| ID | Requirement | Source | Priority | Status |
|---|---|---|---|---|
| FR-MENU-01 | **Menu from the server.** The phone SHALL show "Loading the menu…" until the first snapshot arrives, then the menu sections in menu order with prices, using "from {price}" where options change the price. | Code: `apps/phone/src/screens/MenuScreen.tsx` | must | proposed |
| FR-MENU-02 | **Live availability.** When a barista marks a menu item or option unavailable or available again, the phone menu SHALL update without a reload; an unavailable item SHALL be shown labelled and not orderable. | Code: `apps/phone/src/state/menuModel.ts` | must | proposed |
| FR-MENU-03 | **First-load failures.** If the first load fails, the phone SHALL show an offline message with "Try again" (no network) or the "can't take orders" message (server failure), and load the menu when the connection returns. | Code: `apps/phone/src/screens/MenuScreen.tsx` | must | proposed |

Checks:

- **FR-MENU-01:** Before the snapshot only the loading text shows (P1-1). After the snapshot each section lists its items with prices (P1-2). The server seeds the menu once from `apps/server/seed/menu.json`: ten items in the order and at the prices of the designs.
- **FR-MENU-02:** A menu item going unavailable and back is reflected live (P1-4, P1-5). When nothing is available the menu says so (P1-6). On reconnect the current menu stays on screen and availability updates quietly (P1-9).
- **FR-MENU-03:** First load offline shows the message and "Try again", then loads when back (P1-7). A server failure on first load shows the server message (P1-8).

## Cart (FR-CART)

### Item options and the cart

The customer chooses options and a quantity for a menu item, adds it to a cart, and can change or remove lines. The cart is kept on the phone for the business day.

| ID | Requirement | Source | Priority | Status |
|---|---|---|---|---|
| FR-CART-01 | **Item options.** The item screen SHALL open with default options chosen and quantity 1, and SHALL update the price as choices change. Quantity SHALL stay within 1 to 10, with the reason shown when a limit blocks a change. | Code: `apps/phone/src/screens/ItemScreen.tsx` | must | proposed |
| FR-CART-02 | **Availability while open.** If an option or the menu item becomes unavailable while the item screen is open, the phone SHALL move or clear the choice with a message, or block "Add to cart" and offer "Back to menu". | Code: `apps/phone/src/screens/ItemScreen.tsx` | must | proposed |
| FR-CART-03 | **Cart lines.** The cart SHALL list items with options in menu order, prices, a named "Change" and "Remove" per line, and the total. Adding the same item and options again SHALL join the existing line. | Code: `apps/phone/src/screens/BasketScreen.tsx` | must | proposed |
| FR-CART-04 | **Unavailable lines and saved cart.** A cart line whose item or option becomes unavailable SHALL be marked Unavailable and SHALL block "Choose pickup time" until changed. Before the first snapshot the cart SHALL show "Loading your cart…" and never claim to be empty while saved lines exist. | Code: `apps/phone/src/state/saved.ts` | must | proposed |

Checks:

- **FR-CART-01:** Defaults are chosen, quantity is 1, price updates (P2-1). Quantity limits are blocked with their reason and the value is announced (P2-5). A group with nothing available blocks "Add to cart" with its reason (P2-4).
- **FR-CART-02:** An option going unavailable moves the chosen default with a message (P2-2, P2-3). The menu item going unavailable blocks "Add to cart" (P2-7).
- **FR-CART-03:** Lines, prices, named buttons and the total show (P3-1). Removing a line is announced politely and focus moves to the next row; an empty cart says "Your cart is empty." (P3-2, P3-3). The same item and options join one line.
- **FR-CART-04:** An unavailable option in a line blocks "Choose pickup time" (P3-4, P3-5). Before the snapshot: P3-12, P3-12a (offline) and P3-12b (server error) states, never "empty" with saved lines. The cart is stored per business day on the phone (`saved.ts`).

## Pickup time (FR-PICKUP)

### Pickup time: ASAP or later today

The customer picks ASAP or a time later the same day (brief decision 3). Contract §3, OQ 9.

| ID | Requirement | Source | Priority | Status |
|---|---|---|---|---|
| FR-PICKUP-01 | **ASAP default.** The pickup screen SHALL choose ASAP by default. | Code: `apps/phone/src/screens/PickupScreen.tsx` | must | proposed |
| FR-PICKUP-02 | **Later today slots.** Later-today times SHALL be offered in 15-minute steps, the earliest 15 minutes from now and the latest 30 minutes before closing, in the cafe's time zone. | Code: `packages/orders/src/checkout.ts` | must | proposed |
| FR-PICKUP-03 | **Passed times.** A saved time that has passed SHALL be cleared on return with a message, and SHALL be caught again at payment. | Code: `apps/phone/src/screens/PickupScreen.tsx` | must | proposed |

Checks:

- **FR-PICKUP-01:** ASAP is chosen on arrival and Continue goes to Check and pay (P4-1).
- **FR-PICKUP-02:** Times are in 15-minute steps (P4-2); not choosing one gives "Choose a pickup time." (P4-3). `pickupSlots` returns 15-minute steps from now + 15 min to closing − 30 min, following the cafe time zone. With no later times left, "Later today" is blocked with its reason (P4-4).
- **FR-PICKUP-03:** A passed saved time is cleared with the message (P4-5). A passed time is caught on pay with "Change pickup time" (P5-3).

## Checkout and payment (FR-PAY)

### Checkout and stubbed payment

The customer enters a first name, reviews the order and pays in the app; payment is a stub that succeeds unless told to fail. An order exists only once it is paid (contract ground rule 6; brief decisions 2, 8, 13).

| ID | Requirement | Source | Priority | Status |
|---|---|---|---|---|
| FR-PAY-01 | **Check and pay.** The pay screen SHALL show the first-name field with its hint, the order summary, "Change" links for the cart and pickup time, the test-payment note and the total. An empty first name SHALL show an inline error and send nothing; the name SHALL be at most 20 characters. | Code: `apps/phone/src/screens/PayScreen.tsx` | must | proposed |
| FR-PAY-02 | **Paying and order created.** Pay SHALL send one checkout request with a new checkout key, show "Paying…" with no second submit, and on success open the order page focused on "Order {n}". The new order SHALL be Received, version 1, Paid, with the first name trimmed, and appear on the tablet. | Code: `packages/orders/src/checkout.ts` | must | proposed |
| FR-PAY-03 | **Payment failed.** A declined payment SHALL create no order, show nothing on the tablet, and offer "Try again" (a new checkout key) and "Back to cart" (cart kept). | Code: `apps/server/src/payment.ts` | must | proposed |
| FR-PAY-04 | **Guest only.** The customer SHALL be able to order as a guest with a first name only. (Inferred gap: brief decision 8 says an account is optional; no account feature exists in the code.) | Code: `apps/phone/src/screens/PayScreen.tsx` | must | proposed |

Checks:

- **FR-PAY-01:** P5-1 content and page title. Empty name: inline error, focus, nothing sent; 20 characters is the limit (P5-2).
- **FR-PAY-02:** One request with a new key; button blocked while paying (P5-4, P5-5). `createOrder` gives Received, version 1, Paid, trimmed first name. C1: the tablet receives the new Received order.
- **FR-PAY-03:** P5-12 message takes focus; Try again uses a new key; Back to cart keeps everything. C2 (e2e): no card on the tablet; Try again then places order 1 on both apps.
- **FR-PAY-04:** No sign-in or account step exists on the phone; ordering needs only a first name.

### Checkout refusals before payment

The server checks a checkout before charging and refuses it, uncharged, when ordering is closed or paused, the cart no longer matches the menu, an item or option is unavailable, the pickup time is no longer valid, or a server-only limit fails. Contract §5.6.

| ID | Requirement | Source | Priority | Status |
|---|---|---|---|---|
| FR-PAY-05 | **Order of checks.** The server SHALL check, in this order, and report only the first failing check: R1 closed, R2 paused, `invalid` (empty cart or cart not matching the menu), R3 unavailable item or option, R4 pickup time, G1 server-only guard. No refusal SHALL charge the customer. | Code: `packages/orders/src/checkout.ts` | must | proposed |
| FR-PAY-06 | **Each refusal.** R3 SHALL name the first affected item or option and list every affected line; R4 SHALL refuse a time that has passed, is too soon, is after the last pickup time or is off the 15-minute steps; G1 SHALL refuse a missing or over-20-character first name and a quantity outside 1 to 10. | Code: `packages/orders/src/checkout.ts` | must | proposed |
| FR-PAY-07 | **Phone handling.** The phone SHALL return the customer to the right step with the refusal message focused: the cart for R1, R2, R3 and invalid (affected lines marked), the pickup screen for R4 (time cleared), the name field for G1. The next attempt SHALL use a new checkout key. | Code: `apps/phone/src/app/checkout.ts` | must | proposed |

Checks:

- **FR-PAY-05:** R1 is reported before R2; closed, then paused, then invalid. invalid is checked before R3 and G1. C2a: refused before payment, not charged, nothing on the tablet.
- **FR-PAY-06:** R3 names the first affected item and lists all lines. R4 covers passed, too soon, too late and off-step times. G1 is checked last.
- **FR-PAY-07:** P5-13 R1 → P3-8, R2 → P3-9, R3 → P3-10, R4 → P4-6, invalid → P3-11 or P3-11a, G1 → P5-13a. A menu change under a saved cart across a restart is refused as invalid, not charged (U13).

### Duplicate submit and Checking payment

A checkout is keyed so that a repeat never creates a second order or charge, and a phone that lost the result can ask for it. Contract §5.6 and §5.7.

| ID | Requirement | Source | Priority | Status |
|---|---|---|---|---|
| FR-PAY-08 | **One order per checkout key.** The server SHALL create at most one order and one charge per checkout key; a declined key SHALL stay declined. Checkout keys SHALL be at least 16 characters. | Code: `apps/server/src/service.ts` | must | proposed |
| FR-PAY-09 | **Checking payment.** If the connection drops during Paying, or the phone reopens with an unfinished checkout, the phone SHALL show Checking payment and ask the server with the same key; the outcome SHALL be order created, payment failed, refused, or never arrived (back to the cart, not charged). A server error SHALL never be assumed to be a success or a failure. | Code: `apps/phone/src/app/checkout.ts` | must | proposed |
| FR-PAY-10 | **Survives restart.** Repeated request ids and repeated checkout keys SHALL get the same answer after a server restart. | Code: `apps/server/src/store.ts` | must | proposed |

Checks:

- **FR-PAY-08:** 5.7: one order per checkout key, one charge. e2e: a double tap on Pay places one order; the same checkout sent twice on the wire is one order. A checkout key under 16 characters is refused by the schema.
- **FR-PAY-09:** 5.6: created, payment failed, refused and never-arrived outcomes. P5-6/P5-7 and E2 reopen; P5-15 never arrived → P3-7. A server error on checkout means Checking payment.
- **FR-PAY-10:** persistence: a repeated requestId and checkout key give the same answer after a restart.

## Order status (FR-STATUS)

### Order lifecycle and barista status actions

Every order has exactly one of five statuses: Received, Being made, Ready, Picked up, Canceled. Baristas move orders forward with Start making, Mark ready and Mark picked up, with a 10-second Undo after the first two. Contract §1, §2.1, §4.1.

| ID | Requirement | Source | Priority | Status |
|---|---|---|---|---|
| FR-STATUS-01 | **Transitions.** The server SHALL allow only: Received → Being made (B1), Being made → Ready (B3), Ready → Picked up (B5), plus the cancellations in FR-008, FR-010 and FR-013. Picked up and Canceled SHALL be terminal. | Code: `packages/orders/src/machine.ts` | must | proposed |
| FR-STATUS-02 | **Undo.** After Start making and after Mark ready the barista SHALL have a 10-second Undo (B2, B4). A late Undo SHALL be refused as too late with the current status; an Undo after the order moved on another way SHALL get the general refusal. | Code: `packages/orders/src/machine.ts` | must | proposed |
| FR-STATUS-03 | **Ready confirmed.** The customer SHALL be told the order is Ready only when the Mark ready Undo window ends with the order still Ready (S10). Mark picked up inside that window SHALL never produce ready confirmed. | Code: `packages/orders/src/machine.ts` | must | proposed |
| FR-STATUS-04 | **Tablet feedback.** The tablet SHALL show progress while an action is in flight, show Undo with its countdown on the card, offer "Try again" (the same request) after a failure, and refuse a duplicate tap quietly. | Code: `apps/tablet/src/actions/actions.ts` | must | proposed |

Checks:

- **FR-STATUS-01:** B1, B3, B5 set startedAt, readyAt, pickedUpAt. Every barista action against every status gives the expected result or refusal. Picked up and Canceled accept no barista action.
- **FR-STATUS-02:** B2 returns to Received and cancel is offered again; B4 returns to Being made and brings Running late back if due. Late Undo gets undo_too_late; the Undo window ends after 10 s (e2e). Start making again after an Undo opens a new window.
- **FR-STATUS-03:** S10 is emitted when the window ends; B4 means it never is. B5 inside the window: no ready confirmed (no late push).
- **FR-STATUS-04:** B1 shows in progress, then Being made with Undo (OC-10 to OC-16). T1f-2 duplicate refused quietly; T1f-3 Try again repeats the same request.

## Customer cancellation (FR-CANCEL)

### Customer cancellation until making starts

The customer can cancel while the order is Received and gets a full refund; once making starts it is too late (brief decision 6; contract §5.2).

| ID | Requirement | Source | Priority | Status |
|---|---|---|---|---|
| FR-CANCEL-01 | **Cancel while Received.** The phone SHALL offer "Cancel order" with a confirmation dialog naming the refund while the order is Received (also a scheduled order in Later today, and with Swap or refund needed). Confirming SHALL cancel with reason customer and a full refund. | Code: `packages/orders/src/machine.ts` | must | proposed |
| FR-CANCEL-02 | **Too late.** A cancel that reaches the server after Start making SHALL be refused with the too-late message, and both apps SHALL agree the order is Being made. | Code: `apps/phone/src/screens/OrderScreen.tsx` | must | proposed |
| FR-CANCEL-03 | **Offline.** While the phone is offline the dialog's "Cancel order" SHALL be blocked with its reason. | Code: `apps/phone/src/screens/OrderScreen.tsx` | must | proposed |

Checks:

- **FR-CANCEL-01:** C3: Canceled, "Canceled by you" on the phone, "Canceled by customer" on the tablet, Refunded. P6-C1 to C3: focus into the dialog; "Keep order" returns focus. With Swap or refund needed, items keep their states and the flag and windows go.
- **FR-CANCEL-02:** C4 (e2e): the locked too-late sentence; Being made on the phone, unchanged on the tablet. P6-C4/C5: the dialog closes and the too-late message takes focus.
- **FR-CANCEL-03:** P6-C7: blocked with the reason; "Keep order" works.

## Unavailable items (FR-UNAVAIL)

### Marking items and options unavailable

The barista can mark a menu item or option unavailable from an order (B6) or from the Menu screen (B8), and make it available again (B9). Contract §2.5, OQ 3, OQ 14.

| ID | Requirement | Source | Priority | Status |
|---|---|---|---|---|
| FR-UNAVAIL-01 | **Effect on open orders.** Marking unavailable SHALL mark every matching item in Received and Being made orders Unavailable (Ready orders untouched), start a choice window per item, set Swap or refund needed, and change the menu. B6 from an order SHALL apply exactly as B8. | Code: `packages/orders/src/machine.ts` | must | proposed |
| FR-UNAVAIL-02 | **Mark ready blocked.** While an order has Swap or refund needed, Mark ready SHALL be refused as a conflict carrying `blocked: mark_ready`, and the tablet SHALL show the reason. | Code: `packages/orders/src/machine.ts` | must | proposed |
| FR-UNAVAIL-03 | **Make available.** Make available SHALL change the menu for new orders only; open Unavailable items SHALL stay Unavailable. | Code: `packages/orders/src/machine.ts` | must | proposed |
| FR-UNAVAIL-04 | **Tablet dialogs.** The tablet SHALL preview the affected open orders before confirming, offer Make available in the confirmation toast, and keep the dialog open with "Try again" on an error. | Code: `apps/tablet/src/screens/MarkUnavailableMenuDialog.tsx` | must | proposed |

Checks:

- **FR-UNAVAIL-01:** B8 marks every matching item in Received and Being made orders. B6 applies as B8 and changes the menu. B6 on a Canceled or Picked up order is a conflict, not "unknown order".
- **FR-UNAVAIL-02:** OC-48: refusal plus blocked.mark_ready as its second line. OC-36/OC-37: Mark ready blocked with the reason.
- **FR-UNAVAIL-03:** B9: menu back for new orders; open orders unchanged (OC-47, P6-12a).
- **FR-UNAVAIL-04:** T3-1 to T3-6 (from an order); T5-3 to T5-8 and T6-1 to T6-5 (Menu screen).

## Swap or refund (FR-SWAP)

### Swap or refund an unavailable item

When an item becomes unavailable the customer has 5 minutes to swap it for something at or under its price or have it refunded; with no choice it is refunded. Contract §5.1, OQ 5, OQ 11.

| ID | Requirement | Source | Priority | Status |
|---|---|---|---|---|
| FR-SWAP-01 | **Notice and window.** The phone SHALL show the Swap or refund needed flag once, a notice per unavailable item with the minutes left, and named Swap and Refund buttons; it SHALL warn once when 1 minute is left. Each item SHALL have its own 5-minute window. | Code: `apps/phone/src/screens/OrderScreen.tsx` | must | proposed |
| FR-SWAP-02 | **Swap.** A swap SHALL keep the quantity, offer only available items at or under the price paid, mark the item Swapped with "Swapped from {item}", refund the difference × quantity, and clear the flag. A more expensive or unavailable target SHALL be invalid. | Code: `packages/orders/src/machine.ts` | must | proposed |
| FR-SWAP-03 | **Refund.** Refund this item SHALL refund the amount actually paid and mark it Item refunded (Partly refunded). Refunding the last item to make SHALL cancel the order as All items unavailable. | Code: `packages/orders/src/machine.ts` | must | proposed |
| FR-SWAP-04 | **Window ends.** When the window ends with no choice, the system SHALL refund the item (S1); a choice that crosses the end SHALL be told "already refunded". A swapped item SHALL be markable unavailable again, with "Swapped from" never chained. | Code: `packages/orders/src/machine.ts` | must | proposed |

Checks:

- **FR-SWAP-01:** P6-11 notice per item, urgent announcement. P6-11a 1-minute warning, once per window. Several Unavailable items: one flag, one window each.
- **FR-SWAP-02:** C5: same quantity, Swapped, difference refunded, flag goes. P6-S1 lists available items at or under $3.80; P2-8 blocks a pricier option. Same price refunds nothing and stays Paid.
- **FR-SWAP-03:** C6: Item refunded, Partly refunded. Last item: Canceled, All items unavailable, Refunded (e2e on both apps).
- **FR-SWAP-04:** S1 refunds on both apps (e2e). A choice crossing the window end is told "We've already refunded {item}." (P6-18). OQ 11: re-mark a swapped item; refund = amount actually paid.

## Timing flags (FR-TIME)

### Ready-by time, Running late and Add 5 min

Every order has a ready-by time. Past it, while Received or Being made, the order is flagged Running late; the barista can add 5 minutes. Contract §5.3, A2, OQ 12.

| ID | Requirement | Source | Priority | Status |
|---|---|---|---|---|
| FR-TIME-01 | **Ready-by.** For ASAP orders the ready-by time SHALL be placed time + 10 min + 2 min per order already Received or Being made; for scheduled orders it SHALL be the pickup time. (The 10 and 2 minutes are placeholders, assumption A2.) | Code: `packages/orders/src/checkout.ts` | should | proposed |
| FR-TIME-02 | **Running late.** Running late SHALL show on both apps while the status is Received or Being made and the current time is after the ready-by time, and SHALL go when the order becomes Ready or Canceled. | Code: `packages/orders/src/machine.ts` | should | proposed |
| FR-TIME-03 | **Add 5 min.** Add 5 min SHALL move the ready-by time 5 minutes later, clear Running late while the new time is in the future, and show "Now ready around {time}." on both apps; a second tap while not late SHALL be a quiet duplicate. | Code: `packages/orders/src/machine.ts` | should | proposed |

Checks:

- **FR-TIME-01:** readyByFor: ASAP = placed + 10 min + 2 min per active order; scheduled = pickup.
- **FR-TIME-02:** S2 starts when the ready-by time passes. Mark ready ends Running late and the time-added line.
- **FR-TIME-03:** B7: readyBy +5 min, flag stops, time-added line; late again when the new time passes. e2e S2 + B7 on both apps.

### Pickup overdue

A Ready order not collected within the 15-minute grace period is flagged Pickup overdue. Contract §5.4, OQ 13.

| ID | Requirement | Source | Priority | Status |
|---|---|---|---|---|
| FR-TIME-04 | **Flag.** Pickup overdue SHALL start 15 minutes after the later of the Ready time and the scheduled pickup time, and stop when the order is Picked up or Canceled. | Code: `packages/orders/src/machine.ts` | could | proposed |
| FR-TIME-05 | **Both apps.** The tablet SHALL show the flag on the Ready card with no alert; the phone SHALL show "Your order is waiting at the counter." announced once. | Code: `apps/server/src/scheduler.ts` | could | proposed |

Checks:

- **FR-TIME-04:** Starts 15 min after Ready; scheduled orders use the later of the two. Stops when Picked up.
- **FR-TIME-05:** OC-28 flag, oldest first, no alert. P6-9 info banner; e2e S3 on both apps.

## Ordering hours (FR-HOURS)

### Ordering hours, closing sweep and ordering pause

Ordering is open from opening time until 30 minutes before closing. At closing, unfinished orders are canceled. Ordering pauses when no tablet has been connected for 2 minutes. Contract §5.4, S4, S5, S6, S9, OQ 4, OQ 8, OQ 15.

| ID | Requirement | Source | Priority | Status |
|---|---|---|---|---|
| FR-HOURS-01 | **Ordering hours.** Ordering SHALL be open from opening time until 30 minutes before closing (defaults 7:30 AM and 5:00 PM, placeholders). Outside it the phone SHALL show the closed banner with the next opening time and keep the menu browsable. | Code: `packages/orders/src/checkout.ts` | must | proposed |
| FR-HOURS-02 | **Closing sweep.** At closing time the server SHALL cancel every Received or Being made order as "Not made before closing" with a refund, and every Ready order as "Not picked up" with no refund, and push each customer once. Orders already Canceled before closing SHALL not be swept. | Code: `packages/orders/src/machine.ts` | must | proposed |
| FR-HOURS-03 | **Pause without a tablet.** Ordering SHALL pause after 2 minutes with no connected tablet and resume when a tablet is back; a revoked tablet SHALL not count as connected. The phone SHALL show the paused and resumed banners. | Code: `apps/server/src/service.ts` | must | proposed |

Checks:

- **FR-HOURS-01:** orderingState: open from opening until 30 min before closing. P0-1 closed banner; P0-1a ordering starts with no extra message. S9: both apps hear ordering hours end and start; R1 in between.
- **FR-HOURS-02:** S4 on both apps (e2e). Ready → Canceled, Not picked up, payment stays Paid. Swept orders need no "Got it"; an order Canceled before closing stays marked.
- **FR-HOURS-03:** S5 + S6 (server and e2e). A revoked tablet does not count for the pause. P0-2 paused, P0-3 resumed; closed wins over paused.

## Scheduled orders (FR-SCHED)

### Scheduled orders and start-by

Orders for later today wait on the tablet in Later today until their start-by time (pickup − 10 min), then move into Received. Contract §2.2, S8.

| ID | Requirement | Source | Priority | Status |
|---|---|---|---|---|
| FR-SCHED-01 | **Start-by.** A scheduled order's start-by time SHALL be pickup − 10 minutes; S8 SHALL fire once at that time for the tablet only, with no change of status for the customer. An order placed after its start-by SHALL go straight to Received. | Code: `packages/orders/src/machine.ts` | should | proposed |
| FR-SCHED-02 | **Later today group.** The tablet SHALL keep scheduled orders in Later today until start-by, then show them in Received with "Time to start" and the start-by alert. Orders MAY be started early from Later today. | Code: `packages/orders/src/board.ts` | should | proposed |

Checks:

- **FR-SCHED-01:** start-by = pickup − 10 min; S8 fires once. Placed after start-by: straight into Received, no S8. S8: the tablet hears it; the customer sees no change.
- **FR-SCHED-02:** Scheduled orders wait in Later today until start-by. OC-4: start-by alert, card moves to Received with "Time to start". Can be started early.

## Tablet order board (FR-BOARD)

### Tablet order board, cues and Got it

The counter tablet shows open orders in groups, alerts the barista to new orders and customer changes, and keeps those cues through a reload. Tablet flow §2.3 to §2.5.

| ID | Requirement | Source | Priority | Status |
|---|---|---|---|---|
| FR-BOARD-01 | **Start screen.** The tablet SHALL start on one button that unlocks sound, goes full screen, keeps the screen awake and connects. | Code: `apps/tablet/src/device/screen.ts` | must | proposed |
| FR-BOARD-02 | **Groups and sorting.** The board SHALL show Later today, Received, Being made and Ready groups; Received SHALL sort by ready-by then placed time, Ready by ready time, and Finished today most recent first. An order held under a finger SHALL not move. | Code: `packages/orders/src/board.ts` | must | proposed |
| FR-BOARD-03 | **Cues and sounds.** A new order SHALL get "Just in" and the arrival sound until first touch; a customer change SHALL play the change sound, mark the order "Check this order" and repeat every 60 seconds until "Got it". No alert SHALL play for Running late, Pickup overdue or the barista's own changes. | Code: `apps/tablet/src/alerts/alerts.ts` | must | proposed |
| FR-BOARD-04 | **Got it and reload.** "Got it" SHALL clear exactly the changes shown at the tap and SHALL be stored on the server. After a reload, kept cues SHALL come back silently and new orders SHALL alert; a cue record from another day SHALL be ignored. | Code: `packages/orders/src/cues.ts` | must | proposed |

Checks:

- **FR-BOARD-01:** T0-1: one button with focus; the tap unlocks sound, goes full screen and connects.
- **FR-BOARD-02:** T1-5/T1-9 groups and sorting; empty groups keep their heading. Picked up and swept orders go straight to Finished today (T4). stabilise keeps a held order in place.
- **FR-BOARD-03:** OC-1 to OC-4 arrival and start-by alerts. OC-19 and the 60-second reminder. No alert for barista-made Unavailable, Running late or Pickup overdue.
- **FR-BOARD-04:** Got it clears exactly the changes shown; a later change marks it again. After a reload kept cues come back with no sound. "Order sounds are off." shows until "Turn on sounds" works (T1-8).

## Phone order tracking (FR-TRACK)

### Phone order page and Your orders

The customer follows each order live on its order page and finds today's orders in Your orders on the menu. Phone flow P6 and P7; contract §3, §6.

| ID | Requirement | Source | Priority | Status |
|---|---|---|---|---|
| FR-TRACK-01 | **Live status.** The order page SHALL show the status label as text, the pickup line, the ready-by line while Received or Being made, the payment state and the total, and update live; Ready SHALL be announced only on ready confirmed, urgently, with one vibration. | Code: `apps/phone/src/screens/OrderScreen.tsx` | must | proposed |
| FR-TRACK-02 | **Payment state.** The page SHALL show Paid, Partly refunded, Refund in progress or Refunded, with "Total refunded {amount}" counting a refund still in progress. | Code: `packages/orders/src/money.ts` | must | proposed |
| FR-TRACK-03 | **Your orders.** The menu SHALL show a Your orders panel when the phone has saved orders for today: open orders first, then "Earlier today", each with its live status; an order the server no longer knows SHALL be quietly removed. | Code: `apps/phone/src/screens/YourOrders.tsx` | must | proposed |
| FR-TRACK-04 | **Changes that didn't go through.** A refused, failed or unknown-order reply to a customer action SHALL fetch the order and show the matching message (P6-27 to P6-29) with focus, never claiming success it did not see. | Code: `apps/phone/src/app/orderSessions.ts` | must | proposed |

Checks:

- **FR-TRACK-01:** P6-1 Received with Paid and "Total {amount}"; title "Order 42 · LEVEL Brew". P6-6/P6-7 Ready shows at once, announced on ready confirmed. Times use the cafe time zone from the snapshot.
- **FR-TRACK-02:** paymentState: Refund in progress wins; then Refunded or Partly refunded by amount. P6-P4 / P6-P5 (S7).
- **FR-TRACK-03:** P7-1 to P7-7.
- **FR-TRACK-04:** P6-27 invalid, P6-28 failed (fetch first), P6-29 not_found.

## Sync (FR-SYNC)

### Sync protocol and server as source of truth

Both apps talk to the order server over one WebSocket protocol. The server is the only source of truth: every action is a request it accepts or refuses, applied in arrival order (contract ground rules 1 and 5; build notes §4, §9.3).

| ID | Requirement | Source | Priority | Status |
|---|---|---|---|---|
| FR-SYNC-01 | **Hello and snapshot.** A client SHALL send `hello` (protocol 1, role, client id) before anything but `ping`; the server SHALL answer with a full snapshot of menu, ordering state, server time and the cafe time zone. A wrong protocol version SHALL be refused. | Code: `apps/server/src/server.ts` | must | proposed |
| FR-SYNC-02 | **Who sees what.** The tablet SHALL see every order; a phone SHALL see only orders it holds access to (added by `watch_order`). Customer copies SHALL never carry tablet-only data. | Code: `packages/orders/src/protocol.ts` | must | proposed |
| FR-SYNC-03 | **Versions and duplicates.** Every change SHALL bump the order version by one; clients SHALL apply an update only when its version is higher. A repeated request id from the same client SHALL get the same reply and be applied once. | Code: `apps/server/src/service.ts` | must | proposed |
| FR-SYNC-04 | **First request wins.** When two requests conflict, the server SHALL apply the first and refuse the other, telling the refused side why and the current status. | Code: `packages/orders/src/machine.ts` | must | proposed |

Checks:

- **FR-SYNC-01:** Snapshot on hello; needs hello before anything but ping. protocol_mismatch on a wrong version; bad_message on malformed input.
- **FR-SYNC-02:** Tablet sees every order; a phone only its own. Customer copies never carry tablet-only data.
- **FR-SYNC-03:** Version bumps by one. Phone and tablet ignore updates that are not newer. Repeated requestId: same reply, applied once.
- **FR-SYNC-04:** 5.8 conflicts: customer cancels first, sweep first, Undo after window, actions after S1.

## Offline and reconnect (FR-OFFLINE)

### Offline, reconnecting and back online

Either app can lose its connection. Each says so, blocks actions it can't send, keeps local countdowns running, and catches up from a full snapshot on reconnect. Contract §5.5.

| ID | Requirement | Source | Priority | Status |
|---|---|---|---|---|
| FR-OFFLINE-01 | **Detecting a drop.** Clients SHALL ping every 10 seconds and treat no pong within 5 seconds as offline; reconnects SHALL back off with jitter and a cap. The phone SHALL report the server unreachable after three attempts that never got a snapshot, and SHALL not retry while the browser reports no network. | Code: `apps/phone/src/sync/SyncClient.ts` | must | proposed |
| FR-OFFLINE-02 | **While offline.** Both apps SHALL show an offline notice with "Last updated {time}", block every action with its reason (nothing queued), and keep countdowns counting locally, showing "Time's up. Waiting to reconnect." when one ends offline. | Code: `apps/tablet/src/sync/connection.ts` | must | proposed |
| FR-OFFLINE-03 | **Catching up.** On reconnect each app SHALL replace its state with the snapshot, settle actions whose reply never came from it, and announce only what changed (or "Back online."). | Code: `apps/tablet/src/sync/connection.ts` | must | proposed |
| FR-OFFLINE-04 | **Tablet paused line.** After 2 minutes offline by its own count the tablet SHALL add the line saying customers can't order. | Code: `apps/tablet/src/sync/connection.ts` | must | proposed |

Checks:

- **FR-OFFLINE-01:** No pong within the timeout drops the socket. Backs off; unreachable after three attempts. reconnectDelay backs off with jitter and a cap.
- **FR-OFFLINE-02:** Tablet T1d-1/OC-33; phone P6-N1. A request before the snapshot is refused; nothing is queued. OC-38 window ending while offline.
- **FR-OFFLINE-03:** e2e 5.5 phone offline and tablet offline. OC-34 / P6-N4 settled from the snapshot. P6-N3 nothing changed: only "Back online.".
- **FR-OFFLINE-04:** T1d-3 paused line after 2 minutes offline.

## Push notifications (FR-PUSH)

### Web push notifications

A customer can turn on notifications for an order; the server pushes only the moments that matter. Push is optional: with no VAPID keys or no browser support, in-app updates still work. Brief decision 7; contract §5.9; phone flow §4.15.

| ID | Requirement | Source | Priority | Status |
|---|---|---|---|---|
| FR-PUSH-01 | **When to push.** The server SHALL push on ready confirmed (never for Start making or Mark ready itself), once per unavailable item, on a system cancellation of the last item, once on Pickup overdue, and once per order swept at closing. Customer actions SHALL push nothing. | Code: `apps/server/src/push.ts` | should | proposed |
| FR-PUSH-02 | **Turning it on.** The order page SHALL offer "Turn on notifications" only when push is configured and supported (iPhone Safari only from the Home Screen), subscribe with the server key, and offer "Turn off". Denied permission SHALL show a plain note with no button. | Code: `apps/phone/src/push/push.ts` | should | proposed |
| FR-PUSH-03 | **Showing and tapping.** The service worker SHALL show exactly the server's title, body and tag (`order-{orderId}`, newer replaces older), and a tap SHALL focus an open order page or open one. | Code: `apps/phone/public/sw.js` | should | proposed |
| FR-PUSH-04 | **Delivery safety.** A push failure SHALL never break the order update; a gone subscription (410) SHALL be removed. | Code: `apps/server/src/push.ts` | should | proposed |

Checks:

- **FR-PUSH-01:** B3/S10, B5 inside the window, B8, S1, S3, S4 and customer-action cases.
- **FR-PUSH-02:** P6-N5 to P6-N8; PN-9 unsubscribe. No VAPID key: no notifications card. C7: stored, the order does not change, the tablet sees nothing.
- **FR-PUSH-03:** PN-1 to PN-5 in sw.js. A push without a usable payload is ignored.
- **FR-PUSH-04:** A push failure never breaks the update. A 410 subscription is removed.

## Barista passcode (FR-PASSCODE)

### Barista passcode and device token

With BARISTA_PASSCODE set, the server grants the barista role only to a tablet that has entered the cafe passcode once and holds a device token. Tablet passcode flow; README "Barista passcode".

| ID | Requirement | Source | Priority | Status |
|---|---|---|---|---|
| FR-PASSCODE-01 | **Start-up rules.** The passcode SHALL be 6 to 8 digits. With no passcode the server SHALL start only on a loopback HOST; on any other HOST it SHALL refuse to start. The message SHALL never repeat the passcode. | Code: `apps/server/src/passcode.ts` | must | proposed |
| FR-PASSCODE-02 | **Entering it.** The tablet SHALL ask once; a correct entry SHALL issue a device token that the tablet keeps and sends in `hello`. Entries that are not 6 to 8 digits SHALL not count as tries; spaces SHALL be ignored. | Code: `apps/tablet/src/passcode/controller.ts` | must | proposed |
| FR-PASSCODE-03 | **Lockout.** Five wrong tries SHALL lock the whole cafe out for one minute; the count SHALL reset after 15 minutes with no wrong try, on a correct entry, and on server restart. | Code: `apps/server/src/passcode.ts` | must | proposed |
| FR-PASSCODE-04 | **Role enforcement and revocation.** A barista `hello` with no, bad or foreign token SHALL be refused and closed; phones SHALL never need the passcode and SHALL not be able to claim the barista role. Changing the passcode and restarting SHALL sign every tablet out; a mid-session sign-out SHALL remove orders from the screen. | Code: `apps/server/src/server.ts` | must | proposed |

Checks:

- **FR-PASSCODE-01:** No passcode + loopback starts; any other HOST refuses. A passcode must be 6 to 8 digits; the message never repeats it.
- **FR-PASSCODE-02:** T0-15: token stored, not asked again on reload. A malformed entry is invalid and not a try. e2e first visit: wrong try, then right one.
- **FR-PASSCODE-03:** Counts down from 5 and locks on the fifth for a minute. One count for the whole cafe (T0-11). Resets after 15 minutes from the latest wrong try.
- **FR-PASSCODE-04:** Bad token refused and closed; phone cannot claim barista. Changed passcode + restart revokes tokens; same passcode keeps them. T0-5 signed out mid-session: list and dialogs removed, reminder sound stops.

## Storage and restart (FR-DATA)

### Persistence and restart catch-up

The server stores orders, menu, access tokens, checkouts, replies, push subscriptions and "Got it" state in SQLite and catches up on timed rules after a restart. Build notes §9.5, §9.6.

| ID | Requirement | Source | Priority | Status |
|---|---|---|---|---|
| FR-DATA-01 | **Survives a restart.** Orders, menu, "Got it" state and access SHALL come back exactly as they were after a restart; the in-memory copy SHALL always match SQLite. | Code: `apps/server/src/store.ts` | must | proposed |
| FR-DATA-02 | **Schema.** The schema SHALL be migrated once in a transaction at start; a newer schema SHALL be refused; a failed transaction SHALL roll back completely. | Code: `apps/server/src/store.ts` | must | proposed |
| FR-DATA-03 | **Catch-up.** Timed rules SHALL run on the server clock, so a restart after closing sweeps before any snapshot and a restart after an Undo window emits ready confirmed. | Code: `apps/server/src/scheduler.ts` | must | proposed |
| FR-DATA-04 | **Business day.** Order numbers SHALL be unique per business day; orders from other days SHALL stay stored, and the tablet snapshot SHALL show only today's and open orders. | Code: `apps/server/src/store.ts` | must | proposed |

Checks:

- **FR-DATA-01:** Restart restores everything; memory matches SQLite.
- **FR-DATA-02:** Migrates once; refuses a newer schema; rolls back a failed transaction.
- **FR-DATA-03:** Restart after closing sweeps at start; restart after the Undo window emits S10.
- **FR-DATA-04:** Orders from another day stay stored; the tablet sees today and open orders.

## Server configuration (FR-CONFIG)

### Server configuration and endpoints

The server reads one root `.env` and fails at start-up with a clear message for a bad setting. Build notes §9.2, §9.4.

| ID | Requirement | Source | Priority | Status |
|---|---|---|---|---|
| FR-CONFIG-01 | **Settings.** The server SHALL accept PORT, HOST, DATABASE_PATH, CAFE_TIME_ZONE, CAFE_OPENS, CAFE_CLOSES, BARISTA_PASSCODE, DEV_TOOLS, ALLOWED_ORIGINS, PUSH_ALLOWED_HOST_SUFFIXES and the three VAPID values, with the defaults in `.env.example`. Push SHALL be off unless all three VAPID values are set. | Code: `apps/server/src/config.ts` | should | proposed |
| FR-CONFIG-02 | **Validation.** A bad setting (invalid time zone, opening or closing not HH:MM, closing not after opening, bad port, an ALLOWED_ORIGINS entry that is not a full origin or uses a wildcard) SHALL stop start-up with a plain message. | Code: `packages/orders/src/config.ts` | should | proposed |
| FR-CONFIG-03 | **HTTP endpoints.** The server SHALL serve `GET /health` and `GET /push/public-key` on the same port, and close other paths. | Code: `apps/server/src/server.ts` | should | proposed |
| FR-CONFIG-04 | **App sync URL.** An app whose sync URL names localhost but is opened over the LAN SHALL use the page's host instead. An invalid cafe time zone on the phone SHALL fall back to the default. | Code: `apps/server/src/config.ts` | should | proposed |

Checks:

- **FR-CONFIG-01:** Defaults and env overrides load; push off without all three VAPID values.
- **FR-CONFIG-02:** Fails at start-up with a clear message for bad settings. ALLOWED_ORIGINS: full origins only, no wildcards.
- **FR-CONFIG-03:** Closes other paths and serves the two HTTP endpoints.
- **FR-CONFIG-04:** Phone and tablet config tests.

## Developer tools (FR-DEV)

### Dev tools for testing

With DEV_TOOLS=1, the apps' `?dev` panel can fail the next payment, move the server clock and drop connections. Off by default. Build notes §9.7.

| ID | Requirement | Source | Priority | Status |
|---|---|---|---|---|
| FR-DEV-01 | **Off by default.** With DEV_TOOLS off the server SHALL refuse every dev message with `not_allowed`, change nothing, and ignore a stored dev clock offset; a production build SHALL not render the panel. | Code: `apps/server/src/service.ts` | could | proposed |
| FR-DEV-02 | **On.** With DEV_TOOLS=1, `fail_next_payment` SHALL decline exactly one payment, `advance_clock` and `reset_clock` SHALL move the server clock for everyone, and `drop_connections` SHALL drop chosen sockets and optionally refuse reconnects. | Code: `apps/server/src/server.ts` | could | proposed |
| FR-DEV-03 | **With a passcode.** With a barista passcode set, only a signed-in tablet's dev panel SHALL work; the phone's SHALL not. | Code: `apps/server/src/server.ts` | could | proposed |

Checks:

- **FR-DEV-01:** Refuses every dev message; ignores a stored offset. Production build with devTools false: panel not rendered.
- **FR-DEV-02:** Each dev action as described; the offset survives a restart.
- **FR-DEV-03:** A phone cannot use dev messages when a passcode is set.

## Wording and formats (FR-WORDS)

### Shared wording, US English and formats

Both apps use the same words for statuses, flags, item states and reasons, taken word for word from the UX copy decks, in US English with US money and 12-hour times in the cafe's time zone. Contract ground rule 3, §3, §6, revision 5.

| ID | Requirement | Source | Priority | Status |
|---|---|---|---|---|
| FR-WORDS-01 | **Copy from the decks.** Every shown string SHALL come from the copy decks word for word, and a missing placeholder value SHALL throw rather than reach the screen. The cancellation reason SHALL read "Canceled by you" on the phone and "Canceled by customer" on the tablet; every other status, flag and item-state label SHALL be identical on both. | Code: `packages/orders/src/strings.ts` | must | proposed |
| FR-WORDS-02 | **US formats.** Money SHALL be shown as "$4.60" (never "US$"); times as 12-hour en-US with no leading zero and U+202F before AM/PM, in the cafe time zone (DST aware). No old British spellings SHALL appear in shown text. | Code: `packages/orders/src/time.ts` | must | proposed |
| FR-WORDS-03 | **Countdowns.** Minute countdowns SHALL round up and never show 0 while time remains; the Undo countdown SHALL count seconds, rounded up. | Code: `packages/orders/src/time.ts` | must | proposed |

Checks:

- **FR-WORDS-01:** Copy is word for word from the decks. fill throws on a missing value. Status labels the same; the two audience labels for customer cancel.
- **FR-WORDS-02:** formatMoney and formatTime tests. e2e copy: "Canceled" on both apps, no "Cancelled", "basket" or "£".
- **FR-WORDS-03:** minutesLeft and secondsLeft round up.

## Developer tools (FR-DEV)

### Running on the local network (pnpm dev:lan)

`pnpm dev:lan` runs the server and both apps for a phone or iPad on the same Wi-Fi. README "From a phone or iPad on the same Wi-Fi".

| ID | Requirement | Source | Priority | Status |
|---|---|---|---|---|
| FR-DEV-04 | **Address and origins.** The launcher SHALL pick this computer's LAN IPv4 address (en0 first, skipping loopback, IPv6 and link-local), accept a LAN_IP override, and add the two app origins to ALLOWED_ORIGINS without repeats. It SHALL never print an env value it was not given. | Code: `scripts/lan.ts` | could | proposed |
| FR-DEV-05 | **Plain HTTP.** The apps SHALL work on plain HTTP over the LAN, where `crypto.randomUUID` is missing. | Code: `scripts/dev-lan.ts` | could | proposed |

Checks:

- **FR-DEV-04:** pickLanIp, origins, parseEnvFile and buildBanner tests.
- **FR-DEV-05:** The tablet shows the start screen when crypto.randomUUID is missing; ids still differ.

## Home Screen and navigation (FR-APP)

### Home Screen app, page titles and focus on navigation

The phone app can be added to the Home Screen with the brand's icons and colors, and every screen sets its own page title. Patterns §19; phone flow §5.5.

| ID | Requirement | Source | Priority | Status |
|---|---|---|---|---|
| FR-APP-01 | **Home Screen files.** The manifest, theme color and icons SHALL use the app name and the design-system role colors, and a drift check SHALL fail when they no longer match. | Code: `apps/phone/scripts/icons.ts` | could | proposed |
| FR-APP-02 | **Titles and focus.** Every screen change SHALL set the page title and move focus to the new screen's heading. | Code: `apps/phone/src/App.tsx` | could | proposed |
| FR-APP-03 | **Font cache.** The service worker SHALL cache only the two self-hosted font files and leave every other request alone. | Code: `apps/phone/public/sw.js` | could | proposed |

Checks:

- **FR-APP-01:** Manifest uses the app name and token colors; theme-color matches; drift check catches a stale color.
- **FR-APP-02:** Screen changes set the title and focus the heading.
- **FR-APP-03:** install caches the two fonts; fetch answers only those from the cache.
