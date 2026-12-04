# Patterns

Version 0.1.0. Recurring combinations of [components](./components.md) for order-ahead. Tokens from [`tokens.css`](./tokens.css); foundations in [`README.md`](./README.md). Patterns say which parts to use and how; they don't lay out screens (UI) or write copy (UX; fixed wording comes from the order contract by key).

1. [Page layouts](#1-page-layouts)
2. [Forms and validation](#2-forms-and-validation)
3. [Empty state](#3-empty-state)
4. [Loading state](#4-loading-state)
5. [Error state](#5-error-state)
6. [Success state](#6-success-state)
7. [Undo](#7-undo)
8. [Confirmations](#8-confirmations)
9. [Offline, reconnecting and ordering paused](#9-offline-reconnecting-and-ordering-paused)
10. [Checkout states](#10-checkout-states)
11. [Timed choice (swap or refund)](#11-timed-choice-swap-or-refund)
12. [Attention and acknowledgement (tablet)](#12-attention-and-acknowledgement-tablet)
13. [Announcing changes](#13-announcing-changes)
14. [Lists of orders](#14-lists-of-orders)

---

## 1. Page layouts

**Phone page:** app header; page-level banners (offline, paused) directly under it; one content column (max `--layout-content-max-width`, margins `--space-page-margin`); sections separated by `--space-6`; the screen's one primary [button](./components.md#1-button) at the end of the content or in a sticky bottom bar (`--color-surface`, top edge `--border-width` `--color-border-subtle`, padding `--space-4` plus the bottom safe area). Content must not hide behind the sticky bar: add matching bottom padding.

**Tablet page:** app header with connection state; page-level banners under it; the board fills the rest (12 columns, `--layout-grid-gap`, margins `--space-page-margin`). [Order cards](./components.md#7-order-card) never narrower than `--layout-order-card-min-width`. Toasts bottom right. The board layout itself is UI's decision.

**Both:** one `<h1>` per screen (`--type-heading-size`); landmarks (`<header>`, `<main>`); a logical focus order that follows the reading order.

---

## 2. Forms and validation

**Uses:** [text input](./components.md#2-text-input), [option chooser](./components.md#3-option-chooser), [quantity stepper](./components.md#4-quantity-stepper), [button](./components.md#1-button) (primary submit), [banner](./components.md#9-banner) (error, for a summary).

- Fields stacked in one column, `--space-4` apart; label above field, `--space-2` to the hint.
- Mark optional fields, not required ones (most order-ahead fields are required); wording from UX.
- Validate on leaving a field and on submit, not on every keystroke. On submit with errors: keep everything entered, show each field's error under it, move focus to the first field in error. If there are several errors, an error banner at the top lists them, each a link to its field.
- The submit button stays usable (not disabled) so people can find out what's missing; the exception is when the server forbids the action (ordering paused, offline), where it is `aria-disabled` with the reason shown in a banner.
- Submitting shows the button's loading state and ignores repeat taps (contract 5.7).

---

## 3. Empty state

**Uses:** text in the content column, optional secondary or primary [button](./components.md#1-button).

For: an empty basket, no orders yet today, an empty status column on the tablet.

- Centred block, `--space-7` from the top on phone; inside a tablet column, top-aligned with `--space-5`.
- A short title (`--type-title-size`), one line of explanation (`--color-text-muted`), and at most one action that gets the person going. Words from UX.
- An empty tablet column stays visible with its heading, so the board's structure doesn't jump.
- Not used for "can't load": that's the error state.

---

## 4. Loading state

**Uses:** [loading indicator](./components.md#14-loading-indicator), [button](./components.md#1-button) loading state, [live region](./components.md#12-live-region).

| Situation | Show |
| --- | --- |
| An action the person tapped (Pay and place order, Start making, Cancel order confirm) | Button loading state; repeat taps ignored; result replaces it |
| First load of a screen | Block loading indicator with text in the content area; keep the header and banners visible |
| Refreshing data already on screen (back online) | Keep showing the current content; no spinner over it. Changes appear when they arrive. |
| Checking payment | See [checkout states](#10-checkout-states) |

- Show the indicator only if the wait passes about 300 ms, to avoid flicker (Build sets the exact delay).
- Announce the start of a wait longer than a moment once via the live region; announce the result.
- Every wait ends in content, an error state, or the offline state. No endless spinners.
- Reduced motion: static indicator plus text.

---

## 5. Error state

**Uses:** [banner](./components.md#9-banner) (error), [button](./components.md#1-button) (retry or way out), field errors in [forms](#2-forms-and-validation).

| Error | Where | Shape |
| --- | --- | --- |
| A field is wrong | Under the field | Field error ([text input](./components.md#2-text-input)) |
| An action failed (payment failed) | Page-level error banner | Banner with the contract message and actions ("Try again", "Back to basket"), see [checkout states](#10-checkout-states) |
| An action was refused because the order moved on (first request wins, contract 5.8; too-late cancel 5.2) | Inline error banner where the action was, or page-level on the phone order screen | Banner with the contract message; the screen shows the server's current state at the same time; no retry button (the action is no longer allowed) |
| Can't load a screen | Content area | Error banner with a retry button; keep whatever was already on screen |
| Server unreachable for both apps (contract 5.5) | Page-level | Offline banner (see [offline](#9-offline-reconnecting-and-ordering-paused)) plus, on the phone checkout, the contract's "can't take orders" message |

- Errors never use colour alone: icon, title or message, and the edge.
- `role="alert"` only when the error follows the person's own action; otherwise `role="status"`.
- Never show success that wasn't confirmed by the server (contract 5.5).

---

## 6. Success state

**Uses:** the result itself first ([order status](./components.md#8-order-status) changes, the item shows its new tag), then a [toast](./components.md#11-toast) or success [banner](./components.md#9-banner) if extra words are needed.

- The best confirmation is the changed thing: after "Pay and place order" the order screen with status Received; after "Mark ready" the card in Ready.
- Toast for something the person can safely miss (setting saved). Success banner for an outcome they should read (a refund amount).
- Don't confirm the same thing twice (status change plus toast plus banner).

---

## 7. Undo

**Uses:** [button](./components.md#1-button) (secondary or quiet, label "Undo"), [countdown](./components.md#13-countdown) (seconds), optionally a [toast](./components.md#11-toast).

For: the barista's 10-second undo after "Start making" and "Mark ready" (contract B2, B4, OQ 1). No undo after "Mark picked up".

- **Recommended placement: on the order card that moved**, next to its status, with the seconds countdown. Several undos can run at once on a busy tablet, and one toast can't hold them all.
- A toast with Undo is acceptable on the phone or when only one undo can exist; it must last the whole window.
- The Undo button is at least `--target-min` and `--space-target-gap` away from the next action ("Mark ready" follows "Start making" on the same card: keep them apart so a second tap doesn't hit the wrong one).
- When the window ends, the Undo button and countdown are removed. If the server refuses a late undo, show the current state; no error banner needed unless UX wants one.
- Reduced motion: the countdown bar steps instead of sliding.

---

## 8. Confirmations

**Uses:** [dialog (confirm)](./components.md#10-dialog-confirm), [button](./components.md#1-button).

For: the customer's "Cancel order" (contract 5.2).

- Trigger: secondary button "Cancel order" on the order screen.
- Dialog: destructive confirm "Cancel order", secondary dismiss "Keep order", focus on "Keep order" first; words from the contract.
- While confirming: confirm button loading.
- If the order moves to Being made while the dialog is open (B1) or the request is refused (C4): close the dialog and show the too-late message in an error banner on the order screen; the status shows Being made.
- Use a confirm only for actions that can't be reversed. Actions with an undo don't need one.

---

## 9. Offline, reconnecting and ordering paused

**Uses:** [banner](./components.md#9-banner) (offline, paused, info), [button](./components.md#1-button) "can't be used" state, [order card](./components.md#7-order-card) offline state.

| Situation (contract) | Phone | Tablet |
| --- | --- | --- |
| Offline (5.5) | Page-level offline banner, sticky, with "Last updated {time}"; order actions `aria-disabled`; content kept | Same, persistent and prominent; every order action on every card `aria-disabled` |
| Reconnecting (5.5) | Same banner, text changes in place to "Reconnecting…" with an inline [loading indicator](./components.md#14-loading-indicator) | Same |
| Back online (5.5) | Banner goes; content refreshes in place; announce the latest status | Banner goes; changed orders get the attention state; then the "Back online" info banner (S6) |
| Ordering paused (S5) | Page-level paused banner on menu, basket and checkout; "Pay and place order" `aria-disabled`; basket kept | (Tablet is offline: offline banner) |
| Ordering resumes (S6) | Info banner, dismissible; "Pay and place order" usable again | Info banner |

- All wording from the contract (5.5, S5, S6).
- Never queue order actions while offline (contract 5.5); controls stay visibly unusable instead.
- Banners use `role="status"`; announce the change once.

---

## 10. Checkout states

**Uses:** [button](./components.md#1-button) loading state, [loading indicator](./components.md#14-loading-indicator) (block), [banner](./components.md#9-banner) (error, paused), [order status](./components.md#8-order-status) once an order exists.

Checkout states are not orders and **never appear in the order-status component** (contract 2.1).

| Checkout state (key) | Shown as |
| --- | --- |
| `basket` | The basket screen ([cards](./components.md#5-card), [item rows](./components.md#6-list-row) with steppers, primary "Pay and place order") |
| `paying` | "Pay and place order" in its loading state; no double submit |
| `checking_payment` | Block loading indicator with the contract text "Checking your payment…"; no actions; ends in one of four outcomes |
| `payment_failed` | Page-level error banner with the contract message; actions "Try again" (primary) and "Back to basket" (secondary); basket and pickup time kept |
| Back to basket, connection dropped / paused | Basket screen with an error banner (connection message) or paused banner (contract 5.6, 5.5) |
| Order created | The order screen with [order status](./components.md#8-order-status) `received` |

---

## 11. Timed choice (swap or refund)

**Uses:** [banner](./components.md#9-banner) (info) or [card](./components.md#5-card) for the notice, [button](./components.md#1-button)s ("Choose a swap" secondary, "Refund this item" secondary; UX may make one primary), [option chooser](./components.md#3-option-chooser) (single choice) for the swap list, [order status](./components.md#8-order-status) flag `swap_or_refund_needed`, item-state tag `unavailable`, [countdown](./components.md#13-countdown) (minutes).

Contract 5.1, B6, C5, C6, S1.

- **Customer (phone):** the flag shows with its customer detail in the order status; the unavailable item shows its tag; the choice actions sit with that item. If the order is Received, "Cancel order" is still offered (secondary). Each unavailable item gets its own actions.
- **Barista (tablet):** the flag with its barista detail, "Waiting for {first name} ({m} min left)", using the minutes countdown; "Mark ready" `aria-disabled` with a visible reason (words from UX) while the flag applies.
- **Result:** after a choice or the end of the window, the item tag changes (`swapped` with "Swapped from {old item}", or `item_refunded`), the flag goes when no item is Unavailable, and the tablet card enters the [attention](#12-attention-and-acknowledgement-tablet) state.
- **Conflict** (choice arrives after the window ended): error banner with the contract message; the item shows "Item refunded".

---

## 12. Attention and acknowledgement (tablet)

**Uses:** [order card](./components.md#7-order-card) attention state, [button](./components.md#1-button) secondary "Got it", [live region](./components.md#12-live-region).

For: a new order, a cancellation, a swap, an item refund, and changes that arrived while offline (contract C1, C3, C5, C6, S1, 5.5).

- The card shows the attention state (edge and fill) **and** the change itself in text. The highlight stays until "Got it" where the contract has one; a new order's alert ends when the barista interacts with it (UX decides exactly how).
- Announce the change through the live region with the order number.
- Any sound or other alert is a tablet design choice (contract section 4); it must not be the only cue, must not flash more than three times a second, and visual cues must work with the sound off.
- "Got it" is local to the tablet and doesn't change the order (contract ground rule 4).

---

## 13. Announcing changes

**Uses:** [live region](./components.md#12-live-region), [order status](./components.md#8-order-status).

Contract ground rule 7: status changes are announced on both apps.

| App | What is announced | How |
| --- | --- | --- |
| Phone, order screen | Status, reason and description as they change; flag changes; refunds | Order status inside a polite, atomic live region |
| Phone, elsewhere | Banners (own roles); stepper values; loading start and result | App live region |
| Tablet | New order, status changes by others (customer cancel, system), customer choices, flags appearing | App live region, starting with "Order {n}", batched if several arrive together |

The barista's own taps don't need a separate announcement beyond the visible change and the button's loading or result. Announcement wording comes from UX (open question 5); status words come from the contract by key.

---

## 14. Lists of orders

**Uses:** [order card](./components.md#7-order-card) (full on the tablet board, summary in history), [list row](./components.md#6-list-row) (navigation row) for compact history, [empty state](#3-empty-state).

- Each order is an `<article>` inside a `<ul>`/`<li>` (or a list per column), headed by "Order {n}".
- Sort order and grouping (by status, by ready-by time) are UX and UI decisions; whatever they choose, an order's position must never be the only way its status is shown: the status badge is always on the card.
- Changes in place: when an order moves between groups, keep focus on it if it had focus (or on the next order), and announce the move.
- Finished orders (Picked up, Cancelled after "Got it") leave the active list but stay findable (contract B5), using summary cards or navigation rows.
