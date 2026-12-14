# Patterns

Version 0.8.0 (LEVEL Brew, brand direction A "Roast"; changes in this file: §1 clock face, §19 real app icon spec, new §21 Fonts, name and contrast numbers). Recurring combinations of [components](./components.md) for order-ahead. Tokens from [`tokens.css`](./tokens.css); foundations in [`README.md`](./README.md). Patterns say which parts to use and how; they don't lay out screens (UI) or write copy (UX; fixed wording comes from the order contract and the UX copy decks, quoted exactly).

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
19. [App icon and notifications (phone)](#19-app-icon-and-notifications-phone) (new in 0.4.0; the real LEVEL Brew icon in 0.8.0)
20. [Passcode step (tablet)](#20-passcode-step-tablet) (new in 0.7.0)
21. [Fonts (delivery and fallback)](#21-fonts-delivery-and-fallback-new-in-080) (new in 0.8.0)

---

## 1. Page layouts

**Phone page:** app header; page-level banners (one ordering banner at a time) directly under it; one content column (max `--layout-content-max-width`, margins `--space-page-margin`); sections separated by `--space-6`; the screen's one primary [button](./components.md#1-button) at the end of the content or in a sticky bottom bar (`--color-surface`, top edge `--border-width` `--color-border-subtle`, padding `--space-4` plus the bottom safe area). Content must not hide behind the sticky bar: add matching bottom padding. Sub-pages (item options P2, swap picker P6-S1) are full pages with a back action, not dialogs.

**Tablet page:** app header with the heading, the current clock time (`--type-title-size`, `--font-weight-semibold`, `--font-numeric`, **in Public Sans (`--font-family-base`), not the display face: Fraunces has no tabular figures, decision F1, 0.8.0**; always visible on T1, tablet flow §2.3 rule 6; 12-hour "12:45 PM", see "Times" below), the changes summary, and links to "Finished today" and "Menu" ([button](./components.md#1-button) secondary, as link); page-level banners under it; the board fills the rest (12 columns, `--layout-grid-gap`, margins `--space-page-margin`). Received, Being made, Ready and the changes summary must be visible together without switching screens. [Order cards](./components.md#7-order-card) never narrower than `--layout-order-card-min-width`. Toasts bottom right. Order detail (T2), Finished today (T4) and the Menu screen (T5) are full screens with one always-visible "Back to orders" or "Close". The board layout itself is UI's decision.

**Tablet page header (0.6.0, as the approved previews draw: `docs/ui/order-ahead-tablet/order-list.html`, `order-detail.html`, `finished-today.html`, `menu.html`).** One shape for every tablet screen after T0:

| Part | Rule |
| --- | --- |
| Sticky top | The header and the page-level banner strip together, `position: sticky`, `top: 0`, `--z-banner`, on a **`--color-surface` bar** with a bottom edge of `--border-width` `--color-border-subtle`. The board below stays on `--color-bg-page`. The banners sit **on the bar**, under the header row (padding `0 var(--space-page-margin) var(--space-3)`, gap `--space-3`). The offline banner on the surface bar needs no extra edges (components.md §9). |
| Header row | One wrapping row, items centered, gap `--space-target-gap`, padding `--space-3` (block) and `--space-page-margin` (inline). |
| 1. Leading slot (optional) | **One** secondary [button](./components.md#1-button) with the as-link option, **before** the heading: "Close" on T2 (its destination is the tablet flow's), "Back to orders" on T4 and T5. Nothing else goes here. Not on T1. It is the first thing in the reading and focus order, then the heading. |
| 2. Heading | The screen's one `<h1>` at `--type-heading-size`, `--font-weight-bold` ("Orders", "Order {n}, {first name}", "Finished today", "Menu"); `tabindex="-1"` where focus moves to it on open (T2). Wraps; never truncated. |
| 3. Clock (T1 only) | Directly **after the heading**, in the same row (`--type-title-size`, `--font-weight-semibold`, `--font-numeric`, **Public Sans via `--font-family-base`**, 0.8.0). See "Times" below. |
| 4. Flexible space | Takes all remaining width (`flex: 1 1 0`), so everything after it sits at the inline end, and the clock's width change is absorbed by it. |
| 5. Trailing items (T1 only) | Changes summary (when shown), "Finished today", "Menu" / "Menu ({count} unavailable)", gap `--space-target-gap`. |

- Build: this is one page component with a leading slot, a heading, an optional clock, trailing items and banners; T1, T2, T4 and T5 all use it (no screen-local copy of the header).
- At large text the row wraps: the trailing items move to a second row (at the inline end); the leading slot, heading and clock stay first. Scroll padding follows the measured height (below, "Sticky parts and focus").

**Both:** one `<h1>` per screen (`--type-heading-size`); landmarks (`<header>`, `<main>`); a logical focus order that follows the reading order.

**Sticky parts and focus (0.3.1, WCAG 2.4.11 Focus Not Obscured).** Recorded from the phone UI fix pass so the tablet and Build do the same. Every sticky or fixed part reserves its space on the scroll container with matching scroll padding, so a focused element scrolled into view is never hidden behind it:

| Sticky part | Edge | Reserve |
| --- | --- | --- |
| App header (when sticky) and the page-level banner strip (offline, reconnecting, closed, paused, sound off; phone: one ordering banner) | top | `scroll-padding-top` = their combined height |
| Bottom bar (phone primary action, "Cart ({count})") | bottom | `scroll-padding-bottom` = its height including the bottom safe area (`env(safe-area-inset-bottom)`) |
| Toast, while shown | bottom (phone: above the bottom bar) | added to `scroll-padding-bottom` |

- Add `--focus-ring-width` plus `--focus-ring-offset` to each reserve, so the focus ring is not clipped either.
- **Build measures the heights at runtime** (they change with text size, banner text, the number of lines, the safe area and whether a toast is showing) and updates the scroll padding when they change. These are runtime values, not design tokens: nothing is added to `tokens.css`. Previews may estimate them from tokens.
- Applies to the page scroll container and to any inner scroll area that sits under a sticky part. The content-padding rule above (content not hidden behind the sticky bar) still applies; scroll padding covers keyboard and screen-reader focus moves as well.
- **Controls with a hidden native input (0.6.8):** the focus target for scrolling is the control's whole box, not the hidden input. Option rows (radio and checkbox, phone P2 and P4, tablet T3 dialog) scroll their whole row into view with this reserve plus ring margin (components.md §3, "Focus scrolls the whole row into view").

**Large text (0.3.1, WCAG 1.4.4 Resize Text).** Layouts must hold at 200% text: lines and rows wrap, nothing is cut off or overlaps. Status badges, flag tags, item-state tags and cue tags wrap **inside their own box** with the icon at the start, aligned to the first line, at word boundaries only: a label whose longest word doesn't fit beside the icon drops under it (0.6.9; components.md §8, "Badges, tags and flags wrap"); a row holding a title and a tag lets the tag drop to the next line. **Button labels follow the same word-boundary rule** (0.6.10): a label wraps between words and never inside one, in banner actions, dialogs, order card actions and the bottom bar; a button drops to its own line before breaking a word (components.md §1 "Label wrapping", §9 "Actions never break a word"). **Width scope (0.6.11):** the 320 px, 200% text check is a **phone** requirement. The tablet app targets 1024 px wide and up, so its large-text banner and button checks start at **390 px**. Where one word plus the icon and button padding cannot fit at all (for example "Turn on sounds" at 320 px and 200% text), the label may break inside the word as a last resort (components.md §9, case 4).

**Grids and narrow widths at large text (0.7.0, QA passcode overflow at 390 px and 200% text).** Gaps and margins are rem-based tokens, so they double with the text size; a 12-column grid plus its gaps can then be wider than the screen, and a grid or flex item defaults to `min-inline-size: auto`, so a field's intrinsic width (an input is about 20 characters wide, more at 200% text) widens its container and the page scrolls sideways. Rules for any block placed on the tablet's 12-column grid (the start screen, the passcode step, and any later single-block screen):
1. **Below `--breakpoint-tablet-min` the block is one shrinkable column** with a track of `minmax(0, 1fr)`, with the page margin on each side. The 12-column grid, its `--layout-grid-gap` and the "middle 4 columns" placement start **at** `--breakpoint-tablet-min`, not before. (The tablet app targets 1024 px and up; this keeps a narrow window or a 200% zoom of a smaller screen from overflowing, and is checked from 390 px, as above.)
2. **A form, a field and the row that holds them take `min-inline-size: 0`** when they sit in a grid track or a flex row, and a form that is a grid item gets the track `minmax(0, 1fr)`, never `auto` or `1fr` alone. Without this the input's intrinsic width, not the screen, sets the width (setting it on the input alone is not enough).
3. **Check at 390 px and 200% text, no horizontal scroll** for every tablet screen that uses the grid. `StartScreen` (T0-1, §17) uses the same 12-column grid with a full-width item and gets rule 1 too; it has no field, so rule 2 does not apply to it. Build and QA to confirm it (open question, see the review file).

**Times (0.5.0, contract §3 revision 5).** Every `{time}` is 12-hour `en-US`, up to 8 characters ("12:45 PM"), and is one unit whose "AM"/"PM" never wraps onto a line of its own, while the line around it still wraps between words (components.md §8, "Times on one line"). On the tablet header, the **T1 clock** sits directly after the heading and before the flexible space ("Tablet page header" above; corrected in 0.6.0 to match the approved previews, where 0.5.0 said "at the inline end"), so the one-digit width change between "9:59 AM" and "10:00 AM" is absorbed by the flexible space and never shifts the heading, the changes summary or the header links under a finger. It is plain text, not a live region, and never wraps (it is a single time unit at `--type-title-size`: about 115 px at 100% text, about 230 px at 200%, both far inside the header). If the header runs out of room at large text, the header links and the changes summary wrap to a second row; the clock is never truncated.

---

## 2. Forms and validation

**Uses:** [text input](./components.md#2-text-input), [option chooser](./components.md#3-option-chooser), [quantity stepper](./components.md#4-quantity-stepper), [button](./components.md#1-button) (primary submit), [banner](./components.md#9-banner) (error, for a summary).

- Fields stacked in one column, `--space-4` apart; label above field, `--space-2` to the hint.
- Validate on leaving a field and on submit, not on every keystroke. On submit with errors: keep everything entered (**one exception, 0.7.0:** a secret entry the server says is wrong, the tablet passcode, is cleared; [§20](#20-passcode-step-tablet), components.md §2), show each field's error under it, move focus to the first field in error (P4-3, P5-2, P5-13a). If there are several errors, an error banner at the top lists them, each a link to its field.
- The submit button stays usable (not blocked) so people can find out what's missing; the exception is when the action is forbidden by a condition the person can't fix on this screen (closed, paused, offline, server unreachable, an unavailable item), where it is blocked with the reason ([Blocked controls](#15-blocked-controls)).
- Submitting shows the button's loading state and ignores repeat taps (contract §5.7).

---

## 3. Empty state

**Uses:** text in the content column, optional [button](./components.md#1-button).

For: an empty cart (P3-3), nothing available on the menu (P1-6), no orders (T1-3), nothing to make now (T1-4), no finished orders (T4-1), order not found (P6-0c).

- Centered block, `--space-7` from the top.
- A short title (`--type-title-size`), one line of explanation (`--color-text-muted`), and at most one action that gets the person going (secondary, as link when it navigates). Words from UX.
- Not used for "can't load": that's the error state.

**Empty status group on the tablet board is not an empty state (0.3.0, tablet T1-9).** When Received, Being made or Ready has no orders but another of them does, the group keeps its `<h2>` heading in its usual place and shows **nothing under it**: no title, no text, no action, no placeholder box. Its list is either omitted or an empty `<ul>` with no visible size beyond what keeps the column in place. Nothing is announced. When all three are empty, T1-3 or T1-4 applies instead. (0.2.0 listed "an empty status group" under this pattern; that is withdrawn.)

---

## 4. Loading state

**Uses:** [loading indicator](./components.md#14-loading-indicator), [button](./components.md#1-button) loading state, [live region](./components.md#12-live-region).

| Situation | Show |
| --- | --- |
| An action the person tapped | Button loading state (UX in-progress label or "Updating…" for screen readers); repeat taps ignored; the result replaces it |
| First load of a screen (P1-1, P6-0, P6-S3, T1 Loading, T5 Loading) | Block loading indicator with the UX text in the content area; keep the header and banners visible |
| Refreshing data already on screen (P1-9, T1-6 Refreshing after reconnect) | Keep showing the current content; no spinner over it; actions stay blocked until the fetch completes (tablet, with `blocked.refreshing`, §9) |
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
| Payment failed | Page-level on P5 | Error banner with the contract message, "Try again" (primary) and "Back to cart" (secondary) |
| An action was refused because the order moved on (contract §5.8; too-late cancel §5.2; already refunded §5.1) | Phone: page-level on the order page, focus to it. Tablet: inline for the order, on its card and in T2 ([order card](./components.md#7-order-card) "Action refused"; focus stays where it was, [§18](#18-tablet-message-strip)) or page-level, focus to it, when the card has left the board (OC-34's late result: focused only if focus was still on that card, else `role="alert"`; [§18](#18-tablet-message-strip), 0.6.4) | Error banner with the exact message; the screen shows the server's current state at the same time; no retry (the action is no longer allowed) |
| An action failed (server error, tablet) | Inline in the order card, dialog or Menu screen | Error banner with the copy deck message and "Try again" (secondary) |
| Can't load a screen, connected (P6-0b, T5-2) | Content area | Error banner with "Try again"; keep whatever was already on screen; `role="status"` (a load failure is not the result of an action, even when the person opened the screen) |
| Can't load, offline on first load (P1-7, P6-0a, T1 Error first load offline) | Content area | Offline banner (no "Last updated"); retries automatically |
| Server unreachable (contract §5.5), including the menu's first load (P1-8) | Page-level (P0-6), or in the content area on a first load (P1-8, with "Try again") | Offline banner with `conn.server_unreachable` "We can't take orders right now. Please try again in a few minutes." |

- Errors never use color alone: icon, message and edge.
- **Announced once, one way** (components.md §9, "How a banner is announced", 0.6.2). If focus moves to the error banner, it has **no `role`** and `tabindex="-1"`: focus reads it, and nothing is sent to a live region. If focus doesn't move, it announces itself: `role="alert"` when the error follows the person's own action, otherwise `role="status"`. Never `role="alert"` and focus together.
- Never show success that wasn't confirmed by the server (contract §5.5).

---

## 6. Success and outcome messages

**Uses:** the result itself first ([order status](./components.md#8-order-status) changes, the item shows its new tag), then a [banner](./components.md#9-banner) or [toast](./components.md#11-toast) if extra words are needed.

| Message (exact) | Where | Tone |
| --- | --- | --- |
| "Thanks, we'll make {new item} instead." | Phone order page, page-level | Success, **dismissible** with "Close" (accessible name "Close message"); stays until closed, replaced by another outcome, or the person leaves the page (phone P6-14). A **focused** banner on every route (no `role`, `tabindex="-1"`, nothing sent to a live region; components.md §9; phone flow 2026-12-07e, 0.6.5); after "Close", focus to the "Order {n}" heading |
| "We've refunded {amount} for {item}." | Phone order page, page-level | Success, dismissible, focused (as above; P6-16) |
| "We didn't hear back, so we've refunded {amount} for {item}." | Phone order page | Info (the customer didn't act) |
| "Order {n} was canceled: {customer reason label}." | Phone order page, after reconnect, then the Canceled view | Info |
| "{quantity} x {menu item} added to your cart." / "{menu item} removed from your cart." | Phone P1 / P3 | No banner: the visible change plus a polite live-region announcement |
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
- Overtaken (B1 while the cancel confirm is open, C4, a system cancellation): close the dialog and show the message in an error banner on the screen beneath; focus to it (a focused banner: no `role`, `tabindex="-1"`; components.md §9, 0.6.2). **Tablet T3 overtaken (T3-6, order now Ready or Canceled):** the dialog closes and the refusal is an inline order message in T2, above the actions; focus returns to the item's "Mark unavailable" that opened T3, or, if it's gone, follows the fallback in [§18](#18-tablet-message-strip) "Inline order messages" (0.6.1, tablet flow §2.15).
- Offline while open (P6-C7): confirm blocked with its reason; dismiss still works.
- "Make available" has no confirm: one tap, loading state, result toast (tablet flow §2.11).
- Server error while confirming (T3-5, T6-5): the dialog stays; inline error banner with "Try again"; the confirm stays and does the same (components.md §10, "Error").

---

## 9. Offline, reconnecting, closed, paused and sound off

**Uses:** [banner](./components.md#9-banner) (offline, closed, paused, sound off, info), [blocked controls](#15-blocked-controls), [order card](./components.md#7-order-card) offline state.

| Situation (contract) | Phone | Tablet |
| --- | --- | --- |
| Offline (§5.5) | Page-level offline banner, sticky, "You're offline. Last updated {time}."; order and pay actions blocked with reasons; content kept | Page-level offline banner, sticky, "Tablet offline. Last updated {time}. Orders may be out of date."; every order and menu action and "Got it" blocked with "Can't be used while the tablet is offline."; Undo removed |
| Reconnecting (§5.5) | Same banner, text in place "Reconnecting…" with an inline loading indicator | Still offline and retrying: the offline line stays and "Reconnecting…" shows with it; blocked reason stays "Can't be used while the tablet is offline." |
| Refreshing after reconnect (tablet T1-6, 0.3.0) | (phone: content refreshes in place, P1-9, P6-N3) | Connected, still fetching: the same offline banner **drops** the "Tablet offline. Last updated {time}. Orders may be out of date." line and keeps "Reconnecting…" with its loading indicator; the paused line, if shown, stays until the fetch finishes (S6). Every order and menu action and "Got it" stay blocked, with the reason **replaced in place** by "Can't be used until the tablet is back online." (`blocked.refreshing`). On T1, T2 and T5. When the fetch finishes: reasons go, then "Back online." or "Back online. Customers can order again." |
| Offline, ordering paused (S5) | (phone sees the paused banner below) | Extra line inside the offline banner: "Customers can't order ahead until the tablet is back online." |
| Back online (§5.5, S6) | Banner goes; content refreshes in place; changes announced once | Offline banner replaced by an info banner "Back online." or "Back online. Customers can order again.", cleared after `--banner-auto-clear-duration`; offline-time changes get their attention cues |
| First load offline (§5.5) | Offline banner in the content area, no "Last updated", automatic retry | Same, with the copy deck's retry line |
| Server unreachable (§5.5) | Offline banner, "We can't take orders right now. Please try again in a few minutes." | Behaves as offline |
| Closed (S9, OQ 15) | Page-level **closed** banner on P1 to P5, "We're closed. Ordering ahead opens at {time}."; paying blocked (P5-8) | Nothing extra (tablet flow §2.13) |
| Ordering paused (S5) | Page-level paused banner on P1 to P5; paying blocked (P5-9); cart kept | (offline banner, above) |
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
| `basket` (the cart; internal state key, never shown; contract §2.1) | P3 | Item rows with "Change" and "Remove", total, primary "Choose pickup time" | — |
| `paying` | P5 | "Pay and place order" in its loading state, label "Paying…"; nothing else on the screen can be changed | Announced |
| `checking_payment` | P5 | Block loading indicator, "Checking your payment…"; no actions; with the offline banner if offline (P5-7) | Announced |
| `payment_failed` | P5 | Error banner, "Your payment didn't go through. You haven't been charged. Check your details and try again."; "Try again" (primary), "Back to cart" (secondary) | Focus to the banner; urgent |
| Success | P6 | Order page, order status `received` | Focus to the "Order {n}" heading |
| **R1** outside ordering hours | P3 (P3-8) | Warning banner at the top, "We're closed. Ordering ahead opens at {time}. You haven't been charged. Your cart is saved."; plus the page-level closed banner (P0-1) | Focus to the warning banner; urgent |
| **R2** ordering paused | P3 (P3-9) | Warning banner, "Ordering ahead is paused right now. You haven't been charged. Your cart is saved. Please try again in a few minutes."; plus the paused banner (P0-2) | Focus to the banner; urgent |
| **R3** item or option unavailable | P3 (P3-10) | Warning banner, "Sorry, {menu item} isn't available anymore. You haven't been charged. Remove it or change it, then try again." (option wording for an option; names the first affected); every affected item row gets the `unavailable` tag; "Choose pickup time" blocked with "Remove or change the items marked Unavailable to continue." | Focus to the banner; urgent |
| **R4** pickup time no longer valid | P4 (P4-6) | Warning banner at the top, "{time} isn't available anymore. Choose another pickup time. You haven't been charged."; the time is cleared | Focus to the banner; urgent |
| **G1** limit broken (server-only guard) | P5 (P5-13a) | No banner: the field at fault shows its error (first name in the [text input](./components.md#2-text-input); quantity as an error under the affected item in the summary, with "Change" to P3), using the phone flow's limit messages | Focus to the field or item at fault |
| Request never arrived | P3 (P3-7) | Warning banner, "We couldn't send your order because the connection dropped. You haven't been charged. Your cart is saved. Please try again." | Focus to the banner |
| Paid just before a pause or change (P5-14) | P6 | Order page as normal; an item that became unavailable goes through [timed choice](#11-timed-choice-swap-or-refund) | — |

Why warning, not error, for R1 to R4 and the dropped connection: nothing was charged and the customer only needs to change something or wait. Payment failed is the one checkout error.

"Focus to the banner; urgent" in this table means a **focused** banner (components.md §9, 0.6.2): no `role`, `tabindex="-1"`, focus reads it; it is not also `role="alert"` and is not sent to the assertive live region (phone flow §5.4 rule 3). The same applies to "invalid" refusals P3-11 and P3-11a (phone flow 2026-12-07c), which follow R3's shape.

---

## 11. Timed choice (swap or refund)

**Uses:** [order status](./components.md#8-order-status) flag `swap_or_refund_needed` and slot 7 notices (warning [banners](./components.md#9-banner)), item-state tag `unavailable`, [countdown](./components.md#13-countdown) (minutes), secondary [buttons](./components.md#1-button), [navigation rows](./components.md#6-list-row) for the swap picker, the [option chooser](./components.md#3-option-chooser) in swap mode.

Contract §5.1, B6, B8, C5, C6, S1.

- **Customer (phone):** the label "Swap or refund needed" once; one notice per Unavailable item with its own time left, the 1-minute warning, and "Choose a swap" / "Refund this item" (both secondary). If the order is Received, "Cancel order" stays (secondary). The item row shows "Unavailable" (and "Swapped from {old item}" if it was swapped).
- **Swap picker (P6-S1):** a sub-page with heading "Choose a swap for {item}", the hint, the item's time-left line, then navigation rows (name and price) that open P2 in swap mode. Empty: "There's nothing available to swap at this price." with "Refund this item".
- **Swap picker offline (P6-S5, 0.3.1):** the page-level offline banner ("You're offline. Last updated {time}.") shows as on the order page; the list stays as last loaded, every row a [navigation row that can't be used](./components.md#6-list-row) tied to one reason, "You can choose a swap once you're back online." (`blocked.swap_offline`), shown next to the list ([§15](#15-blocked-controls)). On the empty case, "Refund this item" is blocked with "You can refund once you're back online." (`blocked.refund_offline`). The time-left line keeps counting with the offline note, then the time's-up line. Back still goes to the order page. Back online, the block lifts in place and the list refreshes.
- **Swap mode (P2-8):** quantity shown as text, options above the price paid can't be chosen ("Costs more than your original item"), the difference line, primary "Swap for {menu item}" ("Swapping…" while loading).
- **Barista (tablet):** the flag line "Swap or refund needed. Waiting for {first name} ({m} min left)."; each Unavailable item named in its own row; "Mark ready" blocked with "Can't mark ready until {first name} chooses a swap or refund."
- **Offline:** both apps keep counting locally; the phone adds the offline note under each notice; when the local count ends, the phone shows "Time's up. We'll show what happened when you're back online." and the tablet's flag detail reads "Swap or refund needed. Waiting for {first name}" with "Time's up. Waiting to reconnect." as its next line (OC-38); on reconnect the server's result replaces them.
- **Result:** the item tag changes (`swapped` with "Swapped from {old item}", or `item_refunded`), the flag goes when no item is Unavailable; the phone shows the outcome banner ([section 6](#6-success-and-outcome-messages)); the tablet card enters the change attention state.
- **Conflict:** "We've already refunded {item}." error banner; system cancellation first: "This order was canceled before your change went through." error banner, then the Canceled view.

---

## 12. Attention and acknowledgement (tablet)

**Uses:** [order card](./components.md#7-order-card) attention states and cue tag, item row "changed" state, [button](./components.md#1-button) secondary "Got it" and secondary changes summary, [live region](./components.md#12-live-region).

| Cue (exact text) | Events (tablet flow §2.5) | Card state | Clears |
| --- | --- | --- | --- |
| "Just in" | C1; arrivals while offline; orders created before a pause | Attention: new (info edge, `sparkles` tag) | First touch of that order |
| "Time to start" | S8 (with "Start by {time}") | Attention: new (info edge, `alarm-clock` tag) | First touch of that order |
| "Check this order" | C3, C5, C6, S1, last item refunded; the same while offline | Attention: change (amber edge and fill, `eye` tag, changed items marked) | "Got it" accepted by the server |

- **Changes summary (T1b):** a secondary [button](./components.md#1-button) with the `eye` icon in the T1 header, label "1 order to check" / "{count} orders to check" (counts orders, each once; tablet flow 2026-12-05a); hidden at 0; counts orders in collapsed Later today too; tap goes to and opens the next marked order.
- **Got it:** secondary, one per card, clears every change marked at that moment; "Updating…" while loading; blocked offline.
- No alert, cue or attention state for Running late, Pickup overdue, the closing sweep, ordering hours, or items the barista made Unavailable.
- Sound is never the only cue, and visual cues work with sound off. Nothing flashes more than three times a second.

### 12.1 Order sounds (tablet; placeholder until the rebrand, 0.6.0)

> **Placeholder.** Neutral tones generated in code with the Web Audio API: no audio files, no new dependency. The 0.8.0 brand work did not draw new sounds, so they stay as they are until someone designs brand sounds (or UX asks for different ones); keep the rules under the table.

The tablet flow (§2.5 rules 3 and 4) asks for **two distinct sounds**: one for **arrival and start-by** (the "new" cues "Just in" and "Time to start"), played once; one for **changes to check** ("Check this order"), played when the change arrives and again **every 60 seconds** while any change waits for "Got it". Arrival and start-by share one sound on purpose (the flow's rule); their cue text tells them apart.

| | Sound A, "new order" | Sound B, "check this order" |
| --- | --- | --- |
| Plays for | Arrival and start-by (once per event) | A change to check, and the 60-second reminder |
| Notes | **Two** notes, **rising**: 660 Hz for 180 ms, then 990 Hz for 280 ms, 20 ms apart | **Three** notes, **falling**: 880 Hz for 160 ms, 660 Hz for 160 ms, 440 Hz for 300 ms, 30 ms apart |
| Waveform | Sine (soft, bell-like) | Triangle (fuller, a little buzzy) |
| Total length | about 0.5 s | about 0.7 s |
| Peak level | gain 0.4 (about −8 dBFS) | gain 0.3 (about −10 dBFS; the triangle has more harmonics, so it sounds about as loud as A) |
| Envelope per note | Rise to the peak in 15 ms, then an exponential fall to silence by the note's end (no click at either end) | Same |

**How a barista tells them apart without looking:** three differences at once, so any one is enough: the number of notes (two or three), the direction (up or down), and the tone (smooth or buzzy). All notes are between 440 and 990 Hz: under the range age-related hearing loss affects first (above about 2 kHz), and clear of most of an espresso machine's hiss.

**Rules**
- **Never overlap and never stack.** Several events of the same kind in one update play that sound once. If both sounds are due together, play B, then A 250 ms after B ends. The reminder (B) is skipped if B has just played for a new change within the last 60 seconds; the 60-second timer restarts from the last B.
- **No sound** when nothing is new: restoring cues after a reload, Running late, Pickup overdue, the closing sweep, ordering hours, or the barista's own Mark unavailable (tablet flow §2.5 rules 7 and 8).
- **Sound off** ("Order sounds are off.", T1-8) plays nothing; the visual cues and the live region carry everything.
- **Volume.** The app plays at the fixed peak levels above and never changes the tablet's own volume; it has no volume control (none in the flow). The café sets the tablet's volume once at setup so Sound B is clearly heard over a running espresso machine from the far end of the counter, about 3 m. Don't turn the app's gain above the levels above: louder tones clip and sound harsh.
- **Accessibility.** Each sound is under 1 second, so WCAG 1.4.2 (audio that plays for more than 3 seconds) does not apply; nothing loops. The visual cue and the announcement come with every sound (tablet flow §2.5 rules 1 and 5).
- **Not tokens.** These are audio values with no CSS use, so they live here and in Build's sound module (as the app icon file specs live in §19), not in `tokens.css`.

---

## 13. Announcing changes

**Uses:** [live region](./components.md#12-live-region).

| App | What is announced | How |
| --- | --- | --- |
| Phone, order page | Order number, status label, reason or flag label (phone flow §6.4); descriptions aren't read | Assertive region for UX's urgent list; polite for the rest |
| Phone, elsewhere | Banners (own roles); stepper values ("Quantity {quantity}"); items added to and removed from the cart; loading start and result | Polite |
| Tablet | Arrivals, start-by, status changes, cancellations, customer choices, flags appearing, Undo opening, offline and back online (tablet flow §4.3) | Polite, starting with "Order {n}", batched if several arrive together |

Countdowns are never announced per tick. Each change is announced once.

**A message that takes focus is not announced** (0.6.2): focus reads it. It has no live role and is not sent to either app region (components.md §9, "How a banner is announced"; phone flow §5.4 rule 3). An announcement that follows it (phone `a11y.cancelled` after P6-26 and P6-C6) is sent only after focus has moved.

---

## 14. Lists of orders

**Uses:** [order card](./components.md#7-order-card), [list row](./components.md#6-list-row) (navigation row), [order status](./components.md#8-order-status) `compact`, [card](./components.md#5-card), [collapsible group](#16-collapsible-group), [empty state](#3-empty-state).

- **Tablet board (T1):** one section per group (Received, Being made, Ready, Later today), each an `<h2>` and a `<ul>` of full order cards (money hidden, timestamps shown in order-status slot 8). Each card opens T2 through its "Order {n}" open link ([order card](./components.md#7-order-card)). Sort order is the tablet flow's (§2.3). An empty Received, Being made or Ready group shows its heading only ([§3](#3-empty-state), T1-9). Nothing moves under a finger. An order's position is never the only way its status is shown.
- **Later today (T1c):** a [collapsible group](#16-collapsible-group), **collapsed when the app loads** (T1c-1), then kept as the barista leaves it until the app is reloaded; collapsed it still shows "Later today ({count})", "Next start by {time}" and, when a card inside has a change, the "Check this order" cue tag.
- **Finished today (T4):** order cards, summary variant (compact order status, barista reason, timestamp), most recent first, each a link to read-only T2. "Order {n}" at the board's display size and a trailing `chevron-right` (components.md §7, "Summary variant look", 0.6.0).
- **Phone "Your orders" panel (P7):** a [card](./components.md#5-card) at the top of P1 titled "Your order" (one) or "Your orders" (several), with a list of navigation rows; each row shows "Order {n}" and the compact order status (badge, plus the flag label and "Choose within {m} min" when Swap or refund needed applies); visible trailing text "View order" and the chevron; accessible name "View order {n}", with the row's status linked by `aria-describedby`. The rows sit **flush with the card's content edge** (no inline padding of their own; components.md §6, "List inside a card", 0.6.0) and follow the navigation row's large-text rule ("View order" and the chevron wrap under the order number and status at 200% text; components.md §6, "Navigation row layout and large text"). Open orders first, then an `<h3>` "Earlier today" and its rows. Offline: a caption "Last updated {time}" under the title. No panel when there are no orders.
- Changes in place: when an order moves between groups, keep focus on it if it had focus (or on the next order), and announce the move.

---

## 15. Blocked controls

**Uses:** [button](./components.md#1-button) "can't be used" state and blocked reason; the same for the [quantity stepper](./components.md#4-quantity-stepper) and [option chooser](./components.md#3-option-chooser) "can't be chosen".

For every place a flow says a control "can't be used" (phone flow §4 "Blocked controls"; tablet flow §2.14, §3).

- The control stays visible and focusable (`aria-disabled="true"`), in the "can't be used" look.
- The reason is visible text right next to it (phone: under; tablet: beside), `--type-body-size`, `--color-text-muted`, linked with `aria-describedby`. Words from the copy deck (`blocked.*`).
- One reason may serve every blocked control in the same action area (an offline order card, the offline order page), and names only the actions the state allows (phone `blocked.order_offline`).
- **A blocked list** (0.3.1, phone P6-S5 swap picker offline): one reason for the whole list, placed directly above the list's rows (after the time-left line) so it is seen before a long list, and linked from **every** row with `aria-describedby`. Each row is a [navigation row that can't be used](./components.md#6-list-row) (no `href`, `role="link"`, `aria-disabled`, still focusable, text kept readable in `--color-text-muted`). When the list unblocks and refreshes, focus stays on the focused control if it still exists (rows matched by item identity, not position); otherwise it moves to the list's heading (`tabindex="-1"`), with no extra announcement (phone flow 2026-12-04e, P6-S5).
- When the condition clears, the control becomes usable in place and the reason goes; no announcement needed unless UX lists one. When one blocking condition gives way to another (tablet offline to refreshing, T1-6), the reason text is **replaced in place** under the same id, so `aria-describedby` keeps working.
- **Exception: another action in the same area is in progress** (0.3.0). While one button in an action area is loading (a card's actions, a swap-or-refund notice, a dialog), the others are `aria-disabled` with **no written reason**: the loading button and its announced busy text are the reason, and the wait is short. They ignore taps at once, but take the "can't be used" look only once the wait passes `--loading-show-delay`, so a quick reply doesn't flash the area gray. If the result is unknown and the app re-checks first (tablet flow §2.15), the same rule holds until the check ends.
- A blocked control drawn with the button's as-link option has no `href` while blocked (components.md §1, "A blocked link").

---

## 16. Collapsible group

**Uses:** section heading (`<h2>`), [button](./components.md#1-button) quiet with leading icon, caption text, optional [order card](./components.md#7-order-card) cue tag.

For: the tablet's Later today group (T1c). Reuse it for any group that may be folded away but must keep its summary visible.

- The heading contains one quiet button: leading icon `chevron-right` (collapsed) or `chevron-down` (expanded), label = the group label with count ("Later today ({count})"), `aria-expanded`, `aria-controls` the list. Target `--control-height` tall. The button's label takes the **heading's** type size (`--type-title-size` for an `<h2>` group heading) rather than `--type-label-size`, so the group heading reads like the other group headings (0.3.0).
- **Initial state:** collapsed when the screen first loads; after that it keeps whatever the person chose for the session (until reload). Tablet T1c-1, T1c-2.
- **Right after the heading, in the same wrapping row** (0.6.0, as the approved T1 previews draw; 0.2.0 to 0.5.0 said "directly under it"), always visible: the summary line in `--type-body-size`, `--color-text`, `--font-numeric` ("Next start by {time}", for example "Next start by 12:45 PM"; never wraps inside the time: components.md §8, "Times on one line"), then the "Check this order" cue tag when any order inside has a change waiting for "Got it". The row: items centered, row gap `--space-2`, column gap `--space-target-gap`. The summary sits **beside** "Later today ({count})" when there is room (always at 100% text on the tablet) and drops **under** it only when the row is full (large text). It is a `<p>` after the `<h2>`, not inside it, so the heading's name stays "Later today ({count})".
- Expanded: the list of order cards below. Collapsed: the list is hidden (`hidden`), not just visually.
- Toggling never moves focus; under reduced motion it opens instantly.
- Empty group: not shown (T1c Empty).

---

## 17. Start screen (tablet sound unlock)

**Uses:** [page layout](#1-page-layouts) (tablet), heading, body text, [button](./components.md#1-button) primary, [empty state](#3-empty-state) layout.

For: T0, shown when the tablet app opens or reloads, so one tap lets the browser play order sounds.

- Centered block like the empty state: `<h1>` "Orders" (`--type-heading-size`), one line of body text, and one primary button "Show orders" (`--control-height`, at least `--target-min`, wide enough to hit easily; full width of the block is fine).
- **Block width (0.3.2):** the middle 4 of the tablet's `--layout-tablet-columns` (12) columns, that is columns 5 to 8, with `--layout-grid-gap` between columns and `--space-page-margin` outside them, as on the board. Across the tablet's 1024 to 1366 px range this is about 310 to 420 px: a comfortable line length for the body text and a large, easy button, and never narrower than `--layout-order-card-min-width`. **Not** `--layout-content-max-width`: that is the phone's content column (README "Layout") and would make the tablet's only screen of this kind follow a phone value; **not** `--dialog-max-width` (T0 is a page, not a dialog; QA #8). This is what the approved T0 preview draws (`docs/ui/order-ahead-tablet/preview.css`, `.cols--start`). The block is centered vertically in the full-height page, as in the preview; "like the empty state" refers to its contents, not to the empty state's `--space-7` top spacing.
- Focus starts on the button. Nothing else on the screen is interactive.
- After the tap, T1's loading state, then the board. If sound is still blocked, T1 shows the sound off banner.
- **Three faces (0.7.0).** T0 is still the only screen that opens the app, in one block of the same width and place. T0-1 (above) is unchanged. T0-2 "Getting ready…" and T0-3 "Can't load orders" are shown while the tablet asks the server whether a passcode is needed (no stored device token). The **passcode step** (T0-4 to T0-14 and T0-17) replaces T0-1 when one is needed: see [§20](#20-passcode-step-tablet). The passcode step reuses this block, the `<h1>` size and the primary "Show orders" button, so the barista's habit ("tap Show orders") and the sound-unlock tap are the same. Focus goes to the button **only on T0-1**; on the passcode step it goes by §20.

---

## 18. Tablet message strip

**Uses:** [toast](./components.md#11-toast) for confirmations; [banner](./components.md#9-banner) (error) for refusals and failures.

The tablet flow's "message strip" (T1f) is **not a separate component**: each message maps to an existing one by what it asks of the barista.

| Message (exact) | Maps to | Placement | Clears |
| --- | --- | --- | --- |
| "{menu item} is unavailable. Customers can't order it." / "{option} is unavailable. Customers can't choose it." after **T3** (T1f-4) | Toast, with action (quiet "Make available", accessible name "Make available, {menu item}" / "Make available, {option}", 0.3.0) | Bottom right | After `--toast-duration` (paused on focus); "Make available" is also on the Menu screen |
| The same message after **T6** (T6-4, on the Menu screen) | Toast, message only (the row's own "Make available" is on screen and has focus; components.md §11) | Bottom right | After `--toast-duration` |
| "{menu item} is available again." / "{option} is available again." | Toast, message only | Bottom right | After `--toast-duration` |
| "Order {n} moved to Finished today." | Toast, message only | Bottom right | After `--toast-duration` |
| "Order {n} changed before your tap went through. It's now {status}." (with the `blocked.mark_ready` second line on OC-48) | Error banner | Inline for the order (below) if its card is still on the board; else page-level under the header (OC-31; OC-34, whose mode is chosen when it appears, below) | Inline: see "Inline order messages" below. Page-level: on the barista's next action anywhere |
| "Too late to undo. Order {n} is {status}." | Error banner | Inline for the order (below) | See "Inline order messages" below |
| "Couldn't update Order {n}. Try again." with "Try again" | Error banner with secondary "Try again" | Inline for the order (below) | See "Inline order messages" below |
| "Couldn't update the menu. Try again." with "Try again" | Error banner with secondary "Try again" | Inline on the Menu screen (or in T6) | On "Try again" success, or when the barista leaves T5 (or closes T6) |
| Duplicate refused | Nothing (refused quietly) | — | — |

- Undo never uses the strip (it lives on the card).
- Errors never go in a toast.
- Refusal and failure banners are **never cleared by a timer** (tablet flow §2.15, T1f-1, T1f-3). The menu failure clears on "Try again" success or leaving T5 (or closing T6); the page-level refusal on the barista's next action anywhere; inline order messages as below.

**Inline order messages (0.6.1; tablet flow §2.15, 2026-12-07c, which has the full rule and decides wherever this summary is shorter).** Applies to the barista refusal message (T1f-1, OC-16, OC-20, OC-34, T3-6; OC-48 with its second line), "Too late to undo…" (OC-15) and "Couldn't update Order {n}…" (T1f-3, OC-24).

- **One per order.** It belongs to the order, not the screen: shown on its card on T1 and, while the order is open, in T2, in the same place (above the actions). A new message for the same order replaces it. OC-48's two lines always clear together.
- **Clears when** the barista's next action **on that order**, on the card or in T2, succeeds (or is refused quietly as a duplicate). An action that is refused or fails replaces it with the new message instead. It stays in place while that action is in progress.
- **Also clears when** the order changes on its own so the message is **no longer true** (for example its `{status}` is no longer the one named, or "Mark ready" is no longer blocked on OC-48), with no announcement of its own; and on a **reload**.
- **Doesn't clear on:** opening or closing T2, opening T3 then "Keep item", going to T4 or T5 and back, expanding Later today, an action on **another** order, menu actions, a tap on a blocked (`aria-disabled`) control, going offline and reconnecting by itself, or a **timer**.
- **Focus:** never moved to an inline message; its `role="alert"` announces it once. Focus **stays on the control the barista tapped** while it is still on screen, usable or `aria-disabled` with its blocked reason (for T3-6 that control is the item's "Mark unavailable" in T2 that opened T3). If that control is **gone**, focus goes to the **order's main action** in the same card or T2: the first of these the order shows (tablet flow §2.15 focus rule 2, 2026-12-07d; 0.6.3):
  1. its primary [button](./components.md#1-button) ("Start making", "Mark ready", "Mark picked up") if it can be used;
  2. "Got it", whenever the order shows it (secondary, but chosen before a blocked primary);
  3. its primary button shown blocked (`aria-disabled`, described by its blocked reason; it stays focusable, [§15](#15-blocked-controls));
  4. any other action left for the order, the first in reading order ("Add 5 min" on the card, another item's "Mark unavailable" in T2);
  5. if the order has no action left: the card's "Order {n}" open link on T1, or the T2 `<h1>` (`tabindex="-1"`, §1).

  Offline doesn't change the choice (blocked controls stay focusable). This applies only while the card is still on the board, or in T2; if the action took the card off the board, the "card leaves the board" rule below applies instead. Only the **page-level** message (card has left the board: OC-31, and OC-34 when focus rule 3 applies, below) receives focus, made focusable with `tabindex="-1"`; because focus reads it, it has **no `role`** (not `role="alert"`), so it is read once (components.md §9, "Focused", 0.6.2). A message appearing or clearing never moves focus or the scroll position otherwise.
- **OC-34 page-level message: its mode is decided when it appears (0.6.4; components.md §9, "Never switch modes on the same element"; tablet flow OC-34).** When a result fetched after a reconnect refuses an action on an order that has already left the board, the page-level message is rendered in one of two modes, chosen at the moment it is shown, and never switched afterwards:
  - **Focused**, when focus rule 3 moves focus to it (focus was still on that order's card when the result arrived; tablet flow OC-34): `tabindex="-1"`, **no `role`**, standard focus ring; insert, then focus it in the next frame; focus reads it; nothing sent to the live region. Same markup as OC-31.
  - **Urgent live**, when focus is **not** moved (the late result arrives while the barista has moved focus elsewhere, so focus stays there): `role="alert"`, **no `tabindex`**, never focused; the alert announces it once. The `role="alert"` container is in the page before its text is set (components.md §9, "Live banners are in the page before their content").

  Either way it looks the same (page-level Error banner under the header) and clears the same way as OC-31 (the barista's next action anywhere). A later message replacing it is a new element in its own mode.
- **When a card leaves the board while focus is in it** (tablet flow §2.15 **focus rule 5**, 2026-12-07e; 0.6.3; the flow has the full rule). If focus is on the card or a control in it when the order leaves T1, and there is no page-level message (OC-31 takes focus instead), focus moves to the first of these **still on T1**:
  1. the **next card in the same group** (the card that now follows the removed card's place, in the group's sort order);
  2. the **previous card** in that group, if the removed card was the last;
  3. that **group's heading** (`<h2>`; an empty status group keeps it, [§3](#3-empty-state), T1-9), or for Later today its show and hide [button](./components.md#1-button) ([§16](#16-collapsible-group)); if Later today is no longer rendered (T1c-3), go on to step 4;
  4. the **list heading**, the T1 `<h1>` "Orders" (for example when the board now shows T1-3 or T1-4).

  On a card, focus lands on its "Order {n}" open link ([order card](./components.md#7-order-card), "Open link"), so the order is named. A heading that takes focus this way gets `tabindex="-1"` (out of the tab order) and the standard focus ring (`--color-focus`, `--focus-ring-width`, `--focus-ring-offset`); the show and hide button is already focusable. The move scrolls the target into view clear of the sticky header ([§1](#1-page-layouts), "Sticky parts and focus"). It applies whatever took the card off: "Mark picked up" (OC-18), "Got it" on a Canceled order (OC-23), a "Try again" that completes either, the closing sweep (OC-29, OC-30) or the state fetched after a reconnect (OC-34), including when that action also cleared the card's inline message (the message leaving with its card is not "a message clearing"). If focus wasn't in the card, it stays where it is. Announcements are the flow's, unchanged by this rule.
  - **In T2:** the order leaving the board doesn't close T2; T2 shows the final state, read-only, with focus on the T2 `<h1>` (main-action step 5 above). When the barista then taps "Close", focus on T1 goes where this rule would have sent it, from the place the card had.

---

## 19. App icon and notifications (phone)

> **Real LEVEL Brew icon since 0.8.0 (brand direction A "Roast").** This replaces the 0.4.0 placeholder (a Lucide `coffee` on a blue square). The artwork is a UI-drawn cup with two wisps of steam and a gold level line on Espresso brown. The sources are the four SVG files in **`docs/brand/level-brew/icon/`** (`level-brew-icon.svg` master, `level-brew-icon-maskable.svg`, `level-brew-icon-monochrome.svg`, `favicon.svg`, plus `index.html` showing them), already with resolved hex colors. The icon contains **no text** (no font dependency) and is **not a Lucide icon**, so the Lucide license note below no longer applies to it. Nothing here changes what the app's screens look like.

**Uses:** the color roles `--color-surface-inverse` (background), `--color-text-inverse` (cup and steam), `--color-brand-accent` (the gold level line) and `--color-bg-page` (manifest colors). No component. QA's check: cup and steam on the background 15.09:1, level line 8.21:1 (both pass the 3:1 for graphics, 1.4.11); the master's farthest stroke is 37% of the canvas from the center, inside the 40% maskable safe circle.

For: the customer phone app as a website added to the Home Screen (needed for web push on iPhone; phone flow PN-10), and the push notifications in phone flow 4.15 (PN-1 to PN-10). The counter tablet needs none of this; if Build gives it a tab icon, it reuses the favicon files below unchanged.

**Colors come from tokens, but the files hold resolved values: this is a drift risk.** The manifest, PNG and SVG files can't read CSS custom properties, so the hex values are written in (`#281810` = `--color-surface-inverse`, `#F8F0E0` = `--color-text-inverse` and `--color-bg-page`, `#E8A838` = `--color-brand-accent`). **Drift check, as built (2026-12-14).** The files hold literal hex, so Build added **`icons:check`** (also run by root `pnpm tokens:check` and tested in `apps/phone/src/App.test.tsx`). It fails if: (1) a generated text file (manifest, head block, both favicon copies, the licence note, the tablet head) differs from a fresh generation; (2) the hex colors in the four SVG sources are not exactly the resolved roles above (monochrome: `#000000`), or the background rect, cup stroke or level-line stroke uses the wrong one; (3) a source SVG changed since export (hashes in `apps/phone/scripts/icons.lock.json`); (4) the committed PNG and ICO **pixels** no longer match (size, opaque corners equal the background role, cup and gold present, badge transparent and one color and not a filled square, 7 px margin, ICO images 32 then 16). Manifest `theme_color`, `background_color` and the meta `theme-color` come from `--color-bg-page`. It decodes the committed PNGs rather than re-rendering them, so it does not depend on one machine's Chromium. If a palette value used here changes, run `icons` (below) and commit the regenerated files; the check will fail until you do.

### 19.1 Web app manifest

| Member | Value | Why |
| --- | --- | --- |
| `name` | "LEVEL Brew" (UX copy key `app.name`, rename revision 2026-12-12a) | The product name; shown on Android's install prompt and splash. No apostrophe, no "Cafe" |
| `short_name` | "LEVEL Brew" (`app.short_name`) | 10 characters (limit about 12), so it fits under a Home Screen icon without being cut off. Same words as `name` so the customer sees one name everywhere. This is the only place the name shows as text in the phone app besides the page title: the wordmark is not drawn in the app |
| `theme_color` | `--color-bg-page`, resolved **`#F8F0E0`** (was `#f4f4f5`) | The phone app's own background (README "Layout": no app header on P1 and P6), so the status bar runs into the page instead of drawing a colored band the screens don't have. The phone draws dark status-bar icons on it |
| `background_color` | `--color-bg-page`, resolved **`#F8F0E0`** (was `#ffffff`) | The splash and first paint match the page that loads next, so there's no flash of a different color |
| `display` | `standalone` | Required for web push on an iPhone Home Screen app; gives a full-screen app with the phone's status bar. Not `fullscreen` (hides the clock and battery the customer may need on the move); not `minimal-ui` (not supported on iPhone) |
| `orientation` | **not set** | WCAG 1.3.4 Orientation: the app must work in portrait and landscape. The layout is designed for portrait but doesn't lock it |
| `start_url`, `scope`, `id` | The phone app's root (Build confirms the route) | Opens on the menu, as a fresh visit does |
| `lang`, `dir` | `en-US`, `ltr` | Contract A10 (US English, revision 5); phone flow §10 (2026-12-07b) |
| `icons` | The four entries in 19.2 | |

Also in the phone app's `<head>`: `<meta name="theme-color" content="#F8F0E0">` (the same `--color-bg-page` value, in `apps/phone/index.html`; was `#f4f4f5`); `<link rel="apple-touch-icon">` to the 180 px file; `<meta name="apple-mobile-web-app-title">` with the `short_name`; and `<meta name="apple-mobile-web-app-status-bar-style" content="default">` (dark status-bar text on a light bar, matching `theme_color`). Don't add an add-to-home-screen prompt (CoS Q10).

### 19.2 App icon (Home Screen, manifest, splash)

**Artwork (three drawings, one idea: a cup, steam, and a gold level line):**

- **Master** (`level-brew-icon.svg`, 1024 x 1024, purpose `any`): full-bleed Espresso square (`#281810`), opaque, no transparency, no rounded corners, no drop shadow drawn in (the phone applies its own mask: rounded square on iPhone, circle or squircle on Android; an iPhone turns transparent pixels black). Cream cup, handle and two steam wisps (`#F8F0E0`), gold level line (`#E8A838`). The farthest stroke is 37% of the canvas from the center, inside the 40% safe circle. Source for the 180, 192 and 512 PNGs.
- **Maskable** (`level-brew-icon-maskable.svg`, 1024 x 1024, purpose `maskable`): the same drawing, smaller, so its farthest stroke is about 32% of the canvas from the center (QA measured 32.4%), well inside the 80%-wide safe circle; full-bleed Espresso, no transparent pixels. Source for `icon-maskable-512.png`. Declared as its own manifest entry, never `"any maskable"` in one.
- **Monochrome** (`level-brew-icon-monochrome.svg`, **96 x 96**, not 1024): one color (`#000000`), transparent background, the cup and steam only, 7 px or more clear of the edge. Android uses only its alpha and tints it, so the color doesn't show. Source for `badge-96.png`. No fill square, or the badge becomes a solid blob.
- **Favicon** (`favicon.svg`, `viewBox` 0 0 180 180): its **own drawing**, not the app icon scaled down: no steam, heavier strokes (15 units), the cup enlarged so it stays distinct at 16 px; Espresso background, cream cup, gold line. Serve it directly as the SVG favicon.
- **No text, no monogram.** The icon has no font dependency. The Home Screen label is the OS drawing the manifest `short_name`, not artwork.
- **Not Lucide.** The 0.4.0 `coffee` placeholder is gone from every icon file (Lucide `coffee` still appears as the Being made status icon in the apps).

**Files to export, as built (2026-12-14).** Tool: **Chromium through Playwright** (`@playwright/test`, already a dev dependency; no dependency added; not `resvg` or `sharp`). `apps/phone/scripts/icons.ts` renders each SVG source in a headless page at the target size and re-encodes the pixels into a fixed PNG container (8-bit RGB; RGBA for the badge; sRGB chunk) with the repo's own encoder; `favicon.ico` holds PNG images 32 then 16. Run **`pnpm --filter @levelbrew/phone icons`** (needs Chromium once: `pnpm test:e2e:install`); it is a developer step, **not** part of `pnpm build`; `icons:check` needs no browser. The tablet also gets `apps/tablet/public/favicon.svg` and `favicon.ico` (same bytes as the phone's). `ICONS-LICENSE.md` is rewritten (own artwork; Lucide notices stay for the in-app icons). File names are exactly those in the table; push `icon` and `badge` stay `/icon-192.png` and `/badge-96.png`. The master must be well-formed XML (no `--` inside an XML comment):

| File (suggested name, `apps/phone/public/`) | Size (px) | Format | Source SVG | Manifest `purpose` | Used for |
| --- | --- | --- | --- | --- | --- |
| `apple-touch-icon.png` | 180 x 180 | PNG, opaque, sRGB | master | (not in the manifest; `<link rel="apple-touch-icon">`) | iPhone Home Screen. iPhone doesn't accept SVG here |
| `icon-192.png` | 192 x 192 | PNG, opaque, sRGB | master | `any` | Android Home Screen and app list; notification large icon (19.3) |
| `icon-512.png` | 512 x 512 | PNG, opaque, sRGB | master | `any` | Android splash screen, install prompt |
| `icon-maskable-512.png` | 512 x 512 | PNG, opaque, sRGB | maskable | `maskable` | Android adaptive icon shapes |
| `badge-96.png` | 96 x 96 | PNG, **transparent**, one color | monochrome | (notification `badge`, not in the manifest) | Android status bar badge (19.3) |
| `favicon.svg` | scalable | SVG | favicon | (`<link rel="icon" type="image/svg+xml">`) | Browser tab and bookmarks (19.4) |
| `favicon.ico` | 32 x 32 **and** 16 x 16 images in one file | ICO | favicon | (`<link rel="icon" sizes="32x32">`) | Browsers that ask for `/favicon.ico` on their own |

**Contrast (QA, a-final-values.md):** cup and steam `#F8F0E0` on Espresso `#281810` **15.09:1** (same pair as `--color-text-inverse` on `--color-surface-inverse`, T43: 15.08, rounded down), gold level line on Espresso **8.21:1** (U27); the graphic needs 3:1 (1.4.11). The Espresso icon square against the splash `background_color` `#F8F0E0` is the same pair as text on page, **15.08:1**, so the icon's edge is clear on the splash. The wallpaper behind a Home Screen icon is the customer's and can't be checked; the cream-on-Espresso drawing doesn't rely on it. Gold on cream (1.83) is never used: the accent only sits on Espresso.

**Real device checks still to do (QA could not):** maskable circle, squircle and rounded-square crops on Android (Chrome DevTools "Manifest" maskable preview or a device), the iPhone Home Screen rendering, the Android badge tint, and the favicon in a light and a dark browser tab at 16 px.

### 19.3 Notifications

What the notification says, its tag and what a tap does are UX's (phone flow 4.15; title `push.title` "Order {n}", body the `push.*` text). This section sets only how it looks and alerts.

| Option (Notifications API) | Value | Why |
| --- | --- | --- |
| `icon` (large icon) | `icon-192.png` (19.2) | The app's own icon, so the notification is recognizably LEVEL Brew's. No separate artwork to keep in step |
| `badge` (Android status bar, monochrome) | `badge-96.png`: 96 x 96 PNG, **transparent** background, exported from `level-brew-icon-monochrome.svg` (one opaque color, the cup and steam, 7 px or more clear of the edge). Android uses only the shape (alpha) and tints it itself, so the color doesn't show; no fill square, or the badge becomes a solid blob | Same cup as the app icon, so the status bar and the Home Screen agree |
| `vibrate` | **Not set** (no custom pattern) | The phone's own alert, as the customer has set it (sound, vibration or neither; Do Not Disturb respected), is what alerts again on replacement (4.15 "Grouping"). A custom pattern would add haptics beyond the customer's settings, which goes against the reduced-motion expectation; a service worker can't read `prefers-reduced-motion`, and many platforms ignore `vibrate` anyway (iPhone always; Android Chrome uses its notification channel). |
| `renotify` | `true` (with the `order-{orderId}` tag from 4.15) | Makes the replacing notification alert again, as 4.15 requires. `renotify` only works with a `tag` |
| `silent` | Not set (false) | It must alert |
| `requireInteraction` | Not set (false) | The order page is the truth (phone flow U11); the notification can leave on its own |
| `image`, `actions` | Not set | Nothing in 4.15 needs a picture or buttons; the tap target is the whole notification |
| `lang`, `dir` | `en-US`, `auto` | Contract A10 (US English, revision 5); the same `lang` as the document and the manifest |

The in-page Ready alert's single vibration (components.md §8, "Ready alert (phone, ready confirmed)") is a separate, in-app rule and is unchanged.

### 19.4 Favicon (browser tab, bookmarks)

| File (suggested name, `apps/phone/public/`) | Spec |
| --- | --- |
| `favicon.svg` | The favicon drawing from `docs/brand/level-brew/icon/favicon.svg`, copied as is (resolved hex colors, full-bleed square, no steam, heavier strokes). `<link rel="icon" href="…/favicon.svg" type="image/svg+xml">` |
| `favicon.ico` | **Two images in one file, 32 x 32 and 16 x 16**, rendered from `favicon.svg`. Served at the root for browsers that ask for `/favicon.ico` on their own; `<link rel="icon" href="…/favicon.ico" sizes="32x32">` listed before the SVG link |

Contrast as 19.2 (cup 15.09:1, level line 8.21:1 on Espresso). QA rendered it at 16 and 32 px and the cup outline, gold line and handle stay distinct. Against the browser's tab bar the Espresso square needs nothing: the tab title names the page.

### 19.5 License

The icon drawings are LEVEL Brew's own artwork, not Lucide, so the Lucide and Feather notices are **not** needed for them. (They are still needed wherever Lucide SVG is copied for the in-app icons, README "Icons".) The `OFL` notices for the fonts are separate (§21). Whether the "LEVEL Brew" name and logo are licensed with the code is a legal question for the owner (UX rename change list, open question 2), not a design-system rule.

### 19.6 At the next rebrand

Replace the SVG sources in `docs/brand/level-brew/icon/`, keep the file names, sizes, purposes and the 80% safe circle, re-check the cup-on-background and icon-on-`background_color` contrast rows, run the drift check (19, intro), and ask UX whether `name` and `short_name` change. If the new brand mark isn't a single color shape, the Android badge still has to be one: design a monochrome version for it.

---

## 20. Passcode step (tablet)

*New in 0.7.0 (tablet flow and `passcode.md` revisions 2026-12-10a and 10b). Every part is an existing component; the only additions are the "secret entry" option, the "message, entry not at fault" state and a countdown format in components.md §2 and §13. No token.*

**Uses:** [start screen](#17-start-screen-tablet-sound-unlock) block, [text input](./components.md#2-text-input) (secret entry option), [button](./components.md#1-button) (secondary "Show passcode" / "Hide passcode"; primary "Show orders", loading and can't-be-used states), [banner](./components.md#9-banner) (Warning focused, Error focused, Info polite), [countdown](./components.md#13-countdown) (seconds, wait), [blocked controls](#15-blocked-controls), [loading indicator](./components.md#14-loading-indicator) (T0-2), [forms and validation](#2-forms-and-validation).

For: T0-2 to T0-14 and T0-17 (T0-15 and T0-16 are T1's own states). The step is a `<form>`; "Show orders" is its `type="submit"` button, so Enter in the field submits.

**Order in the page (reading order, focus order and DOM order are the same)**

1. Page-level message, **only** T0-5 (Banner Warning, focused) or T0-11 (Banner Error, focused). Never both focused at once: when signed out and locked out together (T0-17), T0-5 is the only page-level message and the lockout is the inline message under the field.
2. `<h1>` "Barista passcode" (`--type-heading-size`), then one body paragraph (`--type-body-size`).
3. Field group: label (`--type-label-size`), hint (`--type-caption-size`, `--color-text-muted`), then the row of **field + "Show passcode"** (secondary button).
4. **Message slot** (`role="alert"`, in the page from the start of the step, empty): holds, one at a time, T0-7, T0-9, T0-10, T0-13 or T0-14 as the text input's message (components.md §2: error look for T0-7, T0-9, T0-10; "entry not at fault" look for T0-13, T0-14). Directly after it, **only in a lockout**, the countdown line (T0-10).
5. **Status slot** (`role="status"`, in the page from the start, empty): holds only T0-12, as an inline Info banner.
6. Primary "Show orders", full width of the block. It is the only primary on the step.

Spacing: `--space-5` between the groups (heading and body, field group, button), `--space-2` between label, hint and field, `--space-2` from the field to its message, `--space-3` between the page-level message and the heading. Block width and placement are the start screen's (§17): the middle 4 columns, never narrower than `--layout-order-card-min-width`, so at 390 px it takes the width between the page margins. The block grows with its content and the page scrolls; don't fix its height.

**On-screen keyboard.** With the keyboard up, the field, its message slot and "Show orders" must all be visible without scrolling; the heading and body may scroll out above. Focusing the field brings the whole field group down to the button into view (the same idea as "Focus scrolls the whole row into view", components.md §3). Check on the real tablet and keyboard; if the three can't fit together, tell Design Systems before UI works around it.

**Which part for which state**

| State | Part | Mode |
| --- | --- | --- |
| T0-2 | Loading indicator, block, with `passcode.checking`; the whole block (heading, line) is shown only after `--loading-show-delay` | none |
| T0-3 | Banner Offline in the content area, as T1-2 | polite (`role="status"`), as T1-2 |
| T0-4 | The step, empty field, no messages | none; focus on the field |
| T0-5 | Banner **Warning**, inline, above the heading: title `passcode.signed_out.title` (bold), message lines, then T0-4 | **Focused** |
| T0-6 | Typing; toggle text switches | none |
| T0-7 | Message slot, error look, **edge error**, `aria-invalid="true"`, entry **kept** | urgent live |
| T0-8 | "Show orders" loading state (label kept, busy text `passcode.checking_busy`); field `readonly`; messages stay | none |
| T0-9 | Message slot, error look, edge error, `aria-invalid="true"`; field **cleared** | urgent live |
| T0-10 | Message slot (`passcode.locked`) plus the countdown line below it; field `aria-disabled` and `readonly`, button `aria-disabled` | urgent live, once; countdown never |
| T0-11 | Banner **Error**, inline, above the heading: `passcode.locked`, countdown as its extra line; controls as T0-10 | **Focused** |
| T0-12 | Status slot: Banner **Info**, one line; controls usable again | polite live, once |
| T0-13, T0-14 | Message slot, "entry not at fault" look (default edge, no `aria-invalid`); entry **kept** | urgent live |
| T0-17 | T0-5 (Banner Warning) above, **plus** T0-10's lockout under the field (message and countdown); controls blocked as T0-10. No Error banner | T0-5 **Focused**; lockout urgent live once **only if it starts on screen**; opened already locked: static text, no live announcement |

**Rules**

1. **One result at a time under the field.** The message slot holds one message; the next submit's result replaces it (clear, then set in the next frame if the text is the same). A message never leaves on a timer or on typing. It leaves when the next result arrives, on success, or (lockout) when the countdown ends. Typing clears only T0-12's banner, and the field's `aria-invalid` (the visible message stays).
2. **A wrong passcode clears the field; nothing else does** (components.md §2, "Keep what was typed"). After T0-9 focus is in the empty field and "Show orders" is usable again.
3. **Lockout (T0-10, T0-11, T0-17).** The field and "Show orders" are blocked, not removed: `aria-disabled="true"` (the field also `readonly`), focusable, one shared reason ([§15](#15-blocked-controls)). The reason is the `passcode.locked` text, in its **own element with an id** that both controls list in `aria-describedby` (after the hint for the field). The countdown line is a **sibling**, never inside that element, never inside the alert slot, and never in the description (it would be announced or re-read every second). "Show passcode" / "Hide passcode" stays usable, here and while checking (it only changes how digits look and sends nothing). **T0-17 opened already locked:** the lockout text is rendered as static content in its own element with an id (not inside the `role="alert"` slot, which stays empty), so T0-5's focus reads first and the text is not announced a second time; it is still the description of the field and button. If the lockout starts while the step is showing, it goes into the alert slot once, as T0-10.
4. **Countdown text** is `passcode.locked_count`, `--type-caption-size`, `--font-numeric`, `--color-text` (not color alone: it's words and a number), `role="timer"`, updated once a second from the time the server reports (components.md §13). Under reduced motion nothing else changes: it is already text.
5. **Lockout ends (T0-12).** In one step: remove the lockout message and countdown, remove `aria-disabled` and `readonly`, set the status slot (polite, once). After the T0-11 banner the banner is removed and focus moves to the field (UX focus rule 7; components.md §9, "Banner removed while it has focus"). After the inline lockout (T0-10, T0-17) nothing with focus is removed, so focus doesn't move. T0-12 itself never moves focus.
6. **Where focus goes.** Arriving with nothing to say (T0-4): the field. Arriving with T0-5, T0-11 or T0-17: the banner (T0-5 in T0-17), then the next Tab reaches the field. After a submit that ends in a message (T0-7, T0-9, T0-10, T0-13, T0-14): in the field (if the tap was on the button, move focus once the slot's text is set; if Enter was pressed, it's already there and stays). The toggle keeps focus after its own tap. After success: T1's rule (§17, flow 2.16). Set the page title in the same step as focus.
7. **No double reading.** The slot announces the message; focus is never moved to the slot or to a banner that is also an alert. The field's description is hint then message (components.md §2 has the pre-approved fallback if a screen reader reads it twice). The two focused banners (T0-5, T0-11) have no `role` and no name, as every focused banner (components.md §9).
8. **Signed out (T0-5)** is page content for the step: it stays above the field until a correct passcode, through any wrong entry, lockout (T0-17) or failure. Order of lines: title, body, check, then the "paused" line only if UX keeps it (flow question 5); all inside one banner.
9. **Show/hide.** Masked every time the step appears, including after T0-9 and after a lockout. The toggle never submits (`type="button"`).
10. **No sound, no color alone, no timer on any message.** The step plays nothing; every state is words plus an icon where the part has one.
11. **Large text (200%, from 390 px; phone rule not applicable).** Heading, body, hint, field, toggle, button and every message wrap between words; the longest messages (T0-5 check line, `passcode.offline`) must fit; the toggle drops under the field before its label breaks; none of them is cut off.
12. **The step never makes the page wider than the screen (0.7.0).** At 390 px and 200% text, from the page margin to the page margin, nothing scrolls sideways. The step is a block on the grid, so it follows "Grids and narrow widths at large text" in [§1](#1-page-layouts): one `minmax(0, 1fr)` column below `--breakpoint-tablet-min`; the `<form>`, the field group, the field-and-toggle row and the field all have `min-inline-size: 0`; the form's track is `minmax(0, 1fr)`. The field's width comes from its row (components.md §2, "Secret entry"), not from its own character count.

| Do | Don't |
| --- | --- |
| Show the tries left in the message and keep it until the next submit. | Hide the count when the barista starts typing. |
| Keep the field and "Show orders" in place while locked, with the reason. | Remove them, or grey them with no reason. |
| Put the countdown beside, not inside, anything announced. | Put the countdown in a live region or in the field's description. |
| Reuse "Show orders" as the one primary. | Add "Sign in", "Unlock" or a second primary. |

---

## 21. Fonts (delivery and fallback; new in 0.8.0)

**Uses:** tokens `--font-family-base` (Public Sans), `--font-family-display` (Fraunces), `--font-numeric`, `--font-weight-*`. No component. Source: Build's fonts report `docs/reviews/level-brew-brand/06-build-fonts.md` (measured from the real binaries) and `docs/brand/level-brew/direction-a-final-values.md` section 5.

**Which text uses which face** (README "Typography"): Public Sans for everything except Heading and Title words (Fraunces, 20 px and up). **Order number and tablet clock: Public Sans, tabular** (Fraunces has no `tnum`; checked in the compiled Google Fonts file and the upstream 1.000 release). Fraunces settings: `font-optical-sizing: auto; font-variation-settings: "SOFT" 100;` and `WONK` not set. The display face is never used for buttons, prices, times, badges or below 20 px.

### 21.1 Delivery

| Rule | Value |
| --- | --- |
| Hosting | **Self-hosted `woff2` shipped with the app; no third-party request at runtime** (no Google Fonts stylesheet, no CDN, no `@import` of a remote URL). Works offline and keeps customers' requests on our own origin |
| Files | One variable file per family, **latin subset**. **Public Sans:** `wght` 400 to 700 (measured 22.8 KB). **Fraunces:** `wght` 600 to 700, `SOFT` pinned at 100, `opsz` kept (auto optical sizing), `WONK` left at the font's default (measured 50.4 KB). About **73 KB together**, under the 100 KB target. The latin subset covers the cafe's US English copy; characters outside it fall back to the next name in the stack |
| Where the source files live | In the design-system package source (**`packages/design-system/src/fonts/`**: the two woff2 files, `OFL-Fraunces.txt`, `OFL-PublicSans.txt`, a README with sources and the subset commands). A **copy script** (with a `--check`, like `tokens:check`) puts them into each app's **`public/fonts/`** under fixed names, so the preload link and the service-worker cache stay simple. Built: `pnpm fonts` / `pnpm fonts:check` (the check is part of `pnpm tokens:check`); the apps' `dev`, `dev:lan` and `build` scripts run `pnpm fonts` first; the tablet's `public/` now exists |
| `@font-face` | In `packages/design-system/src/styles/fonts.css`, imported by the package's styles: `font-display: swap` on both; Public Sans `font-weight: 400 700`; Fraunces `font-weight: 600 700`; `src` the same fixed file names the preload uses |
| Preload | `<link rel="preload" href="/fonts/<file>.woff2" as="font" type="font/woff2" crossorigin>` for **both** files in each app's `index.html` (`crossorigin` is required even on the same origin, or the preload is wasted; the href must equal the `@font-face` URL exactly). Fraunces is above the fold on every screen because headings use it |
| Offline | **As built (2026-12-14):** the phone's `sw.js` had no cache (push only), so Build added a **fonts-only cache**: on install it caches exactly the two font files (`FONT_CACHE = 'level-brew-fonts-v1'`; **bump the version number whenever the font files change**), answers GETs for those two URLs from the cache, deletes older `level-brew-fonts-*` caches on activate, and leaves every other request alone (no app-shell or page caching). Decided to keep it. The fonts are **also** covered by the HTTP cache and the preload, so removing the cache would cost only the offline first paint. Not yet run in a real browser (unit-tested with a fake Cache Storage). The tablet has no service worker; it relies on the HTTP cache and the preload |
| `font-display` | `swap` for both (readable text before the brand font, small shift thanks to the fallback faces). Not `optional` (it would hide the brand on a first visit) |
| License | Both are **SIL OFL 1.1** with no Reserved Font Name, so subsetting and instancing without renaming is allowed. Keep each `OFL.txt` and its copyright line next to the files and cite both in `NOTICE`: "Copyright 2020 The Fraunces Project Authors (github.com/undercasetype/Fraunces)" and "Copyright 2015 The Public Sans Project Authors (https://github.com/uswds/public-sans)". **Open item for the owner: confirm the Fraunces copyright year line before publishing.** `NOTICE` uses the font file's 2020; the verbatim Google Fonts `OFL.txt` says 2018. Not resolved by the design system |
| Reproducible subsets | A documented one-off script (`fonttools varLib.instancer` and `pyftsubset`, in Build's report section 2). Needs Python and `fonttools`; not part of `pnpm build` |
| Test | A unit test that the `@font-face` rules and both preload targets exist, and (once the files exist) that the Public Sans subset kept `tnum` |

### 21.2 Fallback faces (estimates: confirm on a rendered page)

The stacks in `tokens.css` name two fallback families, `"Public Sans Fallback"` and `"Fraunces Fallback"`, placed **right after the web font and before `system-ui`** (otherwise they never apply). They are `@font-face` rules over `local()` fonts with size and metric overrides, so the swap to the real font shifts the layout as little as possible. **The numbers below come from Build's letter-frequency measurement (good to about 1 to 2 percent), not from a rendering. Treat them as a first estimate: someone must look at a rendered page and QA compares a throttled first load, then tune.**

```css
@font-face { font-family: "Fraunces Fallback"; src: local("Georgia Bold"), local("Georgia"); font-weight: 600 700;
  size-adjust: 95%; ascent-override: 103%; descent-override: 26.8%; line-gap-override: 0%; }
@font-face { font-family: "Public Sans Fallback"; src: local("Arial"); font-weight: 400;
  size-adjust: 105.6%; ascent-override: 90%; descent-override: 21.3%; line-gap-override: 0%; }
@font-face { font-family: "Public Sans Fallback"; src: local("Arial Bold"); font-weight: 600 700;
  size-adjust: 99%; ascent-override: 96%; descent-override: 22.7%; line-gap-override: 0%; }
```

- **Where they help:** iPhone, macOS and Windows (Georgia and Arial exist). **Android and most Linux have neither**, so the fallback faces do nothing there and the next names in the stack apply (`serif`, Roboto) with no adjustment. They are optional: dropping them costs a small layout shift on a first visit only.
- **The order number (Public Sans plus Arial) matches best**, which is another reason for F1.
- **The numbers in the stacks above are not design values**: they do not live in `tokens.css`; they live in `fonts.css` and may be tuned without a design-system version bump (a patch note is enough).

### 21.3 Do and don't

| Do | Don't |
| --- | --- |
| Use `--font-family-display` only for Heading and Title words. | Use it for the order number, the clock, prices, times, countdowns, buttons or badges. |
| Set tabular figures with `--font-numeric` on Public Sans. | Expect digits in Fraunces to line up: it has no tabular figures. Wrap a number inside a Fraunces heading ("Total $4.30", "Order 42, Sam") in its own element set in the base family with `--font-numeric`. |
| Serve the two files from our own origin and preload them with `crossorigin`. | Link a Google Fonts stylesheet or any other third-party font host. |
| Keep both OFL texts in the package and cite them in `NOTICE`. | Ship the files without their license text. |
