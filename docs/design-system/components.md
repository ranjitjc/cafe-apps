# Components

Version 0.1.0. Every value is a token from [`tokens.css`](./tokens.css); rules for type, colour, spacing, focus and motion are in [`README.md`](./README.md). Components are identical on the phone and the tablet; the tablet only gets the larger size tokens through `data-device="tablet"`.

Words: labels for statuses, flags, item states, cancellation reasons and order-ahead buttons are fixed by the order contract (`docs/ux/order-ahead/order-contract.md`, sections 2.3, 2.4, 4 and 6) and the glossary. They are referenced here **by key**; where this file repeats them, the contract wins if they ever differ. All other copy comes from the UX copy decks.

Shared rules for every interactive component:
- Target at least `--target-min` in both directions (44 px phone, 56 px tablet); controls are `--control-height` tall (48 px phone, 60 px tablet).
- Visible focus on `:focus-visible`: `--focus-ring-width` outline in `--color-focus`, offset `--focus-ring-offset` (`--color-focus-inverse` on inverse surfaces).
- Colour changes use `--duration-fast` and `--easing-standard`; all motion stops under reduced motion (tokens handle it).
- Single tap only. No hover-only, swipe-only, long-press or double-tap actions.
- **"Can't be used" state:** prefer `aria-disabled="true"` (still focusable, still announced) with the reason shown as visible text nearby, over the native `disabled` attribute, whenever the person needs to know *why* (offline, Mark ready blocked, ordering paused). Activating an `aria-disabled` control does nothing. Use native `disabled` only when the reason is obvious and nothing needs explaining.

Contents:
1. [Button](#1-button)
2. [Text input](#2-text-input)
3. [Option chooser](#3-option-chooser) (single choice, multiple choice, dropdown)
4. [Quantity stepper](#4-quantity-stepper)
5. [Card](#5-card)
6. [List row](#6-list-row) (navigation row, item row)
7. [Order card](#7-order-card)
8. [Order status](#8-order-status) (status badge, cancellation reason, description, flag indicator, item-state tag)
9. [Banner](#9-banner)
10. [Dialog (confirm)](#10-dialog-confirm)
11. [Toast](#11-toast)
12. [Live region](#12-live-region)
13. [Countdown](#13-countdown)
14. [Loading indicator](#14-loading-indicator)

---

## 1. Button

**For:** starting an action: placing an order, moving an order on, confirming, retrying.
**Not for:** going to another page (use a link or a [navigation row](#6-list-row)); choosing between options (use the [option chooser](#3-option-chooser)); changing a number (use the [quantity stepper](#4-quantity-stepper)).

**Anatomy:** container; label; optional leading icon; spinner (loading only).

**Variants**

| Variant | Look | Use for | Limit |
| --- | --- | --- | --- |
| Primary | `--color-action-primary` fill, `--color-text-on-fill` label | The main action of a screen, card or dialog ("Pay and place order", "Start making", "Mark ready", "Mark picked up") | **One per screen on the phone; one per order card on the tablet; one per dialog** |
| Secondary | `--color-surface` fill, `--border-width-control` edge and label in `--color-action-primary` | Other actions next to a primary ("Back to basket", "Keep order", "Add 5 min", "Got it", "Choose a swap") and the trigger for a destructive confirm ("Cancel order" on the order screen) | Any number, but prefer few |
| Quiet | No fill or edge, label in `--color-action-primary` | Low-emphasis, repeated actions (per-item "Mark unavailable" on the tablet; "Undo" on an order card). Inside a toast, the quiet button uses `--color-text-inverse` (see [Toast](#11-toast)) | Never the only visible action on a screen |
| Destructive | `--color-action-destructive` fill, `--color-text-on-fill` label | **Only** the confirm button inside a [dialog](#10-dialog-confirm) for an action that can't be reversed ("Cancel order" in the cancel confirmation) | Never on a screen outside a dialog |

Size: one size, scaled by device tokens: height `--control-height`, min width `--target-min`, padding `0 var(--space-4)`, radius `--radius-md`, label `--type-label-size` / `--font-weight-semibold`, icon `--icon-size` with `--space-2` gap. Option: full width (phone main actions and dialog actions on phone).

**States**

| State | Primary | Secondary / Quiet | Destructive |
| --- | --- | --- | --- |
| Default | fill `--color-action-primary` | as above | fill `--color-action-destructive` |
| Hover (pointer only) | `--color-action-primary-hover` | fill `--color-action-primary-subtle` | `--color-action-destructive-hover` |
| Active (pressed) | `--color-action-primary-active` | fill `--color-action-primary-subtle`, edge `--color-action-primary-active` | `--color-action-destructive-active` |
| Focus | focus ring (shared rules) | focus ring | focus ring |
| Can't be used | fill `--color-surface-disabled`, label `--color-text-disabled`, no edge; `aria-disabled="true"` plus visible reason nearby | same | same |
| Loading | label kept, spinner ([Loading indicator](#14-loading-indicator)) before it in `--color-text-on-fill` (or `--color-action-primary`), width unchanged, `aria-disabled="true"`, repeat taps ignored | same | same |

**Tokens:** `--color-action-primary*`, `--color-action-destructive*`, `--color-surface`, `--color-surface-disabled`, `--color-text-on-fill`, `--color-text-disabled`, `--color-focus`, `--control-height`, `--target-min`, `--space-2`, `--space-4`, `--radius-md`, `--border-width-control`, `--type-label-size`, `--font-weight-semibold`, `--icon-size`, `--duration-fast`.

**Accessibility**
- `<button type="button">` (or `type="submit"` in a form). Never a `<div>` or a link styled as a button.
- Accessible name = visible label. If a label repeats on a screen with several orders or items ("Start making", "Mark unavailable"), add context for assistive technology with `aria-describedby` pointing at the order number or item name, or a visually hidden suffix; the exact words come from the UX copy deck.
- Loading: the in-progress state is announced once through the [live region](#12-live-region) (words from UX); the button keeps focus.
- Contrast: label on fill 6.70 (primary), 6.47 (destructive), 6.70 (secondary/quiet on surface).
- Target: `--control-height` by at least `--target-min`.

**Content rules:** start with a verb ("Start making", "Pay and place order"); the contract's fixed button labels are used exactly, including "Got it" and "Undo". One line, no full stop, sentence case. No "OK", "Yes", "Submit".

| Do | Don't |
| --- | --- |
| Keep one primary per screen (phone) or per order card (tablet). | Put two primary buttons side by side. |
| Keep the label while loading so the person knows what is happening. | Swap the label for a spinner alone. |
| Use `aria-disabled` and say why "Mark ready" can't be used. | Silently grey out a button with no reason. |
| Put the destructive red only inside the confirmation dialog. | Use red for "Cancel order" on the order screen itself. |

---

## 2. Text input

**For:** short free text: the customer's first name (guest ordering).
**Not for:** choosing from known values (use the [option chooser](#3-option-chooser)); numbers of items (use the [quantity stepper](#4-quantity-stepper)).

**Anatomy:** label (always visible, above); optional hint (below label); field; error message (below field, with error icon).

**Variants:** one. Optional full width (default on phone).

**States**

| State | Look |
| --- | --- |
| Default | fill `--color-surface`, edge `--border-width-control` `--color-border-control`, text `--color-text`, radius `--radius-md` |
| Hover | no change (avoid hover-only cues) |
| Focus | focus ring outside the edge |
| Filled | as default |
| Error | edge `--color-error-strong`; error message in `--color-error-text` with error icon in `--color-error-strong`, `--type-caption-size` |
| Can't be used | fill `--color-surface-disabled`, text `--color-text-disabled` (with reason nearby) |

**Tokens:** `--color-surface`, `--color-border-control`, `--color-text`, `--color-text-muted` (hint), `--color-error-strong`, `--color-error-text`, `--color-surface-disabled`, `--color-text-disabled`, `--control-height`, `--radius-md`, `--border-width-control`, `--space-2`, `--space-3`, `--type-body-size`, `--type-label-size`, `--type-caption-size`.

**Accessibility**
- `<label for>` tied to `<input>`. Hint and error linked with `aria-describedby`; `aria-invalid="true"` when in error.
- First name: `autocomplete="given-name"`, `autocapitalize="words"`.
- Text at least 16 px (`--type-body-size` on phone) so phones don't zoom in on focus.
- Edge 4.83 against surface; error edge 6.47; error text 6.47.
- Never use the placeholder as the label.

**Content rules:** label is a noun phrase in sentence case using glossary terms ("first name"); hint and error text come from the UX copy deck. Error says what to do, not just what's wrong.

| Do | Don't |
| --- | --- |
| Show the error under the field and keep what was typed. | Clear the field on error. |
| Validate when the person leaves the field or submits. | Show an error while they're still typing the first letter. |

---

## 3. Option chooser

**For:** choosing from a known set: size, milk and other options of a menu item; ASAP or scheduled pickup; a scheduled pickup time; a swap from a list.
**Not for:** actions (use a [button](#1-button)); quantities (use the [quantity stepper](#4-quantity-stepper)); free text (use the [text input](#2-text-input)).

**Anatomy:** group label (legend); options (each: indicator, label, optional secondary text such as a price difference); optional group hint; error message.

**Variants**

| Variant | Element | Use when |
| --- | --- | --- |
| Single choice | radio group: `<fieldset>`, `<legend>`, `<input type="radio">` per option | One of a few (up to about 7) options, all shown: size, milk, ASAP or scheduled |
| Multiple choice | checkbox group: `<fieldset>`, `<legend>`, `<input type="checkbox">` | Any number of options: extra shot, syrup |
| Dropdown | native `<select>` with `<label>` | A long ordered list where only one is needed: scheduled pickup time (15-minute steps). Native so the phone's own picker is used. |

Option rows (single and multiple): the whole row is the target, height at least `--control-height`, fill `--color-surface`, edge `--border-width-control` `--color-border-control`, radius `--radius-md`, padding `0 var(--space-4)`, gap between rows `--space-2` (`--space-target-gap` on tablet). Indicator: circle (radio) or square (checkbox) of `--icon-size` with `--color-border-control` edge.
Dropdown: same look as the [text input](#2-text-input) field, with a chevron icon.

**States**

| State | Look |
| --- | --- |
| Default | as above |
| Focus | focus ring around the whole row |
| Selected | edge `--color-selected-border`, fill `--color-selected-bg`, indicator filled (radio dot or check mark) in `--color-selected-border`. **Shape change of the indicator plus edge**, not colour alone. |
| Can't be chosen | fill `--color-surface-disabled`, label `--color-text-disabled`, reason in secondary text (from UX) |
| Error | group error message (as text input) under the legend; first option gets focus on submit |

**Tokens:** `--color-surface`, `--color-border-control`, `--color-selected-border`, `--color-selected-bg`, `--color-text`, `--color-text-muted`, `--color-surface-disabled`, `--color-text-disabled`, `--color-error-text`, `--control-height`, `--radius-md`, `--border-width-control`, `--space-2`, `--space-4`, `--space-target-gap`, `--icon-size`, `--type-body-size`, `--type-label-size`.

**Accessibility**
- Native inputs, visually styled; the label wraps the row so a tap anywhere selects it. Arrow keys move within a radio group; Space toggles a checkbox.
- `<legend>` names the group; secondary text is part of the label or linked with `aria-describedby`.
- Selected edge 6.16 on selected fill; unselected edge 4.83 on surface.

**Content rules:** option labels use glossary terms and menu wording; prices as "{amount}" per contract assumption A9; no "Select one" placeholders in a dropdown that already has a sensible default (UX decides the default).

| Do | Don't |
| --- | --- |
| Make the whole row tappable. | Make only the 20 px circle tappable. |
| Use a native select for the pickup-time list. | Build a custom scrolling picker. |

---

## 4. Quantity stepper

**For:** setting how many of an item (1 to a small maximum) in the item view and the basket.
**Not for:** prices or free numbers (use a text input with `inputmode="numeric"` if ever needed: proposed addition, not in 0.1.0).

**Anatomy:** visible label (or the item name as label); decrease button; current value; increase button.

**Variants:** one. Sizes come from device tokens.

**Layout:** two square buttons of `--target-min` by `--target-min` (44 px phone, 56 px tablet), edge `--border-width-control` `--color-border-control`, radius `--radius-md`, minus and plus icons at `--icon-size` in `--color-action-primary`; value between them in `--type-title-size`, `--font-numeric`, min width `--target-min`, centred. Gap between parts `--space-2`.

**States**

| State | Look |
| --- | --- |
| Default | as above |
| Hover / active | button fill `--color-action-primary-subtle` |
| Focus | focus ring on the focused button |
| At minimum or maximum | that button `aria-disabled="true"`, icon `--color-text-disabled`, fill `--color-surface-disabled` |
| Can't be used | both buttons as above (for example offline, or ordering paused, with the reason in a banner) |

What happens below the minimum (remove from basket, or stop at 1) is a UX flow decision; the stepper supports both by setting the minimum.

**Tokens:** `--target-min`, `--color-border-control`, `--color-action-primary`, `--color-action-primary-subtle`, `--color-text`, `--color-surface-disabled`, `--color-text-disabled`, `--border-width-control`, `--radius-md`, `--space-2`, `--icon-size`, `--type-title-size`, `--font-numeric`.

**Accessibility**
- Two `<button>`s and an `<output>` (or text in a [live region](#12-live-region)), grouped with `role="group"` and `aria-labelledby` the item name.
- Button names include the action and the item (words from the UX copy deck, for example "Decrease quantity of Latte"). The new value is announced politely after each tap.
- Icon contrast 6.70; edge 4.83.

**Content rules:** value shows the number only; elsewhere quantity reads "2 x Latte" (contract section 3).

| Do | Don't |
| --- | --- |
| Keep both buttons at least `--target-min` square. | Shrink the buttons to fit a narrow row: wrap the row instead. |
| Announce the new value. | Rely on the screen reader re-reading the whole row. |

---

## 5. Card

**For:** grouping related content on a surface: a menu item summary, the basket summary, the pickup time choice, payment summary.
**Not for:** orders (use the [order card](#7-order-card)); messages (use a [banner](#9-banner)); a single line in a list (use a [list row](#6-list-row)).

**Anatomy:** container; optional title (`--type-title-size`, `--font-weight-semibold`); body; optional footer with actions.

**Variants:** default (on `--color-bg-page`, with `--shadow-raised` and `--border-width` `--color-border-subtle`); flat (no shadow, for cards inside cards; avoid nesting more than one level).

**States:** static. If the whole card is a link, follow [navigation row](#6-list-row) rules (focus ring, one target); never put buttons inside a card that is itself a link.

**Tokens:** `--color-surface`, `--color-border-subtle`, `--shadow-raised`, `--radius-lg`, `--space-card-padding`, `--space-4`, `--type-title-size`, `--font-weight-semibold`, `--border-width`.

**Accessibility:** a title is a real heading at the right level (`<h2>`/`<h3>`). The card's edge and shadow are decorative; the title and spacing carry the grouping.

**Content rules:** title is a short noun phrase; no full stop.

| Do | Don't |
| --- | --- |
| Use the title as a heading so people can jump between cards. | Put a whole page in one card. |

---

## 6. List row

**For:** one line in a list: a menu item, an item in the basket or in an order, a past order, a setting.
**Not for:** a whole order (use the [order card](#7-order-card)); choosing options (use the [option chooser](#3-option-chooser)).

**Anatomy**
- Leading content: title (`--type-body-size`, `--font-weight-semibold`), secondary text (`--type-caption-size`, `--color-text-muted`).
- Optional trailing content: price (`--font-numeric`), a chevron (navigation row), a [quantity stepper](#4-quantity-stepper) or a quiet [button](#1-button).
- Divider between rows: `--border-width` `--color-border-subtle` (decorative).

**Variants**

| Variant | Use for | Rules |
| --- | --- | --- |
| Navigation row | Opening a menu item or an order | Whole row is one link (`<a>`), min height `--control-height`, trailing chevron, focus ring around the row. No other buttons inside. |
| Item row | An item in the basket or an order | Not itself interactive. Title "{quantity} x {menu item}" (contract section 3); options listed under it in menu order; price trailing; optional [item-state tag](#8-order-status) after the title; optional "Swapped from {old item}" line; optional trailing stepper (basket) or quiet "Mark unavailable" button (tablet). |

**Item row states (order items, by item-state key)**

| Item state key | Shows |
| --- | --- |
| `normal` | Nothing extra |
| `unavailable` | Item-state tag `unavailable` |
| `swapped` | The new item as the title, item-state tag `swapped`, and "Swapped from {old item}" line |
| `item_refunded` | Item-state tag `item_refunded`; title, options and price in `--color-text-muted` (label carries the meaning; no strikethrough) |

"Swapped from {old item}" line: `--type-caption-size`, `--color-text-muted`, directly under the title, shown whenever the item has ever been swapped, whatever its current state (contract 2.4 "Swapped from" rule). It names the item originally ordered and never chains.

**States:** navigation row: default, hover (fill `--color-surface-sunken`), focus (ring), active. Item row: static; its trailing control has its own states.

**Tokens:** `--color-surface`, `--color-surface-sunken`, `--color-border-subtle`, `--color-text`, `--color-text-muted`, `--control-height`, `--space-2`, `--space-3`, `--space-4`, `--type-body-size`, `--type-caption-size`, `--font-weight-semibold`, `--font-numeric`, `--border-width`, `--icon-size`.

**Accessibility:** lists are `<ul>`/`<li>`. Navigation row: link text is the title; secondary text included in the link. Item row: the item-state tag is real text in reading order after the item name, so "2 x Latte, Unavailable" is read together. Trailing buttons follow [button](#1-button) naming rules (include the item name).

**Content rules:** quantity format "2 x Latte"; options comma-separated in menu order; prices per A9.

| Do | Don't |
| --- | --- |
| Keep the "Swapped from" line for the rest of the order's life. | Chain it ("Swapped from Flat white, swapped from Latte"). |
| Keep the item-state tag next to the item name. | Show an item state only by colouring the row. |

---

## 7. Order card

**For:** one order, on both apps: the customer's order screen and order history (phone), and each order on the barista's board (tablet). One component so both apps show the same facts with the same names (contract section 3).
**Not for:** the basket (not an order: use [cards](#5-card) and [item rows](#6-list-row)); checkout states (Paying, Checking payment, Payment failed: see patterns.md, "Checkout states").

**Anatomy (top to bottom; UI decides emphasis per device, never renames)**
1. Header: order number "Order {n}" (`--type-display-size` where it is the main identifier, else `--type-title-size`, `--font-numeric`, `--font-weight-bold`); first name ("for {first name}" on phone; the name itself, `--type-title-size`, on tablet); pickup time ("ASAP" or "Pickup at {time}") and ready-by time.
2. [Order status](#8-order-status): full variant on the phone's order screen; compact or full on the tablet (status badge, flags, barista reason).
3. Items: [item rows](#6-list-row) with item-state tags.
4. Money: payment state label as plain text (Paid / Partly refunded / Refunded / Refund in progress; never a badge, so it can't be mistaken for a status), "Total {amount}", "Total refunded {amount}" when above zero.
5. Timestamps (`--type-caption-size`, `--color-text-muted`): "Placed {time}", "Started {time}" (tablet), "Ready {time}", "Picked up {time}", "Cancelled {time}". Next to the status, never instead of it.
6. Actions: at most one primary [button](#1-button) (the barista next action, contract section 6), plus secondary or quiet buttons ("Add 5 min", "Undo" with [countdown](#13-countdown), "Got it"; customer "Cancel order" as **secondary**, which opens the confirm dialog).

**Variants**

| Variant | Where | Differences |
| --- | --- | --- |
| Summary | Phone order history, tablet finished orders | Header, compact order status, item count or short item list; whole card may be a link (then no buttons inside) |
| Full | Phone order screen, tablet board | Everything above |

Sizes come from device tokens only.

**States**

| State | Look | Notes |
| --- | --- | --- |
| Default | [card](#5-card) look: `--color-surface`, `--shadow-raised`, `--radius-lg`, `--space-card-padding` | |
| Attention (tablet) | left edge `--border-width-attention` in `--color-attention-border`, fill `--color-attention-bg`, highlight fades in over `--duration-slow` | For a change the barista must acknowledge (new order alert, cancellation, swap, item refund: contract C1, C3, C5, C6, S1, 5.5). Shows a "Got it" secondary button where the contract has one. **Never colour alone:** the card also shows the change itself in text (Cancelled + reason, the swapped item, the "Item refunded" tag) and, for screen readers, the change is announced. Any extra visible cue text comes from the UX copy deck. |
| Action pending | the tapped button in its loading state; the other order actions `aria-disabled` | Ends with the server's result (contract ground rule 1). |
| Action refused | inline error [banner](#9-banner) inside the card with the server's reason; card shows current state | First request wins (contract 5.8); words from the contract / UX. |
| Offline / stale | all order actions `aria-disabled`; content kept | The page-level offline banner explains why (patterns.md). |
| Terminal | Picked up or Cancelled: no order actions, except "Got it" on a new cancellation (tablet) | |

**Tokens:** card tokens, plus `--color-attention-border`, `--color-attention-bg`, `--border-width-attention`, `--duration-slow`, `--type-display-size`, `--type-title-size`, `--type-caption-size`, `--color-text-muted`, `--font-numeric`, `--font-weight-bold`, `--space-target-gap`, `--layout-order-card-min-width` (tablet).

**Accessibility**
- The card is an `<article>` (tablet board: inside a list) with `aria-labelledby` its "Order {n}" heading, so screen-reader users can jump order to order.
- Reading order: order number, first name, status (with flags), items, money, actions.
- Repeated button labels across cards get the order number as context (see [button](#1-button)).
- On the tablet, cards are not live regions (too noisy); changes are announced through the app's [live region](#12-live-region).
- Attention edge 5.02 against surface, 4.84 against its fill.

**Content rules:** "Order 42", never "#42"; field labels exactly as contract section 3.

| Do | Don't |
| --- | --- |
| Use the same order card on both apps. | Build a separate "ticket" component for the tablet. |
| Keep "Cancel order" secondary on the card and red only in the dialog. | Put a red button on the customer's order card. |
| Keep the attention state until "Got it". | Let the highlight time out on its own. |

---

## 8. Order status

**The one shared order-status component** (brief: "one shared order-status component in the design system, used by both apps"). It shows an order's status, its cancellation reason, the customer description, its flags, and (as a sub-part) item states, using the contract's exact labels by key. **It looks and behaves the same on the phone and the tablet; only size tokens differ.** The only text differences are the ones the contract defines by audience (the `customer` reason label, customer descriptions, flag detail text, Pickup overdue).

**For:** showing where an order is and what's wrong with it, anywhere an order appears.
**Not for:** checkout states (Basket, Paying, Checking payment, Payment failed): they are not orders and are never shown as a status (contract 2.1); use a button loading state, the loading pattern and an error banner (patterns.md, "Checkout states"). Not for payment state (plain text in the [order card](#7-order-card)). Not for connection state (use the offline [banner](#9-banner)).

**Inputs (by key, from the orders package)**

| Input | Values |
| --- | --- |
| `status` | `received`, `being_made`, `ready`, `picked_up`, `cancelled` (required, exactly one) |
| `audience` | `customer` (phone) or `barista` (tablet) |
| `cancellationReason` | `customer`, `all_items_unavailable`, `not_made_before_closing`, `not_picked_up` (required when `cancelled`) |
| `flags` | zero or more of `swap_or_refund_needed`, `running_late`, `pickup_overdue` |
| `scheduled` | true or false (picks the scheduled Received description) |
| placeholder values | `{time}`, `{amount}`, `{item}`, `{first name}`, `{m}` as needed |
| `variant` | `full` or `compact` |

### Anatomy (in reading order)

1. **Status badge** (always): pill (`--radius-pill`), min height `--status-badge-min-height`, padding `0 var(--space-3)`, fill `--color-status-{key}`, icon (`--icon-size-status`) plus label in `--color-text-on-fill`, `--type-label-size`, `--font-weight-bold`. Not interactive.
2. **Cancellation reason** (when `cancelled`): the audience's reason label, `--type-body-size`, `--font-weight-semibold`, `--color-text`, directly after the badge.
3. **Description** (`full` variant, `customer` audience only): `--type-body-size`, `--color-text`.
4. **Flag indicators** (zero or more, after the description): see below.
5. Optional **timestamp** slot ("Ready {time}" etc.) in `--type-caption-size`, `--color-text-muted`; supplied by the order card.

`compact` variant = badge, reason label and flag labels (no description, no flag detail).

### Status badge, by key

| Key | Label (both apps) | Fill token | Icon (shape) | Customer description | Scheduled variant | Barista next action (button, on the order card) |
| --- | --- | --- | --- | --- | --- | --- |
| `received` | Received | `--color-status-received` | tray with down arrow (inbox) | We've got your order. We'll start making it soon. | We've got your order for {time}. We'll have it ready then. | Start making |
| `being_made` | Being made | `--color-status-being-made` | cup with steam | Your order is being made now. | (same) | Mark ready |
| `ready` | Ready | `--color-status-ready` | bell | Your order is ready. Pick it up at the counter. | (same) | Mark picked up |
| `picked_up` | Picked up | `--color-status-picked-up` | check mark in circle | You've picked up this order. Enjoy! | (same) | (none) |
| `cancelled` | Cancelled | `--color-status-cancelled` | cross in circle | Reason label plus the reason's description (below) | (same) | (none; "Got it" for a new cancellation) |

Five different fills **and** five different icons **and** the text label: status is never carried by colour alone (contract ground rule 7, WCAG 1.4.1). Label on fill: 6.70, 7.10, 5.02, 7.73, 6.47.

### Cancellation reason, by key

| Key | Customer reason label (phone) | Customer description | Barista reason label (tablet) |
| --- | --- | --- | --- |
| `customer` | Cancelled by you | You cancelled this order. We've refunded {amount}. | Cancelled by customer |
| `all_items_unavailable` | All items unavailable | Sorry, nothing in this order was available. We've refunded {amount}. | All items unavailable |
| `not_made_before_closing` | Not made before closing | Sorry, we couldn't make your order before closing. We've refunded {amount}. | Not made before closing |
| `not_picked_up` | Not picked up | This order wasn't picked up before closing. | Not picked up |

Order on screen: status label, reason label, description (contract 2.3).

### Flag indicator, by key

Shown alongside the status, never instead of it (contract ground rule 2). All flags share one look; **each has its own icon and its label**, so they never depend on colour.

Look: inline tag, min height `--tag-min-height`, padding `0 var(--space-3)`, radius `--radius-sm`, fill `--color-flag-bg`, edge `--border-width-control` `--color-flag-border`, icon `--icon-size` in `--color-flag-icon`, label `--type-label-size`, `--font-weight-semibold`, `--color-text`. Detail text (when present) follows the tag in `--type-body-size`, `--color-text`. Several flags stack with `--space-2` between them in this order: `swap_or_refund_needed`, `running_late`, `pickup_overdue`.

| Key | Label | Icon (shape) | Customer detail (full variant) | Barista detail |
| --- | --- | --- | --- | --- |
| `swap_or_refund_needed` | Swap or refund needed | triangle with exclamation mark | Sorry, {item} is unavailable. Choose a swap or a refund for it. | Waiting for {first name} ({m} min left). The `{m} min left` part is a [countdown](#13-countdown), minutes format. |
| `running_late` | Running late | clock | We're working on it. *or, after Add 5 min:* Now ready around {time}. | (none) |
| `pickup_overdue` | Pickup overdue | hourglass | **No tag for the customer** (contract: no label). The one-off reminder "Your order is waiting at the counter." is shown by the screen, not by this component (open question 6). | (none) |

The full text read and shown must equal the contract string: when detail follows, the label ends with a full stop ("Swap or refund needed. Sorry, …"); a label on its own has none ("Running late").

Flag edge and icon: 4.84 on flag fill, 5.02 on surface; label 17.08.

### Item-state tag, by key

Sub-part used inside the [item row](#6-list-row), after the item name. Same shape as the flag tag but without an edge, one step quieter than flags.

| Key | Label | Icon (shape) | Fill / text tokens | Ratio |
| --- | --- | --- | --- | --- |
| `normal` | (no tag) | (none) | | |
| `unavailable` | Unavailable | circle with diagonal slash | `--color-item-unavailable-bg` / `--color-item-unavailable-text` | 5.91 |
| `swapped` | Swapped | two opposing arrows | `--color-item-swapped-bg` / `--color-item-swapped-text` | 8.01 |
| `item_refunded` | Item refunded | arrow turning back (U-turn) | `--color-item-refunded-bg` / `--color-item-refunded-text` | 7.03 |

Plus the "Swapped from {old item}" history line (see [item row](#6-list-row)). Never shorten "Item refunded" to "Refunded".

### States

The component has no interactive states. Its content changes only when the server says so (contract ground rule 1). When `status`, `cancellationReason` or `flags` change: content swaps instantly (no animation needed; under reduced motion nothing moves) and the change is announced (below).

### Tokens

`--color-status-received`, `--color-status-being-made`, `--color-status-ready`, `--color-status-picked-up`, `--color-status-cancelled`, `--color-text-on-fill`, `--color-flag-bg`, `--color-flag-border`, `--color-flag-icon`, `--color-item-unavailable-bg`, `--color-item-unavailable-text`, `--color-item-swapped-bg`, `--color-item-swapped-text`, `--color-item-refunded-bg`, `--color-item-refunded-text`, `--color-text`, `--color-text-muted`, `--radius-pill`, `--radius-sm`, `--status-badge-min-height`, `--tag-min-height`, `--icon-size-status`, `--icon-size`, `--border-width-control`, `--space-1`, `--space-2`, `--space-3`, `--type-label-size`, `--type-body-size`, `--type-caption-size`, `--font-weight-bold`, `--font-weight-semibold`.

### Accessibility

- Plain text in the DOM; icons `aria-hidden="true"`. Badge and tags are not buttons and get no focus.
- Wrap the component in an element with an accessible grouping only if the screen needs it; the badge text alone reads as "Received".
- **Announcing changes** (contract ground rule 7): on the **phone order screen**, the component sits in a polite live region (`aria-live="polite"`, `aria-atomic="true"`), so a change reads as status, reason and description together. On the **tablet**, cards are not live; the change is announced through the app [live region](#12-live-region) and includes the order number. The words of tablet announcements come from UX (open question 5).
- Contrast: see the ratios in each table above. All text pairs at least 4.5:1; fills, edges and icons at least 3:1 against surface and page.

### Content rules

- Labels, reason labels, descriptions and flag text are **fixed contract text, chosen by key**. Never hard-code them per app, rephrase, abbreviate, translate ad hoc, or use the glossary's "words to avoid" (for example "Pending", "In progress", "Done", "Delayed").
- "Cancelled by you" only with `audience="customer"`; "Cancelled by customer" only with `audience="barista"`.
- "Ready" alone is the status; "Ready {time}" is a timestamp and goes in the timestamp slot.

| Do | Don't |
| --- | --- |
| Pass keys from the orders package and let the component pick the text. | Type "Being made" into a screen by hand. |
| Show flags next to the badge. | Replace the badge with a flag ("Running late" instead of "Being made"). |
| Use the same component in both apps. | Restyle it per app beyond the device size tokens. |
| Show the badge on every order, including terminal ones. | Show a checkout state ("Paying") in this component. |

---

## 9. Banner

**For:** a message about a screen or the whole app that must stay visible until the situation changes: offline, reconnecting, ordering paused, an error after an action, a success that needs reading, an info notice (for example the swap-or-refund notice on the customer's order screen).
**Not for:** short confirmations that can disappear (use a [toast](#11-toast)); questions that need an answer before continuing (use a [dialog](#10-dialog-confirm)); a field error (use the [text input](#2-text-input) error); order status (use [order status](#8-order-status)).

**Anatomy:** container with leading edge (`--border-width-accent`); icon; optional title (`--type-label-size`, `--font-weight-bold`); message (`--type-body-size`); optional actions (secondary buttons); optional dismiss button (only for info and success).

**Variants (tone)**

| Tone | Fill | Edge and icon | Icon (shape) | Use for | Dismissible |
| --- | --- | --- | --- | --- | --- |
| Info | `--color-info-subtle` | `--color-info-strong` | "i" in circle | Neutral notices, swap-or-refund notice, "Ordering ahead is back on" | Yes |
| Success | `--color-success-subtle` | `--color-success-strong` | check mark in circle | Outcomes worth reading ("We've refunded {amount} for {item}.") | Yes |
| Warning | `--color-warning-subtle` | `--color-warning-strong` | triangle with exclamation mark | Something may go wrong soon or needs attention | No, while it applies |
| Error | `--color-error-subtle` | `--color-error-strong` | cross in circle | An action failed or was refused (payment failed, too-late cancel, action refused) | No; it goes when the person acts or the situation changes |
| Offline | `--color-neutral-subtle` | `--color-neutral-strong` | cloud with slash | Offline and reconnecting (contract 5.5), with "Last updated {time}" | No |
| Paused | `--color-warning-subtle` | `--color-warning-strong` | pause (two bars) | Ordering paused (contract S5) | No |

Message text is always `--color-text` (16.12 to 17.08 on every fill). Edges and icons: info 6.16, success 4.79, warning and paused 4.84, error 5.91, offline 7.03.

**Placement:** page-level (top of the content, below the app header; may be sticky with `--z-banner` for offline and paused) or inline (inside a card or order card). Never cover content or focused elements (WCAG 2.4.11).

**States:** shown; updated (text changes in place, for example "Reconnecting…" to offline); gone. Entering uses `--duration-base`; instant under reduced motion.

**Tokens:** `--color-{info|success|warning|error|neutral}-subtle`, `--color-{…}-strong`, `--color-text`, `--border-width-accent`, `--radius-md`, `--space-3`, `--space-4`, `--icon-size`, `--type-title-size`, `--type-label-size`, `--type-body-size`, `--z-banner`, `--duration-base`.

**Accessibility**
- `role="status"` (polite) for info, success, offline, paused. `role="alert"` only for an error caused by the person's own action just now. Put the live element in the page before it gets content, so the insertion is announced.
- Don't re-announce an unchanged banner on every re-render.
- Dismiss button: icon button with an accessible name (words from UX), `--target-min` square. Focus moves to a sensible place after dismissing (the next heading or the trigger).

**Content rules:** say what happened and what to do next, in the contract's or the copy deck's words. Title optional; don't repeat the message in it.

| Do | Don't |
| --- | --- |
| Keep the offline banner up until the connection is back. | Let it time out. |
| Show the icon and text, not just a coloured strip. | Rely on the red or amber fill. |

---

## 10. Dialog (confirm)

**For:** confirming an action that can't be undone, before it happens: the customer's "Cancel order" (contract 5.2). Any other confirm is a UX decision (see open question 4 on "Mark unavailable").
**Not for:** messages that don't need a decision (use a [banner](#9-banner) or [toast](#11-toast)); long forms; anything reversible within the barista's 10 s undo (use the [Undo pattern](./patterns.md#7-undo) instead of confirming).

**Anatomy:** scrim (`--color-scrim`, decorative); panel (`--color-surface`, `--radius-lg`, `--shadow-overlay`, `--space-card-padding`, max width `--dialog-max-width`); title (`--type-title-size`, `--font-weight-semibold`); body text; actions: one confirm button (primary, or destructive for irreversible actions) and one dismiss button (secondary).

**Variants:** confirm (primary confirm) and destructive confirm (destructive confirm button). Action layout: **phone** stacked full width, confirm above dismiss, `--space-target-gap` apart; **tablet** side by side at the bottom right, dismiss left, confirm right, `--space-target-gap` apart.

**States**

| State | Behaviour |
| --- | --- |
| Open | Focus moves into the dialog: to the **dismiss** button for destructive confirms, else to the confirm button. Background is inert. |
| Confirming | Confirm button in loading state; dismiss `aria-disabled`; dialog stays open until the server answers. |
| Refused / overtaken | If the server refuses, or the order changes so the action is no longer allowed (contract B1: Start making while the cancel confirm is open), the dialog closes and the result is shown in an error [banner](#9-banner) on the screen; focus goes to that banner's heading or the trigger's replacement. |
| Closed | Escape key, the dismiss button, or success. Focus returns to the trigger (or the nearest sensible element if the trigger has gone). |

**Tokens:** `--color-scrim`, `--color-surface`, `--radius-lg`, `--shadow-overlay`, `--space-card-padding`, `--space-target-gap`, `--dialog-max-width`, `--type-title-size`, `--type-body-size`, `--font-weight-semibold`, `--z-dialog`, `--duration-base`, plus [button](#1-button) tokens.

**Accessibility:** native `<dialog>` opened with `showModal()` (or `role="dialog"` with `aria-modal="true"`), `aria-labelledby` the title, `aria-describedby` the body. Focus is trapped inside while open; Escape closes as dismiss. Tapping the scrim does **not** close a destructive confirm (prevents mis-taps).

**Content rules:** title asks the question or names the action, body states the consequence, buttons name the actions (contract: "Cancel order?" style title with "Cancel order" and "Keep order"). Never "Yes" / "No" / "OK".

| Do | Don't |
| --- | --- |
| Make the safe button easy to reach and focused first. | Close a destructive dialog on a scrim tap. |
| Close the dialog and explain if the order moved on meanwhile. | Leave a stale confirm open after Start making. |

---

## 11. Toast

**For:** a short, non-blocking confirmation of something the person just did, optionally with one action ("Undo"): a setting saved, "Order 42 moved to Ready" with Undo.
**Not for:** errors or anything the person must read or act on (use a [banner](#9-banner)); the only place a status appears (status always shows in [order status](#8-order-status)); offline (use the offline banner).

**Anatomy:** container (`--color-surface-inverse`, `--radius-lg`, `--shadow-overlay`, max width `--toast-max-width`, padding `--space-3` `--space-4`); message (`--color-text-inverse`, `--type-body-size`); optional action button (quiet style in `--color-text-inverse`, underlined, `--target-min` tall); optional [countdown](#13-countdown) bar along the bottom edge.

**Variants:** message only; message with action (Undo).

**Placement:** bottom centre on phone, above any sticky bottom bar and safe area; bottom right on tablet. One toast at a time; a new one replaces the old. `--z-toast`.

**States and timing**

| State | Behaviour |
| --- | --- |
| Entering / leaving | `--duration-base`; instant under reduced motion |
| Shown, message only | At least `--toast-duration`; the timer pauses while it has focus or hover |
| Shown, with Undo | Lives exactly as long as the undo window (10 s, contract OQ 1) with a countdown; then goes |
| Action focus | focus ring in `--color-focus-inverse` (9.83 on inverse) |

**Tokens:** `--color-surface-inverse`, `--color-text-inverse`, `--color-focus-inverse`, `--radius-lg`, `--shadow-overlay`, `--toast-max-width`, `--space-3`, `--space-4`, `--target-min`, `--type-body-size`, `--z-toast`, `--duration-base`, `--toast-duration`.

**Accessibility:** rendered into a persistent `role="status"` container (polite). Never steals focus. The action is reachable by keyboard; if the toast disappears while the action has focus, focus returns to the element that triggered it. Text on inverse 17.72.

**Content rules:** one short sentence, past tense for what happened; words from the UX copy deck; action label from the contract ("Undo").

| Do | Don't |
| --- | --- |
| Use a toast for confirmations the person can safely miss. | Put "Payment failed" in a toast. |
| Prefer Undo on the order card on the tablet when several undos can run at once (patterns.md, "Undo"). | Stack several toasts. |

---

## 12. Live region

**For:** telling screen-reader users about changes they didn't trigger or can't see: an order's status changing, a new order or cancellation on the tablet, the quantity after a stepper tap, a button entering its loading state.
**Not for:** visible messages (a banner or toast already has its own live role; don't announce twice).

**Anatomy:** one visually hidden container per app, present from page load: `aria-live="polite"`, `aria-atomic="true"`. A second assertive one (`aria-live="assertive"`) exists only for urgent errors from the person's own action, if the banner can't be used.

**Variants:** polite (default), assertive (rare).

**States:** empty; message set (cleared and re-set to repeat the same text); queued messages are combined or the latest wins to avoid floods (tablet: batch several changes into one message).

**Tokens:** none visible (uses the standard visually-hidden technique, not `display: none`).

**Accessibility:** announcements are short and start with what matters ("Order 42 …"). They follow the visible change; they never announce something not on screen.

**Content rules:** wording from UX (open question 5); status words from the contract by key.

| Do | Don't |
| --- | --- |
| Batch tablet announcements when several orders change at once. | Make every order card a live region. |

---

## 13. Countdown

**For:** showing time left on a window that ends on its own: the barista's 10-second **Undo** window and the 5-minute swap-or-refund **choice window** (contract OQ 1 and OQ 5).
**Not for:** clock times ("Ready around 10:25" is plain text); progress of loading (use the [loading indicator](#14-loading-indicator)).

**Anatomy:** time-left text (always present, `--font-numeric`); optional bar (track `--color-countdown-track`, fill `--color-countdown-fill`, height `--countdown-bar-height`, radius `--radius-pill`), decorative and `aria-hidden="true"`.

**Variants**

| Variant | Text format | Updates | Used in |
| --- | --- | --- | --- |
| Minutes | "{m} min left" (contract / glossary wording) | once a minute; `{m}` is rounded **up** so it never shows "0 min left" while time remains (recommended, open question 7) | `swap_or_refund_needed` flag detail on the tablet; customer side if UX shows it |
| Seconds | wording from the UX copy deck | once a second | Undo, beside or inside the Undo button or toast |

**States**

| State | Look |
| --- | --- |
| Running | fill `--color-countdown-fill` |
| Final stretch | fill `--color-countdown-fill-low` (undo: from `--countdown-low-threshold-undo` seconds); the text is unchanged in meaning, so colour adds nothing essential |
| Ended | the countdown is removed and replaced by the server's result (Undo gone; the item shows "Item refunded") |

Reduced motion: the bar jumps once per update instead of sliding (no transition), and nothing pulses.

**Tokens:** `--color-countdown-track`, `--color-countdown-fill`, `--color-countdown-fill-low`, `--countdown-bar-height`, `--radius-pill`, `--font-numeric`, `--type-caption-size` or the parent's size, `--countdown-low-threshold-undo`.

**Accessibility**
- Text uses `role="timer"` (not announced on every tick). Don't put a ticking countdown in a live region.
- Announce only meaningful thresholds through the [live region](#12-live-region) (for example "1 min left", if UX wants it).
- Time limits (WCAG 2.2.1): the undo window is a convenience, not a limit on the person's task. The customer's 5-minute choice window is a real-time limit set by the cafe; UX should decide whether the customer gets a warning before it ends (open question 7).
- Fill on track 5.28 and 3.95 (decorative).

**Content rules:** the minute wording is fixed by the contract ("{m} min left"); seconds wording from UX.

| Do | Don't |
| --- | --- |
| Always show the time as text. | Show only a shrinking bar. |
| Use tabular figures so digits don't jump. | Announce every second. |

---

## 14. Loading indicator

**For:** showing that something is in progress: inside a loading button (Paying, barista actions), and in the loading pattern (Checking payment, first load, reconnecting).
**Not for:** time-limited windows (use the [countdown](#13-countdown)); empty content (use the empty-state pattern).

**Anatomy:** spinner (ring of `--spinner-size`, `--border-width-control` thick, in `currentColor` with a lighter quarter); text label (visible in the loading pattern; visually hidden or the button's own label inside a button).

**Variants:** inline (inside a button or next to text); block (centred with visible text, loading pattern).

**States:** spinning (`--spinner-duration` per turn, linear). **Reduced motion:** no rotation; show a static ring and rely on the text (the tokens set `--spinner-duration` to 0 ms, which Build treats as "don't animate").

**Tokens:** `--spinner-size`, `--spinner-duration`, `--border-width-control`, `--color-action-primary` or `--color-text-on-fill` (in a primary button), `--color-text-muted` (block text), `--type-body-size`.

**Accessibility:** the spinner is `aria-hidden="true"`; the text carries meaning. The start of a long wait is announced once (patterns.md, "Loading"). Spinner colour on surface 6.70.

**Content rules:** say what is happening, in the contract's words where they exist ("Checking your payment…", "Reconnecting…"); otherwise from UX.

| Do | Don't |
| --- | --- |
| Pair every spinner with words. | Show a spinner alone for more than a moment. |
| Keep the button label while it loads. | Spin forever: every wait ends in a result or an error (patterns.md). |
