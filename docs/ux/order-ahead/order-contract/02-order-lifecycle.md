> Part of [Order-ahead order contract](../order-contract.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

## 2. Order lifecycle

### 2.1 State diagram

Checkout states (Basket, Paying, Checking payment, Payment failed) exist only on the customer's phone and the server. None of them is an order, and the tablet never sees them. "Basket" includes the steps before paying (cart, pickup time, payment details); the phone flow decides which step the customer returns to. "Basket" is the internal name of this checkout state and stays as it is in data and code (revision 5); customers only ever see the word "cart".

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
    Paying --> PaymentFailed : system, payment tried and declined
    Paying --> Basket : system, refused before payment, not charged (see 5.6)
    Paying --> Checking : phone (system), connection lost before the result arrived
    Paying --> Checking : customer, reopens the app before the result arrived
    Checking --> Received : system, payment had succeeded
    Checking --> PaymentFailed : system, payment was tried and declined
    Checking --> Basket : system, request never arrived, not charged
    Checking --> Basket : system, refused before payment, not charged (see 5.6)
    PaymentFailed --> Paying : customer, Try again (new checkout attempt)
    PaymentFailed --> Basket : customer, Back to cart

    Received --> BeingMade : barista, Start making
    BeingMade --> Received : barista, Undo within 10 s (proposal OQ 1)
    BeingMade --> Ready : barista, Mark ready (blocked while Swap or refund needed)
    Ready --> BeingMade : barista, Undo within 10 s (proposal OQ 1)
    Ready --> PickedUp : barista, Mark picked up

    Received --> Canceled : customer, Cancel order
    Received --> Canceled : system, every item refunded
    BeingMade --> Canceled : system, every item refunded
    Received --> Canceled : system, closing sweep (confirmed OQ 4)
    BeingMade --> Canceled : system, closing sweep (confirmed OQ 4)
    Ready --> Canceled : system, closing sweep, Not picked up (confirmed OQ 4)

    PickedUp --> [*]
    Canceled --> [*]
```

Flags (not statuses). Each flag is a condition (ground rule 8): it shows whenever its condition is true.

| Flag | Condition (flag shows while all of this is true) | Becomes true when | Stops being true when |
| --- | --- | --- | --- |
| **Swap or refund needed** | Status is Received or Being made, and at least one item has item state **Unavailable** | Barista marks an item unavailable on the order (B6) or marks a menu item or option unavailable on the **Menu screen** (B8, confirmed OQ 14), including for a swapped item (proposal, OQ 11) | Customer swaps or refunds every unavailable item (C5, C6); the choice window ends and the system refunds the item (S1); or the order is Canceled |
| **Running late** | Status is Received or Being made, and the current time is after the **ready-by time** | The ready-by time passes (S2), including a ready-by time already moved by Add 5 min; or an Undo of Mark ready (B4) puts an order whose ready-by time has passed back into Being made | Order becomes Ready or Canceled; or barista uses "Add 5 min" (proposal, OQ 12) and the new ready-by time is in the future |
| **Pickup overdue** (proposal, OQ 13) | Status is Ready, and the current time is after the later of: Ready time plus the **pickup grace period** (15 min), or scheduled pickup time plus the pickup grace period | The grace period passes (S3) | Order becomes Picked up or Canceled; or an Undo of Mark ready (B4) |

The **time-added line** ("Now ready around {time}.") is not a flag. It shows on both apps while the status is Received or Being made, the ready-by time has been moved by Add 5 min, and the new time is still in the future (section 5.3).

### 2.2 Statuses and checkout states, with entry, exit and owner

| Status | Type | Entered by (owner) | Exits to (owner, trigger) | Customer can | Barista can |
| --- | --- | --- | --- | --- | --- |
| *Basket* (internal, pre-order) | Not an order | Customer adds the first item (customer); Back to cart from Payment failed (customer); refused before payment from Paying or Checking payment (system, 5.6); Checking payment finds the request never arrived (system) | Paying (customer: Pay and place order); leaves (customer; nothing is created) | Change items, options, pickup time; pay (only during **ordering hours**, proposal OQ 15, and when ordering isn't paused) | Nothing; doesn't exist on tablet |
| *Paying* (internal, pre-order) | Not an order | Customer taps "Pay and place order" (customer); Try again (customer) | Received (system: payment succeeds); Payment failed (system: payment tried and declined); Basket (system: refused before payment, not charged, 5.6); Checking payment (phone, as system: connection lost before the result arrived; or customer: reopens the app before the result arrived) | Wait; the button can't be tapped again (no double submit) | Nothing; doesn't exist on tablet |
| *Checking payment* (internal, pre-order) | Not an order | Phone (system): connection lost during Paying; or customer: reopens the app with a checkout whose result never arrived | Received (system: the payment had succeeded, the order exists); Payment failed (system: the payment was tried and declined); Basket (system: the request never reached the server, not charged); Basket (system: refused before payment, not charged, 5.6) | Wait; the phone keeps asking the server with the same checkout attempt (5.7) | Nothing (if the payment succeeded, the order is already on the tablet as Received) |
| *Payment failed* (internal, pre-order) | Not an order | Payment tried and declined (system), from Paying or Checking payment | Paying (customer: Try again, which starts a new checkout attempt, 5.7); Basket (customer: Back to cart) | Try again; go back to the cart | Nothing; doesn't exist on tablet |
| **Received** | Active | Payment succeeds (system); Undo of Start making (barista, proposal OQ 1) | Being made (barista: Start making); Canceled (customer: Cancel order); Canceled (system: every item refunded); Canceled (system: closing sweep, confirmed OQ 4) | Cancel order; choose swap or refund if asked | Start making; mark item unavailable; Add 5 min when Running late (proposal, OQ 12) |
| **Being made** | Active | Start making (barista); Undo of Mark ready (barista, proposal OQ 1) | Ready (barista: Mark ready, only without the Swap or refund needed flag); Received (barista: Undo, proposal OQ 1); Canceled (system: every item refunded); Canceled (system: closing sweep, confirmed OQ 4) | Choose swap or refund if asked. **Cannot cancel** (brief, decision 6) | Mark ready; mark item unavailable; Add 5 min when Running late (proposal, OQ 12); Undo within 10 s of Start making (proposal, OQ 1) |
| **Ready** | Active | Mark ready (barista) | Picked up (barista: Mark picked up); Being made (barista: Undo, proposal OQ 1); Canceled (system: closing sweep, reason Not picked up, confirmed OQ 4) | Go to the counter. Cannot cancel | Mark picked up; Undo within 10 s of Mark ready (proposal, OQ 1) |
| **Picked up** | Terminal | Mark picked up (barista) | None | View only | View only |
| **Canceled** | Terminal | Cancel order (customer); every item refunded (system); closing sweep (system, confirmed OQ 4) | None | View only | View only; "Got it" to acknowledge a new cancellation (not for closing-sweep cancellations, 5.4) |

**Every active status reaches a terminal one:** Received and Being made can always reach Canceled (customer cancel, all items refunded, or closing sweep) and normally reach Picked up via Ready; Ready reaches Picked up or, at worst, Canceled by the closing sweep. The **Swap or refund needed** flag can't hold an order forever: each choice window ends with an automatic refund (section 5.1), and even if items keep being marked unavailable, the closing sweep ends the order. Undo moves only backwards one step and only within 10 seconds. Every checkout state either creates an order (Received) or returns to the cart, which the customer can leave.

**Who can't do what (brief):** the barista can never cancel or reject an order (decision 5). The customer can't cancel once the order is Being made (decision 6). Only the barista moves an order forward.

**Scheduled orders on the tablet (Later today rule):** a scheduled order is Received from the moment it is paid. On the tablet it waits in the **Later today** group until its **start-by time** (pickup time minus the fixed preparation time, A2). At the start-by time it moves into the Received group with a tablet alert. Its status stays Received the whole time and the customer sees nothing change. If it is placed after its start-by time has already passed, it goes straight into the Received group with the normal new-order alert only. The barista can start a Later today order early; the normal rules then apply.

### 2.3 Cancellation reasons

Every Canceled order has exactly one reason. The customer sees the status label **Canceled**, then the **customer reason label**, then the customer description from section 6. The barista sees **Canceled** and the **barista reason label**.

| Reason | Suggested key | Customer reason label | Barista reason label | Set when | Refund |
| --- | --- | --- | --- | --- | --- |
| Customer canceled | `customer` | Canceled by you | Canceled by customer | Customer cancels while Received | Full refund, automatic |
| All items unavailable | `all_items_unavailable` | All items unavailable | All items unavailable | Every item in the order has item state **Item refunded** after being marked unavailable | Full refund, automatic (already refunded item by item) |
| Not made before closing (confirmed, OQ 4) | `not_made_before_closing` | Not made before closing | Not made before closing | Closing sweep finds the order still Received or Being made | Full refund, automatic |
| Not picked up (confirmed, OQ 4) | `not_picked_up` | Not picked up | Not picked up | Closing sweep finds the order still Ready | **No automatic refund** (confirmed, OQ 4) |

### 2.4 Item states

Every item in an order has one item state. Labels are identical on both apps.

| Item state | Suggested key | Label shown next to the item | Entered by | Exits to |
| --- | --- | --- | --- | --- |
| Normal | `normal` | (none) | Order created | Unavailable (barista, B6 or B8) |
| **Unavailable** | `unavailable` | Unavailable | Barista marks it unavailable on the order (B6), or marks its menu item or one of its options unavailable on the Menu screen (B8, confirmed OQ 14) | Swapped (customer, C5); Item refunded (customer, C6; or system, S1). Making the menu item or option available again (B9) does **not** change it. |
| **Swapped** | `swapped` | Swapped, with "Swapped from {old item}" under the new item | Customer chooses a swap (C5) | Unavailable (barista, B6 or B8, proposal OQ 11) |
| **Item refunded** | `item_refunded` | Item refunded | Customer chooses a refund (C6) or the choice window ends (S1) | None (final for the item) |

**"Swapped from" rule (both apps):** once an item has been swapped, "Swapped from {old item}" shows under it on the phone and the tablet for the rest of the order's life, whatever its item state later becomes (Swapped, Unavailable or Item refunded). {old item} is always the item the customer originally ordered, so after several swaps the line never chains ("Swapped from Latte", not "Swapped from Flat white, swapped from Latte").

"Item refunded" is deliberately different from the payment state **Refunded** (the whole order's money returned), so one word never means two things.

### 2.5 Menu availability (confirmed, OQ 14)

Replaces the old assumption A5.

- **Who and when:** on the tablet's **Menu screen**, the barista can mark any **menu item** or any single **option** (for example "Oat milk") unavailable, or make it available again, at any time, with or without an order.
- **New orders:** an unavailable menu item shows as unavailable on the phone's **menu** and can't be added. An unavailable option is still shown when the customer chooses options, labelled "Unavailable", and can't be chosen. A cart item that uses something which becomes unavailable is shown as unavailable in the cart (section 5.6, R3).
- **Open orders:** marking something unavailable (B8) puts every matching item in every Received or Being made order into item state **Unavailable**: items that are that menu item, or that use that option. Each one then goes through the normal swap-or-refund flow (5.1). Ready, Picked up and Canceled orders aren't affected. Items already Unavailable or Item refunded aren't affected.
- **Make available (B9):** new orders can include it again, and cart items that use it stop showing as unavailable. Open orders don't change: items already Unavailable stay Unavailable and their choice windows carry on.
- **From an order (B6):** the barista marks the item, or one option on it, unavailable for that order. Whether B6 also changes the menu, as B8 does, is OQ 3.

---
