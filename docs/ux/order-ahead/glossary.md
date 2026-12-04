# Order-ahead glossary

Shared by the customer phone app (`order-ahead-phone`) and the counter tablet app (`order-ahead-tablet`). One name per thing. Use these words exactly, in copy, in docs, and (via the suggested keys) in code. If a new term is needed, add it here first through the Chief of Staff; neither stream adds terms alone.

Source of truth for how these terms behave: [order-contract.md](./order-contract.md). "OQ n" refers to the contract's open questions (section 8).

Items marked **(proposal)** come from the order contract's proposals and stay provisional until the related open question is answered.

**Audience labels:** a few things have one label for the customer and one for the barista (for example the reason for a customer's own cancellation). They are still one thing: both labels are listed in the same row, and nothing else may use either label.

## People and places

| Term | Definition | Words to avoid |
| --- | --- | --- |
| **customer** | The person who places and picks up an order on their phone. May be a guest or have an account. | user, client, guest (as the general word), patron, buyer |
| **guest** | A customer who orders without an account, giving only a first name. Only used where the difference from an account matters. | anonymous user, visitor |
| **account** | Optional sign-in a customer can use instead of ordering as a guest. | profile (for the sign-in itself), membership |
| **first name** | The name the customer gives (or that comes from their account). Shown on both apps and used at the counter to hand over the order. | username, display name, nickname |
| **barista** | Cafe staff using the counter tablet to work orders. | staff, employee, server, operator, admin |
| **counter tablet** | The single landscape tablet at the counter running the barista app. In barista-facing copy, "tablet" is fine. | POS, terminal, iPad, kiosk, device (in copy) |
| **phone** | The customer's own device running the customer app (a mobile website). | handset, mobile (as a noun) |
| **counter** | The place in the cafe where customers pick up orders. | pickup point, collection point, bar, pass |

## Orders and what's in them

| Term | Definition | Words to avoid |
| --- | --- | --- |
| **order** | Everything a customer pays for in one go, to pick up at one time. Exists only once payment succeeds. | ticket, check, receipt, basket (after payment), transaction |
| **basket** | What the customer is building before they pay. Not an order yet; the barista never sees it. Button to return to it from a failed payment: "Back to basket". | cart, bag, draft order |
| **order number** | Short number shown to both sides to identify an order at the counter, e.g. "Order 42". Restarts at 1 each day. The only order identifier people ever see. | order ID (in copy), reference, ref, code, ticket number |
| **order ID** (internal) | Unique identifier the system gives every order. Used in data, code and docs only; never shown to customers or baristas. Different from the order number. | order number (for this), reference |
| **menu item** | Something on the menu, e.g. "Latte". | product, SKU, drink (as the general word) |
| **item** | One line in an order: a menu item, its options and a quantity, e.g. "2 x Latte, oat milk, large". | line, line item, product, order item (in copy) |
| **option** | A choice that changes an item, e.g. size, milk, extra shot. | modifier, add-on, customisation, extra (as the general word), variant |
| **quantity** | How many of an item, shown as "2 x". | qty (in copy), count, amount |

## Item states

Every item in an order has one item state. Labels are identical on both apps.

| Term (label) | Suggested code key | Definition | Words to avoid |
| --- | --- | --- | --- |
| Normal (no label) | `normal` | The item is to be made as ordered. Nothing extra is shown. | OK, Active, Confirmed |
| **Unavailable** | `unavailable` | A barista has marked this item unavailable and the customer hasn't yet chosen a swap or refund for it. | Out of stock, Sold out, 86'd, Missing, Removed |
| **Swapped** | `swapped` | The customer replaced the original item with another. A swapped item can be marked unavailable again (proposal, OQ 11). See "Swapped from" below. | Substituted, Replaced, Changed, Edited |
| **Item refunded** | `item_refunded` | The customer (or the system, when the choice window ends) chose a refund for this item; it won't be made. Final for the item. Always written "Item refunded", never just "Refunded", so it can't be confused with the payment state **Refunded**. | Refunded (alone, for an item), Removed, Cancelled (for an item), Deleted |

**"Swapped from {old item}"** is a history line, not an item state. Rule, the same on the phone and the tablet: once an item has been swapped, "Swapped from {old item}" shows under it for the rest of the order's life, whatever its item state later becomes (Swapped, Unavailable or Item refunded). {old item} is always the item the customer originally ordered, so the line never chains after several swaps. Words to avoid: "Replaced", "Was", "Originally".

## Time

| Term | Definition | Words to avoid |
| --- | --- | --- |
| **pickup time** | When the customer wants to pick up: either **ASAP** or a **scheduled** time later the same day. ("pickup" is the noun; "pick up" is the verb.) | collection time, pick-up time, slot (in copy), ETA |
| **ASAP** | Pickup time meaning "as soon as it's ready". Shown as "ASAP". | now, immediately, express |
| **scheduled** | Pickup time set to a specific time later the same day, e.g. "Pickup at 14:30". | pre-order, future order, timed order, booked |
| **ready-by time** | The time the order should be Ready by. For ASAP orders it is the estimated time ("Ready around 10:25"); for scheduled orders it is the pickup time. Used to decide whether an order is Running late. Can move later with Add 5 min (proposal, OQ 12). | due time (in copy), deadline, ETA, target |
| **pickup grace period** (proposal) | How long an order can wait at the counter before it shows **Pickup overdue**: 15 minutes, counted from the Ready time, or from the scheduled pickup time if that is later (OQ 13). Internal term; never shown. | grace time, timeout, hold time |
| **choice window** (proposal) | The time the customer has to choose a swap or refund for an unavailable item: 5 minutes (OQ 5). A new one starts each time an item is marked unavailable. When it ends, the item is refunded. Internal term, not used in copy; the tablet shows the time left as "{m} min left". | deadline, timeout (in copy) |

### Timestamps

Timestamps record when something happened. They are shown next to the status, never instead of it, and are **not statuses**.

| Label | Suggested field | Note |
| --- | --- | --- |
| Placed {time} | `placedAt` | When payment succeeded and the order was created. |
| Started {time} | `startedAt` | When the barista tapped Start making. **A timestamp, not a status**: the status is **Being made**. Never use "Started" as a status label. Tablet only. |
| Ready {time} | `readyAt` | When the barista tapped Mark ready. Always followed by a time, so it can't be mistaken for the status label **Ready**. |
| Picked up {time} | `pickedUpAt` | When the barista tapped Mark picked up. |
| Cancelled {time} | `cancelledAt` | When the order became Cancelled. |
| Last updated {time} | (client-side) | See **last updated** under Connection. |

## Statuses

Every order has exactly one status. Labels are identical on both apps.

| Term (label) | Suggested code key | Definition | Words to avoid |
| --- | --- | --- | --- |
| **Received** | `received` | Paid and sent to the counter; making has not started. The only status in which the customer can cancel. | New, Pending, Placed, Submitted, Queued, Accepted, Confirmed, Open |
| **Being made** | `being_made` | A barista has started making the order. | In progress, Preparing, Processing, Brewing, Started, Working |
| **Ready** | `ready` | Everything is made and waiting at the counter. | Done, Complete, Ready for collection, Waiting |
| **Picked up** | `picked_up` | The customer has taken the order. Final. | Collected, Completed, Fulfilled, Delivered, Closed, Done |
| **Cancelled** | `cancelled` | The order will not be made or picked up. Always has a cancellation reason. Final. | Rejected, Declined, Voided, Refunded (as a status), Deleted, Canceled (US spelling; see Assumption A10 in the contract) |

## Checkout states (internal; not statuses, not orders)

| Term | Suggested code key | Definition | Words to avoid |
| --- | --- | --- | --- |
| **Basket** | `basket` | The customer is building their basket and hasn't paid. See **basket** under Orders. | Cart, Draft |
| **Paying** | `paying` | The customer has tapped "Pay and place order" and the payment is being taken. | Processing, Submitting, Pending |
| **Checking payment** | `checking_payment` | The result of a payment didn't arrive (connection lost or app reopened). The phone shows "Checking your payment…" and asks the server again with the same checkout attempt. Ends in Received, **Payment failed** (payment was tried and declined), or **Basket** (request never arrived: "We couldn't send your order because the connection dropped. You haven't been charged. Your basket is saved. Please try again."; or it arrived during an ordering pause: the paused message). | Verifying, Syncing, Pending |
| **Payment failed** | `payment_failed` | The payment was tried and didn't go through. No order exists and the customer was not charged. One message wherever it applies: "Your payment didn't go through. You haven't been charged. Check your details and try again." Not used when the request never reached the server (that returns to **Basket** with the connection message above). | Declined (in copy), Error, Rejected |

## Flags (shown alongside a status, never instead of it)

Flags are conditions: the server works them out from the order's current data, and a flag shows whenever its condition is true.

| Term (label) | Suggested code key | Definition (condition) | Words to avoid |
| --- | --- | --- | --- |
| **Swap or refund needed** | `swap_or_refund_needed` | Status is Received or Being made, and at least one item is **Unavailable**. | On hold, Blocked, Action required, Awaiting customer, Issue |
| **Running late** | `running_late` | Status is Received or Being made, and the ready-by time has passed. | Delayed, Overdue (for this case), Behind |
| **Pickup overdue** (proposal) | `pickup_overdue` | Status is Ready, and the **pickup grace period** has passed (OQ 13). Barista-facing only; the customer gets one reminder instead of a label. | Abandoned, No-show, Uncollected, Forgotten |

## Actions and events

| Term | Definition | Words to avoid |
| --- | --- | --- |
| **place order** | The customer's final step: pay and send the order. Button: "Pay and place order". | submit, checkout (as the button), confirm, send |
| **start making** | Barista moves an order from Received to Being made. Button: "Start making". | accept, begin, claim, pick (an order) |
| **mark ready** | Barista moves an order from Being made to Ready. Button: "Mark ready". | complete, finish, done |
| **mark picked up** | Barista moves an order from Ready to Picked up. Button: "Mark picked up". | complete, close, hand off, fulfil, collect |
| **unavailable** | Describes an item (or menu item) the cafe can't make right now. A barista can **mark an item unavailable** in a Received or Being made order, including a swapped item (proposal, OQ 11). Button: "Mark unavailable". Use only for items, never for buttons or actions that can't be used (say "can't be used" or "blocked" instead). | out of stock, sold out, 86'd, missing |
| **swap** | The customer replaces an unavailable item with a different available item (or the same menu item with different options). Noun and verb. Buttons: "Choose a swap", "Swap for {menu item}". | substitute, substitution, replacement, exchange, alternative |
| **refund** | Money returned to the customer. For one item it is an **item refund** (button: "Refund this item"); a swap to a cheaper item refunds the **price difference**; a cancellation refunds the whole order. Noun and verb. Never a status. | credit, reimbursement, money back (in headings; fine in body copy), return, part refund |
| **price difference** | When a customer swaps to a cheaper item, the difference between what they paid and the new item's price. Refunded automatically (proposal, OQ 2). | change, balance, credit |
| **cancel order** | The **customer's** action to end their order before it is made. Allowed only while the order is Received. Buttons: "Cancel order" (confirm), "Keep order" (back out). The system can also move an order to Cancelled (all items refunded, or the closing sweep); that is not called "cancel order", and the cancellation reason says what happened. Baristas can never cancel an order. | delete, remove, void, withdraw, reject |
| **cancellation reason** | Why an order is Cancelled. Each reason has a customer label and a barista label; only the `customer` reason has different labels ("Cancelled by you" / "Cancelled by customer"). The other three reasons use the same label on both apps. See the table below. | cause, code |
| **acknowledge** | Barista confirms they've seen a change made by the customer or the system (a cancellation, swap or item refund). Button: "Got it". Local to the tablet; doesn't change the order. | dismiss, clear, OK |
| **closing sweep** (proposal) | At closing time, the system cancels every order not yet Picked up or Cancelled, with a cancellation reason (OQ 4). Internal term; never shown. | end-of-day cleanup, end-of-day handling, auto-cancel (in copy) |
| **add time** (proposal) | Barista pushes back the ready-by time of a Running late order by 5 minutes per tap (OQ 12). Button: "Add 5 min". | delay, snooze, extend |
| **undo** (proposal) | Barista reverses their own Start making or Mark ready within 10 seconds (OQ 1). Button: "Undo". | revert, go back, cancel (never use "cancel" for this) |
| **ordering paused** (proposal) | New orders can't be placed because the counter tablet has been offline for more than 2 minutes (OQ 8). Existing orders are unaffected. Customer copy: "Ordering ahead is paused right now." | closed, unavailable, down, outage |
| **ordering resumes** (proposal) | Ordering is possible again after a pause. Customer copy: "Ordering ahead is back on. You can place your order now." | reopened, restored, back up |

### Cancellation reasons

| Reason | Suggested key | Customer label | Barista label |
| --- | --- | --- | --- |
| Customer cancelled | `customer` | Cancelled by you | Cancelled by customer |
| All items unavailable | `all_items_unavailable` | All items unavailable | All items unavailable |
| Not made before closing (proposal) | `not_made_before_closing` | Not made before closing | Not made before closing |
| Not picked up (proposal) | `not_picked_up` | Not picked up | Not picked up |

"Cancelled by you" and "Cancelled by customer" are the two audience labels of one reason (`customer`). Use "Cancelled by you" only on the phone and "Cancelled by customer" only on the tablet.

## Payment

| Term (label) | Suggested code key | Definition | Words to avoid |
| --- | --- | --- | --- |
| **payment** | (none) | The customer paying in the app when they place an order. Stubbed for now (a pretend "paid" step). | charge, transaction (in copy), billing |
| **Paid** | `paid` | Payment state: the full amount was paid and nothing has been refunded. | Charged, Settled, Captured, Complete |
| **Partly refunded** | `partly_refunded` | Payment state: some money has been returned but the order still stands. Covers one or more item refunds, a refunded swap price difference, or both. | Partially refunded, Part refund |
| **Refunded** | `refunded` | Payment state: the whole amount was returned (the order is Cancelled). Only for the order's payment; for a single item use **Item refunded**. | Reversed, Voided, Credited |
| **Refund in progress** | `refund_in_progress` | Payment state: a refund has been asked for but not confirmed. The stub confirms instantly, so this is rarely seen until a real provider is added. | Pending, Processing |
| **Total refunded** | `totalRefunded` | The amount line "Total refunded {amount}": the sum of all money returned on the order. Not a payment state. | Refunded {amount} (as the total line), Refund total |

## Connection

| Term | Definition | Words to avoid |
| --- | --- | --- |
| **offline** | The app can't reach the order server. What's on screen may be out of date and order actions can't be used. | disconnected, no signal, down, error |
| **reconnecting** | The app is trying to reach the order server again. | syncing, retrying, loading (for this case) |
| **last updated** | The time the app last heard from the order server, shown while offline. | last synced, refreshed at |
