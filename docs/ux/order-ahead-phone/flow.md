# Order-ahead phone: flow, states and copy

**Feature:** `order-ahead-phone` (customer phone, mobile website, 375 px reference width).
**Status:** Phase 4, revision 2026-12-04e (QA Checkpoint 4 fixes; P6-S5 focus rule). Matches contract revision 4 (including the Phase 4 clarification on the ready-by line and Total refunded) and the Chief of Staff's answers to the first and second drafts' open questions. Answers to Design System 0.2.0 open questions 3 and 6, and to the phone UI open questions (UI Q1, Q2, Q3, Q5, Q6), are applied (see section 11, change log).
**Built from:** [order contract, revision 4](../order-ahead/order-contract.md), [glossary](../order-ahead/glossary.md) (revision 4), [approved brief](../../briefs/order-ahead.md), plus Design Systems guidance relayed by the Chief of Staff (announcement content, Pickup overdue as an info banner, countdown rounding and 1-minute warning).
**Sister document:** [tablet flow](../order-ahead-tablet/flow.md), designed from the same contract. Every shared label in this file is word for word from the contract and must match the tablet.

**How to read this file**

- "Contract ref" points at the contract: sections (§5.2), mirror rows (B1 to B9 barista actions, C1 to C7 and C2a customer actions, S1 to S10 system events), checkout refusals (R1 to R4, §5.6), open questions (OQ n) and assumptions (A n).
- Copy in "quotes" with a contract ref is **locked**: copied word for word from the contract (§4 to §6) or glossary. Copy marked **new** is screen-specific copy written here. It must not contradict the contract and can be changed in this file.
- Placeholders from the contract: `{first name}`, `{item}`, `{old item}`, `{new item}`, `{menu item}`, `{option}`, `{amount}`, `{time}`, `{n}`, `{m}`, `{customer reason label}`. New in this file: `{quantity}` (how many of one item), `{count}` (number of items in the basket), `{option group}`, `{unavailable option}` and `{new option}` (P2-3 only), `{cafe site}`.
- The quantity cap (1 to 10 per item) and the first-name limit (up to 20 characters) are defined in contract §3. This file points to them and doesn't set them.
- `{m}` (time left to choose a swap or refund) is whole minutes, rounded up, never 0 (§5.1, §6).
- Decisions the Chief of Staff answered are marked "(CoS Qn)". Section 7 is a log of how each first-draft contract issue was resolved.
- There is no visual design here: no colours, type, spacing or layout. "Banner", "notice" and "dialog" describe what the customer needs to notice or decide. They don't say how it looks.

---

## 1. Users and goals

### 1.1 Who uses the phone app

| Who | What they know | Context | Needs |
| --- | --- | --- | --- |
| **Guest customer** (the only customer type in Phase 2; brief decision 8, CoS Q1) | Knows the cafe and what they usually drink. Doesn't know our statuses or rules. Has no account and gives a first name only. | On their own phone in a mobile browser. Often walking to the cafe or standing in a queue nearby. One hand, glancing, possibly poor signal, bright sun or noise. Orders a few times a week at most. Under mild time pressure (wants the drink ready when they arrive). | Order in under a minute; know when to turn up; hear quickly if something goes wrong; never pay twice; get money back without asking. |
| **Customer using assistive technology** | Same. Uses a screen reader, zoom or large text, switch or voice control. | Same, often with even less attention to spare while moving. | Every status change announced; every control labelled; nothing shown by colour alone (ground rule 7); a warning before any time limit runs out. |

Account sign-in is out of scope for Phase 2 (CoS Q1). The contract still lets account holders get their first name from the account. That path isn't designed here.

Evidence: brief decisions 2, 3, 7, 8 and 11, and the Chief of Staff's context ("often walking or in a queue, ordering with a first name"). Everything else about these people is an assumption (section 8).

### 1.2 Jobs to be done

1. **Order ahead.** "When I'm on my way to Kirk's, I want to order and pay on my phone, so my drink is ready when I get there and I skip the queue."
2. **Order for later.** "When I know I'll come by at lunch, I want to pick a time later today, so it's ready then, not now."
3. **Know when to turn up.** "When I've ordered, I want to see where my order is, so I know when to walk in and don't wait at the counter."
4. **Sort out a problem fast.** "When something I ordered isn't available, I want to choose a swap or get my money back in one tap, so I still get something I like or I'm not out of pocket."
5. **Change my mind.** "When my plans change, I want to cancel and get refunded, so I don't pay for something I won't pick up."
6. **Find my order again.** "When I've closed the browser or switched apps, I want to get back to my order on this phone without an account, so I can still see its status."

### 1.3 What success looks like, and what makes them give up

| Success | Gives up when |
| --- | --- |
| A usual order goes from menu to "Received" in under a minute. | There are too many steps or questions before paying, or they're forced to create an account. |
| They arrive, the order is Ready, and they're called by first name and order number. | The status is unclear or out of date, so they queue anyway. |
| They hear about an unavailable item while they can still act, see how long they have, and choose in one or two taps. | They miss the notice and are refunded for something they'd have swapped, or can't tell what happened to their money. |
| They always know whether they were charged. | Payment fails or the connection drops and they can't tell whether they paid, or they pay twice. |
| They see before paying that something is unavailable, or that the cafe is closed. | They find out only after tapping "Pay and place order". |
| They can get back to the order after closing the tab. | The order page is lost and there's no way back. |

---

## 2. Screens

| ID | Screen | Purpose |
| --- | --- | --- |
| P0 | Ordering banners (shown on P1 to P5) | Closed (outside ordering hours), ordering paused or resumed, offline, reconnecting, server unreachable. |
| P1 | Menu | Browse menu items, including ones that are unavailable. See "Your orders" if this phone has orders today. Go to the basket. |
| P2 | Item options (add, edit and swap modes) | Choose options and quantity, with unavailable options shown but not choosable. Add to the basket, update a basket item, or (in swap mode) choose a swap. |
| P3 | Basket ("Your basket") | Review, change or remove items; see unavailable items; go on to the pickup time. |
| P4 | Pickup time | Choose "ASAP" or "Later today" with a time. |
| P5 | Check and pay | First name, summary, test payment, "Pay and place order". Checkout states Paying, Checking payment and Payment failed. |
| P6 | Order page ("Order {n}") | The live order: status, flags, notices, items and item states, payment state, actions (cancel, swap, refund), notifications. |
| P6-C | Cancel confirmation (on P6) | Confirm or back out of "Cancel order". |
| P6-S | Swap picker (on P6; choosing an item opens P2 in swap mode) | Choose a swap for an unavailable item. |
| P7 | Your orders (panel at the top of P1) | Find today's orders on this phone again (A12). |

---

## 3. Flow

### 3.1 Entry points

| Entry | Where from | What they expect | Lands on |
| --- | --- | --- | --- |
| E1 | The cafe's web address, a QR code at the cafe, or a saved link | To see the menu and order | P1 Menu. If this phone has orders today, the P7 "Your orders" panel is at the top of P1. |
| E2 | Reopening the site with a checkout whose result never arrived (tab or browser closed during Paying) | To know whether they paid | P5 in **Checking payment** (§5.6) before anything else. |
| E3 | Tapping a push notification (Ready, item unavailable, choice window ended, pickup overdue, closing sweep) | To see that order | P6 for that order, fully refreshed from the server. |
| E4 | Reopening the order page from browser history or a tab that's still open | The current status | P6, refreshed from the server. A stale status is never shown as current; see the P6 offline states. |
| E5 | Returning to a tab left open in the background | The current status | The screen they left (P6 or another), which reconnects and refreshes (§5.5). |
| E6 | Opening the site in another browser or on another phone, or after clearing browser data | Their order | P1 with no "Your orders" panel. The order can't be found from here: the order link is private to the phone that placed it and isn't offered for sharing (CoS Q6). The counter can still hand it over by first name and order number. |

### 3.2 Happy path (ASAP, payment succeeds)

| Step | Customer sees | Customer does | System does |
| --- | --- | --- | --- |
| 1 | P1 Menu: menu items grouped in sections, each with name and price. Unavailable menu items are listed, labelled "Unavailable", and can't be added. A "Basket" button shows the item count once there's something in it. | Taps a menu item. | Loads the menu with live availability (§2.5). |
| 2 | P2 Item options: menu item name, price, option groups with a default already chosen in each (CoS Q2), quantity 1, "Add to basket". Unavailable options are shown, labelled "Unavailable", and can't be chosen. | Changes options if needed, taps "Add to basket". | The phone adds the item to the basket. The basket is kept on this phone until it's paid for or the day ends (CoS Q7). This is the checkout state **Basket** (§2.2). |
| 3 | Back on P1 with "{quantity} x {menu item} added to your basket." and the basket count updated. | Adds more, or taps "Basket". | |
| 4 | P3 Your basket: items as "2 x Latte", options in menu order, price, and the total. | Changes or removes items if needed; taps "Choose pickup time". | |
| 5 | P4 Pickup time: "ASAP" (chosen by default) or "Later today" with times in 15-minute steps (OQ 9). | Keeps "ASAP" and taps "Continue". | The phone checks the time is still valid. |
| 6 | P5 Check and pay: first name (pre-filled if used on this phone before, CoS Q4), the order summary, the pickup time ("ASAP" or "Pickup at {time}"), a "Test payment" note (CoS Q8), "Total {amount}", "Pay and place order". | Types a first name and taps "Pay and place order". | The phone creates a new checkout attempt key (§5.7). State **Paying**: the button shows "Paying…" and can't be tapped again. The server runs R1 to R4 in order, then takes the test payment. |
| 7 | Payment succeeds. P6 Order page: "Order {n}", "for {first name}", status **Received**, "We've got your order. We'll start making it soon.", "Ready around {time}", "Placed {time}", the items, "Paid", "Total {amount}". An offer to turn on notifications (CoS Q10), and a one-time note that the order is saved on this phone. | Turns on notifications if they want; puts the phone away. | The server creates the order (C1), and the tablet shows it with an alert. The phone remembers the order for P7 and empties the basket. |
| 8 | The status changes live to **Being made**: "Your order is being made now." "Cancel order" goes away. | Nothing. | B1. |
| 9 | The status changes live to **Ready**: "Your order is ready. Pick it up at the counter." and "Ready {time}". "Ready around {time}" goes (the ready-by line shows only while Received or Being made, 4.7). Ten seconds later, on **ready confirmed**: the in-page Ready alert (visual plus vibration, no sound; CoS Q11), the urgent screen-reader announcement, and the push "Order {n} is ready. Pick it up at the counter." if notifications are on. | Walks to the counter and gives their first name or order number. | B3, then S10. |
| 10 | The status changes live to **Picked up**: "You've picked up this order. Enjoy!" and "Picked up {time}". | Taps "Back to menu" or leaves. | B5. In P7 the order moves under "Earlier today". |

**Scheduled variant:** at step 5 the customer chooses "Later today" and a time. P5 and P6 show "Pickup at {time}", and the Received description is "We've got your order for {time}. We'll have it ready then." There is no separate "Ready around" line, because the pickup time is the ready-by time. On the tablet the order waits in Later today until its start-by time (S8). **The customer sees nothing change at the start-by time.**

### 3.3 Branches and edge cases

These are numbered so the state inventory can refer to them.

**Building the basket**

- F1 **Going back.** Every screen before payment has a back action that keeps what's been entered. P2 back goes to P1 (nothing added). P3 back goes to P1. P4 back goes to P3 (choice kept). P5 back goes to P4 (first name kept). The browser back button does the same.
  - **Label (UI Q1):** the back action always reads "Back" (`common.back`). Its accessible name starts with "Back" and names where it goes, so it passes "label in name": P2 add mode and P3 "Back to menu"; P2 edit mode and P4 "Back to basket"; P2 swap mode "Back to swaps"; P5 "Back to pickup time"; P6-S "Back to Order {n}".
  - P1 and P6 have no back action (P1 is the start; P6 uses "Back to menu" where an order ends). P5 has no back action while **Paying** or **Checking payment** (P5-4, P5-6, P5-7), because nothing can be changed then.
- F2 **Editing a basket item.** "Change" on P3 opens P2 with the item's options and quantity; the button is "Update item". "Remove" takes the item out of the basket.
- F3 **Empty basket.** Removing the last item shows the empty basket with a way back to the menu. "Choose pickup time" isn't offered.
- F4 **Quantity.** 1 to 10 per item (contract §3). At 1, "Decrease quantity" can't be used; at 10, "Increase quantity" can't be used. Each says why.
- F5 **Menu item or option made unavailable (B8, or B6 under OQ 3).**
  - On P1 the menu item is labelled "Unavailable" and can't be opened to add.
  - On P2 an unavailable option is labelled "Unavailable" and can't be chosen. If it was the chosen option (including a default), the choice clears and an available option in the group is chosen instead (assumption U9). If every option in a group is unavailable, the item can't be added and the screen says why (U9).
  - If P2 is open when its menu item becomes unavailable, the screen says so.
  - In the basket, every item using it shows "Unavailable" and must be removed or changed before "Choose pickup time" or "Pay and place order" can be used (§2.5).
- F6 **Made available again (B9).** The menu offers it again. Basket items that use it stop showing "Unavailable", and the blocked buttons can be used again. Open orders don't change (P6).
- F7 **Leaving.** Closing the site with a basket creates nothing (§2.2, "customer leaves, nothing created"). The basket is still there when they return, until the day ends (CoS Q7). A scheduled time that has passed is cleared (F10).
- F8 **Outside ordering hours (S9, OQ 15).** From 30 minutes before closing until opening, P1 to P5 show "We're closed. Ordering ahead opens at {time}." The menu can still be browsed and the basket built. "Pay and place order" can't be used. Existing orders are unaffected. When ordering hours start, the banner goes.

**Checkout**

- F9 **Missing or too-long first name.** Inline error on P5; no payment is attempted. The name is required and can be up to 20 characters (contract §3).
- F10 **Pickup time no longer valid** (it has passed, is now less than 15 minutes away, or is after the last pickup time). The phone checks on P4 "Continue", on returning to P4, and on "Pay and place order". The time is cleared and the customer chooses again. If the server refuses it anyway (R4), they go back to P4 with the R4 message.
- F11 **Refused before payment (C2a, R1 to R4).** The server checks before taking any payment and reports the first check that fails. The customer isn't charged.
  - R1 (closed) and R2 (paused) go back to the basket with their message.
  - R3 (item or option unavailable) goes back to the basket with the affected items marked "Unavailable".
  - R4 (pickup time) goes back to P4.
  - The next "Pay and place order" uses a new checkout attempt key (§5.7).
- F12 **Payment fails (C2, §5.6).** P5 shows the Payment failed message. "Try again" goes back to Paying with a new checkout attempt key. "Back to basket" goes to P3. Nothing is created, and the tablet sees nothing.
- F13 **Connection drops during Paying, or the customer closes and reopens the site (§5.6).** P5 shows **Checking payment**, "Checking your payment…", and keeps asking the server with the **same** key. There are four outcomes:
  - The order exists: P6 Received.
  - The payment was tried and declined: Payment failed.
  - The request never arrived: P3 with the "connection dropped" message.
  - It was refused before payment: the matching R1 to R4 outcome.
- F14 **Double tap or refresh during Paying (§5.7).** The button can't be tapped twice. A refresh lands in Checking payment with the same key, and the server returns the one order.
- F15 **Ordering paused (S5, OQ 8).** P1 to P5 show the paused banner. The customer can keep browsing and changing the basket, but "Pay and place order" can't be used. A checkout that reaches the server during the pause is refused before payment (R2). If payment was taken before the pause, the order is created as normal.
- F16 **Ordering resumes (S6).** Customers who saw the paused message get the "back on" message. "Pay and place order" can be used again, and the basket is kept.
- F17 **Offline before paying (§5.5).** A banner shows. The basket stays usable, but "Pay and place order" can't be used and says why. If the menu never loaded, P1 shows the first-load offline message and retries.
- F18 **Server unreachable (§5.5).** "We can't take orders right now. Please try again in a few minutes." "Pay and place order" can't be used.

**Live order (P6)**

- F19 **Status changes.** Received, Being made, Ready and Picked up update live, and each is announced (section 6).
- F20 **Ready and ready confirmed (B3, S10).** The status shows Ready straight away. The in-page Ready alert, urgent announcement and push wait for ready confirmed, 10 seconds later.
  - If the barista undoes it within 10 seconds (B4), the status goes back to Being made with no alert, announcement or push.
  - If the barista marks it picked up within 10 seconds (B5), it goes straight to Picked up with no Ready alert or push.
- F21 **Undo of Start making (B2).** The status goes back to Received with no extra message, and "Cancel order" is offered again.
- F22 **Cancel (C3, §5.2).** Only while Received. "Cancel order" opens P6-C: "Cancel order {n}? We'll refund {amount}." "Cancel order" sends the request; "Keep order" closes the dialog. On success the order is Cancelled, "Cancelled by you".
- F23 **Too late to cancel** (B1 while P6-C is open, or C4 because requests crossed or the screen was out of date). P6-C closes if open and the too-late message shows. The status is Being made, or whatever it now is.
- F24 **Item unavailable (B6, or B8 from the Menu screen, §5.1).**
  - The label "Swap or refund needed" shows once for the order.
  - Each Unavailable item gets its own notice with its own time left ("Choose within {m} min or we'll refund it."), and the buttons "Choose a swap" and "Refund this item".
  - One push is sent per item.
  - If the order is Received, "Cancel order" is still offered.
  - At 1 minute left on an item there is one visible and announced warning.
- F25 **Choose a swap (C5).** P6-S lists available menu items whose unit price, with options, is the same as or lower than the unit price paid. Choosing one opens P2 in swap mode, with the quantity kept and unavailable options not choosable. "Swap for {menu item}" sends it. On success the item shows the new item, "Swapped" and "Swapped from {old item}", with "Thanks, we'll make {new item} instead.". The payment state becomes Partly refunded if a difference was refunded.
- F26 **Refund this item (C6), with no confirmation step (CoS Q13).** If other items are still to be made: "We've refunded {amount} for {item}.", the item shows "Item refunded", and the payment state is Partly refunded. If it was the last item: only the Cancelled view, "All items unavailable".
- F27 **The choice window ends (S1, OQ 5, 5 minutes).** The system refunds the item. Not the last item: message plus push. Last item: only the Cancelled view, plus the push "Order {n} was cancelled: All items unavailable." Any open swap picker or swap mode closes.
- F28 **A choice crosses with the end of the window (§5.8).** "We've already refunded {item}."
- F29 **A customer action crosses with a system cancellation** (closing sweep, or last item refunded by S1; §5.8). "This order was cancelled before your change went through." Then the Cancelled view.
- F30 **A swapped item becomes unavailable again (OQ 11, B6 or B8).** Same as F24 for the swapped-in item, with a new window. "Swapped from {old item}" stays.
- F31 **Item made available again on the menu (B9) while it's Unavailable on the order.** Nothing changes on the order. The notice and its window carry on.
- F32 **Running late and time added (S2, B7, §5.3).**
  - The ready-by time passes: "Running late. We're working on it."
  - The barista adds time: the time-added line "Now ready around {time}." replaces it, with no "Running late." in front. On scheduled orders, "Pickup at {time}" stays above it.
  - If the new time passes too: "Running late. We're working on it." again, and the time-added line goes. On ASAP orders the ready-by line then shows "Ready around {time}" with the current (moved) ready-by time, alongside the Running late wording, so there is still exactly one ready-by line. Scheduled orders show "Pickup at {time}" only (DS 0.2.0 OQ 3).
- F33 **Pickup overdue (S3, OQ 13).** The info banner "Your order is waiting at the counter." shows on the order page while the condition holds. One push is sent.
- F34 **Closing sweep (S4, OQ 4, confirmed).** The order is Cancelled with "Not made before closing" (full refund) or "Not picked up" (no automatic refund; the description points them to the counter). A push is sent.
- F35 **Refund confirmed (S7).** The payment state moves from Refund in progress to Partly refunded or Refunded.
- F36 **Offline, reconnecting and back online on P6 (§5.5).**
  - Offline after a load: the last known order stays, with "You're offline. Last updated {time}." Actions can't be used and the screen says why.
  - Retrying: "Reconnecting…"
  - Back online: the full current order is fetched and shown. Ready shows even if the push was missed.
  - First load with no connection: "Can't load your order. You're offline."
  - Offline while the swap picker is open (P6-S5): the list stays but can't be chosen from, with "You can choose a swap once you're back online." (or, when nothing can be swapped, "You can refund once you're back online."). The time left keeps counting locally. Back still goes to P6. Back online, the list refreshes.
- F37 **Action sent just before the connection dropped (§5.5).** On reconnect the phone shows what actually happened. If the order was cancelled, it first says "Order {n} was cancelled: {customer reason label}." and then shows the Cancelled view. Otherwise it shows the unchanged status. It never shows a success it didn't receive.
- F38 **Notifications (C7, §5.9, OQ 7 confirmed).** The offer appears on P6 after placing (CoS Q10). Notifications can be turned on or off there. Phones that block or don't support web push are told to keep the page open. There is no add-to-home-screen prompt.

**Finding the order again (A12)**

- F39 **Same phone, same browser.** On success the phone stores a private, unguessable link to the order (CoS Q6). Opening the site (E1) shows P7 at the top of P1 with each of today's orders on this phone: "Order {n}", the status label (plus "Swap or refund needed" when it applies), and "View order". Open orders come first, then "Earlier today". Several open orders are allowed (CoS Q5).
- F40 **Push tap (E3).** Opens P6 directly.
- F41 **Another browser, cleared data, or a closed private window (E6).** The phone can't find the order and P1 shows no panel. The one-time note on P6 (P6-N9) tells guests the order is saved on this phone only.
- F42 **Next day.** Orders are remembered for today only (CoS Q5). They drop out of P7 after the day ends.

**Exits (no dead ends)**

Every end state or blocked state offers a next step:

- Picked up and Cancelled: "Back to menu". P7 keeps the order under "Earlier today".
- Payment failed: "Try again" or "Back to basket".
- Refused before payment: back to the basket or pickup step, with what to change.
- Closed, paused or offline: keep browsing and building the basket. These clear on their own.
- Too late to cancel: "talk to us at the counter".
- Order not found: "Back to menu".

### 3.4 Flowcharts

**Ordering and checkout**

```mermaid
flowchart TD
    E1([Open site]) --> P7check{Orders today on this phone?}
    P7check -- yes --> P1o[P1 Menu with P7 Your orders panel]
    P7check -- no --> P1[P1 Menu]
    P1o --> P1
    P1o -- View order --> P6([P6 Order page])
    E2([Reopen with unfinished checkout]) --> CHK
    P1 -- tap available menu item --> P2[P2 Item options]
    P2 -- Add to basket --> P1
    P2 -- back --> P1
    P1 -- Basket --> P3[P3 Your basket]
    P3 -- Change --> P2
    P3 -- last item removed --> P3E[P3 empty basket]
    P3E -- Back to menu --> P1
    P3 -- item Unavailable: remove or change --> P3
    P3 -- Choose pickup time --> P4[P4 Pickup time]
    P4 -- back --> P3
    P4 -- Continue --> P5[P5 Check and pay]
    P5 -- back --> P4
    P5 -- name missing or time invalid --> P5
    P5 -- Pay and place order, new key --> PAY[Paying]
    PAY -- payment succeeds --> P6
    PAY -- tried and declined --> PF[Payment failed]
    PAY -- R1 closed or R2 paused, not charged --> P3
    PAY -- R3 item or option unavailable, not charged --> P3
    PAY -- R4 pickup time not valid, not charged --> P4
    PAY -- connection lost or reopened --> CHK[Checking payment, same key]
    CHK -- payment had succeeded --> P6
    CHK -- tried and declined --> PF
    CHK -- request never arrived, not charged --> P3
    CHK -- refused before payment R1 to R3 --> P3
    CHK -- refused before payment R4 --> P4
    PF -- Try again, new key --> PAY
    PF -- Back to basket --> P3
    BAN{{Closed, paused, offline or server unreachable banner on P1 to P5}} -. Pay and place order can't be used .-> P5
```

**Live order page**

```mermaid
flowchart TD
    R[Received] -- B1 Start making --> BM[Being made]
    BM -- B2 Undo --> R
    BM -- B3 Mark ready: status Ready shown --> RD[Ready]
    RD -- B4 Undo within 10 s: no alert, no push --> BM
    RD -- S10 ready confirmed: in-page alert, announcement, push --> RD
    RD -- B5 Mark picked up --> PU([Picked up])
    R -- C3 Cancel order, confirmed --> CX([Cancelled])
    R -- C4 or B1 first: too-late message --> BM
    R -- last item refunded C6 or S1 --> CX
    BM -- last item refunded C6 or S1 --> CX
    R -- S4 closing sweep: Not made before closing --> CX
    BM -- S4 closing sweep: Not made before closing --> CX
    RD -- S4 closing sweep: Not picked up --> CX
    PU --> MENU[Back to menu]
    CX --> MENU

    subgraph Flags, lines and notices shown with the status
      SRN[Swap or refund needed: B6 or B8, one notice per item with its own minutes] --> CH{Customer chooses?}
      CH -- C5 Swap for menu item --> SW[Item Swapped]
      CH -- C6 Refund this item --> IR[Item refunded]
      CH -- 1 min left --> WARN[One visible and announced warning]
      WARN --> CH
      CH -- no answer, S1 --> IR
      CH -- crossed with S1 --> AR[We've already refunded item]
      SW -- B6 or B8 again OQ 11 --> SRN
      RL[Running late: S2] -- B7 Add 5 min --> TA[Time-added line: Now ready around time]
      TA -- new time passes, S2 --> RL
      PO[Ready + grace period passed: S3 info banner]
    end
```

**Connection on the order page**

```mermaid
flowchart LR
    FIRST[First load] -- no connection --> FL[Can't load your order. You're offline.]
    FL -- retries, connects --> ON
    FIRST -- loads --> ON[Live]
    ON -- connection lost --> OFF[Offline: last known order, actions can't be used]
    OFF --> REC[Reconnecting…]
    REC -- fails --> OFF
    REC -- succeeds --> FETCH[Fetch full current order]
    FETCH --> ON
    FETCH -- action was in flight, order now Cancelled --> CXM[Order n was cancelled: reason, then Cancelled view]
    FETCH -- action was in flight, not applied --> ON
```

---

## 4. State inventory

**Columns:**

- **ID:** for cross-reference.
- **Screen:** the screen or component.
- **State.**
- **Trigger.**
- **What the customer sees.**
- **Copy:** locked copy is quoted with its ref; "new:" marks copy written here (also listed in 5.2).
- **Action.**
- **Contract ref.**

**Blocked controls:** wherever this table says a control "can't be used", it is shown but blocked, with the reason text next to it. The reason texts are in copy deck 5.2 under `blocked.*`.

### 4.1 P0 Ordering banners (on P1, P2, P3, P4, P5)

Only one ordering banner shows at a time, in this priority order: offline / reconnecting / server unreachable, then closed, then paused.

| ID | Screen | State | Trigger | What the customer sees | Copy | Action | Contract ref |
| --- | --- | --- | --- | --- | --- | --- | --- |
| P0-1 | Banner | Closed (outside ordering hours) | From 30 minutes before closing until the next opening time | A banner that stays on every pre-order screen. The menu can be browsed and the basket built. "Pay and place order" can't be used (P5-8). Existing orders and P7 are unaffected. | "We're closed. Ordering ahead opens at {time}." ({time} = next opening time) | None. The banner clears at opening (P0-1a). | S9, OQ 15, A1 |
| P0-1a | Banner | Ordering hours start | Opening time | The closed banner goes; ordering is possible. No extra message. | — | — | S9 |
| P0-2 | Banner | Ordering paused | Server reports ordering paused (tablet offline more than 2 min) | A banner that stays on every pre-order screen. The basket can still be changed. "Pay and place order" can't be used (P5-9). Existing orders and P7 are unaffected. | "Ordering ahead is paused right now. Your basket is saved. Please try again in a few minutes." | None. Clears on its own (P0-3). | S5, OQ 8 |
| P0-3 | Banner | Ordering resumed | Server reports ordering resumed, and this customer saw P0-2 | Replaces P0-2 until closed or the customer moves on. "Pay and place order" can be used again. | "Ordering ahead is back on. You can place your order now." | "Close" (accessible name "Close message") | S6, OQ 8 |
| P0-4 | Banner | Offline | The phone loses its connection after something has loaded | A banner that stays. The menu and basket stay usable if loaded. "Pay and place order" can't be used. | "You're offline. Last updated {time}." | None. Retries automatically. | §5.5 |
| P0-5 | Banner | Reconnecting | The phone is retrying | Replaces P0-4 while retrying. | "Reconnecting…" | None | §5.5 |
| P0-6 | Banner | Server unreachable | The phone has a connection but the order server doesn't answer | A banner that stays. "Pay and place order" can't be used. | "We can't take orders right now. Please try again in a few minutes." | None. Retries automatically. | §5.5 |

### 4.2 P1 Menu

| ID | Screen | State | Trigger | What the customer sees | Copy | Action | Contract ref |
| --- | --- | --- | --- | --- | --- | --- | --- |
| P1-1 | Menu | First load | Site opened (E1) | Heading, and a loading indicator where the menu will be. | new: "Loading the menu…" | None | — |
| P1-2 | Menu | Loaded | Menu returned | Sections of menu items with name and price ("from {amount}" if options change the price). A basket button with the count once the basket isn't empty. Placeholder menu content from Build (CoS Q2). | new: heading "Menu"; "from {amount}"; button "Basket ({count})", accessible name "Basket, 1 item" when {count} is 1, otherwise "Basket, {count} items" (`menu.basket_button`) | Tap an available item: P2. "Basket": P3. | glossary "menu" |
| P1-3 | Menu | Item added | Back from P2 after "Add to basket" | A short confirmation; the basket count updates. Announced politely. | new: "{quantity} x {menu item} added to your basket." | "Basket" | — |
| P1-4 | Menu | Menu item unavailable | The barista marked the menu item unavailable (B8, or B6 under OQ 3) | The item stays listed with its label and can't be opened to add. Updates live. | "Unavailable" | None for that item | B8, §2.5, OQ 14 |
| P1-5 | Menu | Menu item available again | B9 | The label goes and the item can be added. Updates live, without an announcement. | — | Tap: P2 | B9, §2.5 |
| P1-6 | Menu | Nothing available | Every menu item is unavailable | All items listed as "Unavailable", with a message above them. | new: "Nothing's available to order right now. Please check back soon." | None. Updates live. | §2.5 |
| P1-7 | Menu | First load, offline | First load with no connection | A message where the menu would be. | new: "Can't load the menu. You're offline." | Retries automatically; "Try again" (new) | §5.5 (first-load pattern) |
| P1-8 | Menu | First load, server | Server error or timeout on first load | A message where the menu would be. | "We can't take orders right now. Please try again in a few minutes." | "Try again" | §5.5 |
| P1-9 | Menu | Refreshing | Back online, or the tab is shown again | The current menu stays; availability updates quietly. | — | — | §5.5 |
| P1-10 | Menu | Closed | Outside ordering hours | The menu is fully browsable, with P0-1 above it. | (P0-1) | Browse, build the basket | S9, OQ 15 |

### 4.3 P2 Item options (add, edit and swap modes)

| ID | Screen | State | Trigger | What the customer sees | Copy | Action | Contract ref |
| --- | --- | --- | --- | --- | --- | --- | --- |
| P2-1 | Item options | Default (add) | Menu item tapped on P1 | Menu item name, description if any, option groups in menu order with a default chosen in each, quantity 1, and a price that updates as options change. | new: heading "{menu item}"; "Quantity"; "Decrease quantity", "Increase quantity"; "Add to basket" | "Add to basket": P1-3. Back: P1. | §3 Options, CoS Q2 |
| P2-2 | Item options | Option unavailable | An option is marked unavailable (B8) | The option is shown, labelled, and can't be chosen. Updates live while the screen is open. | "Unavailable" (accessible name "{option}, unavailable") | Choose another option | B8, §2.5 |
| P2-3 | Item options | Chosen option became unavailable | The chosen option (or the default) is marked unavailable while P2 is open | The choice moves to the first available option in the group, with a message next to the group. Announced politely. | new: "{unavailable option} isn't available right now, so we've chosen {new option} instead." | Accept or choose another | B8, §2.5, U9 |
| P2-4 | Item options | No option available in a group | Every option in one group is unavailable | "Add to basket" can't be used, and the reason sits next to it. | new: "Sorry, there's no {option group} available right now." | Back: P1 | §2.5, U9 |
| P2-5 | Item options | Quantity limits | Quantity is 1 or 10 | The button at the limit can't be used, and the reason sits next to it. The current value is announced when it changes ("Quantity {quantity}"). | new: at 10: "You can order up to 10 of each item." At 1: "The lowest quantity is 1." (add mode) / "The lowest quantity is 1. To take it out, remove it from your basket." (edit mode) | Change the quantity | §3 (quantity cap) |
| P2-6 | Item options | Edit | "Change" on P3 | Same as P2-1, with the basket item's choices. | new: button "Update item" | "Update item": P3. Back: P3, unchanged. | — |
| P2-7 | Item options | Menu item became unavailable while open | B8 on this menu item | A message appears. "Add to basket" / "Update item" can't be used. | "Unavailable" + new: "Sorry, {menu item} isn't available right now." | "Back to menu" (new) / in edit mode, "Back to basket" | B8, §2.5 |
| P2-8 | Item options (swap mode) | Default (swap) | A menu item chosen in P6-S | As P2-1, but: the quantity is fixed to the unavailable item's quantity and shown, not editable. Only options that keep the unit price at or below the unit price paid can be chosen; others are labelled with the reason. Unavailable options can't be chosen. The price difference to be refunded is shown. | new: heading "Swap for {menu item}"; "{quantity} x, the same as your order"; "We'll refund the difference of {amount}." (only when above zero; {amount} = (unit price paid − new unit price) × quantity); reason on a blocked option: "Costs more than your original item"; button "Swap for {menu item}" | "Swap for {menu item}": C5 (P6-14). Back: P6-S. | C5, §5.1 Swaps, OQ 2 |
| P2-9 | Item options (swap mode) | Swap in progress | "Swap for {menu item}" tapped | The button shows progress and can't be tapped again. | new: "Swapping…" | Wait | C5, §5.7 |
| P2-10 | Item options (swap mode) | Window ended / already refunded | S1 fired while open, or the request crossed with S1 | Swap mode closes back to P6, which shows P6-17 or P6-18. | (P6-17 / P6-18) | — | S1, §5.8 |
| P2-11 | Item options (swap mode) | Offline | The connection drops while open | "Swap for {menu item}" can't be used. | "You're offline. Last updated {time}." + new: "You can choose a swap once you're back online." | Wait. Back: P6-S ("Back to swaps"). | §5.5 |
| P2-12 | Item options (swap mode) | Order cancelled meanwhile | Closing sweep, or last item refunded by S1, before or instead of the swap | Closes back to P6 with the conflict message, then the Cancelled view. | "This order was cancelled before your change went through." | — | §5.8, S1, S4 |

### 4.4 P3 Your basket

| ID | Screen | State | Trigger | What the customer sees | Copy | Action | Contract ref |
| --- | --- | --- | --- | --- | --- | --- | --- |
| P3-1 | Basket | Has items | Opened with at least one item | Each item: "{quantity} x {menu item}", options in menu order, price, "Change", "Remove". The total. | new: heading "Your basket"; "Change" (accessible name "Change {menu item}"); "Remove" (accessible name "Remove {menu item}"); "Total {amount}"; "Choose pickup time" | "Choose pickup time": P4. Back: P1. | §3 Items, Options, Total |
| P3-2 | Basket | Item removed | "Remove" | The item goes and the total updates. Announced politely. | new: "{menu item} removed from your basket." | — | — |
| P3-3 | Basket | Empty (first use or cleared) | No items, or the last item removed | A message where the list would be. No "Choose pickup time". | new: "Your basket is empty." / "Add something from the menu to get started." | "Back to menu" | §2.2 Basket |
| P3-4 | Basket | Item unavailable | A menu item or option an item uses is marked unavailable (B8, or B6 under OQ 3). Updates live. | The affected item is labelled; the option at fault is named. "Choose pickup time" can't be used until every affected item is removed or changed. The reason sits next to it. Announced politely. | "Unavailable" + new: "{option} isn't available right now." (under the item, when an option is the cause); blocked reason: "Remove or change the items marked Unavailable to carry on." | "Change" (opens P2 with the unavailable option cleared) or "Remove" | B8, §2.5, glossary "basket" |
| P3-5 | Basket | Item available again | B9 | The label and the blocked reason go. "Choose pickup time" can be used again. | — | As P3-1 | B9, §2.5 |
| P3-6 | Basket | Back after payment failed | "Back to basket" on P5-12 | The basket as it was; the pickup time is kept. | — | As P3-1 | C2, §5.6 |
| P3-7 | Basket | Back, connection dropped, not charged | Checking payment found the request never arrived | The basket as it was, with a message at the top. The button is "Pay and place order" as usual when they carry on. | "We couldn't send your order because the connection dropped. You haven't been charged. Your basket is saved. Please try again." | "Choose pickup time" (keeps their time) | §5.6 |
| P3-8 | Basket | Back, R1 closed | The server refused before payment: outside ordering hours | The basket as it was, the message at the top, and P0-1. | "We're closed. Ordering ahead opens at {time}. You haven't been charged. Your basket is saved." | Wait for opening | R1, C2a, OQ 15 |
| P3-9 | Basket | Back, R2 paused | The server refused before payment: ordering paused | The basket as it was, the message at the top, and P0-2. On this screen "Choose pickup time" still works, so the customer can carry on to P4 and P5. Paying stays blocked on P5 (P5-9) until S6. | "Ordering ahead is paused right now. You haven't been charged. Your basket is saved. Please try again in a few minutes." | "Choose pickup time"; pay once P0-3 shows | R2, C2a, OQ 8 |
| P3-10 | Basket | Back, R3 unavailable | The server refused before payment: an item or option is unavailable | The basket with each affected item marked "Unavailable" (as P3-4), and the message at the top. "Choose pickup time" can't be used until every affected item is removed or changed. See CI-16 for more than one. | "Sorry, {menu item} isn't available any more. You haven't been charged. Remove it or change it, then try again." / option: "Sorry, {option} isn't available any more. You haven't been charged. Remove it or change it, then try again." | "Change" or "Remove" | R3, C2a, §2.5 |

### 4.5 P4 Pickup time

| ID | Screen | State | Trigger | What the customer sees | Copy | Action | Contract ref |
| --- | --- | --- | --- | --- | --- | --- | --- |
| P4-1 | Pickup time | Default | From P3 | Two choices: "ASAP" (chosen) and "Later today". | new: heading "When will you pick up?"; "ASAP"; "Later today"; "Continue" | "Continue": P5. Back: P3. | §3 Pickup time, glossary "Later today", brief 3 |
| P4-2 | Pickup time | Later today chosen | "Later today" | Times in 15-minute steps, from 15 minutes from now to 30 minutes before closing. | new: label "Pickup time"; each option "{time}" | Choose, then "Continue" | OQ 9, A1 |
| P4-3 | Pickup time | No time chosen | "Continue" with Later today but no time | An inline error; focus moves to the list. | new: "Choose a pickup time." | Choose | — |
| P4-4 | Pickup time | No later times left today | Fewer than 15 minutes remain before the last pickup time | "Later today" can't be used, and the reason sits next to it. | new: "There are no later pickup times left today." | "ASAP" | OQ 9 |
| P4-5 | Pickup time | Chosen time no longer valid (phone check) | On "Continue", on returning to P4, or on "Pay and place order" (P5-3) | An inline error; the time is cleared. | new: "{time} isn't available any more. Choose another pickup time." | Choose again | OQ 9 |
| P4-6 | Pickup time | Back, R4 | The server refused before payment: pickup time not valid | Back on P4 with the time cleared and the message at the top. Focus on the message. | "{time} isn't available any more. Choose another pickup time. You haven't been charged." | Choose, "Continue", then pay again (new key) | R4, C2a, §5.7 |
| P4-7 | Pickup time | Closed | Outside ordering hours | P0-1 above it. "ASAP" stays chosen. "Later today" can't be chosen, so no times are offered. Its reason is the P0-1 banner itself: no separate reason text (UI Q5). The banner text is tied to "Later today" as its description, so screen-reader users hear why. "Continue" still works so the customer can review P5. Exception to the blocked-controls rule above: the banner is the reason text. | (P0-1) | "Continue" | S9, OQ 15 |

### 4.6 P5 Check and pay (checkout states)

| ID | Screen | State | Trigger | What the customer sees | Copy | Action | Contract ref |
| --- | --- | --- | --- | --- | --- | --- | --- |
| P5-1 | Check and pay | Ready to pay | From P4 | First name (pre-filled if remembered on this phone), items summary, pickup ("ASAP" or "Pickup at {time}"), the payment section, "Total {amount}", "Pay and place order". | new: heading "Check and pay"; label "Your first name"; hint "We'll call this name at the counter."; payment section "Test payment. No real money is taken."; "Change" links for items (to P3) and pickup (to P4), accessible names "Change items" and "Change pickup time" (`pay.change`, UI Q3) | "Pay and place order": P5-4. Back: P4. | C1, §3, brief 2 and 8, CoS Q8 |
| P5-2 | Check and pay | First name missing or too long | "Pay and place order" with an empty name, or typing past 20 characters | An inline error; focus moves to the field. No payment is attempted. The field stops accepting characters after 20 and says so. | new: empty: "Enter your first name so we know who to call at the counter." Too long: "Use up to 20 characters." | Fix it, then pay | C1, §3 (first-name limit), brief 8 |
| P5-3 | Check and pay | Pickup time no longer valid (phone check) | Checked on "Pay and place order" | An error by the pickup line. No payment is attempted. | new: "{time} isn't available any more. Choose another pickup time." | "Change pickup time" (new): P4 | OQ 9 |
| P5-4 | Check and pay | **Paying** | "Pay and place order" (new key) or "Try again" (new key) | The button shows progress and can't be tapped again; nothing else on the screen can be changed. Announced. | new: button "Paying…" | Wait | §2.2 Paying, §5.6, §5.7 |
| P5-5 | Check and pay | Payment succeeded | The server created the order | Goes to P6 Received (P6-1 or P6-2). The basket is cleared and the order is remembered on this phone. | (P6 copy) | — | C1 |
| P5-6 | Check and pay | **Checking payment** | The connection is lost during Paying, or the site is reopened with an unfinished checkout (E2) | The whole screen shows the check; nothing can be changed. The phone keeps asking the server with the same key, including after reconnecting. | "Checking your payment…" | Wait | §2.2 Checking payment, §5.6, §5.7 |
| P5-7 | Check and pay | Checking payment, offline | Still no connection while checking | As P5-6, plus the offline banner. The phone never assumes success or failure. | "Checking your payment…" + "You're offline. Last updated {time}." | Wait; checks again when back online | §5.5, §5.6 |
| P5-8 | Check and pay | Closed | P0-1 applies | "Pay and place order" can't be used; the reason sits next to it. | (P0-1) + blocked reason, new: "You can pay when ordering ahead opens at {time}." | Wait | S9, OQ 15 |
| P5-9 | Check and pay | Ordering paused | P0-2 applies | "Pay and place order" can't be used; the reason sits next to it. | (P0-2) + blocked reason, new: "You can pay once ordering ahead is back on." | Wait for P0-3 | S5, OQ 8 |
| P5-10 | Check and pay | Offline before paying | P0-4 applies | "Pay and place order" can't be used; the reason sits next to it. | (P0-4) + blocked reason, new: "You'll need a connection to pay and place your order." | Wait | §5.5 |
| P5-11 | Check and pay | Server unreachable before paying | P0-6 applies | "Pay and place order" can't be used; the reason sits next to it. | (P0-6) + blocked reason, new: "You can pay once we can take orders again." | Wait | §5.5 |
| P5-11a | Check and pay | Basket has an unavailable item | P3-4 applies while on P5 | "Pay and place order" can't be used; the reason sits next to it. The affected item is labelled "Unavailable" in the summary. | "Unavailable" + blocked reason, new: "Remove or change the items marked Unavailable to carry on." | "Change" (to P3) | §2.5 |
| P5-12 | Check and pay | **Payment failed** | Payment tried and declined (C2), or Checking payment found it was declined | The message replaces the progress. The basket, pickup time and name are kept. Focus moves to the message, which is announced. | "Your payment didn't go through. You haven't been charged. Check your details and try again." | "Try again" (new key): P5-4. "Back to basket": P3-6. | C2, §5.6, §5.7 |
| P5-13 | Check and pay | Refused before payment | R1 to R4 from Paying or Checking payment | R1: P3-8. R2: P3-9. R3: P3-10. R4: P4-6. | (as listed) | — | C2a, R1 to R4, §5.6 |
| P5-13a | Check and pay | Refused before payment: limit broken (server-only guard) | G1: the server refuses a checkout with a missing first name, a first name over 20 characters, or an item quantity below 1 or over 10. The phone normally stops all of these first (P2-5, P5-2). | Back on P5, not charged. The basket, pickup time and name are kept. The field at fault shows its message, and focus moves to it (the first-name field, or the affected item in the summary). The next "Pay and place order" uses a new key. | Missing name: "Enter your first name so we know who to call at the counter." Name too long: "Use up to 20 characters." Quantity over 10: "You can order up to 10 of each item." Quantity below 1: "The lowest quantity is 1." The quantity messages come with "Change" to P3. | Fix it, then "Pay and place order" | C2a, §3 (limits), §5.7 |
| P5-14 | Check and pay | Paid just before a pause, availability change or end of hours | Payment taken before the change | Goes to P6 Received as normal. An item that has since become unavailable goes through P6-10. | (P6) | — | §5.6, §5.8 |
| P5-15 | Check and pay | Request never arrived | A Checking payment outcome | Goes to P3-7. | (P3-7) | — | §5.6 |

### 4.7 P6 Order page: status

Every P6 state shows:

- "Order {n}" and "for {first name}";
- the status label and description;
- the pickup line, in every status: "ASAP" or "Pickup at {time}";
- the timestamps, items and payment block.

**Ready-by line (contract §3, Phase 4 clarification; UI Q6):** shown **only while the status is Received or Being made**. On ASAP orders it is one line: "Ready around {time}", or the time-added line after Add 5 min (P6-20); if the moved time passes too, "Ready around {time}" again with the moved time (P6-19). On scheduled orders it is empty unless the time-added line applies (under "Pickup at {time}"). It is **not shown** on Ready, Picked up or Cancelled (P6-6 to P6-10, P6-22 to P6-26): there, "Ready {time}", "Picked up {time}" or "Cancelled {time}" says what happened. If Undo of Mark ready (B4) returns the order to Being made, the ready-by line comes back (P6-5).

The status label is always text (ground rule 7).

| ID | Screen | State | Trigger | What the customer sees | Copy | Action | Contract ref |
| --- | --- | --- | --- | --- | --- | --- | --- |
| P6-0 | Order page | First load | Opened from E3, E4 or P7 | The heading "Order {n}" if known, and loading where the status will be. | new: "Loading your order…" | None | — |
| P6-0a | Order page | First load, offline | No connection and nothing loaded yet | A message. No "Last updated". Retries automatically. | "Can't load your order. You're offline." | Retries automatically; "Back to menu" | §5.5 |
| P6-0b | Order page | First load, server | Server error or timeout on first load (the phone has a connection) | A message. No "Last updated". Retries automatically, as in the §5.5 offline pattern. | new: "Can't load your order right now. We'll keep trying." | Retries automatically; "Try again"; "Back to menu" | §5.5 |
| P6-0c | Order page | Not found | The order isn't on the server, the link is invalid, or the order is from an earlier day (CoS Q5) | A message; no status. | new: "We can't find this order. If you need help, talk to us at the counter." | "Back to menu" | — |
| P6-1 | Order page | **Received** (ASAP) | Order created (C1), or Undo of Start making (B2) | The status, description, "Ready around {time}", "Placed {time}" and "Cancel order". | "Received" / "We've got your order. We'll start making it soon." / "Ready around {time}" / "Placed {time}" / "Cancel order" | "Cancel order": P6-C | C1, B2, §6, §3 |
| P6-2 | Order page | **Received** (scheduled) | As P6-1, for a scheduled order. It stays like this through the tablet's Later today and start-by time (S8: the customer sees nothing change). | As P6-1, with the scheduled variant and no separate ready-by line. | "Received" / "We've got your order for {time}. We'll have it ready then." / "Pickup at {time}" / "Placed {time}" / "Cancel order" | "Cancel order": P6-C | C1, S8, §2.2, §6, §3 |
| P6-3 | Order page | Back to Received after undo | B2 | The status goes back to Received and "Cancel order" is offered again. No extra message; announced as a status change. | (P6-1 / P6-2) | "Cancel order" | B2, §5.2, §5.8, OQ 1 |
| P6-4 | Order page | **Being made** | B1, or Undo of Mark ready (B4) | The status and description. "Cancel order" isn't offered. | "Being made" / "Your order is being made now." | None (swap or refund if flagged) | B1, B4, §6 |
| P6-5 | Order page | Back to Being made after undo | B4 within the 10 s window | The status goes back to Being made and "Ready {time}" goes. The ready-by line comes back (4.7): on ASAP orders "Ready around {time}", or the time-added line if a moved time is still in the future. The Running late wording shows if it applies (P6-19). No in-page alert, urgent announcement or push happened, and none happens. | (P6-4) | — | B4, S10, OQ 1 |
| P6-6 | Order page | **Ready** (not yet confirmed) | B3 | The status, description and "Ready {time}", straight away. The ready-by line ("Ready around {time}" or the time-added line) is no longer shown; the pickup line ("ASAP" or "Pickup at {time}") stays (4.7). No alert, vibration or urgent announcement yet. | "Ready" / "Your order is ready. Pick it up at the counter." / "Ready {time}" | None | B3, §6 |
| P6-7 | Order page | **Ready confirmed** | S10: 10 s after B3, and the order is still Ready | The in-page Ready alert (visual plus vibration, no sound). The urgent announcement. Push: "Order {n} is ready. Pick it up at the counter." | (P6-6 copy) + push "Order {n} is ready. Pick it up at the counter." | None | S10, B3, OQ 1, OQ 7, CoS Q11 |
| P6-8 | Order page | Picked up within the undo window | B5 before S10 | Goes straight to P6-10. No Ready alert or push. | (P6-10) | — | B5, §5.8 |
| P6-9 | Order page | Ready, pickup overdue | S3: the later of Ready + 15 min, or pickup time + 15 min | As P6-6, plus an info banner on the order page (no flag label), shown while the condition holds. One push: "Order {n} is waiting at the counter." Announced politely, once. | "Your order is waiting at the counter." | None | S3, §5.4, §6, OQ 13 |
| P6-10 | Order page | **Picked up** | B5 | The status, description and "Picked up {time}". No order actions. | "Picked up" / "You've picked up this order. Enjoy!" / "Picked up {time}" | "Back to menu" | B5, §6 |

### 4.8 P6 Order page: flags, lines, items and choices

| ID | Screen | State | Trigger | What the customer sees | Copy | Action | Contract ref |
| --- | --- | --- | --- | --- | --- | --- | --- |
| P6-11 | Order page | **Swap or refund needed** | B6 on this order, or B8 affecting an item in it, while the order is Received or Being made | The label shows **once** for the order, with the status (never instead of it). Below it, **one notice per Unavailable item**. Each notice has the item's own minutes, updated each minute without an announcement. The item itself shows "Unavailable". If Received, "Cancel order" is still offered. One push per item. Announced urgently when each item becomes Unavailable. | Label: "Swap or refund needed". Per item: "Sorry, {item} is unavailable. Choose a swap or a refund for it." / "Choose within {m} min or we'll refund it." Item label: "Unavailable". Buttons: "Choose a swap", "Refund this item" (accessible names "Choose a swap for {item}", "Refund this item, {item}"; QA #1, WCAG 2.5.3). Push per item: "Sorry, {item} is unavailable. Choose a swap or a refund." | "Choose a swap": P6-S. "Refund this item": P6-15. | B6, B8, §2.5, §5.1, §6, OQ 5, OQ 6 |
| P6-11a | Order page | 1 minute left | An item's window reaches 1 minute or less (the per-item line then reads "Choose within 1 min or we'll refund it.") | A warning shown in that item's notice and announced once. Shown once per window. | new: "1 minute left to choose for {item}. After that, we'll refund it." | As P6-11 | §5.1 Time left, DS countdown guidance |
| P6-11b | Order page | Order-level summary | P7 panel only (the order page shows per-item notices instead) | The flag label with the soonest window. | "Swap or refund needed" + new: "Choose within {m} min" ({m} = window ending soonest) | "View order" | §5.1 Time left |
| P6-12 | Order page | Swapped item unavailable again | B6 or B8 on a Swapped item | As P6-11 for the swapped-in item, with a new window. "Swapped from {old item}" stays under it ({old item} = the original). The refund is what was actually paid for it. | As P6-11, with {item} = the swapped-in item; "Swapped from {old item}" | As P6-11 | B6, B8, §2.4, §5.1, OQ 11 |
| P6-12a | Order page | Menu item made available again | B9, while an item on this order is Unavailable | Nothing changes on the order. The notice and its window carry on. | — | As P6-11 | B9, §2.5 |
| P6-S1 | Swap picker | List | "Choose a swap" | A heading, then available menu items whose lowest unit price is no more than the unit price paid for the item, each with its price. Unavailable menu items aren't listed. The item's own time left stays visible. | new: heading "Choose a swap for {item}"; hint "You can choose anything that costs the same or less. We'll refund any difference." + "Choose within {m} min or we'll refund it." | Tap a menu item: P2-8. Back: P6. | C5, §5.1 Swaps, OQ 2 |
| P6-S2 | Swap picker | No swaps available | No available menu item at the same or lower unit price | A message, with the refund choice right there. | new: "There's nothing available to swap at this price." + "Refund this item" (accessible name "Refund this item, {item}") | "Refund this item": P6-15. Back: P6. | C5, OQ 2 |
| P6-S3 | Swap picker | Loading | Opened while the menu loads | Loading where the list will be. | new: "Loading swaps…" | Back | — |
| P6-S4 | Swap picker | Window ended or order cancelled while open | S1, or a system cancellation | Closes; P6 shows P6-17, P6-18 or the conflict message. | (as listed) | — | S1, §5.8 |
| P6-S5 | Swap picker | Offline | The connection drops while the picker is open (it can't be opened while offline, because "Choose a swap" is blocked on P6-N1) | The offline notice shows, as on P6-N1. The list stays as last loaded, so the customer can still look, but no menu item can be chosen: each is blocked, with the reason next to the list and tied to each menu item as its description. If P6-S2 was showing, "Refund this item" can't be used, with its own reason. If the list hadn't loaded yet (P6-S3), the offline notice and the reason replace "Loading swaps…". The item's time left keeps counting down locally, with the P6-N1a note (and its "time's up" note if the local count ends). Focus doesn't move; the offline notice is announced politely (section 6, item 4). **Back online:** the block lifts and the list refreshes (availability and prices), showing P6-S1 or P6-S2; if S1 or a system cancellation happened meanwhile, P6-S4 applies. **Focus on back online:** if the control that had focus is still on screen after the refresh (the same menu item, even if it has moved in the list, or Back), focus stays on it. If it's gone (that menu item is no longer listed, the list changed between P6-S1 and P6-S2, "Refund this item" went away, or the list had not loaded), focus moves to the "Choose a swap for {item}" heading. Moving focus adds no announcement of its own; only the polite back-online announcement is made (section 6, item 4). If P6-S4 applies, focus moves to the message on P6 (section 6, item 6). | "You're offline. Last updated {time}." (`conn.offline`) + new: "You can choose a swap once you're back online." (`blocked.swap_offline`). On P6-S2 instead, new: "You can refund once you're back online." (`blocked.refund_offline`). Time left: "Choose within {m} min or we'll refund it." + new: "You're offline, so this time may be out of date." (`countdown.offline`); after the local end, new: "Time's up. We'll show what happened when you're back online." (`countdown.offline_ended`) | Wait (unblocks on its own). Back: P6 ("Back to Order {n}"), which shows P6-N1. | §5.5, §5.1 Time left |
| P6-13 | Order page | Swap in progress | "Swap for {menu item}" sent | See P2-9. | "Swapping…" | — | C5 |
| P6-14 | Order page | **Swapped** (success) | C5 accepted | Back on P6. The item shows the new menu item and options, the same quantity, "Swapped" and "Swapped from {old item}". The confirmation is announced. It stays until the customer closes it, another outcome replaces it, or the customer leaves the order page. The label goes if no item is Unavailable. If a difference was refunded: "Partly refunded" and "Total refunded {amount}". | "Thanks, we'll make {new item} instead." / "Swapped" / "Swapped from {old item}" | "Close" on the confirmation (accessible name "Close message") | C5, §2.4, §6 |
| P6-15 | Order page | Refund in progress (request) | "Refund this item" tapped (no confirmation, CoS Q13) | The button shows progress and can't be tapped again. | new: "Refunding…" | Wait | C6, §5.7 |
| P6-16 | Order page | **Item refunded** (customer), not the last item | C6 accepted, other items still to be made | The item shows "Item refunded". The confirmation is announced. It stays until the customer closes it, another outcome replaces it, or the customer leaves the order page. "Partly refunded" and "Total refunded {amount}". The label goes if no item is Unavailable. | "We've refunded {amount} for {item}." / "Item refunded" / "Partly refunded" | "Close" on the confirmation (accessible name "Close message") | C6, §2.4 |
| P6-17 | Order page | **Item refunded** (system), not the last item | S1: 5 min after B6 or B8 with no choice | The item shows "Item refunded", with a message. Push: "We've refunded {amount} for {item}." Any open swap picker or swap mode closes. | "We didn't hear back, so we've refunded {amount} for {item}." / "Item refunded" | — | S1, §5.1, OQ 5 |
| P6-18 | Order page | Choice crossed with the end of the window | C5 or C6 reached the server after S1 | A message; the item shows "Item refunded". | "We've already refunded {item}." | — | §5.1, §5.8 |
| P6-19 | Order page | **Running late** | S2: the ready-by time (original or moved) passed while Received or Being made; or B4 back into Being made after the ready-by time | The status is unchanged, plus the flag wording. It replaces any time-added line. ASAP: the ready-by line shows "Ready around {time}" with the current ready-by time (the moved time if Add 5 min was used), so there is still exactly one ready-by line. Scheduled: "Pickup at {time}" only. In-app only. Announced politely. | "Running late. We're working on it." | — | S2, B4, §5.3, §6, OQ 6 |
| P6-20 | Order page | **Time-added line** | B7 "Add 5 min", while the new ready-by time is in the future | The Running late wording is replaced by the time-added line (not a flag). ASAP: the time-added line **replaces** "Ready around {time}", so there is only one ready-by line. Scheduled: "Pickup at {time}" stays, and the line is added under it. Announced politely. | "Now ready around {time}." | — | B7, §2.1, §3, §5.3, §6, OQ 12 |
| P6-21 | Order page | Two flags at once | Running late (or the time-added line) and Swap or refund needed at the same time | Both show with the status. Swap or refund comes first, because it needs action. | (P6-11 + P6-19 / P6-20) | As P6-11 | §2.1 |

### 4.9 P6 Order page: Cancelled

Shown in this order: the status label, the customer reason label, the customer description (§2.3). Then "Cancelled {time}", the items with their item states, the payment state and the totals.

| ID | Screen | State | Trigger | What the customer sees | Copy | Action | Contract ref |
| --- | --- | --- | --- | --- | --- | --- | --- |
| P6-22 | Order page | **Cancelled**, Cancelled by you | C3 accepted | As above, with "Refunded" (or "Refund in progress") and "Total refunded {amount}". Announced. **If cancelled during swap or refund** (C3 while Received with the flag; the phone side of tablet OC-44): the "Swap or refund needed" label, every per-item notice, its time left, 1-minute warning and buttons are dropped, and no choice windows remain. Each item keeps its item state: an Unavailable item still shows "Unavailable", plus "Swapped from {old item}" if it had one, because cancelling isn't a way out of Unavailable (contract §2.4). Items already Swapped or Item refunded keep those labels. Nothing reads as still to be made, since the status is Cancelled. | "Cancelled" / "Cancelled by you" / "You cancelled this order. We've refunded {amount}." / "Cancelled {time}" | "Back to menu" | C3, §2.3, §5.2, §6 |
| P6-23 | Order page | **Cancelled**, All items unavailable | The last item still to be made was refunded (C6 or S1) | **Only** the Cancelled view. No separate "We've refunded {amount} for {item}." message. {amount} = Total refunded (the whole amount paid). "Refunded". If it came from S1, push: "Order {n} was cancelled: All items unavailable." | "Cancelled" / "All items unavailable" / "Sorry, nothing in this order was available. We've refunded {amount}." | "Back to menu" | C6, S1, §2.3, §5.1, §6 |
| P6-24 | Order page | **Cancelled**, Not made before closing | S4 while Received or Being made | As above, with "Refunded". Push: "Order {n} was cancelled: Not made before closing." | "Cancelled" / "Not made before closing" / "Sorry, we couldn't make your order before closing. We've refunded {amount}." | "Back to menu" | S4, §2.3, §5.4, §6, OQ 4 |
| P6-25 | Order page | **Cancelled**, Not picked up | S4 while Ready | As above. The payment state stays "Paid" (no automatic refund). Push: "Order {n} was cancelled: Not picked up." | "Cancelled" / "Not picked up" / "This order wasn't picked up before closing. If you need help, talk to us at the counter." | "Back to menu" | S4, §2.3, §5.4, §6, OQ 4 |
| P6-26 | Order page | Customer action lost to a system cancellation | Cancel, swap or refund refused because a closing sweep or the S1 refund of the last item got there first | The message first, then the Cancelled view (P6-23 or P6-24 / P6-25). Focus moves to the message. | "This order was cancelled before your change went through." | "Back to menu" | §5.8 |

### 4.10 P6-C Cancel confirmation

| ID | Screen | State | Trigger | What the customer sees | Copy | Action | Contract ref |
| --- | --- | --- | --- | --- | --- | --- | --- |
| P6-C1 | Cancel confirmation | Open | "Cancel order" on a Received order | A dialog; focus moves into it. | "Cancel order {n}? We'll refund {amount}." / "Cancel order", "Keep order" | "Cancel order": P6-C2. "Keep order": closes, and focus goes back to "Cancel order". | C3, §5.2 |
| P6-C2 | Cancel confirmation | Cancelling | "Cancel order" in the dialog | The button shows progress and can't be tapped again; "Keep order" can't be used. | new: "Cancelling…" | Wait | C3, §5.7 |
| P6-C3 | Cancel confirmation | Success | C3 accepted | The dialog closes; P6-22 shows. | (P6-22) | — | C3 |
| P6-C4 | Cancel confirmation | Too late (barista started while it was open) | B1 while the dialog is open | The dialog closes by itself and the message shows. The status is Being made. Focus moves to the message, which is announced. | "We've already started making your order, so it can't be cancelled now. If you need help, talk to us at the counter." | — | B1, §5.2 |
| P6-C5 | Cancel confirmation | Too late (crossed requests or an out-of-date screen) | C4: refused because the order is Being made or later | The dialog closes and the same message shows. The status shown is the current one. | Same as P6-C4 | — | C4, §5.2, §5.8 |
| P6-C6 | Cancel confirmation | System cancellation got there first | A closing sweep, or S1 refunding the last item, before the request | The dialog closes; P6-26 shows. | "This order was cancelled before your change went through." | — | §5.8 |
| P6-C7 | Cancel confirmation | Offline | The connection drops while it's open | "Cancel order" in the dialog can't be used; the reason sits next to it. | "You're offline. Last updated {time}." + new: "You can cancel once you're back online." | "Keep order" | §5.5 |
| P6-C8 | Cancel confirmation | Item marked unavailable while it's open | B6 or B8 while open | The dialog stays (cancel is still allowed). P6-11 appears behind it and is announced. | (P6-11) | As P6-C1 | B6, B8, §5.1 |

### 4.11 P6 Payment block

| ID | Screen | State | Trigger | What the customer sees | Copy | Action | Contract ref |
| --- | --- | --- | --- | --- | --- | --- | --- |
| P6-P1 | Payment | **Paid** | Order created, nothing refunded | The payment state and total. | "Paid" / "Total {amount}" | — | §3 |
| P6-P2 | Payment | **Partly refunded** | An item refund or swap price difference, with the order still standing | The state, total paid and total refunded. | "Partly refunded" / "Total {amount}" / "Total refunded {amount}" | — | C5, C6, S1, §3 |
| P6-P3 | Payment | **Refunded** | The order was Cancelled with a full refund | The state, total paid and total refunded. | "Refunded" / "Total {amount}" / "Total refunded {amount}" | — | C3, C6, S1, S4, §3 |
| P6-P4 | Payment | **Refund in progress** | A refund was asked for but isn't confirmed yet (the stub is instant, so this is rarely seen) | The state, and the amounts as they will be. | "Refund in progress" / "Total {amount}" / "Total refunded {amount}" | — | §5.6, A7 |
| P6-P5 | Payment | Refund confirmed | S7 | The state updates to Partly refunded or Refunded. Announced politely. | (P6-P2 / P6-P3) | — | S7 |

### 4.12 P6 Connection and notifications

| ID | Screen | State | Trigger | What the customer sees | Copy | Action | Contract ref |
| --- | --- | --- | --- | --- | --- | --- | --- |
| P6-N1 | Order page | Offline | The connection drops after a load | The last known order and status stay, with a notice that stays. Order actions can't be used, and the reason sits next to them. | "You're offline. Last updated {time}." + blocked reason, new: "You can cancel, swap or refund once you're back online." (only names the actions the current state allows; omitted if none) | None. Retries automatically. | §5.5, §3 Last updated |
| P6-N1a | Order page | Offline with a countdown running | Offline (or reconnecting) while an item is Unavailable | Each item's "{m}" keeps counting down locally from its window end time, rounded up and never 0. The 1-minute warning (P6-11a) still shows locally. A note under each notice says the time may be out of date. If the local time reaches the end while still offline, the phone doesn't claim a refund: the line changes to a "time's up" note. On reconnect, the server's result replaces all of this: P6-17 or P6-23 if the system refunded, P6-14 / P6-16 if a choice had landed, or the notice with the server's {m} if the window is still open. | "Choose within {m} min or we'll refund it." + new: "You're offline, so this time may be out of date." After the local end, new: "Time's up. We'll show what happened when you're back online." | None while offline (actions blocked, P6-N1) | §5.1 Time left, §5.5 |
| P6-N2 | Order page | Reconnecting | Retrying | The notice changes while retrying. | "Reconnecting…" | None | §5.5 |
| P6-N3 | Order page | Back online | Reconnected | The full current order is fetched (not a replay) and the notice goes. Any status change since is shown and announced. Ready shows even if the push was missed. Refunds made while offline when a window ended are shown (P6-17 / P6-23). | — | — | §5.5 |
| P6-N4 | Order page | Action result unknown | Cancel, swap or refund was sent and the connection dropped before the reply | The progress stays until reconnect, then the real result. If the order is now Cancelled: the message, then the Cancelled view. Otherwise: the unchanged status, with the action offered again if it's still allowed. | "Order {n} was cancelled: {customer reason label}." (then the Cancelled view) | As the state allows | §5.5 |
| P6-N5 | Order page | Notifications offer | Order placed, notifications not yet decided, and the phone supports web push | The offer, below the status. | new: "Get a notification when your order is ready." / "Turn on notifications" / "Not now" | "Turn on notifications" opens the phone's permission prompt | C7, §5.9, OQ 7, CoS Q10 |
| P6-N6 | Order page | Notifications on | Permission granted and stored | A confirmation, and a control to turn them off. | new: "Notifications are on. We'll tell you when your order is ready." / "Turn off notifications" | Turn off | C7 |
| P6-N7 | Order page | Notifications off | Turned off, or "Not now" | A control to turn them on, and a reminder to keep the page open. | new: "Notifications are off. Keep this page open to see when your order is ready." / "Turn on notifications" | Turn on | C7, §5.9 |
| P6-N8 | Order page | Notifications blocked or unsupported | Browser permission denied, or the phone doesn't allow web push here | A plain note. No button that can't work. No add-to-home-screen prompt (CoS Q10). | new: "We can't send notifications on this phone. Keep this page open to see when your order is ready." | — | §5.9, OQ 7 |
| P6-N9 | Order page | Saved on this phone (shown once, after placing) | First view after C1 | A short note so guests know how to come back. | new: "This order is saved on this phone. Open {cafe site} again to find it." | "Close" (accessible name "Close message") | A12, CoS Q12 |

### 4.13 P7 Your orders

| ID | Screen | State | Trigger | What the customer sees | Copy | Action | Contract ref |
| --- | --- | --- | --- | --- | --- | --- | --- |
| P7-1 | Your orders | One order today | The phone remembers one order today | A panel at the top of P1 with the order number and the live status label. | new: heading "Your order"; "Order {n}" plus the status label; "View order" (accessible name "View order {n}") | "View order": P6 | A12, CoS Q5 |
| P7-2 | Your orders | Several orders | More than one remembered today | Heading "Your orders". Open orders first, then "Earlier today" with the Picked up and Cancelled ones. | new: "Your orders" / "Earlier today" | "View order" for each | A12, CoS Q5 |
| P7-3 | Your orders | Needs action | An open order has Swap or refund needed | The flag label and the soonest time left, with the status (P6-11b). | "Swap or refund needed" + new: "Choose within {m} min" | "View order" | §2.1, §5.1 |
| P7-4 | Your orders | Ready | An order is Ready | The status label in the panel. | "Ready" | "View order" | B3 |
| P7-5 | Your orders | None | No orders remembered today | No panel. | — | — | A12 |
| P7-6 | Your orders | Offline | No connection | The last known status labels, with "Last updated {time}". | "Last updated {time}" | "View order" (opens P6-N1) | §3, §5.5 |
| P7-7 | Your orders | Order not found, or day ended | A remembered order isn't on the server, or the day has ended | Quietly removed from the panel. | — | — | CoS Q5 |

### 4.14 Coverage check against contract revision 4

| Contract item | Inventory rows |
| --- | --- |
| Statuses: Received, Being made, Ready, Picked up, Cancelled | P6-1 to P6-10, P6-22 to P6-26 |
| Checkout states: Basket, Paying, Checking payment, Payment failed | P3-1 to P3-10, P5-4, P5-6, P5-7, P5-12 |
| Flags: Swap or refund needed, Running late, Pickup overdue (customer reminder) | P6-11, P6-11a, P6-11b, P6-12, P6-19, P6-21, P6-9, P7-3 |
| Time-added line | P6-20 |
| Item states: Unavailable, Swapped, Item refunded, "Swapped from" | P6-11, P6-12, P6-14, P6-16, P6-17, P6-18 |
| Cancellation reasons (4) | P6-22, P6-23, P6-24, P6-25 |
| Payment states (4) and totals | P6-P1 to P6-P5 |
| Menu availability (§2.5) | P1-4, P1-5, P1-6, P2-2, P2-3, P2-4, P2-7, P3-4, P3-5, P5-11a, P6-12a |
| B1 / B2 / B3 / B4 / B5 | P6-4, P6-C4 / P6-3 / P6-6 / P6-5 / P6-8, P6-10 |
| B6 / B7 / B8 / B9 | P6-11, P6-12 / P6-20 / P1-4, P2-2, P2-3, P2-7, P3-4, P6-11, P6-12 / P1-5, P3-5, P6-12a |
| C1 / C2 / C2a / C3 / C4 | P5-5, P6-1, P6-2 / P5-12 / P5-13, P5-13a, P3-8 to P3-10, P4-6 / P6-C1 to C3, P6-22 / P6-C5 |
| C5 / C6 / C7 | P6-S1, P2-8, P6-14 / P6-15, P6-16, P6-23 / P6-N5 to P6-N8 |
| S1 / S2 / S3 / S4 / S5 | P6-17, P6-23 / P6-19 / P6-9 / P6-24, P6-25 / P0-2, P5-9 |
| S6 / S7 / S8 / S9 / S10 | P0-3 / P6-P5 / P6-2 (customer sees nothing) / P0-1, P0-1a, P1-10, P4-7, P5-8 / P6-7 |
| R1 / R2 / R3 / R4 | P3-8 / P3-9 / P3-10 / P4-6 |
| §5.1 unavailable, §5.2 cancel, §5.3 late, §5.4 never picked up | P6-11 to P6-18, P6-S1 to S5 / P6-C1 to C8 / P6-19, P6-20 / P6-9, P6-25 |
| §5.5 offline (including first load), server unreachable, action before dropping | P0-4 to P0-6, P1-7, P1-8, P2-11, P5-7, P5-10, P5-11, P6-0a, P6-0b, P6-N1, P6-N1a, P6-N2 to N4, P6-S5, P6-C7, P7-6 |
| §5.6 checkout outcomes | P5-5, P5-6, P5-12, P5-13, P5-14, P5-15, P3-7 |
| §5.7 duplicate submit and key rules | P5-4, P5-6, P5-12, P4-6, P2-9, P6-15, P6-C2 |
| §5.8 conflicts | P6-C4, P6-C5, P6-C6, P6-3, P6-18, P6-26, P2-12, P6-8, P5-14 |
| §5.9 push not available | P6-N7, P6-N8 |
| Push texts (§6) | P6-7, P6-9, P6-11, P6-17, P6-23, P6-24, P6-25 |

---

## 5. Copy deck

### 5.1 Locked copy (word for word from contract revision 4 and the glossary; don't edit here)

| Key | Location | Text | Ref |
| --- | --- | --- | --- |
| status.received | P6 status label | Received | §6 |
| status.received.desc | P6-1 | We've got your order. We'll start making it soon. | §6 |
| status.received.desc_scheduled | P6-2 | We've got your order for {time}. We'll have it ready then. | §6 |
| status.being_made | P6 status label | Being made | §6 |
| status.being_made.desc | P6-4 | Your order is being made now. | §6 |
| status.ready | P6 status label | Ready | §6 |
| status.ready.desc | P6-6 | Your order is ready. Pick it up at the counter. | §6 |
| status.picked_up | P6 status label | Picked up | §6 |
| status.picked_up.desc | P6-10 | You've picked up this order. Enjoy! | §6 |
| status.cancelled | P6 status label | Cancelled | §6 |
| reason.customer | P6-22 | Cancelled by you | §2.3, §6 |
| reason.customer.desc | P6-22 | You cancelled this order. We've refunded {amount}. | §6 |
| reason.all_items_unavailable | P6-23 | All items unavailable | §2.3, §6 |
| reason.all_items_unavailable.desc | P6-23 | Sorry, nothing in this order was available. We've refunded {amount}. | §6 ({amount} = Total refunded) |
| reason.not_made_before_closing | P6-24 | Not made before closing | §2.3, §6 |
| reason.not_made_before_closing.desc | P6-24 | Sorry, we couldn't make your order before closing. We've refunded {amount}. | §6 |
| reason.not_picked_up | P6-25 | Not picked up | §2.3, §6 |
| reason.not_picked_up.desc | P6-25 | This order wasn't picked up before closing. If you need help, talk to us at the counter. | §5.4, §6 |
| flag.swap_or_refund_needed | P6-11, P7-3 | Swap or refund needed | §5.1, §6 |
| notice.item_unavailable | P6-11 (per item) | Sorry, {item} is unavailable. Choose a swap or a refund for it. | B6, §5.1, §6 |
| notice.time_left | P6-11 (per item), P6-S1 | Choose within {m} min or we'll refund it. | B6, §5.1, §6 |
| flag.running_late | P6-19 | Running late. We're working on it. | §6, S2 |
| line.time_added | P6-20 | Now ready around {time}. | §5.3, §6, B7 |
| flag.pickup_overdue.customer | P6-9 | Your order is waiting at the counter. | §6, S3 |
| item.unavailable | Item and option label (P1, P2, P3, P5, P6) | Unavailable | §2.4, §2.5 |
| item.swapped | Item label | Swapped | §2.4 |
| item.swapped_from | Under the item | Swapped from {old item} | §2.4 |
| item.item_refunded | Item label | Item refunded | §2.4 |
| action.choose_swap | P6-11 | Choose a swap | B6, glossary. Accessible name "Choose a swap for {item}" (contains the visible label). |
| action.refund_item | P6-11, P6-S2 | Refund this item | B6, C6. Accessible name "Refund this item, {item}" (e.g. "Refund this item, Latte"), on P6-11 and P6-S2 (QA #1, WCAG 2.5.3 Label in Name). |
| action.swap_for | P2-8 | Swap for {menu item} | C5 |
| action.cancel_order | P6, P6-C | Cancel order | C3, §5.2 |
| action.keep_order | P6-C | Keep order | §5.2 |
| cancel.confirm | P6-C1 | Cancel order {n}? We'll refund {amount}. | §5.2 |
| cancel.too_late | P6-C4, P6-C5 | We've already started making your order, so it can't be cancelled now. If you need help, talk to us at the counter. | §5.2 |
| conflict.system_cancelled | P6-26, P6-C6, P2-12 | This order was cancelled before your change went through. | §5.8 |
| swap.success | P6-14 | Thanks, we'll make {new item} instead. | C5 |
| refund.item_success | P6-16 | We've refunded {amount} for {item}. | C6 |
| refund.window_ended | P6-17 | We didn't hear back, so we've refunded {amount} for {item}. | S1 |
| refund.already | P6-18 | We've already refunded {item}. | §5.1, §5.8 |
| checkout.pay_button | P5 | Pay and place order | C1, glossary |
| checkout.checking | P5-6 | Checking your payment… | §5.6 |
| checkout.failed | P5-12 | Your payment didn't go through. You haven't been charged. Check your details and try again. | §5.6 |
| checkout.try_again | P5-12 | Try again | §5.6 |
| checkout.back_to_basket | P5-12 | Back to basket | §5.6, glossary |
| checkout.connection_dropped | P3-7 | We couldn't send your order because the connection dropped. You haven't been charged. Your basket is saved. Please try again. | §5.6 |
| refusal.r1_closed | P3-8 | We're closed. Ordering ahead opens at {time}. You haven't been charged. Your basket is saved. | R1 |
| refusal.r2_paused | P3-9 | Ordering ahead is paused right now. You haven't been charged. Your basket is saved. Please try again in a few minutes. | R2 |
| refusal.r3_item | P3-10 | Sorry, {menu item} isn't available any more. You haven't been charged. Remove it or change it, then try again. | R3 |
| refusal.r3_option | P3-10 | Sorry, {option} isn't available any more. You haven't been charged. Remove it or change it, then try again. | R3 |
| refusal.r4_pickup | P4-6 | {time} isn't available any more. Choose another pickup time. You haven't been charged. | R4 |
| ordering.closed | P0-1 | We're closed. Ordering ahead opens at {time}. | S9, OQ 15, glossary "ordering hours" |
| ordering.paused | P0-2 | Ordering ahead is paused right now. Your basket is saved. Please try again in a few minutes. | S5 |
| ordering.resumed | P0-3 | Ordering ahead is back on. You can place your order now. | S6 |
| conn.first_load_offline | P6-0a | Can't load your order. You're offline. | §5.5, glossary "offline" |
| conn.offline | P0-4, P6-N1, P2-11, P6-S5, P6-C7, P5-7 | You're offline. Last updated {time}. | §5.5 |
| conn.reconnecting | P0-5, P6-N2 | Reconnecting… | §5.5 |
| conn.server_unreachable | P0-6, P1-8 | We can't take orders right now. Please try again in a few minutes. | §5.5 |
| conn.cancelled_while_offline | P6-N4 | Order {n} was cancelled: {customer reason label}. | §5.5 |
| detail.order_number | P6, P7 | Order {n} | §3 |
| detail.for_name | P6 | for {first name} | §3 |
| detail.asap | P4, P5, P6 | ASAP | §3 |
| detail.later_today | P4 | Later today | §3, glossary |
| detail.pickup_at | P5, P6 | Pickup at {time} | §3 |
| detail.ready_around | P6 (ASAP only, and only while Received or Being made; replaced by line.time_added after Add 5 min; shown again with the moved time if that time passes, P6-19; not shown on Ready, Picked up or Cancelled, 4.7) | Ready around {time} | §3 |
| detail.placed | P6 | Placed {time} | §3 |
| detail.ready_at | P6 | Ready {time} | §3 |
| detail.picked_up_at | P6 | Picked up {time} | §3 |
| detail.cancelled_at | P6 | Cancelled {time} | §3 |
| detail.last_updated | P7-6 | Last updated {time} | §3 |
| detail.item_line | P3, P5, P6 | {quantity} x {menu item} (e.g. "2 x Latte"), with options under it in menu order | §3 |
| detail.total | P3, P5, P6 | Total {amount} | §3 |
| detail.total_refunded | P6 | Total refunded {amount} | §3 |
| payment.paid | P6-P1 | Paid | §3 |
| payment.partly_refunded | P6-P2 | Partly refunded | §3 |
| payment.refunded | P6-P3 | Refunded | §3 |
| payment.refund_in_progress | P6-P4 | Refund in progress | §3 |
| push.ready | Push (S10) | Order {n} is ready. Pick it up at the counter. | §6 |
| push.item_unavailable | Push, one per item | Sorry, {item} is unavailable. Choose a swap or a refund. | §6 |
| push.window_ended | Push (S1, not the last item) | We've refunded {amount} for {item}. | §6 |
| push.window_ended_last | Push (S1, last item) | Order {n} was cancelled: All items unavailable. | §6 |
| push.pickup_overdue | Push (S3, once) | Order {n} is waiting at the counter. | §6 |
| push.closing_sweep | Push (S4) | Order {n} was cancelled: {customer reason label}. | §6 |

### 5.2 New screen copy (this file)

| Key | Location | Text | Notes |
| --- | --- | --- | --- |
| menu.heading | P1 | Menu | Glossary "menu". |
| menu.loading | P1-1 | Loading the menu… | |
| menu.from_price | P1-2 | from {amount} | Only when options change the price. |
| menu.basket_button | P1-2 | Basket ({count}) | Accessible name: "Basket, 1 item" when {count} is 1; "Basket, {count} items" otherwise (UI Q2). Just "Basket" (visible and accessible name) when empty. {count} = number of items in the basket (glossary "item": one line, so "2 x Latte" counts as 1). Translation: use the language's plural rules, not a fixed "s". |
| menu.item_added | P1-3 | {quantity} x {menu item} added to your basket. | Polite. |
| menu.none_available | P1-6 | Nothing's available to order right now. Please check back soon. | |
| menu.first_load_offline | P1-7 | Can't load the menu. You're offline. | Same pattern as the locked "Can't load your order. You're offline." |
| common.try_again | P1-7, P1-8, P6-0b | Try again | The same verb as the payment button, by design. |
| order.first_load_server | P6-0b | Can't load your order right now. We'll keep trying. | Order page only. The checkout wording ("We can't take orders right now…") isn't used here. |
| common.back_to_menu | P2-7, P3-3, P6-0a to P6-0c, P6-10, P6-22 to P6-26 | Back to menu | |
| common.close_message | P0-3, P6-N9, P6-14, P6-16 | Close | Accessible name "Close message". |
| common.back | Back action on P2, P3, P4, P5, P6-S (F1) | Back | UI Q1. Accessible name by screen: P2 add mode, P3: "Back to menu". P2 edit mode, P4: "Back to basket". P2 swap mode: "Back to swaps". P5: "Back to pickup time". P6-S: "Back to Order {n}". Each starts with the visible "Back". Not shown on P5 while Paying or Checking payment. |
| item.heading | P2 | {menu item} | |
| item.quantity_label | P2 | Quantity | Value announced as "Quantity {quantity}" when it changes. |
| item.decrease | P2 stepper | Decrease quantity | Accessible name of the minus button. |
| item.increase | P2 stepper | Increase quantity | Accessible name of the plus button. |
| item.option_unavailable_name | P2-2 | {option}, unavailable | Accessible name for an unavailable option; the visible label is the locked "Unavailable". |
| item.option_moved | P2-3 | {unavailable option} isn't available right now, so we've chosen {new option} instead. | Two different values, two placeholder names. |
| item.group_none | P2-4 | Sorry, there's no {option group} available right now. | {option group} in lower case, e.g. "milk". Blocked reason for "Add to basket". |
| item.add | P2-1 | Add to basket | |
| item.update | P2-6 | Update item | |
| item.now_unavailable | P2-7 | Sorry, {menu item} isn't available right now. | |
| blocked.qty_max | P2-5 | You can order up to 10 of each item. | Next to "Increase quantity" at 10. The cap comes from contract §3. |
| blocked.qty_min | P2-5 (add mode) | The lowest quantity is 1. | Next to "Decrease quantity" at 1. |
| blocked.qty_min_edit | P2-5 (edit mode) | The lowest quantity is 1. To take it out, remove it from your basket. | Next to "Decrease quantity" at 1. |
| swap.heading_mode | P2-8 | Swap for {menu item} | Heading and button share the same text. |
| swap.quantity | P2-8 | {quantity} x, the same as your order | A swap keeps the quantity. |
| swap.difference | P2-8 | We'll refund the difference of {amount}. | Only when above zero. Glossary "price difference". |
| blocked.swap_option_price | P2-8 | Costs more than your original item | Reason on an option that would push the unit price over what was paid. |
| swap.in_progress | P2-9 | Swapping… | |
| blocked.swap_offline | P2-11, P6-S5 | You can choose a swap once you're back online. | After conn.offline. On P6-S5, tied to each blocked menu item in the list. |
| blocked.refund_offline | P6-S5 (when P6-S2 is showing) | You can refund once you're back online. | Next to the blocked "Refund this item". Follows the `blocked.order_offline` rule of naming only the actions the state allows. |
| swap.picker_heading | P6-S1 | Choose a swap for {item} | |
| swap.picker_hint | P6-S1 | You can choose anything that costs the same or less. We'll refund any difference. | OQ 2. |
| swap.none | P6-S2 | There's nothing available to swap at this price. | Shown with "Refund this item". |
| swap.loading | P6-S3 | Loading swaps… | |
| countdown.one_minute | P6-11a | 1 minute left to choose for {item}. After that, we'll refund it. | Shown and announced once per window, when {m} first reads 1. |
| countdown.summary | P6-11b, P7-3 | Choose within {m} min | Order-level summary, using the soonest window. |
| countdown.offline | P6-N1a, P6-S5 | You're offline, so this time may be out of date. | Under each per-item notice while offline. The local countdown keeps running. |
| countdown.offline_ended | P6-N1a, P6-S5 | Time's up. We'll show what happened when you're back online. | Replaces the time-left line if the local count ends while offline. Never claims a refund. |
| basket.heading | P3 | Your basket | |
| basket.change | P3 | Change | Accessible name "Change {menu item}". |
| basket.remove | P3 | Remove | Accessible name "Remove {menu item}". |
| basket.removed | P3-2 | {menu item} removed from your basket. | Polite. Basket only; never for an item in an order. |
| basket.empty_title | P3-3 | Your basket is empty. | |
| basket.empty_body | P3-3 | Add something from the menu to get started. | |
| basket.option_unavailable | P3-4 | {option} isn't available right now. | Under an affected item, when an option is the cause. |
| blocked.basket_unavailable | P3-4, P3-10, P5-11a | Remove or change the items marked Unavailable to carry on. | Next to "Choose pickup time" / "Pay and place order". |
| basket.continue | P3 | Choose pickup time | |
| pickup.heading | P4 | When will you pick up? | |
| pickup.time_label | P4-2 | Pickup time | |
| pickup.continue | P4 | Continue | |
| pickup.choose | P4-3 | Choose a pickup time. | |
| blocked.pickup_none_left | P4-4 | There are no later pickup times left today. | Next to "Later today". |
| pickup.no_longer_valid | P4-5, P5-3 | {time} isn't available any more. Choose another pickup time. | Matches R4, without "You haven't been charged." (nothing was attempted). |
| pay.heading | P5 | Check and pay | Avoids "checkout" (glossary). |
| pay.name_label | P5 | Your first name | |
| pay.name_hint | P5 | We'll call this name at the counter. | |
| pay.name_missing | P5-2 | Enter your first name so we know who to call at the counter. | |
| pay.name_too_long | P5-2 | Use up to 20 characters. | The limit comes from contract §3. |
| pay.test_payment | P5-1 | Test payment. No real money is taken. | The developer-only fail switch is never shown to customers (CoS Q8). |
| pay.change | P5-1 | Change | UI Q3. Two links: items (to P3), accessible name "Change items"; pickup (to P4), accessible name "Change pickup time". |
| pay.change_pickup | P5-3 | Change pickup time | Visible text of the pickup link in P5-3; same as its accessible name in P5-1. |
| pay.paying | P5-4 | Paying… | Button text while Paying. |
| blocked.pay_closed | P5-8 | You can pay when ordering ahead opens at {time}. | |
| blocked.pay_paused | P5-9 | You can pay once ordering ahead is back on. | |
| blocked.pay_offline | P5-10 | You'll need a connection to pay and place your order. | |
| blocked.pay_server | P5-11 | You can pay once we can take orders again. | |
| order.loading | P6-0 | Loading your order… | |
| order.not_found | P6-0c | We can't find this order. If you need help, talk to us at the counter. | Reuses the counter-help phrase from §5.2. |
| blocked.order_offline | P6-N1 | You can cancel, swap or refund once you're back online. | Names only the actions the state allows: Being made with an unavailable item → "You can swap or refund once you're back online."; Received with no unavailable item → "You can cancel once you're back online."; none allowed → omitted. |
| blocked.cancel_offline | P6-C7 | You can cancel once you're back online. | |
| cancel.in_progress | P6-C2 | Cancelling… | |
| refund.in_progress | P6-15 | Refunding… | |
| notify.offer | P6-N5 | Get a notification when your order is ready. | |
| notify.turn_on | P6-N5, P6-N7 | Turn on notifications | |
| notify.not_now | P6-N5 | Not now | |
| notify.on | P6-N6 | Notifications are on. We'll tell you when your order is ready. | C7 confirmation. |
| notify.turn_off | P6-N6 | Turn off notifications | |
| notify.off | P6-N7 | Notifications are off. Keep this page open to see when your order is ready. | C7 confirmation. |
| notify.unsupported | P6-N8 | We can't send notifications on this phone. Keep this page open to see when your order is ready. | |
| order.saved_here | P6-N9 | This order is saved on this phone. Open {cafe site} again to find it. | {cafe site} stays a placeholder (CoS Q12). |
| orders.heading_one | P7-1 | Your order | |
| orders.heading_many | P7-2 | Your orders | |
| orders.earlier | P7-2 | Earlier today | |
| orders.view | P7 | View order | Accessible name "View order {n}". |

### 5.3 Glossary notes

Revision 4 added "menu", "order page", "Later today", "time-added line", "ordering hours", "refused before payment" and "checkout attempt". This file uses them as defined. Two small notes remain for the Chief of Staff (not blocking):

- "removed from your basket" is basket-only copy. The glossary bans "Removed" for item states; this use is before an order exists. A usage note under **basket** would prevent confusion.
- "Paying…" is the button text during Paying. A usage note under **Paying** would record that this one use of the internal state name is allowed.

---

## 6. Accessibility

1. **Labels.** Every input has a visible label: first name, quantity, option groups (as labelled groups), and pickup time choices. Icon-only controls get names (basket, close, "Decrease quantity", "Increase quantity"). Repeated buttons carry the item or order in their accessible name ("Remove Latte", "Choose a swap for Latte", "Refund this item, Latte", "View order 42", "Change items", "Change pickup time"). The "Back" action names where it goes ("Back to basket"; F1, `common.back`). Accessible names always contain the visible text, starting with it where possible. Unavailable options are named "{option}, unavailable". Counts use singular and plural correctly ("Basket, 1 item").
2. **Status is never shown by colour alone** (ground rule 7). The status label, flag label, notices, time-added line and item-state labels are always text. Any icons are decorative and hidden from assistive technology.
3. **Blocked controls stay visible**, with the reason in text next to them, tied to the control as its description. This covers quantity limits, unavailable items in the basket, closed, paused, offline, server unreachable, swap options that cost more, and cancel or swap while offline.
4. **Live-region announcements on P6** (Design Systems rule). An announcement gives the order number, the status label, and the reason label or flag label where there is one. Descriptions aren't read out; they're on screen. Examples: "Order 42, Being made." / "Order 42, Cancelled, Cancelled by you." / "Order 42, Being made, Swap or refund needed." / "Order 42, Received, Running late."
   - **Urgent (interrupts):**
     - Ready, on **ready confirmed** (S10) only. Nothing is announced at B3. If B4 undoes it, nothing was announced. If B5 comes inside the window, Picked up is announced politely.
     - Swap or refund needed (each item becoming Unavailable).
     - The 1-minute warning.
     - Cancelled, with any reason.
     - The too-late message.
     - The system-cancellation conflict message.
     - Payment failed.
     - Refused before payment.
   - **Polite:**
     - Being made; going back to Received or Being made after an undo.
     - Running late; the time-added line; the pickup overdue info banner (once).
     - Swap and refund confirmations; the refund when a window ends; refund confirmed (S7).
     - Offline, reconnecting and back online; closed, paused and resumed.
     - Basket added and removed; an item or option in the basket becoming unavailable.
   - Each change is announced once. Reconnecting doesn't re-announce the current state unless it changed while offline.
   - The per-item countdown updates each minute **without** an announcement.
5. **Countdown** (WCAG 2.2.1, Design Systems rule). {m} is rounded up and never reads 0. Each item shows its own time left. One visible and announced warning comes at 1 minute left for each item (P6-11a). See CI-17 on the 2.2.1 exception.
6. **Focus.**
   - Dialogs (P6-C) take focus and give it back on close.
   - When a dialog or the swap picker closes by itself (P6-C4 to C6, P6-S4, P2-10, P2-12), focus moves to the message.
   - Inline errors move focus to the first field in error.
   - Refusal outcomes (P3-8 to P3-10, P4-6) put focus on the message.
   - After payment, focus starts on the "Order {n}" heading of P6.
   - Swap picker back online (P6-S5): focus stays on the focused control if it's still there; otherwise it moves to the "Choose a swap for {item}" heading, with no extra announcement.
7. **One-handed and on the move.** Main actions can be reached and hit easily while walking; sizing is Design's call. There are no gestures without a button. Everything works at 200% text zoom without losing the status or actions.
8. **In-page Ready alert** (CoS Q11). Visual plus vibration, no sound. It must be perceivable without vibration, respect reduced-motion settings, and fire only on ready confirmed.
9. **Times and amounts** are read as clock times and currency, not raw digits (A8, A9).

---

## 7. Contract issues

### 7.1 First-draft issues: how revision 4 resolved them

| First draft | Revision 4 resolution | Where it lands here |
| --- | --- | --- |
| CI-1 (P-1) stale status line | Header updated | — |
| CI-2 (P-2) Running late after Add 5 min | Time-added line "Now ready around {time}." is not a flag (§2.1, §5.3) | P6-19, P6-20 |
| CI-3 (P-3) several unavailable items | Label once per order, one notice per item (§5.1) | P6-11 |
| CI-4 (P-4) customer time left | "Choose within {m} min or we'll refund it." per item; the soonest window only for an order-level summary (§5.1) | P6-11, P6-11a, P6-11b, P7-3 |
| CI-5 (P-5) Ready alert timing | Ready confirmed, S10 | P6-6, P6-7, P6-8, section 6 |
| CI-6 (P-6) pickup time refused | R4 | P4-6 |
| CI-7 (P-7) unavailable item in the basket | §2.5, R3 | P3-4, P3-10, P5-11a |
| CI-8 (P-8) closed / near closing | Ordering hours, S9, R1 (OQ 15, proposal) | P0-1, P3-8, P4-7, P5-8 |
| CI-9 (P-9) last item refunded | Only the Cancelled view; {amount} = Total refunded | P6-23 |
| CI-10 (P-10) swap quantity and price | Quantity kept; compared per unit | P2-8, P6-S1 |
| CI-11 (P-11) action vs system cancellation | "This order was cancelled before your change went through." | P6-26, P6-C6, P2-12 |
| CI-12 (P-12) key on Try again | New key for Try again and after a refusal | P5-4, P5-12, P4-6 |
| CI-13 (P-13) "Your order was cancelled" | "Order {n} was cancelled: {customer reason label}." | P6-N4 |
| CI-14 (P-14) glossary terms | "menu" and "order page" added | 5.3 |
| CI-15 (P-15) pickup overdue once vs condition | Shown while the condition holds; one push | P6-9 |
| Q14 "Not picked up" next step | Description extended (OQ 4, confirmed) | P6-25 |

**No GAPs remain in this file.**

### 7.2 Second-draft contract issues (all resolved)

| # | Issue | Resolution | Where it lands here |
| --- | --- | --- | --- |
| CI-16 | R3 names one item, but a basket can have several affected items. | In revision 4, §5.6 R3: the message names the first affected item, and every affected item is marked "Unavailable". | P3-10 |
| CI-17 | WCAG 2.2.1: the choice window can't be extended. | In revision 4, §5.1: relies on the real-time exception, with the 1-minute warning and the push as mitigation. No "More time" action. | P6-11a, section 6 item 5 |
| CI-18 | "Isn't offered" vs showing unavailable options. | In revision 4, §2.5: unavailable options are shown, labelled "Unavailable", and can't be chosen. | P2-2, P2-8 |
| CI-19 | The default or chosen option becoming unavailable, or a whole option group being unavailable. | Accepted by the Chief of Staff as screen behaviour (U9). | P2-3, P2-4 |
| QA Checkpoint 2 | The quantity cap and first-name limit. | In contract §3, with a server-only guard that refuses a checkout that breaks a limit; this file points to §3. | P2-5, P5-2, P5-13a |

---

## 8. Assumptions

| # | Assumption | Why | How to validate |
| --- | --- | --- | --- |
| U1 | Most customers order one or two usual items, so one screen of options per item is enough. | Keeps the flow to menu, options, basket, pickup, pay. | Owner's order data; test with five regulars. |
| U2 | Customers are often walking or queueing, so status plus description is the most important line on P6. | Sets the order of content on P6. | Watch customers use a prototype outside the cafe. |
| U3 | The basket is kept in browser storage on the phone until it's paid for or the day ends (CoS Q7). The server sees nothing until "Pay and place order". | "Your basket is saved" copy; "barista sees nothing". | Build confirms. |
| U4 | On success the phone stores a private, unguessable order link (order ID plus access token, never shown), kept for today only (CoS Q5, Q6). | A12, P7, E2. | Build and security confirm. |
| U5 | The first name (up to 20 characters, contract §3) is remembered in browser storage on this phone and pre-filled next time (CoS Q4). | Saves typing on repeat orders. | Privacy check with the owner. |
| U6 | Live updates for the order page, menu availability and ordering banners arrive over the same connection. A tab left in the background reconnects when shown again. | Every live state. | Build. |
| U7 | The basket checks ordering hours, pause and availability live (banners and labels) as well as at checkout, so most customers never see a refusal. | Fewer R1 to R3 surprises. | Build confirms the menu feed carries availability and ordering state. |
| U8 | The phone knows the next opening time to fill {time} in "We're closed. Ordering ahead opens at {time}." | P0-1, R1. | Depends on A1 (owner's hours). |
| U9 | If the chosen or default option becomes unavailable on P2, the choice moves to the first available option in the group and says so. If every option in a group is unavailable, the menu item can't be added. | Every option has a default (CoS Q2), so the screen needs a rule when the default goes. | Confirmed by the Chief of Staff (CI-19). |

---

## 9. Open questions

The first draft's 14 questions are all answered (CoS Q1 to Q14) and built in above. The second draft's four questions are also answered; the Chief of Staff accepted every recommendation. **No open questions remain.**

1. **R3 with several affected items** (CI-16). **Answered:** R3 names the first affected item, and every affected item is marked "Unavailable" in the basket. Built into P3-10. In revision 4, §5.6 R3.
2. **The WCAG 2.2.1 exception for the choice window** (CI-17). **Answered:** rely on the real-time exception, with the 1-minute warning and the push as mitigation. There is no "More time" action. Built into P6-11a and section 6, item 5. In revision 4, §5.1.
3. **Unavailable options shown but not choosable** (CI-18). **Answered:** unavailable options are shown, labelled "Unavailable", and can't be chosen. Built into P2-2 and P2-8. In revision 4, §2.5.
4. **The rule when an option group's default goes unavailable** (CI-19, U9). **Answered:** the choice moves to the first available option, and the screen says so. If a whole option group is unavailable, the item can't be added. Built into P2-3 and P2-4.

---

## 10. Notes for other specialists

- **Build (phone):**
  - Support every state in section 4: Checking payment on reopen (E2) with the same key; a new key for "Try again" and after any refusal; the R1 to R4 outcomes; no queued actions while offline; showing the real result on reconnect (P6-N4).
  - Show live menu availability for menu items and options on P1, P2, P3 and P5, with B9 clearing basket labels live.
  - The ordering hours, paused and offline banners.
  - Ready alert and urgent announcement on S10 only.
  - Per-item countdowns, rounded up, with a 1-minute warning.
  - Offline countdown (P6-N1a): keep counting each window down locally from its end time, with "may be out of date" wording. Never show a refund, swap or cancellation the phone hasn't heard from the server. On reconnect, show the server's result.
  - Pickup line: on ASAP orders after Add 5 min, the time-added line replaces "Ready around {time}" (P6-20). If the moved time passes too, the line goes back to "Ready around {time}" with the moved ready-by time, alongside Running late (P6-19).
  - Ready-by line only while Received or Being made (4.7, contract §3 Phase 4 clarification): hide it on Ready, Picked up and Cancelled; show it again after B4. The pickup line shows in every status.
  - The swap and item-refund confirmations (P6-14, P6-16) have "Close" (`common.close_message`), like P0-3 and P6-N9.
  - The order page's first-load server failure uses order-loading copy (P6-0b), not the checkout message.
  - Swap picker offline (P6-S5): keep the loaded list visible, block every choice (and "Refund this item" on P6-S2) with its reason, keep Back working, and refresh the list on reconnect. After the refresh, keep focus on the focused control if it still exists (match menu items by identity, not position, so a reordered row keeps focus); otherwise move focus to the "Choose a swap for {item}" heading (focusable from script, not in the tab order), with no extra live-region message. P6-S4 keeps its own rule (focus to the message).
  - Cancelled during swap or refund (P6-22): drop the flag, notices and windows; keep each item's state ("Unavailable", "Swapped from").
  - Store the basket, order links and first name (U3 to U5). The developer-only payment fail switch is never visible to customers.
- **Build (server):** the phone needs live events for menu availability (B8, B9), ordering hours (S9), pause and resume (S5, S6), and ready confirmed (S10). It also needs each Unavailable item's window end time, so the phone can count down locally.
- **Tablet UX:** shared labels in 5.1 are identical by contract. CI-16 to CI-18 are settled in revision 4 (§5.6 R3, §5.1, §2.5). Nothing here needs a tablet change.
- **Design Systems:**
  - The shared order-status component must accept: the flag label once per order; per-item notices with their own countdown and 1-minute warning; the time-added line; and the "Swapped from" line in every later item state.
  - Pickup overdue is an info banner on the order page.
  - Announcement content follows section 6, item 4.
- **Translation:** sections 5.1 and 5.2, plus the placeholders `{first name}`, `{item}`, `{old item}`, `{new item}`, `{menu item}`, `{option}`, `{option group}`, `{amount}`, `{time}`, `{n}`, `{m}`, `{quantity}`, `{count}`, `{unavailable option}`, `{new option}`, `{customer reason label}`, `{cafe site}`.
- **QA:** section 4.14 maps every revision 4 row to phone states. B8 and B9 need checking on the phone's menu, item options, basket and open orders.

---

## 11. Change log

| Date | Revision | Change |
| --- | --- | --- |
| 2026-12-04 | Phase 4, 2026-12-04b | Answers to Design System 0.2.0 open questions 3 and 6, accepted by the user, applied. **DS 0.2.0 OQ 3 (ASAP ready-by line after a moved time passes):** the ready-by line shows "Ready around {time}" with the current (moved) ready-by time alongside the Running late wording, so there is still one ready-by line; scheduled orders show "Pickup at {time}" only. Changed: F32, section 4.7 preamble, P6-19, copy deck `detail.ready_around` location, section 10 Build note. **DS 0.2.0 OQ 6 (dismissible success messages):** P6-14 "Thanks, we'll make {new item} instead." and P6-16 "We've refunded {amount} for {item}." get "Close" (`common.close_message`, accessible name "Close message"), like P0-3 and P6-N9; each stays until closed, replaced by another outcome, or the customer leaves the order page. Changed: P6-14, P6-16, copy deck `common.close_message` location, section 10 Build note. No status, transition, status wording, flag, reason, item state or glossary term changed. |
| 2026-12-04 | Phase 4, 2026-12-04c | Answers to the phone UI open questions, decided by UX and routed by the Chief of Staff. **C1 / UI Q6 (ready-by line in later statuses):** the ready-by line shows only while Received or Being made; dropped on Ready, Picked up and Cancelled; comes back after B4. Pickup line unchanged, every status. Matches the contract §3 Phase 4 clarification. Changed: 3.2 step 9, 4.7 preamble, P6-5, P6-6, copy deck `detail.ready_around` location, section 10 Build note. **UI Q1 (back action):** visible "Back", accessible name naming the destination; none on P5 while Paying or Checking payment. Changed: F1, new key `common.back`, section 6 item 1. **UI Q2 (singular count):** "Basket, 1 item" when the count is 1; {count} is items (lines), not total quantity. Changed: P1-2, `menu.basket_button`. **UI Q3 (two "Change" links on P5):** accessible names "Change items" and "Change pickup time". Changed: P5-1, new key `pay.change`, `pay.change_pickup` note, section 6 item 1. **UI Q5 (P4-7 Later today blocked):** no new string; "ASAP" stays chosen, "Later today" can't be chosen, and the P0-1 banner is its reason, tied to it as its description. Changed: P4-7. No status, transition, status wording, flag, reason, item state or glossary term changed. |
| 2026-12-04 | Phase 4, 2026-12-04d | QA Checkpoint 4 fixes assigned to UX, decisions by the Chief of Staff. **QA #1 (WCAG 2.5.3 Label in Name):** the accessible name of "Refund this item" changes from "Refund" followed by the item name (which didn't contain the visible words) to "Refund this item, {item}" (e.g. "Refund this item, Latte"); "Choose a swap for {item}" is kept. Changed: P6-11 Copy, P6-S2 Copy (accessible name now stated), copy deck `action.refund_item` and `action.choose_swap` notes, section 6 item 1 example. **QA Q1 / #3 (Total refunded during a refund in progress):** no change here; P6-P4 already shows "Total refunded {amount}" with the amount as it will be. Contract §3 clarified to match. **QA #14 / P2-11:** P2-11 Back changed from "P6" to "P6-S" ("Back to swaps"), matching F1. New row **P6-S5 Swap picker, Offline**; new key `blocked.refund_offline`; `conn.offline`, `blocked.swap_offline`, `countdown.offline` and `countdown.offline_ended` locations extended; F36 bullet, section 4.14 coverage rows (§5.1, §5.5) and section 10 Build note added. **QA #4 (phone side of tablet OC-44):** P6-22 now states that a cancel during swap or refund drops the flag, notices and windows, and keeps "Unavailable" (and "Swapped from {old item}") on the item. Section 10 Build note added. No status, transition, status wording, flag, reason, item state or glossary term changed. |
| 2026-12-04 | Phase 4, 2026-12-04e | Answer to the phone UI flow question on P6-S5, decided by UX (UI's recommended default accepted, with detail added). **Focus when the swap picker comes back online:** if the focused control is still on screen after the refresh (the same menu item, even if moved, or Back), focus stays on it; if it's gone, focus moves to the "Choose a swap for {item}" heading, with no announcement beyond the polite back-online one; P6-S4 keeps focus-to-message. Changed: P6-S5 What the customer sees, section 6 item 6, section 10 Build note. No copy, status, transition, status wording, flag, reason, item state or glossary term changed. |
