# Patterns

Version 0.2.0. Recurring combinations of [components](./components.md) for order-ahead. Tokens from [`tokens.css`](./tokens.css); foundations in [`README.md`](./README.md). Patterns say which parts to use and how; they don't lay out screens (UI) or write copy (UX; fixed wording comes from the order contract and the UX copy decks, quoted exactly).

1. [Page layouts](#1-page-layouts)
2. [Forms and validation](#2-forms-and-validation)
3. [Empty state](#3-empty-state)
4. [Loading state](#4-loading-state)
5. [Error state](#5-error-state)
6. [Success and outcome messages](#6-success-and-outcome-messages)
7. [Undo](#7-undo)
8. [Confirmations](#8-confirmations)
9. [Offline, reconnecting, closed, paused and sound off](#9-offline-reconnecting-closed-paused-and-sound-off)
10. [Checkout states](#10-checkout-states)
11. [Timed choice (swap or refund)](#11-timed-choice-swap-or-refund)
12. [Attention and acknowledgement (tablet)](#12-attention-and-acknowledgement-tablet)
13. [Announcing changes](#13-announcing-changes)
14. [Lists of orders](#14-lists-of-orders)
15. [Blocked controls](#15-blocked-controls) (new in 0.2.0)
16. [Collapsible group](#16-collapsible-group) (new in 0.2.0)
17. [Start screen (tablet sound unlock)](#17-start-screen-tablet-sound-unlock) (new in 0.2.0)
18. [Tablet message strip](#18-tablet-message-strip) (new in 0.2.0)

---

## 1. Page layouts

**Phone page:** app header; page-level banners (one ordering banner at a time) directly under it; one content column (max `--layout-content-max-width`, margins `--space-page-margin`); sections separated by `--space-6`; the screen's one primary [button](./components.md#1-button) at the end of the content or in a sticky bottom bar (`--color-surface`, top edge `--border-width` `--color-border-subtle`, padding `--space-4` plus the bottom safe area). Content must not hide behind the sticky bar: add matching bottom padding. Sub-pages (item options P2, swap picker P6-S1) are full pages with a back action, not dialogs.

**Tablet page:** app header with the heading, the current clock time (`--type-title-size`, `--font-numeric`, always visible on T1, tablet flow §2.3 rule 6), the changes summary, and links to "Finished today" and "Menu" ([button](./components.md#1-button) secondary, as link); page-level banners under it; the board fills the rest (12 columns, `--layout-grid-gap`, margins `--space-page-margin`). Received, Being made, Ready and the changes summary must be visible together without switching screens. [Order cards](./components.md#7-order-card) never narrower than `--layout-order-card-min-width`. Toasts bottom right. Order detail (T2), Finished today (T4) and the Menu screen (T5) are full screens with one always-visible "Back to orders" or "Close". The board layout itself is UI's decision.

**Both:** one `<h1>` per screen (`--type-heading-size`); landmarks (`<header>`, `<main>`); a logical focus order that follows the reading order.

---

## 2. Forms and validation

**Uses:** [text input](./components.md#2-text-input), [option chooser](./components.md#3-option-chooser), [quantity stepper](./components.md#4-quantity-stepper), [button](./components.md#1-button) (primary submit), [banner](./components.md#9-banner) (error, for a summary).

- Fields stacked in one column, `--space-4` apart; label above field, `--space-2` to the hint.
- Validate on leaving a field and on submit, not on every keystroke. On submit with errors: keep everything entered, show each field's error under it, move focus to the first field in error (P4-3, P5-2, P5-13a). If there are several errors, an error banner at the top lists them, each a link to its field.
- The submit button stays usable (not blocked) so people can find out what's missing; the exception is when the action is forbidden by a condition the person can't fix on this screen (closed, paused, offline, server unreachable, an unavailable item), where it is blocked with the reason ([Blocked controls](#15-blocked-controls)).
- Submitting shows the button's loading state and ignores repeat taps (contract §5.7).

---

## 3. Empty state

**Uses:** text in the content column, optional [button](./components.md#1-button).

For: an empty basket (P3-3), nothing available on the menu (P1-6), no orders (T1 Empty), nothing to make now (T1 "Empty now, Later today has orders"), no finished orders (T4 Empty), an empty status group on the tablet, order not found (P6-0c).

- Centred block, `--space-7` from the top on phone; inside a tablet group, top-aligned with `--space-5`.
- A short title (`--type-title-size`), one line of explanation (`--color-text-muted`), and at most one action that gets the person going (secondary, as link when it navigates). Words from UX.
- An empty tablet group stays visible with its heading, so the board's structure doesn't jump.
- Not used for "can't load": that's the error state.

---

## 4. Loading state

**Uses:** [loading indicator](./components.md#14-loading-indicator), [button](./components.md#1-button) loading state, [live region](./components.md#12-live-region).

| Situation | Show |
| --- | --- |
| An action the person tapped | Button loading state (UX in-progress label or "Updating…" for screen readers); repeat taps ignored; the result replaces it |
| First load of a screen (P1-1, P6-0, P6-S3, T1 Loading, T5 Loading) | Block loading indicator with the UX text in the content area; keep the header and banners visible |
| Refreshing data already on screen (P1-9, T1 Refreshing after reconnect) | Keep showing the current content; no spinner over it; actions stay blocked until the fetch completes (tablet) |
| Checking payment | See [checkout states](#10-checkout-states) |

- Show the indicator only if the wait lasts longer than `--loading-show-delay`, to avoid flicker. Button loading states follow the same delay; the button ignores repeat taps from the first tap regardless.
- Announce the start of a long wait once via the live region; announce the result.
- Every wait ends in content, an error state, or the offline state. No endless spinners.

---

## 5. Error state

**Uses:** [banner](./components.md#9-banner) (error, offline), [button](./components.md#1-button) (retry or way out), field errors in [forms](#2-forms-and-validation).

| Error | Where | Shape |
| --- | --- | --- |
| A field is wrong | Under the field | Field error ([text input](./components.md#2-text-input), [option chooser](./components.md#3-option-chooser)) |
| Payment failed | Page-level on P5 | Error banner with the contract message, "Try again" (primary) and "Back to basket" (secondary) |
| An action was refused because the order moved on (contract §5.8; too-late cancel §5.2; already refunded §5.1) | Phone: page-level on the order page, focus to it. Tablet: inline in the order card ([order card](./components.md#7-order-card) "Action refused") or page-level when the card has left the board | Error banner with the exact message; the screen shows the server's current state at the same time; no retry (the action is no longer allowed) |
| An action failed (server error, tablet) | Inline in the order card, dialog or Menu screen | Error banner with the copy deck message and "Try again" (secondary) |
| Can't load a screen, connected (P6-0b, T5 Load error) | Content area | Error banner with "Try again"; keep whatever was already on screen |
| Can't load, offline on first load (P1-7, P6-0a, T1 Error first load offline) | Content area | Offline banner (no "Last updated"); retries automatically |
| Server unreachable (contract §5.5), including the menu's first load (P1-8) | Page-level (P0-6), or in the content area on a first load (P1-8, with "Try again") | Offline banner with `conn.server_unreachable` "We can't take orders right now. Please try again in a few minutes." |

- Errors never use colour alone: icon, message and edge.
- `role="alert"` only when the error follows the person's own action; otherwise `role="status"`.
- Never show success that wasn't confirmed by the server (contract §5.5).

---

## 6. Success and outcome messages

**Uses:** the result itself first ([order status](./components.md#8-order-status) changes, the item shows its new tag), then a [banner](./components.md#9-banner) or [toast](./components.md#11-toast) if extra words are needed.

| Message (exact) | Where | Tone |
| --- | --- | --- |
| "Thanks, we'll make {new item} instead." | Phone order page, page-level | Success, not dismissible (the flow gives no Close); stays until another outcome replaces it or the person leaves the page (README open question 6) |
| "We've refunded {amount} for {item}." | Phone order page | Success, not dismissible (as above) |
| "We didn't hear back, so we've refunded {amount} for {item}." | Phone order page | Info (the customer didn't act) |
| "Order {n} was cancelled: {customer reason label}." | Phone order page, after reconnect, then the Cancelled view | Info |
| "{quantity} x {menu item} added to your basket." / "{menu item} removed from your basket." | Phone P1 / P3 | No banner: the visible change plus a polite live-region announcement |
| Tablet menu results and "Order {n} moved to Finished today." | Tablet | Toast ([message strip](#18-tablet-message-strip)) |

- The best confirmation is the changed thing: after "Pay and place order" the order page with status Received; after "Mark ready" the card in Ready.
- Don't confirm the same thing twice.

---

## 7. Undo

**Uses:** [button](./components.md#1-button) (quiet, label "Undo"), [countdown](./components.md#13-countdown) (seconds, "{s} s left", with the decorative bar).

For: the barista's 10-second undo after "Start making" and "Mark ready" (contract B2, B4, OQ 1). No undo after "Mark picked up", "Mark unavailable", "Make available", "Add 5 min" or "Got it".

- **On the order card that moved**, never a toast or the message strip (tablet flow §2.12).
- The Undo button is at least `--target-min` and `--space-target-gap` away from the next action, on the opposite side, so a second tap doesn't hit the wrong one.
- Accessible name "Undo, Order {n}, {s} seconds left"; announced once when it opens.
- Undo goes when the countdown ends, on ready confirmed, when the order changes another way, or when the tablet goes offline. A late Undo shows "Too late to undo. Order {n} is {status}." as the card's inline error banner; an Undo refused because the order moved on shows the barista refusal message the same way.
- Cards in an Undo countdown keep their place (tablet flow §2.3 rule 4).

---

## 8. Confirmations

**Uses:** [dialog (confirm)](./components.md#10-dialog-confirm), [button](./components.md#1-button), [option chooser](./components.md#3-option-chooser) (T3).

| Confirmation | Trigger | Confirm | Dismiss | Focus on open |
| --- | --- | --- | --- | --- |
| Cancel order (phone P6-C, contract §5.2) | Secondary "Cancel order" on the order page | Destructive "Cancel order" | Secondary "Keep order" | "Keep order" |
| Mark unavailable from an order (tablet T3) | Quiet "Mark unavailable" on an item row in T2 | Primary "Mark unavailable", blocked until a choice is made ("Choose what can't be made first.") | Secondary "Keep item" | First option (or the confirm when the item has no options) |
| Mark unavailable from the Menu screen (tablet T6) | Secondary "Mark unavailable" on a menu entry row | Primary "Mark unavailable" | Secondary "Keep available" | Confirm |

- While confirming: confirm button loading; dismiss blocked.
- Overtaken (B1 while the cancel confirm is open, C4, a system cancellation, T3 order now Ready or Cancelled): close the dialog and show the message in an error banner on the screen beneath; focus to it.
- Offline while open (P6-C7): confirm blocked with its reason; dismiss still works.
- "Make available" has no confirm: one tap, loading state, result toast (tablet flow §2.11).

---

## 9. Offline, reconnecting, closed, paused and sound off

**Uses:** [banner](./components.md#9-banner) (offline, closed, paused, sound off, info), [blocked controls](#15-blocked-controls), [order card](./components.md#7-order-card) offline state.

| Situation (contract) | Phone | Tablet |
| --- | --- | --- |
| Offline (§5.5) | Page-level offline banner, sticky, "You're offline. Last updated {time}."; order and pay actions blocked with reasons; content kept | Page-level offline banner, sticky, "Tablet offline. Last updated {time}. Orders may be out of date."; every order and menu action and "Got it" blocked with "Can't be used while the tablet is offline."; Undo removed |
| Reconnecting (§5.5) | Same banner, text in place "Reconnecting…" with an inline loading indicator | Same; "Reconnecting…" shows with the banner |
| Offline, ordering paused (S5) | (phone sees the paused banner below) | Extra line inside the offline banner: "Customers can't order ahead until the tablet is back online." |
| Back online (§5.5, S6) | Banner goes; content refreshes in place; changes announced once | Offline banner replaced by an info banner "Back online." or "Back online. Customers can order again.", cleared after `--banner-auto-clear-duration`; offline-time changes get their attention cues |
| First load offline (§5.5) | Offline banner in the content area, no "Last updated", automatic retry | Same, with the copy deck's retry line |
| Server unreachable (§5.5) | Offline banner, "We can't take orders right now. Please try again in a few minutes." | Behaves as offline |
| Closed (S9, OQ 15) | Page-level **closed** banner on P1 to P5, "We're closed. Ordering ahead opens at {time}."; paying blocked (P5-8) | Nothing extra (tablet flow §2.13) |
| Ordering paused (S5) | Page-level paused banner on P1 to P5; paying blocked (P5-9); basket kept | (offline banner, above) |
| Ordering resumes (S6) | Info banner, dismissible with a "Close" button (accessible name "Close message"), replaces the paused banner | (back online, above) |
| Sound blocked (tablet flow §2.5 rule 6) | — | Page-level **sound off** banner, "Order sounds are off." with secondary "Turn on sounds"; stays until sound works |

- Phone ordering banners: one at a time, priority offline / reconnecting / server unreachable, then closed, then paused (phone flow §4.1).
- Never queue order actions while offline (contract §5.5); controls stay visibly blocked instead.
- Banners use `role="status"`; each change is announced once.

---

## 10. Checkout states

**Uses:** [button](./components.md#1-button) loading state, [loading indicator](./components.md#14-loading-indicator) (block), [banner](./components.md#9-banner) (warning, error, closed, paused), field errors, [order status](./components.md#8-order-status) once an order exists.

Checkout states are not orders and **never appear in the order-status component** (contract §2.1). The tablet shows nothing for any outcome except success.

| Checkout state or outcome | Where the customer lands | Shown as | Focus and announcement |
| --- | --- | --- | --- |
| `basket` | P3 | Item rows with "Change" and "Remove", total, primary "Choose pickup time" | — |
| `paying` | P5 | "Pay and place order" in its loading state, label "Paying…"; nothing else on the screen can be changed | Announced |
| `checking_payment` | P5 | Block loading indicator, "Checking your payment…"; no actions; with the offline banner if offline (P5-7) | Announced |
| `payment_failed` | P5 | Error banner, "Your payment didn't go through. You haven't been charged. Check your details and try again."; "Try again" (primary), "Back to basket" (secondary) | Focus to the banner; urgent |
| Success | P6 | Order page, order status `received` | Focus to the "Order {n}" heading |
| **R1** outside ordering hours | P3 (P3-8) | Warning banner at the top, "We're closed. Ordering ahead opens at {time}. You haven't been charged. Your basket is saved."; plus the page-level closed banner (P0-1) | Focus to the warning banner; urgent |
| **R2** ordering paused | P3 (P3-9) | Warning banner, "Ordering ahead is paused right now. You haven't been charged. Your basket is saved. Please try again in a few minutes."; plus the paused banner (P0-2) | Focus to the banner; urgent |
| **R3** item or option unavailable | P3 (P3-10) | Warning banner, "Sorry, {menu item} isn't available any more. You haven't been charged. Remove it or change it, then try again." (option wording for an option; names the first affected); every affected item row gets the `unavailable` tag; "Choose pickup time" blocked with "Remove or change the items marked Unavailable to carry on." | Focus to the banner; urgent |
| **R4** pickup time no longer valid | P4 (P4-6) | Warning banner at the top, "{time} isn't available any more. Choose another pickup time. You haven't been charged."; the time is cleared | Focus to the banner; urgent |
| **G1** limit broken (server-only guard) | P5 (P5-13a) | No banner: the field at fault shows its error (first name in the [text input](./components.md#2-text-input); quantity as an error under the affected item in the summary, with "Change" to P3), using the phone flow's limit messages | Focus to the field or item at fault |
| Request never arrived | P3 (P3-7) | Warning banner, "We couldn't send your order because the connection dropped. You haven't been charged. Your basket is saved. Please try again." | Focus to the banner |
| Paid just before a pause or change (P5-14) | P6 | Order page as normal; an item that became unavailable goes through [timed choice](#11-timed-choice-swap-or-refund) | — |

Why warning, not error, for R1 to R4 and the dropped connection: nothing was charged and the customer only needs to change something or wait. Payment failed is the one checkout error.

---

## 11. Timed choice (swap or refund)

**Uses:** [order status](./components.md#8-order-status) flag `swap_or_refund_needed` and slot 7 notices (warning [banners](./components.md#9-banner)), item-state tag `unavailable`, [countdown](./components.md#13-countdown) (minutes), secondary [buttons](./components.md#1-button), [navigation rows](./components.md#6-list-row) for the swap picker, the [option chooser](./components.md#3-option-chooser) in swap mode.

Contract §5.1, B6, B8, C5, C6, S1.

- **Customer (phone):** the label "Swap or refund needed" once; one notice per Unavailable item with its own time left, the 1-minute warning, and "Choose a swap" / "Refund this item" (both secondary). If the order is Received, "Cancel order" stays (secondary). The item row shows "Unavailable" (and "Swapped from {old item}" if it was swapped).
- **Swap picker (P6-S1):** a sub-page with heading "Choose a swap for {item}", the hint, the item's time-left line, then navigation rows (name and price) that open P2 in swap mode. Empty: "There's nothing available to swap at this price." with "Refund this item".
- **Swap mode (P2-8):** quantity shown as text, options above the price paid can't be chosen ("Costs more than your original item"), the difference line, primary "Swap for {menu item}" ("Swapping…" while loading).
- **Barista (tablet):** the flag line "Swap or refund needed. Waiting for {first name} ({m} min left)."; each Unavailable item named in its own row; "Mark ready" blocked with "Can't mark ready until {first name} chooses a swap or refund."
- **Offline:** both apps keep counting locally; the phone adds the offline note under each notice; when the local count ends, the phone shows "Time's up. We'll show what happened when you're back online." and the tablet "Time's up. Waiting to reconnect."; on reconnect the server's result replaces them.
- **Result:** the item tag changes (`swapped` with "Swapped from {old item}", or `item_refunded`), the flag goes when no item is Unavailable; the phone shows the outcome banner ([section 6](#6-success-and-outcome-messages)); the tablet card enters the change attention state.
- **Conflict:** "We've already refunded {item}." error banner; system cancellation first: "This order was cancelled before your change went through." error banner, then the Cancelled view.

---

## 12. Attention and acknowledgement (tablet)

**Uses:** [order card](./components.md#7-order-card) attention states and cue tag, item row "changed" state, [button](./components.md#1-button) secondary "Got it" and secondary changes summary, [live region](./components.md#12-live-region).

| Cue (exact text) | Events (tablet flow §2.5) | Card state | Clears |
| --- | --- | --- | --- |
| "Just in" | C1; arrivals while offline; orders created before a pause | Attention: new (info edge, `sparkles` tag) | First touch of that order |
| "Time to start" | S8 (with "Start by {time}") | Attention: new (info edge, `alarm-clock` tag) | First touch of that order |
| "Check this order" | C3, C5, C6, S1, last item refunded; the same while offline | Attention: change (amber edge and fill, `eye` tag, changed items marked) | "Got it" accepted by the server |

- **Changes summary (T1b):** a secondary [button](./components.md#1-button) with the `eye` icon in the T1 header, label "1 change to check" / "{count} changes to check"; hidden at 0; counts changes in collapsed Later today too; tap goes to and opens the next marked order.
- **Got it:** secondary, one per card, clears every change marked at that moment; "Updating…" while loading; blocked offline.
- No alert, cue or attention state for Running late, Pickup overdue, the closing sweep, ordering hours, or items the barista made Unavailable.
- Sound is Build's and UX's; it is never the only cue, and visual cues work with sound off. Nothing flashes more than three times a second.

---

## 13. Announcing changes

**Uses:** [live region](./components.md#12-live-region).

| App | What is announced | How |
| --- | --- | --- |
| Phone, order page | Order number, status label, reason or flag label (phone flow §6.4); descriptions aren't read | Assertive region for UX's urgent list; polite for the rest |
| Phone, elsewhere | Banners (own roles); stepper values ("Quantity {quantity}"); basket added and removed; loading start and result | Polite |
| Tablet | Arrivals, start-by, status changes, cancellations, customer choices, flags appearing, Undo opening, offline and back online (tablet flow §4.3) | Polite, starting with "Order {n}", batched if several arrive together |

Countdowns are never announced per tick. Each change is announced once.

---

## 14. Lists of orders

**Uses:** [order card](./components.md#7-order-card), [list row](./components.md#6-list-row) (navigation row), [order status](./components.md#8-order-status) `compact`, [card](./components.md#5-card), [collapsible group](#16-collapsible-group), [empty state](#3-empty-state).

- **Tablet board (T1):** one section per group (Received, Being made, Ready, Later today), each an `<h2>` and a `<ul>` of full order cards (money hidden). Sort order is the tablet flow's (§2.3). Nothing moves under a finger. An order's position is never the only way its status is shown.
- **Later today (T1c):** a [collapsible group](#16-collapsible-group); collapsed it still shows "Later today ({count})", "Next start by {time}" and, when a card inside has a change, the "Check this order" cue tag.
- **Finished today (T4):** order cards, summary variant (compact order status, barista reason, timestamp), most recent first, each a link to read-only T2.
- **Phone "Your orders" panel (P7):** a [card](./components.md#5-card) at the top of P1 titled "Your order" (one) or "Your orders" (several), with a list of navigation rows; each row shows "Order {n}" and the compact order status (badge, plus the flag label and "Choose within {m} min" when Swap or refund needed applies); visible trailing text "View order" and the chevron; accessible name "View order {n}", with the row's status linked by `aria-describedby`. Open orders first, then an `<h3>` "Earlier today" and its rows. Offline: a caption "Last updated {time}" under the title. No panel when there are no orders.
- Changes in place: when an order moves between groups, keep focus on it if it had focus (or on the next order), and announce the move.

---

## 15. Blocked controls

**Uses:** [button](./components.md#1-button) "can't be used" state and blocked reason; the same for the [quantity stepper](./components.md#4-quantity-stepper) and [option chooser](./components.md#3-option-chooser) "can't be chosen".

For every place a flow says a control "can't be used" (phone flow §4 "Blocked controls"; tablet flow §2.14, §3).

- The control stays visible and focusable (`aria-disabled="true"`), in the "can't be used" look.
- The reason is visible text right next to it (phone: under; tablet: beside), `--type-body-size`, `--color-text-muted`, linked with `aria-describedby`. Words from the copy deck (`blocked.*`).
- One reason may serve every blocked control in the same action area (an offline order card, the offline order page), and names only the actions the state allows (phone `blocked.order_offline`).
- When the condition clears, the control becomes usable in place and the reason goes; no announcement needed unless UX lists one.

---

## 16. Collapsible group

**Uses:** section heading (`<h2>`), [button](./components.md#1-button) quiet with leading icon, caption text, optional [order card](./components.md#7-order-card) cue tag.

For: the tablet's Later today group (T1c). Reuse it for any group that may be folded away but must keep its summary visible.

- The heading contains one quiet button: leading icon `chevron-right` (collapsed) or `chevron-down` (expanded), label = the group label with count ("Later today ({count})"), `aria-expanded`, `aria-controls` the list. Target `--control-height` tall.
- Directly under it, always visible: the summary line in `--type-body-size`, `--color-text` ("Next start by {time}"), and the "Check this order" cue tag when any order inside has a change waiting for "Got it".
- Expanded: the list of order cards below. Collapsed: the list is hidden (`hidden`), not just visually.
- Toggling never moves focus; under reduced motion it opens instantly.
- Empty group: not shown (T1c Empty).

---

## 17. Start screen (tablet sound unlock)

**Uses:** [page layout](#1-page-layouts) (tablet), heading, body text, [button](./components.md#1-button) primary, [empty state](#3-empty-state) layout.

For: T0, shown when the tablet app opens or reloads, so one tap lets the browser play order sounds.

- Centred block like the empty state: `<h1>` "Orders" (`--type-heading-size`), one line of body text, and one primary button "Show orders" (`--control-height`, at least `--target-min`, wide enough to hit easily; full width of the block is fine).
- Focus starts on the button. Nothing else on the screen is interactive.
- After the tap, T1's loading state, then the board. If sound is still blocked, T1 shows the sound off banner.

---

## 18. Tablet message strip

**Uses:** [toast](./components.md#11-toast) for confirmations; [banner](./components.md#9-banner) (error) for refusals and failures.

The tablet flow's "message strip" (T1f) is **not a separate component**: each message maps to an existing one by what it asks of the barista.

| Message (exact) | Maps to | Placement | Clears |
| --- | --- | --- | --- |
| "{menu item} is unavailable. Customers can't order it." / "{option} is unavailable. Customers can't choose it." with "Make available" | Toast, with action (quiet "Make available", accessible name "Make {menu item} available" / "Make {option} available") | Bottom right | After `--toast-duration` (paused on focus); "Make available" is also on the Menu screen |
| "{menu item} is available again." / "{option} is available again." | Toast, message only | Bottom right | After `--toast-duration` |
| "Order {n} moved to Finished today." | Toast, message only | Bottom right | After `--toast-duration` |
| "Order {n} changed before your tap went through. It's now {status}." | Error banner | Inline in the order card if it is still on the board; else page-level under the header | On the barista's next action (on that card, or anywhere when page-level) |
| "Too late to undo. Order {n} is {status}." | Error banner | Inline in the order card | On the next action on that card |
| "Couldn't update Order {n}. Try again." with "Try again" | Error banner with secondary "Try again" | Inline in the order card | On "Try again" success or the next successful action |
| "Couldn't update the menu. Try again." with "Try again" | Error banner with secondary "Try again" | Inline on the Menu screen (or in T6) | On "Try again" success, or when the barista leaves T5 (or closes T6) |
| Duplicate refused | Nothing (refused quietly) | — | — |

- Undo never uses the strip (it lives on the card).
- Errors never go in a toast.
