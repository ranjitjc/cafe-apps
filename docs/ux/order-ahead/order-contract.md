# Order-ahead order contract

**Status:** Phase 1, revision 3. QA passed it at Checkpoint 1; awaiting the user's sign-off. Nothing in Phase 2 starts until it is signed off.
**Applies to:** customer phone app (`order-ahead-phone`), counter tablet app (`order-ahead-tablet`), the order server (`apps/server/`) and the shared orders package (`packages/orders/`).
**Source brief:** [docs/briefs/order-ahead.md](../../briefs/order-ahead.md) (approved 2026-12-03).
**Terms:** every bold term follows [glossary.md](./glossary.md) exactly.

This is the single source for order statuses, transitions, exceptions and status wording. Neither stream changes it alone: changes go through the Chief of Staff to UX. It is a contract, not a flow: screen-by-screen states and full copy decks come in Phase 2, one per device, and must not contradict this file.

Labels in this document:

- **(brief)**: settled by the approved brief. Not open for change here.
- **(proposal)**: a UX proposal needed to make the contract complete. Each one names its open question (OQ, section 8); the recommended default applies until answered.
- **(internal)**: exists in data and logic but is never shown to the customer as a status.

---

## 1. Ground rules

1. **The order server is the only source of truth.** Both apps show what the server says. Neither app changes an order's status locally and then "tells" the server; every action is a request the server accepts or refuses, and both apps then show the server's result.
2. **One status at a time.** Every order has exactly one of the five statuses (brief, decision 4). Extra situations are **flags** shown alongside the status, never instead of it.
3. **Same words on both sides.** The five status labels, the flag labels and the item-state labels are identical on the phone and the tablet. The only label that differs by audience is the cancellation reason for a customer's own cancellation ("Cancelled by you" on the phone, "Cancelled by customer" on the tablet); both are recorded in the glossary as the two audience labels of one reason. Descriptions and action buttons also differ by audience.
4. **Nothing unseen.** Every action that changes an order on one side shows on the other side (section 4). Purely local view actions (opening an order, scrolling, filtering, acknowledging a change with "Got it" on your own screen) don't change the order and are not mirrored.
5. **First request wins.** If two requests conflict (for example the customer cancels at the same moment the barista taps Start making), the server applies whichever arrives first and refuses the other. The refused side is told why in plain words and shown the current state (section 5.8).
6. **An order exists only once it is paid.** Until payment succeeds, the customer has a **basket**, not an order, and the barista sees nothing (brief, decisions 2 and 13; section 5.6).
7. **Status is never shown by colour alone.** Both apps always show the status label as text. Status changes are announced to assistive technology on both apps (detail in Phase 2).
8. **Flags are conditions, not events.** The server works out each flag from the order's current data every time the order changes or a timer fires. If the condition is true the flag is shown; if not, it isn't. Nobody sets or clears a flag by hand.

---

## 2. Order lifecycle

### 2.1 State diagram

Checkout states (Basket, Paying, Checking payment, Payment failed) are on the customer's phone and server only. None of them is an order, and the tablet never sees them.

```mermaid
stateDiagram-v2
    direction LR

    state "Basket (not an order)" as Basket
    state "Paying (checkout)" as Paying
    state "Checking payment (checkout)" as Checking
    state "Payment failed (checkout)" as PaymentFailed
    state "Being made" as BeingMade
    state "Picked up" as PickedUp

    [*] --> Basket
    Basket --> [*] : customer leaves, nothing created
    Basket --> Paying : customer, Pay and place order
    Paying --> Received : system, payment succeeds, order created
    Paying --> PaymentFailed : system, payment fails
    Paying --> Basket : system, ordering paused, not charged (proposal OQ 8)
    Paying --> Checking : phone (system), connection lost before the result arrived
    Paying --> Checking : customer, reopens the app before the result arrived
    Checking --> Received : system, payment had succeeded
    Checking --> PaymentFailed : system, payment was tried and declined
    Checking --> Basket : system, request never arrived, not charged
    Checking --> Basket : system, arrived during ordering pause, not charged (proposal OQ 8)
    PaymentFailed --> Paying : customer, Try again
    PaymentFailed --> Basket : customer, Back to basket

    Received --> BeingMade : barista, Start making
    BeingMade --> Received : barista, Undo within 10 s (proposal OQ 1)
    BeingMade --> Ready : barista, Mark ready (blocked while Swap or refund needed)
    Ready --> BeingMade : barista, Undo within 10 s (proposal OQ 1)
    Ready --> PickedUp : barista, Mark picked up

    Received --> Cancelled : customer, Cancel order
    Received --> Cancelled : system, every item refunded
    BeingMade --> Cancelled : system, every item refunded
    Received --> Cancelled : system, closing sweep (proposal OQ 4)
    BeingMade --> Cancelled : system, closing sweep (proposal OQ 4)
    Ready --> Cancelled : system, closing sweep, Not picked up (proposal OQ 4)

    PickedUp --> [*]
    Cancelled --> [*]
```

Flags (not statuses). Each flag is a condition (ground rule 8): it shows whenever its condition is true.

| Flag | Condition (flag shows while all of this is true) | Becomes true when | Stops being true when |
| --- | --- | --- | --- |
| **Swap or refund needed** | Status is Received or Being made, and at least one item has item state **Unavailable** | Barista marks an item unavailable (B6), including a swapped item (proposal, OQ 11) | Customer swaps or refunds every unavailable item (C5, C6); the choice window ends and the system refunds the item (S1); or the order is Cancelled |
| **Running late** | Status is Received or Being made, and the current time is after the **ready-by time** | The ready-by time passes (S2); or an Undo of Mark ready (B4) puts an order whose ready-by time has passed back into Being made | Order becomes Ready or Cancelled; or barista uses "Add 5 min" (proposal, OQ 12) and the new ready-by time is in the future |
| **Pickup overdue** (proposal, OQ 13) | Status is Ready, and the current time is after the later of: Ready time plus the **pickup grace period** (15 min), or scheduled pickup time plus the pickup grace period | The grace period passes (S3) | Order becomes Picked up or Cancelled; or an Undo of Mark ready (B4) |

### 2.2 Statuses and checkout states, with entry, exit and owner

| Status | Type | Entered by (owner) | Exits to (owner, trigger) | Customer can | Barista can |
| --- | --- | --- | --- | --- | --- |
| *Basket* (internal, pre-order) | Not an order | Customer adds the first item (customer); return from Payment failed (customer: Back to basket); ordering paused during Paying or found by Checking payment (system, proposal OQ 8); Checking payment finds the request never arrived (system) | Paying (customer: Pay and place order); leaves (customer; nothing is created) | Change items, options, pickup time; pay | Nothing; doesn't exist on tablet |
| *Paying* (internal, pre-order) | Not an order | Customer taps "Pay and place order" (customer); Try again (customer) | Received (system: payment succeeds); Payment failed (system: payment fails); Basket (system: ordering paused, not charged, proposal OQ 8); Checking payment (phone, as system: connection lost before the result arrived; or customer: reopens the app before the result arrived) | Wait; the button can't be tapped again (no double submit) | Nothing; doesn't exist on tablet |
| *Checking payment* (internal, pre-order) | Not an order | Phone (system): connection lost during Paying; or customer: reopens the app with a checkout whose result never arrived | Received (system: the payment had succeeded, the order exists); Payment failed (system: the payment was tried and declined); Basket (system: the request never reached the server, not charged); Basket (system: the request reached the server during an ordering pause, not charged, proposal OQ 8) | Wait; the phone keeps asking the server with the same checkout attempt (5.7) | Nothing (if the payment succeeded, the order is already on the tablet as Received) |
| *Payment failed* (internal, pre-order) | Not an order | Payment fails (system); Checking payment finds the payment was tried and declined (system) | Paying (customer: Try again); Basket (customer: Back to basket) | Try again; go back to the basket | Nothing; doesn't exist on tablet |
| **Received** | Active | Payment succeeds (system); Undo of Start making (barista, proposal OQ 1) | Being made (barista: Start making); Cancelled (customer: Cancel order); Cancelled (system: every item refunded); Cancelled (system: closing sweep, proposal OQ 4) | Cancel order; choose swap or refund if asked | Start making; mark item unavailable; Add 5 min when Running late (proposal, OQ 12) |
| **Being made** | Active | Start making (barista); Undo of Mark ready (barista, proposal OQ 1) | Ready (barista: Mark ready, only without the Swap or refund needed flag); Received (barista: Undo, proposal OQ 1); Cancelled (system: every item refunded); Cancelled (system: closing sweep, proposal OQ 4) | Choose swap or refund if asked. **Cannot cancel** (brief, decision 6) | Mark ready; mark item unavailable; Add 5 min when Running late (proposal, OQ 12); Undo within 10 s of Start making (proposal, OQ 1) |
| **Ready** | Active | Mark ready (barista) | Picked up (barista: Mark picked up); Being made (barista: Undo, proposal OQ 1); Cancelled (system: closing sweep, reason Not picked up, proposal OQ 4) | Go to the counter. Cannot cancel | Mark picked up; Undo within 10 s of Mark ready (proposal, OQ 1) |
| **Picked up** | Terminal | Mark picked up (barista) | None | View only | View only |
| **Cancelled** | Terminal | Cancel order (customer); every item refunded (system); closing sweep (system, proposal OQ 4) | None | View only | View only; "Got it" to acknowledge a new cancellation |

**Every active status reaches a terminal one:** Received and Being made can always reach Cancelled (customer cancel, all items refunded, or closing sweep) and normally reach Picked up via Ready; Ready reaches Picked up or, at worst, Cancelled by the closing sweep. The **Swap or refund needed** flag can't hold an order forever: each choice window ends with an automatic refund (section 5.1), and even if a barista keeps marking swapped items unavailable, the closing sweep ends the order. Undo moves only backwards one step and only within 10 seconds. Every checkout state either creates an order (Received) or returns to the basket, which the customer can leave.

**Who can't do what (brief):** the barista can never cancel or reject an order (decision 5). The customer can't cancel once the order is Being made (decision 6). Only the barista moves an order forward.

### 2.3 Cancellation reasons

Every Cancelled order has exactly one reason. The customer sees the status label **Cancelled**, then the **customer reason label**, then the customer description from section 6. The barista sees **Cancelled** and the **barista reason label**.

| Reason | Suggested key | Customer reason label | Barista reason label | Set when | Refund |
| --- | --- | --- | --- | --- | --- |
| Customer cancelled | `customer` | Cancelled by you | Cancelled by customer | Customer cancels while Received | Full refund, automatic |
| All items unavailable | `all_items_unavailable` | All items unavailable | All items unavailable | Every item in the order has item state **Item refunded** after being marked unavailable | Full refund, automatic (already refunded item by item) |
| Not made before closing (proposal, OQ 4) | `not_made_before_closing` | Not made before closing | Not made before closing | Closing sweep finds the order still Received or Being made | Full refund, automatic |
| Not picked up (proposal, OQ 4) | `not_picked_up` | Not picked up | Not picked up | Closing sweep finds the order still Ready | **No automatic refund** (recommended default, OQ 4) |

### 2.4 Item states

Every item in an order has one item state. Labels are identical on both apps.

| Item state | Suggested key | Label shown next to the item | Entered by | Exits to |
| --- | --- | --- | --- | --- |
| Normal | `normal` | (none) | Order created | Unavailable (barista, B6) |
| **Unavailable** | `unavailable` | Unavailable | Barista marks it unavailable (B6) | Swapped (customer, C5); Item refunded (customer, C6; or system, S1) |
| **Swapped** | `swapped` | Swapped, with "Swapped from {old item}" under the new item | Customer chooses a swap (C5) | Unavailable (barista, B6, proposal OQ 11) |
| **Item refunded** | `item_refunded` | Item refunded | Customer chooses a refund (C6) or the choice window ends (S1) | None (final for the item) |

**"Swapped from" rule (both apps):** once an item has been swapped, "Swapped from {old item}" shows under it on the phone and the tablet for the rest of the order's life, whatever its item state later becomes (Swapped, Unavailable or Item refunded). {old item} is always the item the customer originally ordered, so after several swaps the line never chains ("Swapped from Latte", not "Swapped from Flat white, swapped from Latte").

"Item refunded" is deliberately different from the payment state **Refunded** (the whole order's money returned), so one word never means two things.

---

## 3. Order details shown on both apps

Both apps show the same facts with the same names. Phase 2 decides layout and emphasis per device; neither app may rename these.

| Detail | Label used on both apps | Suggested field | Customer phone | Counter tablet | Notes |
| --- | --- | --- | --- | --- | --- |
| Customer first name | (none; the name itself is shown) | `customerFirstName` | Yes, as "for {first name}" on the order | Yes, prominent, used to call the customer | Guests type it; account holders get it from their account (brief, decision 8). |
| Order number | "Order {n}" | `orderNumber` | Yes, prominent | Yes, prominent | Restarts at 1 each day (Assumption A3). Used with first name at the counter. Spoken and shown as "Order 42", not "#42". |
| Items | (list) | `items[]` | Yes | Yes | Each item: quantity, menu item name, options, price. Format: "2 x Latte" then options. |
| Options | (listed under each item) | `items[].options[]` | Yes | Yes | Listed in menu order, e.g. "Large, Oat milk, Extra shot". |
| Item state | Unavailable / Swapped / Item refunded (section 2.4) | `items[].state` | Yes | Yes | Normal items show nothing extra. A swapped item shows the new item and "Swapped from {old item}", following the "Swapped from" rule in 2.4. |
| Pickup time | "ASAP" or "Pickup at {time}" | `pickupTime` (`asap` or a time) | Yes | Yes | Scheduled only later the same day (brief, decision 3). |
| Ready-by time | "Ready around {time}" (ASAP) / pickup time (scheduled) | `readyBy` | Yes | Yes | Changes when the barista uses Add 5 min (proposal, OQ 12). |
| Status | One of the five labels | `status` | Yes, with customer description | Yes, label only (plus action buttons) | See section 6. |
| Flags | Swap or refund needed / Running late / Pickup overdue | `flags[]` (worked out by the server, ground rule 8) | Swap or refund needed, Running late | All three | Pickup overdue is barista-facing; the customer gets a reminder instead (proposal, OQ 13). |
| Cancellation reason | Customer or barista reason label (section 2.3) | `cancellationReason` | Yes, when Cancelled | Yes, when Cancelled | |
| Payment state | Paid / Partly refunded / Refunded / Refund in progress | `paymentState` | Yes, with amounts | Yes, label only | Tablet doesn't need card details; there are none in the stub. |
| Total paid | "Total {amount}" | `totalPaid` | Yes | Yes | Currency per Assumption A9. |
| Total refunded | "Total refunded {amount}" | `totalRefunded` | Yes, when above zero | Yes, when above zero | Sum of all item refunds, swap price differences and full refunds. |
| Placed at | "Placed {time}" | `placedAt` | Yes | Yes | Time the server created the order (payment succeeded). |
| Started at | "Started {time}" | `startedAt` | No (status is enough) | Yes | A timestamp, not a status. Cleared if Start making is undone. |
| Ready at | "Ready {time}" | `readyAt` | Yes, once Ready | Yes | A timestamp shown next to the status. Cleared if Mark ready is undone. |
| Picked up at | "Picked up {time}" | `pickedUpAt` | Yes | Yes | |
| Cancelled at | "Cancelled {time}" | `cancelledAt` | Yes | Yes | |
| Last updated | "Last updated {time}" | (client-side) | Only while offline or reconnecting | Only while offline or reconnecting | See 5.5. |

Times are shown as clock times in the cafe's local time (Assumption A8). Internally every order also has an **order ID** (unique, never shown to people; see glossary) and a version number the server increases on every change (used for first-request-wins, section 5.8).

---

## 4. Mirror table

Every action that changes an order, and what the other side sees. "Push" means a push notification to the customer's phone; it is always in addition to the in-app update, and only reaches customers who allowed notifications (see 5.9). "Tablet alert" means the tablet draws the barista's attention to that order (how it does so, for example sound or highlight, is a Phase 2 design choice for the tablet).

### 4.1 Barista actions → what the customer sees

| # | Barista action (button) | Allowed when | Server result | Customer sees (status, in-app message) | Push to customer | Barista sees after |
| --- | --- | --- | --- | --- | --- | --- |
| B1 | Start making ("Start making") | Received | Status → Being made; `startedAt` set | Status **Being made**. "Cancel order" is no longer offered. If the customer had the cancel confirmation open, it closes and shows the too-late message (5.2). | No (proposal, OQ 6) | Order moves to Being made with a 10 s "Undo" (proposal, OQ 1) |
| B2 | Undo Start making ("Undo") (proposal, OQ 1) | Within 10 s of B1 | Status → Received; `startedAt` cleared | Status back to **Received**; "Cancel order" offered again. No extra message. | No | Order back in Received |
| B3 | Mark ready ("Mark ready") | Being made, without the **Swap or refund needed** flag | Status → Ready; `readyAt` set; Running late no longer applies | Status **Ready**: "Your order is ready. Pick it up at the counter." | **Yes** (brief, decision 7), sent when the 10 s undo window ends (delay is a proposal, OQ 1) | Order moves to Ready with a 10 s "Undo" (proposal, OQ 1) |
| B4 | Undo Mark ready ("Undo") (proposal, OQ 1) | Within 10 s of B3 | Status → Being made; `readyAt` cleared. Flags worked out again: Running late shows again if the ready-by time has passed | Status back to **Being made**, plus the Running late wording if it applies. Because the push is held for the undo window, no wrong "ready" push was sent. | No (the held Ready push is cancelled) | Order back in Being made, with Running late if it applies |
| B5 | Mark picked up ("Mark picked up") | Ready | Status → Picked up; `pickedUpAt` set | Status **Picked up**: "You've picked up this order. Enjoy!" | No | Order leaves the active list; findable in today's finished orders |
| B6 | Mark item unavailable ("Mark unavailable", per item) | Received or Being made; item state is Normal, or Swapped (proposal, OQ 11) | Item state → Unavailable; flag **Swap or refund needed** applies; a new choice window starts (proposal, OQ 5) | Status unchanged. Notice: "Sorry, {item} is unavailable. Choose a swap or a refund for it." Actions: "Choose a swap", "Refund this item". If Received, "Cancel order" is still offered. For a swapped item, {item} is the swapped-in item, and the refund is what was paid for it after any swap price difference was refunded. | **Yes** (proposal, OQ 6) | Item shows "Unavailable"; the order shows **Swap or refund needed**, waiting for {first name}, with time left in the choice window. "Mark ready" is blocked until no item is Unavailable. |
| B7 | Add time ("Add 5 min") (proposal, OQ 12) | Received or Being made with the **Running late** flag | `readyBy` + 5 min; Running late stops applying while the new time is in the future | Ready-by time updates: "Running late. Now ready around {time}." | No (proposal, OQ 6) | New ready-by time; flag gone until it passes again |

The barista cannot cancel, reject, or edit items directly (brief, decision 5). Every barista action that changes an order has a customer-side effect.

### 4.2 Customer actions → what the barista sees

| # | Customer action (button) | Allowed when | Server result | Barista sees | Customer sees after |
| --- | --- | --- | --- | --- | --- |
| C1 | Place order ("Pay and place order") | Basket not empty; ordering not paused; pickup time valid | Payment succeeds → order created, status **Received** | New order appears in Received with tablet alert. Scheduled orders show their pickup time. | Order screen, status **Received**: "We've got your order. We'll start making it soon." (scheduled variant in section 6) |
| C2 | Place order, payment fails | Same as C1 | No order created | **Nothing**, by design: there is no order. (This is the defined barista-side effect.) | **Payment failed**, with its message (5.6). Basket and pickup time kept. |
| C3 | Cancel order ("Cancel order", then confirm) | Received only | Status → Cancelled, reason `customer`; full refund issued | Tablet alert. Order shows **Cancelled**, "Cancelled by customer", and stays visible in the active list until the barista acknowledges it ("Got it"), so no one starts making it. | **Cancelled**, "Cancelled by you": "You cancelled this order. We've refunded {amount}." |
| C4 | Cancel order, too late | Customer's request reaches the server while Being made or later (crossed requests or an out-of-date screen) | Refused; order unchanged | Nothing changes; no alert, because nothing happened. | The too-late message (5.2). Status shown as **Being made** (or the current status). |
| C5 | Choose a swap ("Swap for {menu item}") | Item is Unavailable, choice window open | Item → chosen menu item and options; item state **Swapped**; any price difference refunded (proposal, OQ 2); flag stops applying when no item is Unavailable | Tablet alert on that order. Item shows the new item with "Swapped from {old item}", highlighted until the barista acknowledges it. If no other item is Unavailable, **Swap or refund needed** goes and "Mark ready" can be used. | Item shows the swap. "Thanks, we'll make {new item} instead." Payment state becomes **Partly refunded** if a difference was refunded. |
| C6 | Refund this item ("Refund this item") | Item is Unavailable, choice window open | Item state → **Item refunded**; refund issued; payment state → Partly refunded; or, if no item is left to make, payment state → Refunded and order → Cancelled, reason `all_items_unavailable` | Tablet alert. Item shows "Item refunded" and is no longer to be made (how it looks is Phase 2). Flag goes when no item is Unavailable. If the order became Cancelled, same treatment as C3 with the reason "All items unavailable". | "We've refunded {amount} for {item}." Payment state **Partly refunded**. If it was the last item: **Cancelled**, "All items unavailable". |
| C7 | Turn notifications on or off | Any time | Customer's push permission stored | Nothing changes on the order. (A customer setting, not an order action. Listed so it's clearly intended.) | Confirmation of the setting |

### 4.3 System events → both sides

| # | Event | When | Customer sees | Push | Barista sees |
| --- | --- | --- | --- | --- | --- |
| S1 | Choice window ends with no choice (proposal, OQ 5) | 5 min after B6, with the item still Unavailable and the order still Received or Being made. When an order becomes Cancelled for any reason, its open choice windows close and nothing more is refunded for them (the cancellation already refunded everything owed) | "We didn't hear back, so we've refunded {amount} for {item}." Item shows "Item refunded". If no item is left to make, order **Cancelled**, "All items unavailable". | Yes (proposal, OQ 6) | Item shows "Item refunded"; flag goes if no item is Unavailable; tablet alert |
| S2 | Running late starts to apply | Ready-by time passes, status Received or Being made | Status unchanged plus "Running late. We're working on it." | No (proposal, OQ 6) | **Running late** flag and "Add 5 min" (proposal, OQ 12) |
| S3 | Pickup overdue starts to apply (proposal, OQ 13) | The later of Ready time + 15 min, or scheduled pickup time + 15 min | Reminder, once: "Your order is waiting at the counter." | Yes, once (proposal, OQ 6 and OQ 13) | **Pickup overdue** flag |
| S4 | Closing sweep (proposal, OQ 4) | At closing time, for every order not Picked up or Cancelled | **Cancelled** with "Not made before closing" (full refund) or "Not picked up" (no automatic refund) and the matching description (section 6) | Yes (proposal, OQ 6) | **Cancelled** with the same reason; order leaves the active list |
| S5 | Ordering paused (proposal, OQ 8) | Counter tablet offline for more than 2 minutes | Customers on the menu, basket or checkout: "Ordering ahead is paused right now. Your basket is saved. Please try again in a few minutes." "Pay and place order" can't be used. Existing orders unaffected. A checkout already in Paying: see 5.5. | No | Tablet shows it is offline (5.5) |
| S6 | Ordering resumes (proposal, OQ 8) | The tablet has been back online and has fetched all open orders | Customers who saw the paused message: "Ordering ahead is back on. You can place your order now." Basket kept. "Pay and place order" can be used again. | No | "Back online. Customers can order again." |
| S7 | Refund confirmed | Refund was Refund in progress and the provider confirms (instant in the stub) | Payment state updates to Partly refunded or Refunded | No | Payment state updates |

---

## 5. Shared exceptions

Each exception: what happens, what the customer sees, what the barista sees, and how it ends.

### 5.1 Item unavailable (swap or refund for that item) (brief, decision 5)

- **Trigger:** Barista taps "Mark unavailable" on one item in a Received or Being made order (B6). They can mark several items. Not allowed in Ready, Picked up or Cancelled, or on an item that is already Unavailable or Item refunded.
- **Unit:** the whole item, including its quantity (Assumption A5). If only an option is the problem (e.g. no oat milk), the barista marks the item unavailable; the customer can swap to the same menu item with different options.
- **Customer side:** notice plus push (B6). Choices per item: "Choose a swap" (shows available menu items; proposal: only those at the same or lower price, with any difference refunded, OQ 2) or "Refund this item". If the order is Received, "Cancel order" (full refund) is still offered. If the order is Being made, cancel is not offered (brief, decision 6), but refunding every item ends in Cancelled anyway.
- **Barista side:** **Swap or refund needed** flag, waiting for {first name}, time left in the choice window. The barista can keep making the other items. "Mark ready" is blocked until no item is Unavailable. When the customer chooses, the change gets a tablet alert and stays highlighted until acknowledged (C5, C6).
- **Nobody answers:** at the end of the choice window (proposal: 5 minutes, OQ 5) the system refunds the item (S1). A refund, not a swap, because the system can't guess what the customer wants and a refund never charges them more.
- **Swapped item turns out to be unavailable too (proposal, OQ 11):** the barista can mark a Swapped item unavailable. The same flow repeats in full: item state back to Unavailable, the flag applies again, a new choice window starts, the customer gets the notice and push for the swapped-in item, and can swap again or refund. If nobody answers, the system refunds it. The refund is the amount actually paid for that item (original price minus any swap price difference already refunded). On both apps, the item shows "Unavailable" with "Swapped from {old item}" kept (the "Swapped from" rule in 2.4), so the customer and the barista both see the history.
- **Conflict:** if the customer's choice and the end of the choice window reach the server together, first request wins; the customer is told the result ("We've already refunded {item}.").
- **Every item refunded:** order goes to **Cancelled**, reason **All items unavailable**, payment state **Refunded**. Both sides treat it like C3.
- **Menu:** whether marking an item unavailable also stops new customers ordering it is OQ 3.

### 5.2 Customer cancels (allowed until making starts) (brief, decision 6)

- **Allowed:** only while **Received**, including scheduled orders waiting for their time and orders with **Swap or refund needed**.
- **Customer side:** "Cancel order" asks for confirmation: "Cancel order {n}? We'll refund {amount}." Buttons "Cancel order" and "Keep order". On success: **Cancelled**, "Cancelled by you", full refund.
- **Barista side:** tablet alert; the order stays in view marked **Cancelled** ("Cancelled by customer") until the barista taps "Got it", so it can't be missed or started by mistake.
- **Too late, one message for every case:** once the order is Being made, "Cancel order" is not offered. If the customer had the confirmation open when the barista tapped Start making (B1), or their request crossed with it or came from an out-of-date screen (C4), they see the same message: "We've already started making your order, so it can't be cancelled now. If you need help, talk to us at the counter." The barista sees nothing change.
- **Undo interplay (proposal, OQ 1):** if the barista undoes Start making within 10 s, the order is Received again and the customer can cancel again.

### 5.3 Order running late

- **Condition:** status is Received or Being made and the current time is after the **ready-by time** (for ASAP, the estimate given at ordering; for scheduled, the pickup time). Because it is a condition (ground rule 8), it also applies again after an Undo of Mark ready if the time has passed.
- **Customer side:** status unchanged; "Running late. We're working on it." In-app only by default (OQ 6). If the barista adds time: "Running late. Now ready around {time}."
- **Barista side:** **Running late** flag on the order; action "Add 5 min" (proposal, OQ 12) to give the customer a new honest time. Adding time is optional; without it the flag stays until Ready.
- **Ends:** when the order becomes Ready (normal path) or Cancelled.

### 5.4 Order never picked up

- **Pickup overdue (proposal, OQ 13):** once the **pickup grace period** (15 minutes) has passed after Ready, or after the scheduled pickup time if that is later, the tablet shows **Pickup overdue** and the customer gets one reminder ("Your order is waiting at the counter.") in-app and by push.
- **Customer arrives later the same day:** barista marks picked up as normal.
- **At closing (proposal, OQ 4):** the closing sweep cancels every order still Ready with reason **Not picked up**. Whether the customer is refunded is a business decision (OQ 4); the recommended default is no automatic refund because the order was made. Both sides see Cancelled with that reason. This guarantees Ready never stays open forever, without giving the barista a cancel button they're not allowed to have.
- Orders still Received or Being made at closing are cancelled with reason **Not made before closing** and fully refunded (should be rare; the cafe's fault, not the customer's).

### 5.5 Either device offline or reconnecting

The server holds the truth; apps never queue order actions to send later, because a queued action could be applied to a state the person never saw (for example, starting an order that was cancelled while offline).

| | Customer phone | Counter tablet |
| --- | --- | --- |
| **Goes offline** | Keeps showing the last known order and status with "You're offline. Last updated {time}." Order actions (cancel, swap, refund, place order) can't be used, and the offline message says why. | Keeps showing all orders with a clear, persistent "Tablet offline. Last updated {time}. Orders may be out of date." Order actions can't be used until reconnected. |
| **Reconnecting** | "Reconnecting…" Retries automatically; no action needed. | "Reconnecting…" Retries automatically. |
| **Back online** | Fetches the full current order (not a replay). Shows the latest status. If the order became Ready, shows Ready even if the push was missed. | Fetches all open orders. Orders that arrived while offline get the normal new-order alert; cancellations and customer choices made while offline get their normal alerts and stay highlighted until acknowledged. Then ordering resumes (S6). |
| **Effect on the other side** | Nothing changes for the barista; the order carries on. Choice windows (5.1) keep running; if the customer misses one, the system refund applies and they see it when back. | Customers see their orders as normal. If the tablet is offline for more than 2 minutes, **ordering is paused** for new orders (S5, proposal OQ 8), so nobody pays for an order no one can see. Existing orders may become Running late, which customers see as usual. |
| **Action sent just before dropping** | If the result didn't arrive, the app checks the order on reconnect and shows what actually happened ("Your order was cancelled" or the unchanged status). Never shows success it didn't receive. For a checkout, this is Checking payment (5.6). | Same: on reconnect the tablet shows the server's state for that order. |

**Checkout in Paying when ordering pauses (proposal, OQ 8):** the server checks for a pause before taking payment.
- If the checkout reaches the server after the pause began, no payment is taken. The phone returns to the basket with: "Ordering ahead is paused right now. You haven't been charged. Your basket is saved. Please try again in a few minutes." When ordering resumes, S6 applies.
- If payment was already taken before the pause began, the order is created as normal and the customer sees **Received**. The barista sees it with the new-order alert as soon as the tablet reconnects. It may become Running late, which both sides see as usual.

**Server unreachable for both:** customers can't place orders ("We can't take orders right now. Please try again in a few minutes."); both apps behave as offline above.

### 5.6 Payment failing (stubbed, but must have a state) (brief, decisions 2 and 13)

- **Where:** only at checkout, before an order exists (Paying, Checking payment, Payment failed in section 2.2).
- **Customer side:** while Paying, the button shows that payment is in progress and can't be tapped again. On failure, one message wherever it appears (C2 and here): "Your payment didn't go through. You haven't been charged. Check your details and try again." Basket and pickup time are kept. Actions: "Try again" or "Back to basket".
- **Barista side:** nothing appears, because there is no order. This is intentional and is the defined barista-side effect.
- **Unknown outcome (Checking payment):** if the connection drops before the result arrives, or the customer reopens the app mid-checkout, the phone shows "Checking your payment…" and asks the server using the same checkout attempt (5.7). It never charges twice, and it ends in exactly one of four outcomes:
  - **Payment had succeeded:** the order, status **Received**.
  - **Payment was tried and declined:** **Payment failed**, with its message above. "Check your details" applies here because the payment really was tried.
  - **The request never reached the server:** back to the basket, not charged, with a message that doesn't blame the customer: "We couldn't send your order because the connection dropped. You haven't been charged. Your basket is saved. Please try again." The button is "Pay and place order" as usual.
  - **The request reached the server during an ordering pause (proposal, OQ 8):** back to the basket with the paused message from 5.5.
- **Stub:** the stub must be able to simulate both success and failure so both states can be built and tested (note for Build).
- **Refund failures:** refunds show **Refund in progress** until confirmed. The stub confirms instantly. With a real provider, a refund that fails must be retried by the system, not the customer; handling is out of scope until a provider is chosen (Assumption A7).

### 5.7 Duplicate submit

- **Place order:** each checkout attempt carries a unique key created on the phone. The server creates at most one order per key; repeating the request (double tap, retry when no reply came, page refresh, Checking payment) returns the same order. The button can't be tapped while the request is in flight. A customer who deliberately orders the same things again later makes a new checkout attempt and a new order; that is not a duplicate.
- **Barista actions:** each action states the status it expects (e.g. "Start making order 42, currently Received"). A repeated tap is refused quietly if the order has already moved, and the tablet shows the current state. No double transition, no double push.
- **Customer actions:** cancel, swap and refund are likewise applied once; repeats show the existing result.
- **Both sides see exactly one order** and one of each status change.

### 5.8 Conflicts (first request wins)

| Conflict | Wins | Loser is told |
| --- | --- | --- |
| Customer cancels / barista starts making | Whichever reaches the server first | Customer: the too-late message (5.2). Barista: the order is Cancelled (C3 alert) instead of moving to Being made. |
| Customer chooses swap or refund / choice window ends | First | Customer: "We've already refunded {item}." |
| Barista undoes Start making / customer's earlier cancel was refused | No conflict: after the undo the order is Received again and a new cancel request is accepted | Customer sees "Cancel order" offered again |
| Closing sweep / barista marks picked up | First | Barista: the order shows its current state. |
| Checkout reaches the server / ordering pauses | Whichever happens first (5.5) | Customer: the paused message with "You haven't been charged.", or nothing if the order was created |

### 5.9 Push not available (applies to all pushes)

The phone app is a mobile website. Customers may refuse notifications, and some phones only allow web push in limited cases (see OQ 7). In-app status is always the full truth; push is extra. The barista side is unaffected and doesn't need to know whether a customer has push on.

---

## 6. Status wording

Locked wording for the shared order-status component (brief: one shared component used by both apps). Phase 2 copy decks reuse these exactly and add only screen-specific copy.

| Status | Label (both apps) | Customer description | Customer description, scheduled variant | Barista label | Barista next action (button) |
| --- | --- | --- | --- | --- | --- |
| Received | Received | We've got your order. We'll start making it soon. | We've got your order for {time}. We'll have it ready then. | Received | Start making |
| Being made | Being made | Your order is being made now. | (same) | Being made | Mark ready |
| Ready | Ready | Your order is ready. Pick it up at the counter. | (same) | Ready | Mark picked up |
| Picked up | Picked up | You've picked up this order. Enjoy! | (same) | Picked up | (none) |
| Cancelled | Cancelled | Reason label plus description, below. | (same) | Cancelled | (none; "Got it" to acknowledge a new cancellation) |

Cancelled: what each side sees, in this order (status label, reason label, description).

| Reason key | Customer reason label | Customer description | Barista reason label |
| --- | --- | --- | --- |
| `customer` | Cancelled by you | You cancelled this order. We've refunded {amount}. | Cancelled by customer |
| `all_items_unavailable` | All items unavailable | Sorry, nothing in this order was available. We've refunded {amount}. | All items unavailable |
| `not_made_before_closing` (proposal, OQ 4) | Not made before closing | Sorry, we couldn't make your order before closing. We've refunded {amount}. | Not made before closing |
| `not_picked_up` (proposal, OQ 4) | Not picked up | This order wasn't picked up before closing. | Not picked up |

Flag wording:

| Flag | Customer wording | Barista wording |
| --- | --- | --- |
| Swap or refund needed | Swap or refund needed. Sorry, {item} is unavailable. Choose a swap or a refund for it. | Swap or refund needed. Waiting for {first name} ({m} min left). |
| Running late | Running late. We're working on it. / Running late. Now ready around {time}. | Running late |
| Pickup overdue (proposal, OQ 13) | (no label) Your order is waiting at the counter. | Pickup overdue |

Item-state labels (both apps): Unavailable, Swapped, Item refunded (section 2.4). "Swapped from {old item}" follows the "Swapped from" rule in 2.4: once shown, it stays under the item in every later item state, and names the item originally ordered.

Push notification text (proposal, OQ 6; matches in-app copy):

| Trigger | Push text |
| --- | --- |
| Ready (B3) | Order {n} is ready. Pick it up at the counter. |
| Item unavailable (B6) | Sorry, {item} is unavailable. Choose a swap or a refund. |
| Choice window ended (S1) | We've refunded {amount} for {item}. |
| Pickup overdue (S3) | Order {n} is waiting at the counter. |
| Closing sweep (S4) | Order {n} was cancelled: {customer reason label}. |

Words never to use for statuses are listed in the glossary.

---

## 7. Assumptions

| # | Assumption | Why we need it | How to validate |
| --- | --- | --- | --- |
| A1 | The cafe has set opening hours that the system knows (needed for scheduled pickup times "later the same day" and for the closing sweep). | Scheduled pickup times and the closing sweep depend on it. | Confirm with the owner; Build confirms where hours are configured. |
| A2 | ASAP orders get a ready-by estimate from a simple rule the cafe sets: a fixed preparation time plus extra time for each order already Received or Being made. Until the owner gives figures, the build uses 10 minutes plus 2 minutes per order as placeholder values. | Running late needs a time to compare against; the customer needs to know roughly when to arrive. | Ask the owner what time they'd promise; observe real prep times once live. |
| A3 | Order numbers are short whole numbers that restart at 1 each day. | Easy to say and hear at the counter; one cafe, so no clashes within a day. | Check with baristas that "Order 42" plus first name is enough at handover. |
| A4 | Baristas don't need to sign in individually; the tablet acts as "the barista". | Brief says one tablet; no per-barista tracking requested. | Confirm with owner. |
| A5 | "Item unavailable" applies to a whole item including its quantity; an unavailable option is handled by marking the item unavailable and the customer swapping to the same menu item with different options. | Keeps the unavailable flow to one rule. | Walk through with a barista: is "no oat milk" covered well enough by this? |
| A6 | The customer can't edit an order after placing it (other than swap or refund for unavailable items, and cancel). | Not requested in the brief; editing would need a new transition and payment change. | Confirm with owner. |
| A7 | Stubbed refunds always succeed instantly; real refund failure handling is deferred until a provider is chosen. | Brief stubs payment. | Revisit when a provider is chosen. |
| A8 | Times are shown in the cafe's local time using the phone's or tablet's 12- or 24-hour preference. | Customer and barista must see the same clock time. | Confirm cafe locale. |
| A9 | One currency, the cafe's local currency, shown as `{amount}` in this contract. | Copy needs a currency format. | Confirm with owner. |
| A10 | Copy uses British English spelling ("Cancelled", as in the brief). | The brief spells it "Cancelled"; keeps one spelling everywhere. | Confirm cafe locale with owner. |
| A11 | Customers never mark their own order as picked up; only the barista does, at handover. | Keeps Picked up truthful and owned by one side. | Confirm with owner. |
| A12 | A guest can find their open order again on the same phone (for example after closing the browser) without an account. | Status and swap or refund choices are useless if a guest loses the order page; Checking payment also relies on it. | Phase 2 phone flow designs the mechanism; Build confirms feasibility. |

---

## 8. Open questions

Each has a recommended default that applies until answered. None blocks Phase 1; numbers 2, 3, 4 and 7 should be answered before Phase 2 is finalised.

1. **Undo for barista mis-taps: allow it, and for how long?**
   *Why it matters:* adds two backwards transitions (Being made → Received, Ready → Being made) and decides when the Ready push is sent. Without it, a mis-tapped "Mark ready" sends a wrong push and can't be fixed.
   *Recommended:* yes, 10 seconds after Start making and Mark ready, with the Ready push held until the window ends. No undo for Mark picked up (it's terminal).

2. **Swaps: which items can the customer swap to, and what about price differences?**
   *Why it matters:* changes the swap list, whether the difference is refunded or a second payment is needed, and the payment states.
   *Recommended:* any available menu item at the same or lower price; any difference is refunded automatically (payment state Partly refunded). No swaps to dearer items in v1 (that would need a second payment).

3. **Does marking an item unavailable also stop new customers ordering it?**
   *Why it matters:* without it, the next customer can order the same unavailable item and hit the same problem; with it, the tablet needs a way to make the menu item available again, and the menu needs an unavailable state.
   *Recommended:* yes. Marking an item unavailable also marks that menu item unavailable for new orders until the barista turns it back on from the tablet. (Small extra scope for both apps.)

4. **Orders never picked up: when is the closing sweep, and is the customer refunded?**
   *Why it matters:* decides whether Ready can ever end without the barista, and the Not picked up wording and payment state. A business rule, not a UX one.
   *Recommended:* sweep at closing time; orders still Ready are Cancelled with reason Not picked up and **no automatic refund** (the order was made). Orders still Received or Being made get a full refund.

5. **How long is the swap-or-refund choice window, and what happens at the end?**
   *Why it matters:* the barista can't mark the order ready while waiting; too long holds up the counter, too short rushes the customer.
   *Recommended:* 5 minutes, then automatic refund for that item.

6. **Which events send a push notification?**
   *Why it matters:* the brief only requires push for Ready. Too many pushes annoy; too few mean a customer misses something they must act on.
   *Recommended:* push for Ready, item unavailable (action needed), choice window ended (refund issued), Pickup overdue reminder (once), and closing-sweep cancellations. In-app only for Received, Being made, Running late and added time.

7. **Web push on a mobile website: is limited reach acceptable?**
   *Why it matters:* the phone app is a mobile website. Some phones (notably iPhones) only allow web push once the site is added to the home screen, so many guest customers may never get the Ready push. That affects whether brief decision 7 is met in practice and whether the phone flow needs an "add to home screen" prompt or another fallback.
   *Recommended:* accept it for the local build; the phone app keeps the order page live with in-app status (and an in-page alert when Ready) as the dependable channel, and offers notifications where the phone supports them. Revisit before launch (for example, text messages).

8. **Pausing ordering when the tablet is offline: yes, and after how long?**
   *Why it matters:* without it, customers can pay for orders that no barista can see. It also adds the "paused" outcome to checkout (5.5).
   *Recommended:* yes, after 2 minutes offline; resume automatically once the tablet is back online and has fetched open orders. A checkout that reaches the server during a pause is not charged and returns to the basket.

9. **Scheduled pickup times: what granularity and limits?**
   *Why it matters:* defines valid pickup times on the phone and when scheduled orders appear "due" on the tablet.
   *Recommended:* 15-minute steps, earliest 15 minutes from now, latest 30 minutes before closing. Scheduled orders show on the tablet as Received from the moment they're placed, sorted by ready-by time.

10. **Should the tablet alert the barista when a scheduled order should be started?**
    *Why it matters:* scheduled orders sit in Received for hours; without a nudge they may be started late and become Running late.
    *Recommended:* yes, an alert at the ready-by time minus the preparation time (A2). No status change, so no customer effect.

11. **Can a swapped item be marked unavailable again?**
    *Why it matters:* a swapped-in item can run out too. If the barista can't mark it, they're stuck with an item they can't make and no way to tell the customer. Allowing it means the swap-or-refund flow can repeat for one item, with a new choice window each time, and the refund amount must account for any swap price difference already refunded.
    *Recommended:* yes. The same flow repeats in full (new choice window, swap or refund, automatic refund at the end), as in 5.1. No limit on repeats; the closing sweep is the final backstop.

12. **"Add 5 min": should the barista be able to push back the ready-by time, and by how much per tap?**
    *Why it matters:* without it, a late order stays Running late with no updated time for the customer. The step size decides how precise and how many taps it takes; it also decides whether the customer's ready-by time can change after ordering.
    *Recommended:* yes, available only when the Running late flag applies, 5 minutes per tap, no limit on taps, in-app update for the customer and no push (OQ 6).

13. **Pickup overdue: how long is the pickup grace period, and how many reminders?**
    *Why it matters:* decides when the tablet flags an order as Pickup overdue and when (and how often) the customer is reminded. Too short nags customers on their way; too long leaves drinks going cold with no nudge.
    *Recommended:* 15 minutes after Ready, or after the scheduled pickup time if that is later. One reminder only, in-app and by push. The flag stays on the tablet until Picked up or Cancelled.

---

## 9. Notes for other specialists

- **Build (`packages/orders/`, `apps/server/`):** implement statuses, checkout states, flags (worked out from conditions, ground rule 8), item states, cancellation reasons (with both audience labels) and payment states with the suggested keys; enforce transitions and owners from section 2.2 on the server only; version numbers for first-request-wins; idempotency key per checkout attempt (also used by Checking payment); no client-side queuing of order actions; Ready push held 10 s; stub payment that can simulate failure; pause check before taking payment; ordering paused after the tablet has been offline for 2 minutes and resumed after it reconnects; closing sweep; swap refund amounts that account for earlier swap price differences.
- **Design Systems / UI:** one shared order-status component shows the five labels, the flags, the cancellation reason label for the audience, and the customer description; it must not rely on colour alone. Labels and descriptions in section 6 are fixed text.
- **QA:** use sections 4 and 5 as the cross-device sync checklist at checkpoints 2, 4 and 6: for every row, perform the action on one device and check the other.
- **Translation:** all text in section 6 and in sections 4 and 5 quoted messages, plus the `{first name}`, `{item}`, `{old item}`, `{new item}`, `{menu item}`, `{amount}`, `{time}`, `{n}`, `{m}` placeholders.
