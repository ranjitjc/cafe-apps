# Order-ahead order contract

**Status:** Revision 6 (2026-12-12: brand name only, "Kirk's Cafe" to "LEVEL Brew"; no behavior change). Revision 5 (2026-12-07: US English wording and 12-hour times, approved by the user; wording and format only; no status, transition, flag, reason or behavior changed). Previous status line: "Revision 4, awaiting Checkpoint 2 sign-off."
**Applies to:** customer phone app (`order-ahead-phone`), counter tablet app (`order-ahead-tablet`), the order server (`apps/server/`) and the shared orders package (`packages/orders/`).
**Source brief:** [docs/briefs/order-ahead.md](../../briefs/order-ahead.md) (approved 2026-12-03).
**Terms:** every bold term follows [glossary.md](./glossary.md) exactly.

This is the single source for order statuses, transitions, exceptions and status wording. Neither stream changes it alone: changes go through the Chief of Staff to UX. It is a contract, not a flow: screen-by-screen states and full copy decks live in the Phase 2 flow documents, one per device, and must not contradict this file.

Labels in this document:

- **(brief)**: settled by the approved brief. Not open for change here.
- **(confirmed)**: an open question the user has answered. Settled; it changes only through the Chief of Staff.
- **(proposal)**: a UX proposal needed to make the contract complete. Each one names its open question (OQ, section 8); the recommended default applies until answered.
- **(internal)**: exists in data and logic but is never shown to the customer as a status.

## Changelog

- **Revision 1:** first Phase 1 draft of the lifecycle, mirror table, exceptions, details, wording, assumptions and open questions.
- **Revision 2:** QA's 13 fixes: re-marking swapped items; audience labels for cancellation reasons; item states; flags as conditions; checkout states in the diagram; OQs 11 to 13; one wording per situation.
- **Revision 3:** QA minor fixes (N1 to N6): checkout owners and exits; Checking payment outcomes; no double refund in S1; the "Swapped from" rule; glossary capitalisation. Passed QA at Checkpoint 1 and signed off.
- **Revision 4:** Phase 2 contract issues from the [phone flow](../order-ahead-phone/flow.md) (section 7) and the [tablet flow](../order-ahead-tablet/flow.md) (section 8). OQ 4, OQ 7 and OQ 14 confirmed by the user. Menu availability (§2.5); refusals R1 to R4; ready confirmed; time-added line; Later today; OQ 15 proposed.
- **Revision 4, addition 1:** "Got it" can't be used while the tablet is offline, and changed or cancelled orders stay marked until it reconnects (§5.5).
- **Revision 4, addition 2:** R3 with several affected items (§5.6); WCAG 2.2.1 real-time exception for the choice window (§5.1); unavailable options shown labelled and not choosable (§2.5, B8).
- **Revision 4, Checkpoint 2 fixes:** on ASAP orders the time-added line replaces "Ready around {time}" (§3); the countdown keeps counting locally while offline (§5.1, §5.5); late-Undo refusal (§5.8); quantity and first-name limits enforced by the server, with no customer message (§3); stale citation removed (§2.5).
- **Revision 4, QA gaps:** the countdown reaching zero while offline shows "Time's up" on both apps (§5.1); late-Undo refusal limited to Undo after the window, with other refused Undos using the general message (§5.8); limit guard G1 listed after R1 to R4 (§5.6).
- **Revision 4, Phase 4 clarification (2026-12-04):** the ready-by line ("Ready around {time}" on ASAP orders, or the time-added line) shows only while the status is Received or Being made, on both apps. It is dropped on Ready, Picked up and Cancelled, and comes back if an Undo of Mark ready returns the order to Being made. The pickup line ("ASAP" or "Pickup at {time}") is unchanged and shows in every status (§3). Also (QA Checkpoint 4, Q1 / #3): "Total refunded {amount}" counts a refund that is still **Refund in progress**, so both apps show the line while a refund is in progress, with {amount} as it will be once confirmed; S7 then changes only the payment state (§3). No status, transition, wording, flag, reason or glossary term changed.
- **Revision 4, Phase 5 clarification (2026-12-05):** when the closing sweep cancels an order that still has a change waiting for "Got it" (for example an unacknowledged swap or item refund), the sweep also clears that change on the server, so it no longer needs "Got it" and a tablet reload doesn't bring it back. This applies §5.4 ("no 'Got it'" for swept orders) alongside ground rule 4. Orders already Cancelled before closing (C3, or all items unavailable) are not swept and still need "Got it" (§5.4). No status, transition, wording, flag, reason or glossary term changed.
- **Revision 4, Phase 5 currency note (2026-12-07):** Assumption A9 confirmed by the user: LEVEL Brew is in New York, so the cafe's one currency is US dollars and `{amount}` is shown as, for example, "$4.60" (format in the phone flow, "How to read this file", revision 2026-12-07a). This contract had no "£" in its text or examples, so no wording changed; only A9's "How to validate" cell records the confirmation. A8 (time format) and A10 (spelling) are unchanged and under review. No status, transition, wording, flag, reason or glossary term changed.
- **Revision 5 (2026-12-07): US English and 12-hour times.** Approved by the user through the Chief of Staff ("go ahead all apply recommended US changes"; LEVEL Brew is in New York). Wording and format only: no status, transition, flag, reason, item state, owner, timer or behavior changed, and no data key changed.
  - **Locked strings changed (old → new):**
    1. Status label, both apps (§2, §6): "Cancelled" → "Canceled".
    2. Customer reason label, `customer` (§2.3, §6): "Cancelled by you" → "Canceled by you".
    3. Barista reason label, `customer` (§2.3, §6): "Cancelled by customer" → "Canceled by customer".
    4. Customer description, `customer` (C3, §6): "You cancelled this order. We've refunded {amount}." → "You canceled this order. We've refunded {amount}."
    5. Timestamp (§3): "Cancelled {time}" → "Canceled {time}".
    6. Too-late message (§5.2): "We've already started making your order, so it can't be cancelled now. If you need help, talk to us at the counter." → "We've already started making your order, so it can't be canceled now. If you need help, talk to us at the counter."
    7. System-cancellation conflict (§5.8): "This order was cancelled before your change went through." → "This order was canceled before your change went through."
    8. Action sent before dropping (§5.5) and closing-sweep push (S4, §6): "Order {n} was cancelled: {customer reason label}." → "Order {n} was canceled: {customer reason label}."
    9. Last-item push (S1, §6): "Order {n} was cancelled: All items unavailable." → "Order {n} was canceled: All items unavailable."
    10. Barista refusal example (§5.8): "It's now Cancelled." → "It's now Canceled." (the template "Order {n} changed before your tap went through. It's now {status}." is unchanged; {status} now renders "Canceled").
    11. R1 (§5.6): "We're closed. Ordering ahead opens at {time}. You haven't been charged. Your basket is saved." → "We're closed. Ordering ahead opens at {time}. You haven't been charged. Your cart is saved."
    12. R2 (§5.6): "Ordering ahead is paused right now. You haven't been charged. Your basket is saved. Please try again in a few minutes." → "Ordering ahead is paused right now. You haven't been charged. Your cart is saved. Please try again in a few minutes."
    13. R3, menu item (§5.6): "Sorry, {menu item} isn't available any more. You haven't been charged. Remove it or change it, then try again." → "Sorry, {menu item} isn't available anymore. You haven't been charged. Remove it or change it, then try again."
    14. R3, option (§5.6): "Sorry, {option} isn't available any more. You haven't been charged. Remove it or change it, then try again." → "Sorry, {option} isn't available anymore. You haven't been charged. Remove it or change it, then try again."
    15. R4 (§5.6): "{time} isn't available any more. Choose another pickup time. You haven't been charged." → "{time} isn't available anymore. Choose another pickup time. You haven't been charged."
    16. Ordering paused, customer (S5): "Ordering ahead is paused right now. Your basket is saved. Please try again in a few minutes." → "Ordering ahead is paused right now. Your cart is saved. Please try again in a few minutes."
    17. Request never arrived (§5.6): "We couldn't send your order because the connection dropped. You haven't been charged. Your basket is saved. Please try again." → "We couldn't send your order because the connection dropped. You haven't been charged. Your cart is saved. Please try again."
    18. Payment failed button (§2.1, §2.2, §5.6): "Back to basket" → "Back to cart".
  - **Format:** new `{time}` rule in §3: 12-hour `en-US`, "7:30 AM" / "2:30 PM" (no leading zero, space, capital AM or PM), next to the `{amount}` rule. A8 confirmed: the "device preference" wording stays, with a note that `en-US` decides in practice.
  - **Assumption A10** changed from British to US English (confirmed). New "Spelling and keys" note in §6.
  - **Keys kept:** the status key `cancelled`, the field `cancelledAt`, the reason keys, the internal checkout state `Basket` and the phone copy keys (`basket.*`, `checkout.back_to_basket`) don't change; only shown text does.
  - **Prose (not locked copy) updated to match:** "basket" → "cart" where it means the customer's cart (ground rule 6, §2.1, §2.2, §2.5, C1, C2, C2a, B8, B9, S5, S6, §5.6), "Basket" kept where it names the internal checkout state; "Cancelled" / "cancelled" → "Canceled" / "canceled" throughout (status name in prose, "Customer canceled" reason name); "colour" → "color" (ground rule 7, §9); "dearer" → "more expensive" (OQ 2). Earlier changelog entries keep their original spelling as history.
- **Revision 5, Phase 5 clarification (2026-12-07):** §5.6 records the server's `invalid` checkout refusal (a cart that no longer matches the menu, or an empty cart): checked before payment, never charged, back to the cart with phone-flow copy (phone flow 2026-12-07c, P3-11 and P3-11a), a new checkout attempt afterwards, and a possible Checking payment outcome. No status, transition, locked wording, flag, reason or glossary term changed.
- **Revision 5, Phase 6 clarification (2026-12-09):** §5.6 records where the `invalid` checkout refusal falls in the order of checks: closed (R1), then paused (R2), then `invalid`, then R3, R4 and G1. A closed cafe or paused ordering is always reported before an `invalid` cart, and `invalid` before R3, R4 and G1. Wording only; this is what the server already does. No status, transition, locked wording, flag, reason or glossary term changed.
- **Revision 6 (2026-12-12): brand name only; no behavior change.** The product and cafe are now named "LEVEL Brew" (was "Kirk's Cafe"). This contract's locked wording never named the cafe (statuses, reasons, descriptions, refusals and push copy say "we", "the cafe" or nothing), so no locked string changed. The only edits are the three rationale mentions of the cafe's location in the changelog (revisions 4 and 5) and the A10 row, "Kirk's Cafe is in New York" to "LEVEL Brew is in New York". No status, transition, flag, reason, item state, owner, timer, glossary term or data key changed. Where the name appears in app copy (page titles, Home Screen name), see [rename-to-level-brew.md](./rename-to-level-brew.md).

---

## 1. Ground rules

1. **The order server is the only source of truth.** Both apps show what the server says. Neither app changes an order's status locally and then "tells" the server; every action is a request the server accepts or refuses, and both apps then show the server's result.
2. **One status at a time.** Every order has exactly one of the five statuses (brief, decision 4). Extra situations are **flags** shown alongside the status, never instead of it.
3. **Same words on both sides.** The five status labels, the flag labels and the item-state labels are identical on the phone and the tablet. The only label that differs by audience is the cancellation reason for a customer's own cancellation ("Canceled by you" on the phone, "Canceled by customer" on the tablet); both are recorded in the glossary as the two audience labels of one reason. Descriptions and action buttons also differ by audience.
4. **Nothing unseen.** Every action that changes an order or the menu on one side shows on the other side (section 4). Purely local view actions (opening an order, scrolling, filtering) don't change anything and are not mirrored. Acknowledging a change with "Got it" is stored on the server per order, so a tablet reload neither loses an unacknowledged change nor shows an acknowledged one again. It is tablet-only data: it doesn't change the order and the customer never sees it.
5. **First request wins.** If two requests conflict (for example the customer cancels at the same moment the barista taps Start making), the server applies whichever arrives first and refuses the other. The refused side is told why in plain words and shown the current state (section 5.8).
6. **An order exists only once it is paid.** Until payment succeeds, the customer has a **cart**, not an order, and the barista sees nothing (brief, decisions 2 and 13; section 5.6).
7. **Status is never shown by color alone.** Both apps always show the status label as text. Status changes are announced to assistive technology on both apps (detail in the Phase 2 flows).
8. **Flags are conditions, not events.** The server works out each flag from the order's current data every time the order changes or a timer fires. If the condition is true the flag is shown; if not, it isn't. Nobody sets or clears a flag by hand.

---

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

## 3. Order details shown on both apps

Both apps show the same facts with the same names. The Phase 2 flows decide layout and emphasis per device; neither app may rename these.

| Detail | Label used on both apps | Suggested field | Customer phone | Counter tablet | Notes |
| --- | --- | --- | --- | --- | --- |
| Customer first name | (none; the name itself is shown) | `customerFirstName` | Yes, as "for {first name}" on the order | Yes, prominent, used to call the customer | Guests type it; account holders get it from their account (brief, decision 8). Required, up to 20 characters; the server enforces this and refuses a checkout without a valid first name. The phone requires a valid first name before the customer can pay, so the contract defines no new message; if the server guard ever fires, see G1 in 5.6. |
| Order number | "Order {n}" | `orderNumber` | Yes, prominent | Yes, prominent | Restarts at 1 each day (Assumption A3). Used with first name at the counter. Spoken and shown as "Order 42", not "#42". |
| Items | (list) | `items[]` | Yes | Yes | Each item: quantity, menu item name, options, price. Format: "2 x Latte" then options. Quantity is 1 to 10 per item; the server enforces this and refuses a checkout outside it. The phone stops the customer going outside the limit, so the contract defines no new message; if the server guard ever fires, see G1 in 5.6. |
| Options | (listed under each item) | `items[].options[]` | Yes | Yes | Listed in menu order, e.g. "Large, Oat milk, Extra shot". |
| Item state | Unavailable / Swapped / Item refunded (section 2.4) | `items[].state` | Yes | Yes | Normal items show nothing extra. A swapped item shows the new item and "Swapped from {old item}", following the "Swapped from" rule in 2.4. |
| Pickup time | "ASAP" or "Pickup at {time}" | `pickupTime` (`asap` or a time) | Yes | Yes | Scheduled only later the same day (brief, decision 3). The customer picks a scheduled time with the "Later today" choice. "Pickup at {time}" is always kept for scheduled orders, even after Add 5 min. Shown in every status. |
| Ready-by time | ASAP: "Ready around {time}". Scheduled: not shown separately (the pickup time is the ready-by time). After Add 5 min: the time-added line "Now ready around {time}." | `readyBy` | Yes, while Received or Being made | Yes, while Received or Being made | One ready-by line at a time, the same on both apps. On ASAP orders the time-added line **replaces** "Ready around {time}" while the moved time is in the future (5.3). Scheduled orders keep "Pickup at {time}" and add the time-added line under it. **Which statuses (Phase 4 clarification):** the ready-by line shows only while the status is Received or Being made. On Ready, Picked up and Canceled it is not shown on either app; the timestamps ("Ready {time}", "Picked up {time}", "Canceled {time}") say what happened instead. If an Undo of Mark ready (B4) returns the order to Being made, the ready-by line comes back (with Running late if the ready-by time has passed). `readyBy` itself is still kept in the data. |
| Start-by time | "Start by {time}" | `startBy` | No | Yes, scheduled orders only | Pickup time minus the fixed preparation time (A2). Drives the Later today rule (2.2). |
| Status | One of the five labels | `status` | Yes, with customer description | Yes, label only (plus action buttons) | See section 6. |
| Flags | Swap or refund needed / Running late / Pickup overdue | `flags[]` (worked out by the server, ground rule 8) | Swap or refund needed, Running late; Pickup overdue as a reminder line, no label | All three | Pickup overdue reminder: proposal, OQ 13. |
| Cancellation reason | Customer or barista reason label (section 2.3) | `cancellationReason` | Yes, when Canceled | Yes, when Canceled | |
| Payment state | Paid / Partly refunded / Refunded / Refund in progress | `paymentState` | Yes, with amounts | Yes, label only | Tablet doesn't need card details; there are none in the stub. |
| Total paid | "Total {amount}" | `totalPaid` | Yes | Yes | Currency per Assumption A9. |
| Total refunded | "Total refunded {amount}" | `totalRefunded` | Yes, when above zero | Yes, when above zero | Sum of all item refunds, swap price differences and full refunds, **including any still in Refund in progress** (Phase 4 clarification): while a refund is in progress both apps show the amount as it will be, and S7 changes only the payment state. |
| Placed at | "Placed {time}" | `placedAt` | Yes | Yes | Time the server created the order (payment succeeded). |
| Started at | "Started {time}" | `startedAt` | No (status is enough) | Yes | A timestamp, not a status. Cleared if Start making is undone. |
| Ready at | "Ready {time}" | `readyAt` | Yes, once Ready | Yes | A timestamp shown next to the status. Cleared if Mark ready is undone. |
| Picked up at | "Picked up {time}" | `pickedUpAt` | Yes | Yes | |
| Canceled at | "Canceled {time}" | `cancelledAt` | Yes | Yes | Field name keeps its spelling (revision 5): data keys and field names don't change; only the shown text does. |
| Last updated | "Last updated {time}" | (client-side) | Only while offline or reconnecting, after a first load | Only while offline or reconnecting, after a first load | See 5.5, including the first-load variant. |
| Acknowledged | (not shown as text) | `acknowledgedChanges` (server, tablet-only) | No | Used to decide which changes still need "Got it" | Ground rule 4. |

Times are shown as clock times in the cafe's local time (Assumption A8).

**How `{time}` is written (revision 5):** 12-hour clock, `en-US`, the default for both apps: "7:30 AM", "12:15 PM", "2:30 PM". Hour with no leading zero, always two-digit minutes ("7:00 AM", never "7 AM"), a space, then capital "AM" or "PM" with no periods. Never the 24-hour clock. This applies to every `{time}` in this contract and both flows: "Ready around {time}", "Now ready around {time}.", "Pickup at {time}", "Start by {time}", "opens at {time}", "We've got your order for {time}.", "{time} isn't available anymore.", "Last updated {time}" and every timestamp ("Placed {time}", "Started {time}", "Ready {time}", "Picked up {time}", "Canceled {time}"). It sits alongside the `{amount}` rule ("$4.60", Assumption A9): both use `en-US`. Internally every order also has an **order ID** (unique, never shown to people; see glossary) and a version number the server increases on every change (used for first-request-wins, section 5.8).

---

## 4. Mirror table

Every action that changes an order or the menu, and what the other side sees. "Push" means a push notification to the customer's phone; it is always in addition to the in-app update, and only reaches customers who allowed notifications (see 5.9). "Tablet alert" means the tablet draws the barista's attention to that order (how it does so, for example sound or highlight, is a Phase 2 design choice for the tablet). "In-page Ready alert" is the phone's own alert on the live **order page** when an order is Ready (confirmed, OQ 7).

### 4.1 Barista actions → what the customer sees

| # | Barista action (button) | Allowed when | Server result | Customer sees (status, in-app message) | Push to customer | Barista sees after |
| --- | --- | --- | --- | --- | --- | --- |
| B1 | Start making ("Start making") | Received (in either the Received or Later today group) | Status → Being made; `startedAt` set | Status **Being made**. "Cancel order" is no longer offered. If the customer had the cancel confirmation open, it closes and shows the too-late message (5.2). | No (proposal, OQ 6) | Order moves to Being made with a 10 s "Undo" (proposal, OQ 1) |
| B2 | Undo Start making ("Undo") (proposal, OQ 1) | Within 10 s of B1 | Status → Received; `startedAt` cleared | Status back to **Received**; "Cancel order" offered again. No extra message. | No | Order back in Received |
| B3 | Mark ready ("Mark ready") | Being made, without the **Swap or refund needed** flag | Status → Ready; `readyAt` set; Running late no longer applies. When the 10 s undo window ends and the order is still Ready, the server emits **ready confirmed** | Status **Ready** straight away: "Your order is ready. Pick it up at the counter." The in-page Ready alert (and the urgent screen-reader announcement) waits for ready confirmed. | **Yes** (brief, decision 7), sent only on ready confirmed, so only if the order is still Ready when the undo window ends (proposal, OQ 1) | Order moves to Ready with a 10 s "Undo" (proposal, OQ 1) |
| B4 | Undo Mark ready ("Undo") (proposal, OQ 1) | Within 10 s of B3 | Status → Being made; `readyAt` cleared; no ready confirmed is emitted. Flags worked out again: Running late shows again if the ready-by time has passed | Status back to **Being made**, plus the Running late wording if it applies. No push and no in-page Ready alert were sent. | No | Order back in Being made, with Running late if it applies |
| B5 | Mark picked up ("Mark picked up") | Ready | Status → Picked up; `pickedUpAt` set. If this happens inside the undo window of B3, no ready confirmed is emitted | Status **Picked up**: "You've picked up this order. Enjoy!" | No (and no late Ready push) | Order leaves the active list and appears in **Finished today** |
| B6 | Mark item unavailable ("Mark unavailable", on an item in an order) | Received or Being made; item state is Normal, or Swapped (proposal, OQ 11) | Item state → Unavailable; flag **Swap or refund needed** applies; a new choice window starts for that item (proposal, OQ 5). Menu effect: OQ 3 | Status unchanged. The flag label shows once for the order, then one notice per Unavailable item: "Sorry, {item} is unavailable. Choose a swap or a refund for it." and "Choose within {m} min or we'll refund it." Actions per item: "Choose a swap", "Refund this item". If Received, "Cancel order" is still offered. For a swapped item, {item} is the swapped-in item. | **Yes**, one per item (proposal, OQ 6) | Item shows "Unavailable"; the order shows **Swap or refund needed**, waiting for {first name}, with the time left in the choice window that ends soonest. "Mark ready" is blocked until no item is Unavailable. |
| B7 | Add time ("Add 5 min") (proposal, OQ 12) | Received or Being made with the **Running late** flag | `readyBy` + 5 min; Running late stops applying while the new time is in the future | The "Running late" wording is replaced by the time-added line: "Now ready around {time}." Scheduled orders keep "Pickup at {time}" as well. When the new time passes, Running late applies again (S2). | No (proposal, OQ 6) | The same time-added line, "Now ready around {time}.", and no flag until the new time passes |
| B8 | Mark unavailable on the Menu screen ("Mark unavailable", on a menu item or option) (confirmed, OQ 14) | Any time, with or without an order; the menu item or option is available | Menu item or option → unavailable for new orders. Every matching item in Received or Being made orders → Unavailable, as B6 (2.5) | Phone menu: the menu item shows as unavailable and can't be added, or the option is shown labelled "Unavailable" and can't be chosen. Cart: matching items show "Unavailable" (5.6). Open orders with matching items: exactly as B6, for each item. | As B6, for each affected order item (proposal, OQ 6). None for menu or cart changes | Menu screen shows it as unavailable. Each affected order shows as in B6. |
| B9 | Make available on the Menu screen ("Make available") (confirmed, OQ 14) | Any time; the menu item or option is unavailable | Menu item or option → available for new orders. Open orders unchanged | Phone menu offers it again; cart items that use it stop showing "Unavailable". Open orders: nothing changes (items already Unavailable stay so). | No | Menu screen shows it as available. Open orders unchanged. |

The barista cannot cancel, reject, or edit items directly (brief, decision 5). Every barista action that changes an order or the menu has a customer-side effect.

### 4.2 Customer actions → what the barista sees

| # | Customer action (button) | Allowed when | Server result | Barista sees | Customer sees after |
| --- | --- | --- | --- | --- | --- |
| C1 | Place order ("Pay and place order") | Cart not empty; within ordering hours (proposal, OQ 15); ordering not paused; every item available; pickup time valid. The server checks these before taking payment (5.6). | Payment succeeds → order created, status **Received** | New order with tablet alert: in Received, or for a scheduled order not yet at its start-by time, in Later today (2.2). Scheduled orders show "Pickup at {time}" and "Start by {time}". | Order page, status **Received**: "We've got your order. We'll start making it soon." (scheduled variant in section 6) |
| C2 | Place order, payment fails | Same as C1 | No order created | **Nothing**, by design: there is no order. (This is the defined barista-side effect.) | **Payment failed**, with its message (5.6). Cart and pickup time kept. |
| C2a | Place order, refused before payment | One of the C1 checks fails at the server | No order created; not charged | **Nothing**, by design: there is no order. | Back to the cart (or the pickup-time step) with the matching message from 5.6. |
| C3 | Cancel order ("Cancel order", then confirm) | Received only | Status → Canceled, reason `customer`; full refund issued; open choice windows close | Tablet alert. Order shows **Canceled**, "Canceled by customer", and stays visible where it was in the list until the barista acknowledges it ("Got it"), so no one starts making it. Then it moves to Finished today. | **Canceled**, "Canceled by you": "You canceled this order. We've refunded {amount}." |
| C4 | Cancel order, too late | Customer's request reaches the server while Being made or later (crossed requests or an out-of-date screen) | Refused; order unchanged | Nothing changes; no alert, because nothing happened. | The too-late message (5.2). Status shown as **Being made** (or the current status). |
| C5 | Choose a swap ("Swap for {menu item}") | Item is Unavailable, choice window open | Item → chosen menu item and options, **same quantity**; item state **Swapped**; any price difference refunded (5.1, proposal OQ 2); flag stops applying when no item is Unavailable | Tablet alert on that order. Item shows the new item with "Swapped from {old item}", highlighted until the barista acknowledges it. If no other item is Unavailable, **Swap or refund needed** goes and "Mark ready" can be used. | Item shows the swap. "Thanks, we'll make {new item} instead." Payment state becomes **Partly refunded** if a difference was refunded. |
| C6 | Refund this item ("Refund this item") | Item is Unavailable, choice window open | Item state → **Item refunded**; refund issued; payment state → Partly refunded. If no item is left to make: payment state → Refunded and order → Canceled, reason `all_items_unavailable` (5.1, "Last item refunded") | Tablet alert. Item shows "Item refunded" and is no longer to be made (how it looks is Phase 2). Flag goes when no item is Unavailable. If the order became Canceled, same treatment as C3 with the reason "All items unavailable". | Not the last item: "We've refunded {amount} for {item}." Payment state **Partly refunded**. Last item: only the Canceled view (5.1). |
| C7 | Turn notifications on or off | Any time | Customer's push permission stored | Nothing changes on the order. (A customer setting, not an order action. Listed so it's clearly intended.) | Confirmation of the setting |

### 4.3 System events → both sides

| # | Event | When | Customer sees | Push | Barista sees |
| --- | --- | --- | --- | --- | --- |
| S1 | Choice window ends with no choice (proposal, OQ 5) | 5 min after B6 or B8, with the item still Unavailable and the order still Received or Being made. When an order becomes Canceled for any reason, its open choice windows close and nothing more is refunded for them (the cancellation already refunded everything owed) | Not the last item: "We didn't hear back, so we've refunded {amount} for {item}." Item shows "Item refunded". Last item: only the Canceled view, "All items unavailable" (5.1). | Not the last item: "We've refunded {amount} for {item}." Last item: "Order {n} was canceled: All items unavailable." (proposal, OQ 6) | Item shows "Item refunded"; flag goes if no item is Unavailable; tablet alert. Last item: as C3 with "All items unavailable". |
| S2 | Running late starts to apply | Ready-by time (original or moved by Add 5 min) passes, status Received or Being made | Status unchanged plus "Running late. We're working on it." (replaces any time-added line) | No (proposal, OQ 6) | **Running late** flag and "Add 5 min" (proposal, OQ 12) |
| S3 | Pickup overdue starts to apply (proposal, OQ 13) | The later of Ready time + 15 min, or scheduled pickup time + 15 min | In-app reminder line "Your order is waiting at the counter.", shown for as long as the condition holds | Yes, once only: "Order {n} is waiting at the counter." (proposal, OQ 6 and OQ 13) | **Pickup overdue** flag |
| S4 | Closing sweep (confirmed, OQ 4) | At closing time, for every order not Picked up or Canceled | **Canceled** with "Not made before closing" (full refund) or "Not picked up" (no automatic refund) and the matching description (section 6) | Yes: "Order {n} was canceled: {customer reason label}." (proposal, OQ 6) | **Canceled** with the same reason. The order goes straight to Finished today, **with no tablet alert and no "Got it"** (intended: see 5.4). |
| S5 | Ordering paused (proposal, OQ 8) | Counter tablet offline for more than 2 minutes | Customers on the menu, cart or checkout: "Ordering ahead is paused right now. Your cart is saved. Please try again in a few minutes." "Pay and place order" can't be used. Existing orders unaffected. A checkout already in Paying: see 5.6. | No | Tablet shows it is offline (5.5). From its own count of 2 minutes offline (it can't hear from the server), it adds: "Customers can't order ahead until the tablet is back online." |
| S6 | Ordering resumes (proposal, OQ 8) | The tablet is back online after a pause and has fetched all open orders | Customers who saw the paused message: "Ordering ahead is back on. You can place your order now." Cart kept. "Pay and place order" can be used again. | No | "Back online. Customers can order again." (If ordering never paused, the tablet shows only "Back online.", 5.5.) |
| S7 | Refund confirmed | Refund was Refund in progress and the provider confirms (instant in the stub) | Payment state updates to Partly refunded or Refunded | No | Payment state updates |
| S8 | Start-by time reached (proposal, OQ 10) | A scheduled order in Later today reaches its start-by time | Nothing. Status stays Received (2.2). | No | Order moves from Later today into the Received group, with a tablet alert |
| S9 | Ordering hours end or start (proposal, OQ 15) | 30 minutes before closing (end); opening time (start) | End: menu stays viewable; "We're closed. Ordering ahead opens at {time}."; "Pay and place order" can't be used. Start: the message goes and ordering is possible. Existing orders unaffected. | No | Nothing extra: the tablet shows its normal list, or its normal empty state when there are no orders |
| S10 | Ready confirmed (proposal, OQ 1) | 10 s after B3, only if the order is still Ready | In-page Ready alert and the urgent screen-reader announcement | The Ready push (B3) | Undo is no longer offered |

---

## 5. Shared exceptions

Each exception: what happens, what the customer sees, what the barista sees, and how it ends.

### 5.1 Item unavailable (swap or refund for that item) (brief, decision 5)

- **Trigger:** the barista marks an item, or one option on it, unavailable on a Received or Being made order (B6), or marks a menu item or option unavailable on the Menu screen (B8, confirmed OQ 14), which affects every matching item in open orders (2.5). Several items can be Unavailable at once. Not possible in Ready, Picked up or Canceled, or on an item that is already Unavailable or Item refunded.
- **Unit:** the whole item, including its quantity. If only an option is the problem (e.g. no oat milk), the item is still marked Unavailable; the customer can swap to the same menu item with different options.
- **Customer side:** the label "Swap or refund needed" shows **once per order**. Under it, **one notice per Unavailable item**:
  - "Sorry, {item} is unavailable. Choose a swap or a refund for it."
  - "Choose within {m} min or we'll refund it."
  - Buttons: "Choose a swap" (shows available menu items, see Swaps below) and "Refund this item".
  One push per item (B6). If the order is Received, "Cancel order" (full refund) is still offered. If the order is Being made, cancel is not offered (brief, decision 6), but refunding every item ends in Canceled anyway.
- **Time left ({m}), both apps:** whole minutes, rounded up, so it never shows "0 min" (under one minute shows 1). Each item's notice on the phone shows the time left for that item's window. Wherever a single time is shown for the whole order (the tablet's flag line, and any order-level summary on the phone), it is the window that ends soonest. The time updates each minute without being announced each minute. Each app counts down to the window end time the server sent. While either app is offline, it keeps counting locally to that end time, under the existing offline wording ("may be out of date", 5.5). If the local countdown reaches the window end while the app is still offline, both apps stop showing minutes:
  - phone: "Time's up. We'll show what happened when you're back online."
  - tablet: "Time's up. Waiting to reconnect."
  Both keep the "may be out of date" wording until they reconnect. On reconnect, each shows the server's result: the customer's choice, the system refund, or the window still open.
- **Barista side:** **Swap or refund needed** flag: "Waiting for {first name} ({m} min left)", using the soonest window. The barista can keep making the other items. "Mark ready" is blocked until no item is Unavailable. When the customer chooses, the change gets a tablet alert and stays highlighted until acknowledged (C5, C6).
- **Swaps (price rules proposed in OQ 2):**
  - A swap keeps the item's quantity.
  - Prices are compared per unit: the new menu item's unit price (with its options) must be the same as or lower than the unit price paid for the item. The unit price paid already takes off any earlier price difference refunded for it.
  - Price difference refunded = (unit price paid − new unit price) × quantity.
- **Accessibility, time limit (WCAG 2.2 success criterion 2.2.1 Timing Adjustable):** the 5-minute choice window relies on the real-time exception. The barista is waiting on a drink being made now, so the time limit can't be turned off or extended. There is **no "More time" action**. The mitigations are the warning when 1 minute is left (as defined in the phone flow) and the push sent when the item is marked unavailable (B6, B8). The time left is always shown as text ("Choose within {m} min or we'll refund it."). When the window ends the customer is refunded, never charged.
- **Nobody answers:** at the end of the choice window (proposal: 5 minutes, OQ 5) the system refunds the item (S1). A refund, not a swap, because the system can't guess what the customer wants and a refund never charges them more.
- **Swapped item turns out to be unavailable too (proposal, OQ 11):** a Swapped item can be marked unavailable (B6 or B8). The same flow repeats in full: item state back to Unavailable, the flag applies again, a new choice window starts, the customer gets the notice and push for the swapped-in item, and can swap again or refund. If nobody answers, the system refunds it. The refund is the amount actually paid for that item (original price minus any swap price difference already refunded). On both apps the item shows "Unavailable" with "Swapped from {old item}" kept (the "Swapped from" rule in 2.4).
- **Last item refunded (by C6 or S1):** the order becomes **Canceled**, reason **All items unavailable**, payment state **Refunded**. The customer sees **only the Canceled view**: status "Canceled", reason label "All items unavailable", description "Sorry, nothing in this order was available. We've refunded {amount}." Here {amount} is **Total refunded**, which is the whole amount paid. No separate "We've refunded {amount} for {item}." message is shown. The tablet treats it like C3.
- **Conflict:** if the customer's choice and the end of the choice window reach the server together, first request wins; the customer is told the result ("We've already refunded {item}.").

### 5.2 Customer cancels (allowed until making starts) (brief, decision 6)

- **Allowed:** only while **Received**, including scheduled orders (in Later today or Received on the tablet) and orders with **Swap or refund needed**.
- **Customer side:** "Cancel order" asks for confirmation: "Cancel order {n}? We'll refund {amount}." Buttons "Cancel order" and "Keep order". On success: **Canceled**, "Canceled by you", full refund.
- **Barista side:** tablet alert; the order stays where it was in the list, marked **Canceled** ("Canceled by customer"), until the barista taps "Got it", so it can't be missed or started by mistake. Then it moves to Finished today. The acknowledgement is stored on the server (ground rule 4).
- **Too late, one message for every case:** once the order is Being made, "Cancel order" is not offered. If the customer had the confirmation open when the barista tapped Start making (B1), or their request crossed with it or came from an out-of-date screen (C4), they see the same message: "We've already started making your order, so it can't be canceled now. If you need help, talk to us at the counter." The barista sees nothing change.
- **Undo interplay (proposal, OQ 1):** if the barista undoes Start making within 10 s, the order is Received again and the customer can cancel again.

### 5.3 Order running late

- **Condition:** status is Received or Being made and the current time is after the **ready-by time** (for ASAP, the estimate given at ordering; for scheduled, the pickup time; in both cases moved later by any Add 5 min). Because it is a condition (ground rule 8), it also applies again after an Undo of Mark ready if the time has passed.
- **Customer side:** status unchanged; "Running late. We're working on it." In-app only by default (OQ 6).
- **Barista side:** **Running late** flag on the order; action "Add 5 min" (proposal, OQ 12) to give the customer a new honest time. Adding time is optional; without it the flag stays until Ready.
- **After Add 5 min:** the flag stops applying while the new time is in the future. Both apps show the time-added line "Now ready around {time}." with no "Running late." in front. On scheduled orders, "Pickup at {time}" stays and the time-added line is added under it. If the new time passes too, the flag applies again: "Running late. We're working on it." on the phone, and "Running late" with "Add 5 min" on the tablet.
- **Ends:** when the order becomes Ready (normal path) or Canceled.

### 5.4 Order never picked up

- **Pickup overdue (proposal, OQ 13):** once the **pickup grace period** (15 minutes) has passed after Ready, or after the scheduled pickup time if that is later, the tablet shows **Pickup overdue**. The customer's order page shows "Your order is waiting at the counter." for as long as the condition holds, and gets **one** push.
- **Customer arrives later the same day:** barista marks picked up as normal.
- **At closing (confirmed, OQ 4):** the closing sweep cancels every order still Ready with reason **Not picked up**, with **no automatic refund** because the order was made. The customer description adds a next step: "This order wasn't picked up before closing. If you need help, talk to us at the counter." This guarantees Ready never stays open forever, without giving the barista a cancel button they're not allowed to have.
- Orders still Received or Being made at closing are canceled with reason **Not made before closing** and fully refunded (should be rare; the cafe's fault, not the customer's).
- **Tablet treatment of swept orders (intended):** closing-sweep cancellations go straight to **Finished today** with their status, reason label and "Canceled {time}", **with no tablet alert and no "Got it"**. Unlike a customer cancellation, there is nothing the barista could make by mistake: the sweep runs at closing, when the barista is present and nothing more is being made. The customer still gets the in-app change and a push (S4). **Phase 5 clarification (2026-12-05):** any change on a swept order that was still waiting for "Got it" is cleared by the sweep on the server, so it needs no "Got it" and a reload doesn't show it again. The sweep skips orders that are already Canceled, so a Canceled order still waiting for "Got it" at closing stays marked until the barista taps it.

### 5.5 Either device offline or reconnecting

The server holds the truth; apps never queue order actions to send later, because a queued action could be applied to a state the person never saw (for example, starting an order that was canceled while offline).

| | Customer phone | Counter tablet |
| --- | --- | --- |
| **Offline on first load** (nothing loaded yet) | "Can't load your order. You're offline." No "Last updated". Retries automatically. | "Can't load orders. The tablet is offline." No "Last updated". Retries automatically. |
| **Goes offline** (after a load) | Keeps showing the last known order and status with "You're offline. Last updated {time}." Order actions (cancel, swap, refund, place order) can't be used, and the offline message says why. | Keeps showing all orders with a clear, persistent "Tablet offline. Last updated {time}. Orders may be out of date." Order and menu actions can't be used until reconnected. "Got it" can't be used either, because acknowledgements are stored on the server (ground rule 4): it shows "Can't be used while the tablet is offline." like the other actions, and any canceled or changed order stays marked until the tablet reconnects and the barista taps "Got it". After 2 minutes offline, adds "Customers can't order ahead until the tablet is back online." (S5). |
| **Reconnecting** | "Reconnecting…" Retries automatically; no action needed. | "Reconnecting…" Retries automatically. |
| **Back online** | Fetches the full current order (not a replay). Shows the latest status. If the order became Ready, shows Ready even if the push was missed. | Fetches all open orders and the stored acknowledgements. Orders that arrived while offline get the normal new-order alert; cancellations and customer choices made while offline get their normal alerts and stay highlighted until acknowledged. Then shows "Back online." if ordering never paused, or "Back online. Customers can order again." after a pause (S6). |
| **Effect on the other side** | Nothing changes for the barista; the order carries on. Choice windows (5.1) keep running on the server. Both apps keep counting {m} down locally to the end time the server sent, under the offline wording. If the customer misses the window, the system refund applies and they see it when back. | Customers see their orders as normal. If the tablet is offline for more than 2 minutes, **ordering is paused** for new orders (S5, proposal OQ 8), so nobody pays for an order no one can see. Existing orders may become Running late, which customers see as usual. |
| **Action sent just before dropping** | If the result didn't arrive, the app checks the order on reconnect and shows what actually happened. If the order was canceled, it first says "Order {n} was canceled: {customer reason label}." and then shows the Canceled view. Otherwise it shows the unchanged status. It never shows success it didn't receive. For a checkout, this is Checking payment (5.6). | Same: on reconnect the tablet shows the server's state for that order, with the barista refusal message if its action didn't apply (5.8). |

**Server unreachable for both:** customers can't place orders ("We can't take orders right now. Please try again in a few minutes."); both apps behave as offline above.

### 5.6 Checkout outcomes and payment failing (payment stubbed, but must have a state) (brief, decisions 2 and 13)

- **Where:** only at checkout, before an order exists (Basket, Paying, Checking payment, Payment failed in section 2.2).
- **Barista side, for every outcome except success:** nothing appears, because there is no order. This is intentional and is the defined barista-side effect.
- **While Paying:** the button shows that payment is in progress and can't be tapped again.

**Refused before payment.** The server checks, in this order, before taking any payment, and reports the first check that fails. None of these charges the customer. The full order is R1, R2, `invalid` (see the Phase 5 and Phase 6 clarifications below the table), R3, R4, then G1.

| # | Check fails | Customer goes back to | Message |
| --- | --- | --- | --- |
| R1 | Outside ordering hours (proposal, OQ 15) | Cart (checkout state Basket) | "We're closed. Ordering ahead opens at {time}. You haven't been charged. Your cart is saved." |
| R2 | Ordering paused (proposal, OQ 8) | Cart (checkout state Basket) | "Ordering ahead is paused right now. You haven't been charged. Your cart is saved. Please try again in a few minutes." When ordering resumes, S6 applies. |
| R3 | An item, or an option on it, is unavailable (confirmed, OQ 14) | Cart (checkout state Basket), with each affected item marked "Unavailable" | "Sorry, {menu item} isn't available anymore. You haven't been charged. Remove it or change it, then try again." (For an option: "Sorry, {option} isn't available anymore. You haven't been charged. Remove it or change it, then try again.") If several items are affected, the message names the first affected item or option, and every affected item is marked "Unavailable" in the cart. The customer must remove or change every affected item before "Pay and place order" can be used again. |
| R4 | The pickup time is no longer valid (it has passed, is now too soon, or is after the last pickup time) | The pickup-time step | "{time} isn't available anymore. Choose another pickup time. You haven't been charged." |
| G1 (guard) | Quantity outside 1 to 10, or no valid first name (up to 20 characters) (§3). Checked last, after R1 to R4 and `invalid`. | Check and pay, not charged | The limit message for that field, from the phone flow. This is a server-only guard: the phone prevents it, so customers shouldn't normally see it. |

**Phase 5 clarification (2026-12-07):** the server also refuses, before payment, a cart it can't price against the current menu: a menu item or option that is no longer on the menu, choices the menu item no longer accepts, or an empty cart (refusal `invalid`; build doc §9.3). It happens only if the menu changed under a saved cart. The customer is not charged and goes back to the cart; the phone marks the items that no longer match the menu "Unavailable" where it can, and the message comes from the phone flow (P3-11, P3-11a). As after R1 to R4 and G1, the next "Pay and place order" is a new checkout attempt (5.7), and Checking payment can end in this outcome too. Tablet: nothing, as for every outcome except success. No status, transition, locked wording, flag, reason or glossary term changed.

**Phase 6 clarification (2026-12-09): where `invalid` falls in the order.** The server checks closed (R1) first, then paused (R2), then `invalid` (a cart that no longer matches the menu, or an empty cart), then item or option unavailable (R3), then pickup time no longer valid (R4), and finally the limit guard (G1). A closed cafe or paused ordering is always reported before an `invalid` cart, including when the cart is also empty or out of date. `invalid` is reported before R3, R4 and G1: a cart that can't be priced is never checked for unavailable items, pickup time or limits. The table above lists R1 to R4 by number only; this is the one order. This is the order the server already follows (build notes; code review rerun 2026-12-08, issue 15). Wording only: no behavior, status, transition, locked wording, flag, reason or glossary term changed.

If payment was already taken before a pause, an availability change or the end of ordering hours, the order is created as normal and the customer sees **Received**. An item that became unavailable then goes through 5.1. During a pause, the barista sees the order with the new-order alert as soon as the tablet reconnects.

**Payment failed (payment tried and declined).** One message wherever it appears (C2 and here): "Your payment didn't go through. You haven't been charged. Check your details and try again." Cart and pickup time are kept. Actions: "Try again" (a new checkout attempt, 5.7) or "Back to cart".

**Unknown outcome (Checking payment).** If the connection drops before the result arrives, or the customer reopens the app mid-checkout, the phone shows "Checking your payment…" and asks the server using the **same** checkout attempt (5.7). It never charges twice, and it ends in exactly one of these outcomes:
- **Payment had succeeded:** the order, status **Received**.
- **Payment was tried and declined:** **Payment failed**, with its message above. "Check your details" applies here because the payment really was tried.
- **The request never reached the server:** back to the cart, not charged, with a message that doesn't blame the customer: "We couldn't send your order because the connection dropped. You haven't been charged. Your cart is saved. Please try again." The button is "Pay and place order" as usual.
- **Refused before payment (R1 to R4, or guard G1):** the matching row above.

**Stub:** the stub must be able to simulate both success and failure so both states can be built and tested (note for Build).

**Refund failures:** refunds show **Refund in progress** until confirmed. The stub confirms instantly. With a real provider, a refund that fails must be retried by the system, not the customer; handling is out of scope until a provider is chosen (Assumption A7).

### 5.7 Duplicate submit

- **Place order:** each checkout attempt carries a unique key created on the phone. The server creates at most one order per key, and gives the same result every time the same key is repeated.
  - **Same key:** repeats of the same attempt: double tap, retry when no reply came, page refresh, and Checking payment (unknown outcome).
  - **New key:** "Try again" after Payment failed (a real decline), and any new "Pay and place order" after a refusal (R1 to R4) or guard G1. A new key means a new attempt, so a declined result isn't simply returned again.
  The button can't be tapped while the request is in flight. A customer who deliberately orders the same things again later makes a new checkout attempt and a new order; that is not a duplicate.
- **Barista actions:** each action states the status it expects (e.g. "Start making order 42, currently Received"). A repeated tap is refused quietly if the order has already moved, and the tablet shows the current state. No double transition, no double push.
- **Customer actions:** cancel, swap and refund are likewise applied once; repeats show the existing result.
- **Both sides see exactly one order** and one of each status change.

### 5.8 Conflicts (first request wins)

When a barista action is refused because the order changed first, the tablet shows the **barista refusal message**: "Order {n} changed before your tap went through. It's now {status}." The only exception is an Undo that arrives after its 10-second window has ended: that gets the **late-Undo refusal**, "Too late to undo. Order {n} is {status}." An Undo refused because the order moved on for another reason (for example, it crossed with S1 or a cancellation) gets the general barista refusal message.

| Conflict | Wins | Loser is told |
| --- | --- | --- |
| Customer cancels / barista starts making | Whichever reaches the server first | Customer: the too-late message (5.2). Barista: the barista refusal message; the order shows Canceled (C3 alert) instead of moving to Being made. |
| Customer chooses swap or refund / choice window ends | First | Customer: "We've already refunded {item}." |
| Customer action (cancel, swap, refund) / system cancellation (closing sweep, or last item refunded by S1) | First | **System first:** the customer's request is refused. The phone shows "This order was canceled before your change went through." and then the Canceled view with its reason. Barista: nothing extra beyond the cancellation itself (a swept order is in Finished today with no alert, 5.4; an all-items-unavailable order gets the C3 treatment). **Customer first:** their action applies and the barista sees it as normal (C3, C5 or C6). The system event then acts on the updated order. If the customer canceled first, the order is already Canceled with reason "Canceled by you" and the sweep skips it. |
| Barista undoes Start making / customer's earlier cancel was refused | No conflict: after the undo the order is Received again and a new cancel request is accepted | Customer sees "Cancel order" offered again |
| Closing sweep / barista marks picked up | First | Barista: the barista refusal message ("It's now Canceled."), or the sweep skips the order if it was Picked up first. |
| Barista taps Undo / the 10 s undo window has already ended (proposal, OQ 1) | The window end | Barista: the late-Undo refusal "Too late to undo. Order {n} is {status}." The order stays as it is, and the customer sees nothing change. |
| Barista taps Undo within the window / the order moved on for another reason, e.g. S1 or a cancellation (proposal, OQ 1) | The other change | Barista: the general barista refusal message, "Order {n} changed before your tap went through. It's now {status}." The customer sees only the other change. |
| Checkout reaches the server / ordering pauses, ordering hours end, or an item becomes unavailable | Whichever happens first (5.6) | Customer: the matching refusal message (R1 to R3), or nothing if the order was created |
| Mark ready's undo window ends / barista marks picked up within it | First | No ready confirmed is emitted once the order is Picked up, so there is no late Ready push |

### 5.9 Push not available (applies to all pushes) (confirmed, OQ 7)

The phone app is a mobile website. Customers may refuse notifications, and some phones (notably iPhones) only allow web push once the site is added to the home screen. The user has accepted this limited reach for the local build: the live **order page** is the dependable channel, with the in-page Ready alert on ready confirmed, and push is extra wherever the phone supports it. In-app status is always the full truth. The barista side is unaffected and doesn't need to know whether a customer has push on.

---

## 6. Status wording

Locked wording for the shared order-status component (brief: one shared component used by both apps). Phase 2 copy decks reuse these exactly and add only screen-specific copy.

| Status | Label (both apps) | Customer description | Customer description, scheduled variant | Barista label | Barista next action (button) |
| --- | --- | --- | --- | --- | --- |
| Received | Received | We've got your order. We'll start making it soon. | We've got your order for {time}. We'll have it ready then. | Received | Start making |
| Being made | Being made | Your order is being made now. | (same) | Being made | Mark ready |
| Ready | Ready | Your order is ready. Pick it up at the counter. | (same) | Ready | Mark picked up |
| Picked up | Picked up | You've picked up this order. Enjoy! | (same) | Picked up | (none) |
| Canceled | Canceled | Reason label plus description, below. | (same) | Canceled | (none; "Got it" to acknowledge a new cancellation, except closing-sweep cancellations) |

Canceled: what each side sees, in this order (status label, reason label, description).

| Reason key | Customer reason label | Customer description | Barista reason label |
| --- | --- | --- | --- |
| `customer` | Canceled by you | You canceled this order. We've refunded {amount}. | Canceled by customer |
| `all_items_unavailable` | All items unavailable | Sorry, nothing in this order was available. We've refunded {amount}. ({amount} = Total refunded.) | All items unavailable |
| `not_made_before_closing` (confirmed, OQ 4) | Not made before closing | Sorry, we couldn't make your order before closing. We've refunded {amount}. | Not made before closing |
| `not_picked_up` (confirmed, OQ 4) | Not picked up | This order wasn't picked up before closing. If you need help, talk to us at the counter. | Not picked up |

Flag and ready-by wording:

| Flag or line | Customer wording | Barista wording |
| --- | --- | --- |
| Swap or refund needed | Label "Swap or refund needed", once per order. Then, per Unavailable item: "Sorry, {item} is unavailable. Choose a swap or a refund for it." and "Choose within {m} min or we'll refund it." | Swap or refund needed. Waiting for {first name} ({m} min left). ({m} = the window ending soonest.) |
| Running late | Running late. We're working on it. | Running late |
| Time-added line (not a flag) | Now ready around {time}. | Now ready around {time}. |
| Pickup overdue (proposal, OQ 13) | (no label) Your order is waiting at the counter. Shown while the condition holds. | Pickup overdue |

{m} is whole minutes, rounded up; never 0.

Item-state labels (both apps): Unavailable, Swapped, Item refunded (section 2.4). "Swapped from {old item}" follows the "Swapped from" rule in 2.4: once shown, it stays under the item in every later item state, and names the item originally ordered.

Push notification text (proposal, OQ 6; matches in-app copy):

| Trigger | Push text |
| --- | --- |
| Ready confirmed (B3, S10) | Order {n} is ready. Pick it up at the counter. |
| Item unavailable (B6, B8), one per item | Sorry, {item} is unavailable. Choose a swap or a refund. |
| Choice window ended (S1), not the last item | We've refunded {amount} for {item}. |
| Choice window ended (S1), last item | Order {n} was canceled: All items unavailable. |
| Pickup overdue (S3), once | Order {n} is waiting at the counter. |
| Closing sweep (S4) | Order {n} was canceled: {customer reason label}. |

Words never to use for statuses are listed in the glossary.

**Spelling and keys (revision 5):** the status label is "Canceled" (US English, A10), and so are "Canceled by you", "Canceled by customer", "Canceled {time}" and "was canceled" / "can't be canceled". The data key stays `cancelled` (status), as do `cancelledAt` and the reason keys; only shown text changed. Likewise the customer's pre-order collection is called "cart" in all copy, while the internal checkout state stays `Basket` and the phone's copy keys keep their names (`basket.*`, `checkout.back_to_basket`).

---

## 7. Assumptions

| # | Assumption | Why we need it | How to validate |
| --- | --- | --- | --- |
| A1 | The cafe has set opening hours that the system knows. They drive ordering hours (proposal, OQ 15), scheduled pickup limits (OQ 9) and the closing sweep. | All three depend on them. | Confirm hours with the owner; Build confirms where hours are configured. |
| A2 | ASAP orders get a ready-by estimate from a simple rule the cafe sets: a fixed preparation time plus extra time for each order already Received or Being made. Until the owner gives figures, the build uses 10 minutes plus 2 minutes per order as placeholder values. The start-by time for scheduled orders uses the fixed part only (pickup time minus 10 minutes), so it doesn't move around. | Running late needs a time to compare against; the customer needs to know roughly when to arrive; the Later today rule needs a stable start-by time. | Ask the owner what time they'd promise; observe real prep times once live. |
| A3 | Order numbers are short whole numbers that restart at 1 each day. | Easy to say and hear at the counter; one cafe, so no clashes within a day. | Check with baristas that "Order 42" plus first name is enough at handover. |
| A4 | Baristas don't need to sign in individually; the tablet acts as "the barista". | Brief says one tablet; no per-barista tracking requested. | Confirm with owner. |
| A5 | *Retired in revision 4.* Replaced by menu availability (section 2.5, confirmed OQ 14). | — | — |
| A6 | The customer can't edit an order after placing it (other than swap or refund for unavailable items, and cancel). | Not requested in the brief; editing would need a new transition and payment change. | Confirm with owner. |
| A7 | Stubbed refunds always succeed instantly; real refund failure handling is deferred until a provider is chosen. | Brief stubs payment. | Revisit when a provider is chosen. |
| A8 | Times are shown in the cafe's local time using the phone's or tablet's 12- or 24-hour preference. | Customer and barista must see the same clock time. | Confirmed by the user (2026-12-07, revision 5): 12-hour times. **Note:** the "device preference" wording is kept, but `en-US` decides in practice: both apps format every time with `en-US` (their default), so the customer and the barista always see the same 12-hour time ("7:30 AM", "2:30 PM"; rule in §3), whatever the device is set to. |
| A9 | One currency, the cafe's local currency, shown as `{amount}` in this contract. | Copy needs a currency format. | Confirmed by the user (2026-12-07): US dollars, for example "$4.60". |
| A10 | Copy uses US English (`en-US`): US spelling ("Canceled", "Canceling", "color"), US words ("cart", not "basket"; "anymore", not "any more"). *Changed in revision 5;* revision 4 said British English ("Cancelled", as in the brief). Data keys and field names keep their existing spelling and are never shown: the status key `cancelled`, the field `cancelledAt`, the internal checkout state `Basket` and the phone copy keys `basket.*`. | LEVEL Brew is in New York; one spelling everywhere. The brief still spells it "Cancelled" (decision 4); for copy, this contract wins. | Confirmed by the user (2026-12-07): "go ahead all apply recommended US changes". |
| A11 | Customers never mark their own order as picked up; only the barista does, at handover. | Keeps Picked up truthful and owned by one side. | Confirm with owner. |
| A12 | A guest can find their open order again on the same phone (for example after closing the browser) without an account. | Status and swap or refund choices are useless if a guest loses the order page; Checking payment also relies on it. | Phone flow designs the mechanism; Build confirms feasibility. |

---

## 8. Open questions

Each open one has a recommended default that applies until answered. Confirmed ones record the user's decision.

1. **Undo for barista mis-taps: allow it, and for how long?**
   *Why it matters:* adds two backwards transitions (Being made → Received, Ready → Being made) and decides when ready confirmed, the Ready push and the in-page Ready alert happen. Without it, a mis-tapped "Mark ready" sends a wrong push and can't be fixed.
   *Recommended:* yes, 10 seconds after Start making and Mark ready. Ready confirmed (push and in-page alert) only when the window ends and the order is still Ready. No undo for Mark picked up (it's terminal).

2. **Swaps: which items can the customer swap to, and what about price differences?**
   *Why it matters:* changes the swap list, whether the difference is refunded or a second payment is needed, and the payment states.
   *Recommended:* any available menu item whose unit price (with options) is the same as or lower than the unit price paid; quantity kept; difference × quantity refunded automatically (payment state Partly refunded). No swaps to more expensive items in v1 (that would need a second payment).

3. **Does marking an item unavailable on an order (B6) also change the menu?**
   *Why it matters:* with menu availability now confirmed (OQ 14), the barista can always use the Menu screen. If B6 also changes the menu, one tap from an order takes the menu item (or option) off for new orders and starts the swap-or-refund flow on every other open order that has it. That saves a step, but it is a bigger effect than the barista may expect from one order. If B6 doesn't change the menu, the next customer can order the same thing until the barista visits the Menu screen.
   *Recommended:* yes. B6 asks whether the whole menu item or one option is out, then works exactly like B8 for that choice. The tablet confirmation names the other affected orders before it applies.

4. **Orders never picked up: when is the closing sweep, and is the customer refunded?** **Confirmed by the user.**
   *Decision:* sweep at closing time; orders still Ready are Canceled with reason Not picked up and **no automatic refund**. Orders still Received or Being made get a full refund. The Not picked up description tells the customer to talk to the cafe at the counter if they need help.

5. **How long is the swap-or-refund choice window, and what happens at the end?**
   *Why it matters:* the barista can't mark the order ready while waiting; too long holds up the counter, too short rushes the customer.
   *Recommended:* 5 minutes, then automatic refund for that item. The customer sees the time left ("Choose within {m} min or we'll refund it.").

6. **Which events send a push notification?**
   *Why it matters:* the brief only requires push for Ready. Too many pushes annoy; too few mean a customer misses something they must act on.
   *Recommended:* push for Ready (on ready confirmed), item unavailable (one per item), choice window ended (refund issued, or the cancellation if it was the last item), Pickup overdue (once), and closing-sweep cancellations. In-app only for Received, Being made, Running late, added time and menu changes.

7. **Web push on a mobile website: is limited reach acceptable?** **Confirmed by the user.**
   *Decision:* accepted for the local build. The live order page, with the in-page Ready alert on ready confirmed, is the reliable channel; push is offered where the phone supports it. Revisit before launch (for example, text messages).

8. **Pausing ordering when the tablet is offline: yes, and after how long?**
   *Why it matters:* without it, customers can pay for orders that no barista can see. It also adds the "paused" outcome to checkout (5.6, R2).
   *Recommended:* yes, after 2 minutes offline; resume automatically once the tablet is back online and has fetched open orders. A checkout that reaches the server during a pause is not charged and returns to the cart.

9. **Scheduled pickup times: what granularity and limits?**
   *Why it matters:* defines valid pickup times on the phone (and R4) and when scheduled orders appear due on the tablet.
   *Recommended:* 15-minute steps, earliest 15 minutes from now, latest 30 minutes before closing (matching the end of ordering hours, OQ 15).

10. **Should the tablet alert the barista when a scheduled order should be started?**
    *Why it matters:* scheduled orders sit in Received for hours; without a nudge they may be started late and become Running late.
    *Recommended:* yes, the Later today rule (2.2): scheduled orders wait in Later today and move into the Received group with a tablet alert at the start-by time (S8). No status change, so no customer effect.

11. **Can a swapped item be marked unavailable again?**
    *Why it matters:* a swapped-in item can run out too. If the barista can't mark it, they're stuck with an item they can't make and no way to tell the customer. Allowing it means the swap-or-refund flow can repeat for one item, with a new choice window each time, and the refund amount must account for any swap price difference already refunded.
    *Recommended:* yes. The same flow repeats in full (new choice window, swap or refund, automatic refund at the end), as in 5.1, whether marked on the order (B6) or the Menu screen (B8). No limit on repeats; the closing sweep is the final backstop.

12. **"Add 5 min": should the barista be able to push back the ready-by time, and by how much per tap?**
    *Why it matters:* without it, a late order stays Running late with no updated time for the customer. The step size decides how precise and how many taps it takes; it also decides whether the customer's ready-by time can change after ordering.
    *Recommended:* yes, available only when the Running late flag applies, 5 minutes per tap, in-app update for the customer (the time-added line) and no push (OQ 6).

13. **Pickup overdue: how long is the pickup grace period, and how many reminders?**
    *Why it matters:* decides when the tablet flags an order as Pickup overdue and when (and how often) the customer is reminded. Too short nags customers on their way; too long leaves drinks going cold with no nudge.
    *Recommended:* 15 minutes after Ready, or after the scheduled pickup time if that is later. The in-app reminder shows while the condition holds; one push only. The flag stays on the tablet until Picked up or Canceled.

14. **Menu availability: can the barista mark menu items and single options unavailable or available at any time?** **Confirmed by the user.**
    *Decision:* yes. The tablet gets a Menu screen where the barista can mark any menu item or a single option (for example oat milk) unavailable or available at any time, with or without an order. Unavailable menu items and options can't be ordered. Open orders that include them go through the swap-or-refund flow. Making something available again doesn't change open orders. Written up in section 2.5 (B8, B9); replaces assumption A5.

15. **Opening hours: when can customers order ahead, and what do they see outside those times?** (proposal)
    *Why it matters:* without a rule, customers can order when nobody will make the order, or schedule a pickup after closing. It sets when "Pay and place order" can be used, the closed message, refusal R1, and the latest pickup time.
    *Recommended:* ordering ahead is open during opening hours. The last order, ASAP or scheduled, can be placed up to 30 minutes before closing. Outside those times the phone shows the menu with "We're closed. Ordering ahead opens at {time}." and "Pay and place order" can't be used ({time} is the next opening time). The tablet shows its normal empty state. Needs the actual hours from the owner (A1).

---

## 9. Notes for other specialists

- **Build (`packages/orders/`, `apps/server/`):**
  - **Data:** statuses, checkout states, flags (worked out from conditions, ground rule 8), item states, cancellation reasons (with both audience labels), payment states, `startBy`, and menu availability for menu items and options, all with the suggested keys.
  - **Rules:** enforce the transitions and owners in section 2.2 on the server only, with version numbers for first-request-wins. No client-side queuing of order actions.
  - **Checkout:** checks R1 to R4 before taking payment. Checkout key rules in 5.7: the same key for repeats and Checking payment, a new key for Try again and after a refusal. The payment stub must be able to simulate failure.
  - **Events and timers:** a ready confirmed event 10 s after Mark ready, only if the order is still Ready, which drives the push and the phone's in-page Ready alert. The pause after 2 minutes offline and resume on reconnect. Ordering hours (OQ 15). The closing sweep. The start-by move for Later today.
  - **Menu and swaps:** B8 applies to every matching item in open Received or Being made orders; B9 changes nothing on open orders. Swap price compared per unit, quantity kept, earlier price differences taken into account.
  - **Tablet-only data:** "Got it" acknowledgements stored per order.
- **Design Systems / UI:** one shared order-status component shows the five labels, the flag list (Swap or refund needed once per order), the time-added line, the cancellation reason label for the audience, and the customer description. It must not rely on color alone. Labels and descriptions in section 6 are fixed text.
- **Phone and tablet flows:** update to revision 4. Points that land on both apps:
  - time-added line (5.3);
  - per-item notices with time left (5.1);
  - ready confirmed (B3, S10);
  - refusal outcomes R1 to R4 (5.6);
  - last-item Canceled view (5.1);
  - system-cancellation conflict messages (5.8);
  - first-load offline wording (5.5);
  - Menu screen and menu effects (2.5);
  - Later today (2.2);
  - closing-sweep treatment (5.4).
- **QA:** use sections 4 and 5 as the cross-device sync checklist at checkpoints 2, 4 and 6: for every row, perform the action on one device and check the other. B8 and B9 also need checking against the phone's menu and cart.
- **Translation:** all text in section 6 and the quoted messages in sections 4 and 5, plus the `{first name}`, `{item}`, `{old item}`, `{new item}`, `{menu item}`, `{option}`, `{amount}`, `{time}`, `{n}`, `{m}`, `{status}`, `{customer reason label}` placeholders.
