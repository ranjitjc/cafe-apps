# User stories: order-ahead

Status: proposed draft, 2026-12-17. Each story links to the functional requirements it needs.

## US-01: Browse the menu

As a customer, I want to see the menu with prices and what's available right now, so that I only pick things the cafe can make.

Requirements: FR-MENU-01, FR-MENU-02, FR-MENU-03

Acceptance criteria:

1. Given the phone has not had the first snapshot, when the menu opens, then only "Loading the menu…" shows, and once the snapshot arrives the sections show in menu order with prices.
2. Given I'm on the menu, when the barista marks an item unavailable, then it shows as unavailable and can't be added, without a reload.
3. Given the first load fails, when the menu opens, then I'm told why with "Try again", and the menu loads when the connection returns.

## US-02: Choose options and build a cart

As a customer, I want to choose options and quantities and change my cart, so that I get exactly what I want.

Requirements: FR-CART-01, FR-CART-02, FR-CART-03, FR-CART-04

Acceptance criteria:

1. Given I open an item, when I change options or quantity, then defaults start chosen and the price updates.
2. Given my cart has lines, when I change or remove one, then the total updates.
3. Given an item in my cart becomes unavailable, when I view the cart, then the line is marked Unavailable and I can't go on to choose a pickup time until I change it.

## US-03: Choose when to pick up

As a customer, I want to collect as soon as possible or at a time later today, so that my drink is ready when I arrive.

Requirements: FR-PICKUP-01, FR-PICKUP-02, FR-PICKUP-03

Acceptance criteria:

1. Given I'm choosing a pickup time, when the screen opens, then ASAP is chosen.
2. Given ordering is open, when I choose Later today, then times come in 15-minute steps up to the end of ordering.
3. Given I chose a time, when that time passes before I pay, then it is cleared and I'm told to choose again.

## US-04: Pay and place my order as a guest

As a customer, I want to pay in the app with just my first name, so that my order goes straight to the counter.

Requirements: FR-PAY-01, FR-PAY-02, FR-PAY-03, FR-PAY-04, FR-PAY-08, FR-PAY-09, FR-PAY-10

Acceptance criteria:

1. Given I've entered a first name, when I tap Pay twice, then exactly one order is placed and one charge made.
2. Given the payment is declined, when I see the result, then no order exists and I can try again or go back to my cart.
3. Given my connection drops while paying, when it returns, then the app asks the server with the same checkout key before showing a result.

## US-05: Know why my order can't be placed

As a customer, I want to be told plainly why the cafe can't take my order, so that I can fix it, and I know I wasn't charged.

Requirements: FR-PAY-05, FR-PAY-06, FR-PAY-07

Acceptance criteria:

1. Given the cafe is closed or ordering is paused, when I tap Pay, then I see the reason and "You haven't been charged."
2. Given an item became unavailable or my pickup time passed, when I tap Pay, then I see that reason, am not charged, and am taken to the step to change.

## US-06: Track my order live

As a customer, I want to see my order's status change as the barista works, so that I know when to head to the counter.

Requirements: FR-TRACK-01, FR-TRACK-02, FR-TRACK-03, FR-TRACK-04, FR-STATUS-01, FR-STATUS-02, FR-STATUS-03, FR-STATUS-04, FR-SYNC-01, FR-SYNC-02, FR-SYNC-03, FR-SYNC-04

Acceptance criteria:

1. Given I've placed an order, when the barista changes its status, then my order page shows the new status in words without a reload.
2. Given the barista marks it ready, when the server confirms it, then Ready is announced once.
3. Given my order has a pickup and ready-by time, when I view it, then both are in the cafe's time zone.

## US-07: Cancel before making starts

As a customer, I want to cancel my order until the barista starts making it, so that I'm not charged for something I no longer want.

Requirements: FR-CANCEL-01, FR-CANCEL-02, FR-CANCEL-03

Acceptance criteria:

1. Given my order is Received, when I cancel, then it is canceled and fully refunded.
2. Given making has started, when I try to cancel, then I'm told it's too late.
3. Given I'm offline, when I try to cancel, then I'm told I need a connection.

## US-08: Swap or refund an unavailable item

As a customer, I want to choose a swap or a refund when an item runs out, so that I still get something I want, or my money back.

Requirements: FR-SWAP-01, FR-SWAP-02, FR-SWAP-03, FR-SWAP-04, FR-UNAVAIL-01, FR-UNAVAIL-02, FR-UNAVAIL-03, FR-UNAVAIL-04

Acceptance criteria:

1. Given an item in my order becomes unavailable, when I open the order, then I see which item and how many minutes I have to choose.
2. Given I choose a swap, when it costs less, then I'm refunded the difference; swaps that cost more are not offered.
3. Given I don't choose within 5 minutes, when the window ends, then the item is refunded.

## US-09: Get a notification when it's ready

As a customer, I want to turn on notifications for my order, so that I don't have to keep the page open.

Requirements: FR-PUSH-01, FR-PUSH-02, FR-PUSH-03, FR-PUSH-04

Acceptance criteria:

1. Given my browser supports notifications, when I view my order, then I'm offered them; otherwise I'm not.
2. Given notifications are on, when my order is ready or something needs me, then I get a notification.
3. Given I get a notification, when I tap it, then my order opens.

## US-10: Know when my order is running late

As a customer, I want to be told when my order is late and the new time, so that I can plan around it.

Requirements: FR-TIME-01, FR-TIME-02, FR-TIME-03

Acceptance criteria:

1. Given my order's ready-by time has passed, when it isn't ready, then I see that it's running late.
2. Given the barista adds time, when the change arrives, then I see "Now ready around {time}."

## US-11: See incoming orders at the counter

As a barista, I want to see new and scheduled orders in clear groups, with a sound when one arrives, so that I make orders in the right order and miss none.

Requirements: FR-BOARD-01, FR-BOARD-02, FR-BOARD-03, FR-BOARD-04, FR-SCHED-01, FR-SCHED-02

Acceptance criteria:

1. Given a new order arrives, when the board shows it, then it is marked "Just in" with a sound until I touch it.
2. Given an order is scheduled, when its start-by time is still ahead, then it waits in Later today.
3. Given several orders are Received, when I look at the board, then they are sorted by ready-by time.

## US-12: Move an order through its statuses

As a barista, I want to start, finish and hand over orders with one tap each, and undo a mistaken tap, so that the customer always sees where their order is.

Requirements: FR-STATUS-01, FR-STATUS-02, FR-STATUS-03, FR-STATUS-04

Acceptance criteria:

1. Given an order is Received or Being made, when I tap Start making, Mark ready or Mark picked up, then it moves on with one tap.
2. Given I just tapped Start making or Mark ready, when I tap Undo within 10 seconds, then the step is undone.
3. Given a tap was sent twice or failed, when the result comes back, then a duplicate does nothing and a failure offers Try again.

## US-13: Mark an item or option unavailable

As a barista, I want to mark something unavailable from an order or the menu, and make it available again, so that customers stop ordering it and affected customers choose a swap or refund.

Requirements: FR-UNAVAIL-01, FR-UNAVAIL-02, FR-UNAVAIL-03, FR-UNAVAIL-04

Acceptance criteria:

1. Given I mark an item unavailable, when the dialog opens, then I see which open orders are affected before I confirm.
2. Given an order is affected, when I look at it, then it is flagged and Mark ready is blocked until the customer chooses.
3. Given I make an item available again, when I confirm, then only new orders can use it.

## US-14: Acknowledge customer changes

As a barista, I want to be alerted when a customer cancels, swaps or refunds, and clear it with Got it, so that I don't make something that was changed.

Requirements: FR-BOARD-01, FR-BOARD-02, FR-BOARD-03, FR-BOARD-04

Acceptance criteria:

1. Given a customer cancels, swaps or refunds, when the change arrives, then a sound plays, the order is marked and the alert repeats every minute.
2. Given I tap Got it, when the board updates or reloads, then exactly the changes I saw stay cleared.

## US-15: Add time when running late

As a barista, I want to add 5 minutes to a late order, so that the customer gets an honest new time.

Requirements: FR-TIME-01, FR-TIME-02, FR-TIME-03

Acceptance criteria:

1. Given an order is running late, when I look at its card, then Add 5 min is offered.
2. Given I tap Add 5 min, when the server confirms, then both apps show the new time and the late flag goes.

## US-16: Keep working honestly through a connection drop

As a barista, I want to be told when the tablet is offline, with actions blocked until it's back, so that I never think something was done when it wasn't.

Requirements: FR-OFFLINE-01, FR-OFFLINE-02, FR-OFFLINE-03, FR-OFFLINE-04, FR-SYNC-01, FR-SYNC-02, FR-SYNC-03, FR-SYNC-04

Acceptance criteria:

1. Given the tablet loses the server, when I look at the board, then an offline notice says when it last heard from the server.
2. Given the tablet is offline, when I try any action, then it is blocked with the reason.
3. Given the connection returns, when the board catches up, then it tells me what changed.

## US-17: Keep the barista role on the cafe's tablet

As a cafe owner, I want the tablet to need a passcode once, and a way to sign every tablet out, so that a customer on the cafe Wi-Fi can't act as the barista.

Requirements: FR-PASSCODE-01, FR-PASSCODE-02, FR-PASSCODE-03, FR-PASSCODE-04

Acceptance criteria:

1. Given the server runs on a network with a passcode, when the tablet first opens, then it asks for the passcode once and remembers it.
2. Given five wrong tries, when anyone tries again within a minute, then they are locked out.
3. Given the owner changes the passcode and restarts the server, when a tablet reconnects, then it is signed out.

## US-18: Close ordering cleanly

As a cafe owner, I want ordering to stop before closing and leftover orders to be resolved at closing, so that nobody pays for something we'll never make.

Requirements: FR-HOURS-01, FR-HOURS-02, FR-HOURS-03

Acceptance criteria:

1. Given it's 30 minutes before closing, when a customer tries to order, then ordering is closed.
2. Given it's closing time, when the sweep runs, then unmade orders are canceled and refunded, uncollected Ready orders are canceled without a refund, and customers are told why.

## US-19: Keep orders through a server restart

As a cafe owner, I want orders and their state to survive a server restart, so that a restart never loses or repeats an order.

Requirements: FR-DATA-01, FR-DATA-02, FR-DATA-03, FR-DATA-04

Acceptance criteria:

1. Given open orders exist, when the server restarts, then orders, menu availability and Got it state come back exactly.
2. Given a timed rule fell due while the server was down, when it starts, then the rule runs.

## US-20: Pause ordering when the tablet is gone

As a cafe owner, I want ordering to pause if no tablet has been connected for 2 minutes, so that customers don't pay for orders nobody can see.

Requirements: FR-HOURS-01, FR-HOURS-02, FR-HOURS-03

Acceptance criteria:

1. Given no tablet has been connected for 2 minutes, when a customer opens the app, then ordering is paused, the paused message shows and their cart is kept.
2. Given a tablet connects again, when the server sees it, then ordering resumes.

## US-21: Run the apps locally and on my Wi-Fi

As a developer, I want to start everything with one command, on this computer or for devices on my Wi-Fi, so that I can try the apps on a real phone and iPad.

Requirements: FR-CONFIG-01, FR-CONFIG-02, FR-CONFIG-03, FR-CONFIG-04, FR-DEV-04, FR-DEV-05

Acceptance criteria:

1. Given a fresh checkout, when I run `pnpm dev`, then the server and both apps run locally.
2. Given I run `pnpm dev:lan`, when it starts, then it finds my address, allows the two app origins and needs a passcode.
3. Given a setting is invalid, when the server starts, then it stops with a clear message.

## US-22: Simulate failures and time

As a developer or QA reviewer, I want to fail a payment, move the clock and drop connections from a dev panel, so that I can test the hard cases without waiting.

Requirements: FR-DEV-01, FR-DEV-02, FR-DEV-03

Acceptance criteria:

1. Given DEV_TOOLS=1, when I open the dev panel, then I can fail a payment, move the clock and drop connections.
2. Given DEV_TOOLS is off, when any dev message arrives, then it is refused.

## US-23: Add the app to my Home Screen

As a customer, I want to add the cafe's app to my Home Screen with its own icon, so that I can reopen it quickly and get notifications on iPhone.

Requirements: FR-APP-01, FR-APP-02, FR-APP-03

Acceptance criteria:

1. Given I add the app to my Home Screen, when I look at it, then the icon and colors match the brand.
2. Given I move between screens, when each opens, then it has its own page title.

## US-24: Find today's orders again

As a customer, I want to see today's orders when I reopen the app, so that I can get back to an order without a link.

Requirements: FR-TRACK-01, FR-TRACK-02, FR-TRACK-03, FR-TRACK-04

Acceptance criteria:

1. Given I placed orders today, when I reopen the app, then Your orders lists open orders first, then earlier ones today.
2. Given the server no longer knows a saved order, when Your orders loads, then that order is removed without a message.

## US-25: Same words on both apps

As a customer or barista, I want both apps to use the same words for statuses and changes, so that we can talk about an order at the counter without confusion.

Requirements: FR-WORDS-01, FR-WORDS-02, FR-WORDS-03

Acceptance criteria:

1. Given an order is shown on both apps, when I compare them, then status, flag and item-state labels match.
2. Given money or a time is shown, when I read it, then it is written the US way in the cafe's time zone.

## US-26: Spot orders waiting too long

As a barista, I want Ready orders not collected after 15 minutes to be flagged, so that I can follow up before closing.

Requirements: FR-TIME-04, FR-TIME-05

Acceptance criteria:

1. Given an order has been Ready for 15 minutes, or 15 minutes have passed since a later scheduled pickup time, when the board updates, then Pickup overdue shows on the Ready card.
2. Given the flag shows, when the customer views the order, then they're told it's waiting at the counter.
