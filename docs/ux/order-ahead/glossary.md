# Order-ahead glossary

Shared by the customer phone app (`order-ahead-phone`) and the counter tablet app (`order-ahead-tablet`). One name per thing. Use these words exactly, in copy, in docs, and (via the suggested keys) in code. If a new term is needed, add it here first through the Chief of Staff; neither stream adds terms alone.

Source of truth for how these terms behave: [order-contract.md](./order-contract.md) (revision 5, plus its Phase 5 clarification of 2026-12-07 in §5.6). "OQ n" refers to the contract's open questions (section 8).

**Changes:**

- **2026-12-12 (rebrand):** added **LEVEL Brew**, the product and cafe name (was "Kirk's Cafe"). Name only: no other term, definition or locked wording changed. Details in [rename-to-level-brew.md](./rename-to-level-brew.md).
- **2026-12-10 (barista passcode):** added **passcode** and **signed out** (tablet only; see "Counter tablet access" below). Additive only: no existing term, definition or locked wording changed, and the order contract is not changed.
- **2026-12-07 (Phase 5 clarification):** **refused before payment** and **checkout attempt** now also cover the server's `invalid` refusal, a cart that no longer matches the menu (contract §5.6, Phase 5 clarification; phone flow 2026-12-07c, P3-11 and P3-11a). Definitions widened only: no term added, renamed or removed, and no locked wording changed.

Items marked **(proposal)** come from the order contract's proposals and stay provisional until the related open question is answered. Items marked **(confirmed)** come from open questions the user has answered.

**Audience labels:** a few things have one label for the customer and one for the barista (for example the reason for a customer's own cancellation). They are still one thing: both labels are listed in the same row, and nothing else may use either label.

**Language and format (contract revision 5, 2026-12-07):** LEVEL Brew is in New York, so all copy is US English (`en-US`): US spelling ("Canceled", "color"), US words ("cart", "anymore"), money as "$4.60" and clock times as "7:30 AM" or "2:30 PM" (12-hour, a space and capital AM or PM, no leading zero). Data keys and field names don't change with the spelling (for example the status key `cancelled` and the copy keys `basket.*`); they are never shown.

## People and places

| Term | Definition | Words to avoid |
| --- | --- | --- |
| **LEVEL Brew** | The name of the cafe and of both apps. Always written "LEVEL Brew": LEVEL in capitals, "Brew" in title case, no apostrophe, no "Cafe" after it. In copy, "the cafe" (lowercase) still means the place; "LEVEL Brew" is the name. The tablet's page title adds "counter" ("LEVEL Brew counter"), which is a title, not a second name. | Kirk's, Kirk's Cafe, Level Brew, LEVEL BREW, Level, LEVEL Brew Cafe |
| **customer** | The person who places and picks up an order on their phone. May be a guest or have an account. | user, client, guest (as the general word), patron, buyer |
| **guest** | A customer who orders without an account, giving only a first name. Only used where the difference from an account matters. | anonymous user, visitor |
| **account** | Optional sign-in a customer can use instead of ordering as a guest. | profile (for the sign-in itself), membership |
| **first name** | The name the customer gives (or that comes from their account). Shown on both apps and used at the counter to hand over the order. Required, up to 20 characters. | username, display name, nickname |
| **barista** | Cafe staff using the counter tablet to work orders. | staff, employee, server, operator, admin |
| **counter tablet** | The single landscape tablet at the counter running the barista app. In barista-facing copy, "tablet" is fine. | POS, terminal, iPad, kiosk, device (in copy) |
| **phone** | The customer's own device running the customer app (a mobile website). | handset, mobile (as a noun) |
| **counter** | The place in the cafe where customers pick up orders. | pickup point, collection point, bar, pass |

## Counter tablet access

Added 2026-12-10 for the barista passcode (tablet only; the customer phone never shows either term). Details: `docs/ux/order-ahead-tablet/passcode.md`.

| Term | Definition | Words to avoid |
| --- | --- | --- |
| **passcode** (tablet only) | The cafe's one numeric code (6 to 8 digits) that the barista enters on the counter tablet. Customers never see or need it. | PIN, password, code, key, login |
| **signed out** (tablet only) | The state where the tablet's stored permission no longer works, so it asks for the passcode again. Wording used in the message "You've been signed out." No buttons or labels say "sign in" or "log in"; the button stays "Show orders". | logged out, locked, kicked out, session expired |

"Device token" and "lockout" are internal words: never in barista copy.

## Screens and groups

| Term | Definition | Words to avoid |
| --- | --- | --- |
| **menu** | Everything the cafe offers to order ahead: its menu items and their options. On the phone, the list the customer orders from. Unavailable menu items show as unavailable there and can't be added; unavailable options are shown labelled "Unavailable" and can't be chosen. | catalog, store, shop, products |
| **Menu screen** (confirmed) | The tablet screen where the barista can mark any menu item or single option unavailable, or make it available again, at any time, with or without an order (OQ 14). Heading: "Menu". | stock screen, inventory, availability settings, 86 board |
| **order page** | The phone screen that shows one order live: status, items, times and actions. In copy, its heading is "Order {n}". The dependable channel for order updates (confirmed, OQ 7). | order screen, tracking page, status page, receipt |
| **Later today** | (1) On the phone: the choice for a **scheduled** pickup time ("ASAP" or "Later today"). (2) On the tablet: the group of scheduled orders whose **start-by time** hasn't arrived. In both places it means a scheduled order for later the same day. In the tablet group these orders are still status **Received**; the group is not a status. | Upcoming, Future, Scheduled (as the label), Pre-orders, Queue |
| **Finished today** | The tablet's view-only list of today's Picked up and Canceled orders (cancellations after "Got it", and closing-sweep cancellations straight away). | History, Done, Completed, Archive, Past orders |

## Orders and what's in them

| Term | Definition | Words to avoid |
| --- | --- | --- |
| **order** | Everything a customer pays for in one go, to pick up at one time. Exists only once payment succeeds. | ticket, check, receipt, cart (after payment), transaction |
| **cart** | What the customer is building before they pay. Not an order yet; the barista never sees it. Button to return to it from a failed payment: "Back to cart". A cart item that uses an unavailable menu item or option shows "Unavailable" and must be removed or changed before paying. The copy keys keep their old names (`basket.*`, `menu.basket_button`, `checkout.back_to_basket` and so on), and so does the internal checkout state **Basket**; only the shown text says "cart" (contract revision 5). | basket (British; in copy), bag, draft order |
| **order number** | Short number shown to both sides to identify an order at the counter, e.g. "Order 42". Restarts at 1 each day. The only order identifier people ever see. | order ID (in copy), reference, ref, code, ticket number |
| **order ID** (internal) | Unique identifier the system gives every order. Used in data, code and docs only; never shown to customers or baristas. Different from the order number. | order number (for this), reference |
| **menu item** | Something on the menu, e.g. "Latte". | product, SKU, drink (as the general word) |
| **item** | One line in an order: a menu item, its options and a quantity, e.g. "2 x Latte, oat milk, large". | line, line item, product, order item (in copy) |
| **option** | A choice that changes an item, e.g. size, milk, extra shot. A single option (e.g. "Oat milk") can be marked unavailable on its own (confirmed, OQ 14). | modifier, add-on, customization, extra (as the general word), variant |
| **quantity** | How many of an item, shown as "2 x". 1 to 10 per item. A swap keeps the quantity. | qty (in copy), count, amount |

## Item states

Every item in an order has one item state. Labels are identical on both apps.

| Term (label) | Suggested code key | Definition | Words to avoid |
| --- | --- | --- | --- |
| Normal (no label) | `normal` | The item is to be made as ordered. Nothing extra is shown. | OK, Active, Confirmed |
| **Unavailable** | `unavailable` | The item, or an option on it, can't be made, and the customer hasn't yet chosen a swap or refund for it. Set when the barista marks it unavailable on the order, or marks its menu item or option unavailable on the Menu screen. Making the menu item or option available again doesn't change it. | Out of stock, Sold out, 86'd, Missing, Removed |
| **Swapped** | `swapped` | The customer replaced the original item with another, keeping the quantity. A swapped item can be marked unavailable again (proposal, OQ 11). See "Swapped from" below. | Substituted, Replaced, Changed, Edited |
| **Item refunded** | `item_refunded` | The customer (or the system, when the choice window ends) chose a refund for this item; it won't be made. Final for the item. Always written "Item refunded", never just "Refunded", so it can't be confused with the payment state **Refunded**. | Refunded (alone, for an item), Removed, Canceled (for an item), Deleted |

**"Swapped from {old item}"** is a history line, not an item state. Rule, the same on the phone and the tablet: once an item has been swapped, "Swapped from {old item}" shows under it for the rest of the order's life, whatever its item state later becomes (Swapped, Unavailable or Item refunded). {old item} is always the item the customer originally ordered, so the line never chains after several swaps. Words to avoid: "Replaced", "Was", "Originally".

## Time

| Term | Definition | Words to avoid |
| --- | --- | --- |
| **pickup time** | When the customer wants to pick up: either **ASAP** or a **scheduled** time later the same day. ("pickup" is the noun; "pick up" is the verb.) | collection time, pick-up time, slot (in copy), ETA |
| **ASAP** | Pickup time meaning "as soon as it's ready". Shown as "ASAP". | now, immediately, express |
| **scheduled** | Pickup time set to a specific time later the same day, e.g. "Pickup at 2:30 PM". Chosen on the phone with "Later today". "Pickup at {time}" always stays on a scheduled order, even after Add 5 min. | pre-order, future order, timed order, booked |
| **ready-by time** | The time the order should be Ready by. For ASAP orders it is the estimated time ("Ready around 10:25 AM"); for scheduled orders it is the pickup time. Used to decide whether an order is Running late. Can move later with Add 5 min (proposal, OQ 12). | due time (in copy), deadline, ETA, target |
| **time-added line** | The line both apps show after Add 5 min, while the new ready-by time is in the future: "Now ready around {time}." No "Running late." in front. Not a flag. On ASAP orders it replaces "Ready around {time}", so there is only one ready-by line. On scheduled orders it is shown in addition to "Pickup at {time}". | Delay notice, New ETA, Updated time |
| **start-by time** | For a scheduled order, when the barista should start making it: the pickup time minus the fixed preparation time (contract A2). Tablet only, shown as "Start by {time}". At this time the order moves from Later today into the Received group; its status doesn't change. | due time, prep time, begin time |
| **ordering hours** (proposal) | When customers can place orders ahead: from opening time until 30 minutes before closing (OQ 15). Outside them the phone shows "We're closed. Ordering ahead opens at {time}." and "Pay and place order" can't be used. Different from **ordering paused**. | opening hours (for this), service hours, trading hours |
| **pickup grace period** (proposal) | How long an order can wait at the counter before it shows **Pickup overdue**: 15 minutes, counted from the Ready time, or from the scheduled pickup time if that is later (OQ 13). Internal term; never shown. | grace time, timeout, hold time |
| **choice window** (proposal) | The time the customer has to choose a swap or refund for an unavailable item: 5 minutes (OQ 5). A new one starts each time an item is marked unavailable. When it ends, the item is refunded. Internal term; never use "choice window" in copy. The time left is shown as "Choose within {m} min or we'll refund it." on the phone (per item) and "{m} min left" on the tablet (the window ending soonest). {m} is whole minutes, rounded up, never 0. | deadline, timeout (in copy) |

**How times are written (`{time}`, contract §3, revision 5):** every clock time on both apps, in copy and examples, is 12-hour `en-US` in the cafe's time zone: "7:30 AM", "12:15 PM", "2:30 PM". Hour without a leading zero, always two-digit minutes (so "7:00 AM", never "7 AM"), then a space and capital "AM" or "PM", no periods. Never the 24-hour clock, and never "am", "a.m." or "pm".

### Timestamps

Timestamps record when something happened. They are shown next to the status, never instead of it, and are **not statuses**.

| Label | Suggested field | Note |
| --- | --- | --- |
| Placed {time} | `placedAt` | When payment succeeded and the order was created. |
| Started {time} | `startedAt` | When the barista tapped Start making. **A timestamp, not a status**: the status is **Being made**. Never use "Started" as a status label. Tablet only. |
| Ready {time} | `readyAt` | When the barista tapped Mark ready. Always followed by a time, so it can't be mistaken for the status label **Ready**. |
| Picked up {time} | `pickedUpAt` | When the barista tapped Mark picked up. |
| Canceled {time} | `cancelledAt` | When the order became Canceled. |
| Last updated {time} | (client-side) | See **last updated** under Connection. |

## Statuses

Every order has exactly one status. Labels are identical on both apps.

| Term (label) | Suggested code key | Definition | Words to avoid |
| --- | --- | --- | --- |
| **Received** | `received` | Paid and sent to the counter; making has not started. The only status in which the customer can cancel. Scheduled orders stay Received while they wait in Later today. | New, Pending, Placed, Submitted, Queued, Accepted, Confirmed, Open |
| **Being made** | `being_made` | A barista has started making the order. | In progress, Preparing, Processing, Brewing, Started, Working |
| **Ready** | `ready` | Everything is made and waiting at the counter. | Done, Complete, Ready for collection, Waiting |
| **Picked up** | `picked_up` | The customer has taken the order. Final. | Collected, Completed, Fulfilled, Delivered, Closed, Done |
| **Canceled** | `cancelled` | The order will not be made or picked up. Always has a cancellation reason. Final. The label is spelled "Canceled" (US English, contract revision 5); the data key stays `cancelled`, and so do field names such as `cancelledAt`. Keys are never shown. | Rejected, Declined, Voided, Refunded (as a status), Deleted, Cancelled (British spelling, in copy; see Assumption A10 in the contract) |

## Checkout states (internal; not statuses, not orders)

| Term | Suggested code key | Definition | Words to avoid |
| --- | --- | --- | --- |
| **Basket** | `basket` | The customer is building their cart, choosing a pickup time, or about to pay, and hasn't paid. See **cart** under Orders. Internal name only: it stays "Basket" in data, code and docs, and customers never see it; in copy the thing is always the **cart**. | Draft |
| **Paying** | `paying` | The customer has tapped "Pay and place order" and the payment is being taken. | Processing, Submitting, Pending |
| **Checking payment** | `checking_payment` | The result of a payment didn't arrive (connection lost or app reopened). The phone shows "Checking your payment…" and asks the server again with the same checkout attempt. Ends in Received; **Payment failed** (payment was tried and declined); **Basket** because the request never arrived ("We couldn't send your order because the connection dropped. You haven't been charged. Your cart is saved. Please try again."); or **Basket** because it was **refused before payment**. | Verifying, Syncing, Pending |
| **Payment failed** | `payment_failed` | The payment was tried and didn't go through. No order exists and the customer was not charged. One message wherever it applies: "Your payment didn't go through. You haven't been charged. Check your details and try again." "Try again" starts a new checkout attempt. Not used when the request never reached the server or was refused before payment. | Declined (in copy), Error, Rejected |
| **refused before payment** | (outcome, not a state) | The server turned a checkout down before taking any payment: outside ordering hours, ordering paused, an item or option unavailable, or the pickup time no longer valid (contract 5.6, R1 to R4). It also covers the server-only guard G1 (quantity or first name outside its limit), which returns the customer to Check and pay, and a cart that no longer matches the menu (refusal `invalid`, contract 5.6, Phase 5 clarification), which returns the customer to the cart (phone flow P3-11, P3-11a). The customer isn't charged, and goes back to the cart, the pickup-time step or Check and pay with a matching message. | Declined, Rejected, Failed (for this), Error |

## Flags (shown alongside a status, never instead of it)

Flags are conditions: the server works them out from the order's current data, and a flag shows whenever its condition is true.

| Term (label) | Suggested code key | Definition (condition) | Words to avoid |
| --- | --- | --- | --- |
| **Swap or refund needed** | `swap_or_refund_needed` | Status is Received or Being made, and at least one item is **Unavailable**. The label shows once per order; the phone adds one notice per Unavailable item. | On hold, Blocked, Action required, Awaiting customer, Issue |
| **Running late** | `running_late` | Status is Received or Being made, and the ready-by time (including any moved by Add 5 min) has passed. | Delayed, Overdue (for this case), Behind |
| **Pickup overdue** (proposal) | `pickup_overdue` | Status is Ready, and the **pickup grace period** has passed (OQ 13). The label is on the tablet only. The customer's order page shows "Your order is waiting at the counter." while the condition holds, and they get one push. | Abandoned, No-show, Uncollected, Forgotten |

## Actions and events

| Term | Definition | Words to avoid |
| --- | --- | --- |
| **place order** | The customer's final step: pay and send the order. Button: "Pay and place order". | submit, checkout (as the button), confirm, send |
| **start making** | Barista moves an order from Received to Being made. Button: "Start making". | accept, begin, claim, pick (an order) |
| **mark ready** | Barista moves an order from Being made to Ready. Button: "Mark ready". | complete, finish, done |
| **ready confirmed** (internal) | Server event 10 seconds after Mark ready, sent only if the order is still Ready (the Undo window has ended without Undo or Mark picked up). Only this event triggers the Ready push and the phone's in-page Ready alert (OQ 1). Never shown as text. | ready sent, ready final, ready committed |
| **mark picked up** | Barista moves an order from Ready to Picked up. Button: "Mark picked up". | complete, close, hand off, fulfill, collect |
| **unavailable** | Describes a menu item, option or item the cafe can't make right now. The barista can **mark unavailable** an item on a Received or Being made order (including a swapped item, proposal OQ 11), or a menu item or single option on the Menu screen (confirmed, OQ 14). Button: "Mark unavailable". Use only for these things, never for buttons or actions that can't be used (say "can't be used" or "blocked" instead). | out of stock, sold out, 86'd, missing |
| **make available** (confirmed) | Barista turns an unavailable menu item or option back on, on the Menu screen (OQ 14). New orders can include it again; open orders don't change. Button: "Make available". | restock, enable, turn on, un-86 |
| **swap** | The customer replaces an unavailable item with a different available item (or the same menu item with different options), keeping the quantity. Noun and verb. Buttons: "Choose a swap", "Swap for {menu item}". | substitute, substitution, replacement, exchange, alternative |
| **refund** | Money returned to the customer. For one item it is an **item refund** (button: "Refund this item"); a swap to a cheaper item refunds the **price difference**; a cancellation refunds the whole order. Noun and verb. Never a status. | credit, reimbursement, money back (in headings; fine in body copy), return, part refund |
| **price difference** | When a customer swaps to a cheaper item: (unit price paid − new unit price) × quantity. Compared per unit, with options. Refunded automatically (proposal, OQ 2). | change, balance, credit |
| **cancel order** | The **customer's** action to end their order before it is made. Allowed only while the order is Received. Buttons: "Cancel order" (confirm), "Keep order" (back out). The system can also move an order to Canceled (all items refunded, or the closing sweep); that is not called "cancel order", and the cancellation reason says what happened. Baristas can never cancel an order. | delete, remove, void, withdraw, reject |
| **cancellation reason** | Why an order is Canceled. Each reason has a customer label and a barista label; only the `customer` reason has different labels ("Canceled by you" / "Canceled by customer"). The other three reasons use the same label on both apps. See the table below. | cause, code |
| **acknowledge** | Barista confirms they've seen a change made by the customer or the system (a cancellation, swap or item refund). Button: "Got it". Stored on the server per order, so a tablet reload neither loses nor re-shows it. It doesn't change the order and the customer never sees it. Not used for closing-sweep cancellations. Can't be used while the tablet is offline; the change stays marked until it reconnects. | dismiss, clear, OK |
| **closing sweep** (confirmed) | At closing time, the system cancels every order not yet Picked up or Canceled, with a cancellation reason (OQ 4). Swept orders go straight to Finished today, with no tablet alert and no "Got it". Internal term; never shown. | end-of-day cleanup, end-of-day handling, auto-cancel (in copy) |
| **add time** (proposal) | Barista pushes back the ready-by time of a Running late order by 5 minutes per tap (OQ 12). Button: "Add 5 min". Both apps then show the **time-added line**. | delay, snooze, extend |
| **undo** (proposal) | Barista reverses their own Start making or Mark ready within 10 seconds (OQ 1). Button: "Undo". | revert, go back, cancel (never use "cancel" for this) |
| **ordering paused** (proposal) | New orders can't be placed because the counter tablet has been offline for more than 2 minutes (OQ 8). Existing orders are unaffected. Customer copy: "Ordering ahead is paused right now." Tablet copy while offline: "Customers can't order ahead until the tablet is back online." Different from being outside **ordering hours**. | closed, unavailable, down, outage |
| **ordering resumes** (proposal) | Ordering is possible again after a pause. Customer copy: "Ordering ahead is back on. You can place your order now." Tablet copy: "Back online. Customers can order again." | reopened, restored, back up |

### Cancellation reasons

| Reason | Suggested key | Customer label | Barista label |
| --- | --- | --- | --- |
| Customer canceled | `customer` | Canceled by you | Canceled by customer |
| All items unavailable | `all_items_unavailable` | All items unavailable | All items unavailable |
| Not made before closing (confirmed) | `not_made_before_closing` | Not made before closing | Not made before closing |
| Not picked up (confirmed) | `not_picked_up` | Not picked up | Not picked up |

"Canceled by you" and "Canceled by customer" are the two audience labels of one reason (`customer`). Use "Canceled by you" only on the phone and "Canceled by customer" only on the tablet.

## Payment

| Term (label) | Suggested code key | Definition | Words to avoid |
| --- | --- | --- | --- |
| **payment** | (none) | The customer paying in the app when they place an order. Stubbed for now (a pretend "paid" step). | charge, transaction (in copy), billing |
| **checkout attempt** | (internal key) | One try at paying for a cart, identified by a unique key. Repeats of the same attempt (double tap, refresh, Checking payment) reuse the key. "Try again" after Payment failed, and any new try after any refusal (R1 to R4, guard G1 or `invalid`, contract 5.6), use a new key. | session, transaction (in copy) |
| **Paid** | `paid` | Payment state: the full amount was paid and nothing has been refunded. | Charged, Settled, Captured, Complete |
| **Partly refunded** | `partly_refunded` | Payment state: some money has been returned but the order still stands. Covers one or more item refunds, a refunded swap price difference, or both. | Partially refunded, Part refund |
| **Refunded** | `refunded` | Payment state: the whole amount was returned (the order is Canceled). Only for the order's payment; for a single item use **Item refunded**. | Reversed, Voided, Credited |
| **Refund in progress** | `refund_in_progress` | Payment state: a refund has been asked for but not confirmed. The stub confirms instantly, so this is rarely seen until a real provider is added. | Pending, Processing |
| **Total refunded** | `totalRefunded` | The amount line "Total refunded {amount}": the sum of all money returned on the order. Not a payment state. When the last item is refunded, the Canceled description's {amount} is this total. | Refunded {amount} (as the total line), Refund total |

## Connection

| Term | Definition | Words to avoid |
| --- | --- | --- |
| **offline** | The app can't reach the order server. What's on screen may be out of date and order actions can't be used. If nothing has loaded yet, the first-load wording is used instead: phone "Can't load your order. You're offline.", tablet "Can't load orders. The tablet is offline." | disconnected, no signal, down, error |
| **reconnecting** | The app is trying to reach the order server again. | syncing, retrying, loading (for this case) |
| **back online** | The app has reached the server again and fetched the current state. Tablet copy: "Back online." (or "Back online. Customers can order again." after a pause). | reconnected, synced, restored |
| **last updated** | The time the app last heard from the order server, shown while offline after a first load. | last synced, refreshed at |
