> Part of [Order-ahead order contract](../order-contract.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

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
