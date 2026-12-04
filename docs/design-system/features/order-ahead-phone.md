# Component spec: order-ahead-phone

**Design system:** 0.2.0. **Source flow:** `docs/ux/order-ahead-phone/flow.md` (Phase 2, contract revision 4), state inventory section 4.
**For:** UI, to design every screen and state. This says which parts to use and how; it does not lay out screens. Copy is quoted exactly from the flow's copy deck (keys in `code`); where a cell says "(as P…)" the copy is that row's.
**Device:** phone, no `data-device` attribute (44 px targets, 48 px controls).

## Rules for every phone screen

- One primary button per screen (components.md §1). Main action at the end of content or in a sticky bottom bar (patterns.md §1).
- Every control that "can't be used" follows patterns.md §15 (blocked reason under it, `aria-describedby`).
- One ordering banner at a time, priority offline / reconnecting / server unreachable, then closed, then paused (patterns.md §9).
- The order page (P6) uses the order card `full` with order status `full`, `audience="customer"`. Never re-type status, reason, flag or notice copy: pass keys.
- Navigation actions ("Back to menu", "Back to basket" as navigation, "View order") use the button **as link** option; "Back to basket" after Payment failed is a button that navigates, also as link.
- Announcements: urgent list in the assertive live region, everything else polite (components.md §12; flow §6.4).

Token shorthand used in the tables: **Btn-P / Btn-S / Btn-Q / Btn-D** = button primary / secondary / quiet / destructive tokens (components.md §1); **Ban-{tone}** = banner tone tokens (`--color-{tone}-subtle`, `--color-{tone}-strong`, `--color-text`, `--border-width-accent`); **OS** = order-status tokens (components.md §8); **Row** = list-row tokens; **Blocked** = `--color-surface-disabled`, `--color-text-disabled`, reason in `--color-text-muted` `--type-body-size`.

## Screens

| Screen | Component and variant | Notes |
| --- | --- | --- |
| P0 Ordering banners | Banner, page-level, sticky (`--z-banner`): Closed, Paused, Info, Offline variants | One at a time; `role="status"` |
| P1 Menu | Page; navigation rows grouped under `<h2>` section headings; secondary button "Basket ({count})" (as link) | P7 panel at the top when there are orders today |
| P2 Item options | Sub-page; option chooser (single / multiple); quantity stepper; primary "Add to basket" / "Update item" / "Swap for {menu item}" | Sticky bottom bar for the primary |
| P3 Your basket | Page; item rows with actions area (quiet "Change", "Remove"); total; primary "Choose pickup time" | |
| P4 Pickup time | Page; option chooser single choice (ASAP / Later today) + dropdown (times); primary "Continue" | |
| P5 Check and pay | Page; text input (first name); flat cards (summary, pickup, payment); primary "Pay and place order" | Checkout states: patterns.md §10 |
| P6 Order page | Order card `full` (money shown) with order status `full`, customer | Heading "Order {n}" (`--type-display-size`) |
| P6-C Cancel confirmation | Dialog, destructive confirm | patterns.md §8 |
| P6-S Swap picker | Sub-page; navigation rows; countdown text | patterns.md §11 |
| P7 Your orders | Card + navigation rows with order status `compact` | patterns.md §14 |

## State mapping

### P0 Ordering banners

| ID | State | Component and variant | Tokens | Copy slots | Notes on correct use |
| --- | --- | --- | --- | --- | --- |
| P0-1 | Closed | Banner **Closed** (`door-closed`), page-level, sticky, not dismissible | Ban-info | `ordering.closed` "We're closed. Ordering ahead opens at {time}." | Pairs with blocked pay (P5-8). `role="status"` |
| P0-1a | Ordering hours start | Closed banner removed | — | — | No message; nothing announced beyond the banner going |
| P0-2 | Ordering paused | Banner **Paused** (`pause`), page-level, sticky | Ban-warning | `ordering.paused` | Pairs with P5-9 |
| P0-3 | Ordering resumed | Banner **Info**, replaces P0-2, dismissible | Ban-info, dismiss = quiet button with visible text "Close", at least `--target-min` | `ordering.resumed`; `common.close_message` (visible "Close", accessible name "Close message") | Focus after dismiss: page heading |
| P0-4 | Offline | Banner **Offline** (`cloud-off`), page-level, sticky | Ban-neutral | `conn.offline` "You're offline. Last updated {time}." | Pay blocked (P5-10) |
| P0-5 | Reconnecting | Same Offline banner, text in place + inline loading indicator | Ban-neutral, `--spinner-size` | `conn.reconnecting` "Reconnecting…" | Updated in place, not a new banner |
| P0-6 | Server unreachable | Banner **Offline** | Ban-neutral | `conn.server_unreachable` | Pay blocked (P5-11) |

### P1 Menu

| ID | State | Component and variant | Tokens | Copy slots | Notes |
| --- | --- | --- | --- | --- | --- |
| P1-1 | First load | Loading indicator, block | `--spinner-size`, `--color-text-muted` | `menu.loading` "Loading the menu…" | Heading "Menu" stays visible |
| P1-2 | Loaded | Navigation rows (name, "from {amount}" secondary text, price, `chevron-right`); secondary button as link "Basket ({count})" | Row, `--font-numeric`, Btn-S | `menu.heading`, `menu.from_price`, `menu.basket_button` (accessible name "Basket, {count} items") | Basket button sticky bottom; just "Basket" when empty |
| P1-3 | Item added | No banner; polite live region | — | `menu.item_added` | Basket count updates in place |
| P1-4 | Menu item unavailable | Navigation row **unavailable** state + item-state tag `unavailable` | Row, `--color-text-muted`, `--color-item-unavailable-*` | `item.unavailable` "Unavailable" | Static row, not a link; updates live without announcement |
| P1-5 | Available again | Navigation row default | Row | — | Tag goes; no announcement |
| P1-6 | Nothing available | Empty state above the rows (rows all unavailable) | `--type-title-size`, `--color-text-muted` | `menu.none_available` | No action |
| P1-7 | First load, offline | Banner **Offline**, in content area, no "Last updated"; secondary "Try again" | Ban-neutral, Btn-S | `menu.first_load_offline`, `common.try_again` | Retries automatically |
| P1-8 | First load, server | Banner **Offline** (server unreachable) in content area; secondary "Try again" | Ban-neutral, Btn-S | `conn.server_unreachable`, `common.try_again` | |
| P1-9 | Refreshing | Current content kept; no indicator | — | — | patterns.md §4 |
| P1-10 | Closed | As P1-2 with P0-1 | Ban-info | (P0-1) | Browsing and basket stay usable |

### P2 Item options

| ID | State | Component and variant | Tokens | Copy slots | Notes |
| --- | --- | --- | --- | --- | --- |
| P2-1 | Default (add) | Option chooser groups (single / multiple), stepper, primary "Add to basket" | `--color-selected-*`, `--color-border-control`, Btn-P | `item.heading`, `item.quantity_label`, `item.decrease` "Decrease quantity", `item.increase` "Increase quantity", `item.add` | Price updates: plain text `--font-numeric` |
| P2-2 | Option unavailable | Option row **can't be chosen** + tag `unavailable` | Blocked, `--color-item-unavailable-*` | `item.unavailable`; accessible name `item.option_unavailable_name` "{option}, unavailable" | Updates live |
| P2-3 | Chosen option became unavailable | Option chooser + inline **Info** banner next to the group | Ban-info | `item.option_moved` | Polite; focus doesn't move |
| P2-4 | No option in a group | Primary blocked + blocked reason | Blocked | `item.group_none` | patterns.md §15 |
| P2-5 | Quantity limits | Stepper at min / max: button `aria-disabled` + blocked reason | Blocked | `blocked.qty_max`, `blocked.qty_min`, `blocked.qty_min_edit` | Value announced "Quantity {quantity}" |
| P2-6 | Edit | As P2-1; primary "Update item" | Btn-P | `item.update` | Back returns to P3 unchanged |
| P2-7 | Menu item became unavailable while open | Inline **Warning** banner + tag `unavailable`; primary blocked; secondary as link "Back to menu" / "Back to basket" | Ban-warning, Blocked, Btn-S | `item.unavailable`, `item.now_unavailable`, `common.back_to_menu` | Polite announcement |
| P2-8 | Default (swap) | As P2-1 but quantity as text; options above price **can't be chosen** with reason; difference line; primary "Swap for {menu item}" | Blocked, Btn-P | `swap.heading_mode`, `swap.quantity`, `swap.difference`, `blocked.swap_option_price`, `action.swap_for` | Stepper not used. The item's time-left line may stay visible (countdown, customer per item) |
| P2-9 | Swap in progress | Primary loading, label "Swapping…" | Btn-P, `--spinner-size` | `swap.in_progress` | |
| P2-10 | Window ended / already refunded | Sub-page closes to P6 (P6-17 / P6-18) | — | (P6-17 / P6-18) | Focus to the P6 banner |
| P2-11 | Offline | Offline banner + primary blocked + reason | Ban-neutral, Blocked | `conn.offline`, `blocked.swap_offline` | |
| P2-12 | Order cancelled meanwhile | Closes to P6-26 | Ban-error | `conflict.system_cancelled` | |

### P3 Your basket

| ID | State | Component and variant | Tokens | Copy slots | Notes |
| --- | --- | --- | --- | --- | --- |
| P3-1 | Has items | Item rows with actions area (quiet "Change", "Remove"); total; primary "Choose pickup time" | Row, Btn-Q, Btn-P | `basket.heading`, `basket.change` ("Change {menu item}"), `basket.remove` ("Remove {menu item}"), `detail.total`, `basket.continue` | No stepper in the basket (quantity changes via "Change") |
| P3-2 | Item removed | Row removed; polite live region | — | `basket.removed` | Focus to the next row's "Change" or the heading |
| P3-3 | Empty | Empty state; secondary as link "Back to menu" | `--space-7` | `basket.empty_title`, `basket.empty_body`, `common.back_to_menu` | No "Choose pickup time" |
| P3-4 | Item unavailable | Item row `unavailable` (tag + option line); primary blocked + reason | `--color-item-unavailable-*`, Blocked | `item.unavailable`, `basket.option_unavailable`, `blocked.basket_unavailable` | Polite |
| P3-5 | Available again | Item row normal; primary usable | Row | — | |
| P3-6 | Back after payment failed | As P3-1 | — | — | Pickup time kept |
| P3-7 | Connection dropped, not charged | **Warning** banner at top + P3-1 | Ban-warning | `checkout.connection_dropped` | Focus to banner (patterns.md §10) |
| P3-8 | Back, R1 closed | **Warning** banner + P0-1 Closed banner | Ban-warning, Ban-info | `refusal.r1_closed` | Focus to banner; urgent |
| P3-9 | Back, R2 paused | **Warning** banner + P0-2 Paused | Ban-warning | `refusal.r2_paused` | "Choose pickup time" still usable |
| P3-10 | Back, R3 unavailable | **Warning** banner + affected rows as P3-4 + blocked primary | Ban-warning, Blocked | `refusal.r3_item` / `refusal.r3_option`, `blocked.basket_unavailable` | Names the first affected; all affected tagged |

### P4 Pickup time

| ID | State | Component and variant | Tokens | Copy slots | Notes |
| --- | --- | --- | --- | --- | --- |
| P4-1 | Default | Option chooser single choice (ASAP selected / Later today); primary "Continue" | `--color-selected-*`, Btn-P | `pickup.heading`, `detail.asap`, `detail.later_today`, `pickup.continue` | |
| P4-2 | Later today chosen | Dropdown (native select) | `--color-border-control`, `chevron-down` | `pickup.time_label`, "{time}" options | |
| P4-3 | No time chosen | Option chooser error under the legend; focus to the select | `--color-error-*` | `pickup.choose` | |
| P4-4 | No later times left | "Later today" option **can't be chosen** + reason | Blocked (reason 6.09) | `blocked.pickup_none_left` | |
| P4-5 | Chosen time no longer valid | Field error on the select; time cleared | `--color-error-*` | `pickup.no_longer_valid` | |
| P4-6 | Back, R4 | **Warning** banner at top; time cleared | Ban-warning | `refusal.r4_pickup` | Focus to banner; urgent |
| P4-7 | Closed | P0-1 above; time choice can't be chosen; "Continue" usable | Ban-info, Blocked | (P0-1) | |

### P5 Check and pay

| ID | State | Component and variant | Tokens | Copy slots | Notes |
| --- | --- | --- | --- | --- | --- |
| P5-1 | Ready to pay | Text input (first name + hint); flat cards for items summary, pickup and payment with quiet as-link "Change"; primary "Pay and place order" | Text input tokens, card flat, Btn-Q, Btn-P | `pay.heading`, `pay.name_label`, `pay.name_hint`, `pay.test_payment`, `detail.total`, `checkout.pay_button` | `maxlength="20"`, `autocomplete="given-name"` |
| P5-2 | Name missing or too long | Text input **Error** / **At length limit** | `--color-error-*` | `pay.name_missing`, `pay.name_too_long` | Focus to field |
| P5-3 | Pickup time no longer valid | Error text by the pickup line; quiet as-link "Change pickup time" | `--color-error-text` | `pickup.no_longer_valid`, `pay.change_pickup` | |
| P5-4 | Paying | Primary loading, label "Paying…"; rest of form blocked | Btn-P | `pay.paying` | Announced |
| P5-5 | Payment succeeded | Navigate to P6-1 / P6-2 | — | (P6) | Focus to "Order {n}" heading |
| P5-6 | Checking payment | Loading indicator, block, whole content | `--spinner-size` | `checkout.checking` | No actions |
| P5-7 | Checking, offline | As P5-6 + Offline banner | Ban-neutral | `checkout.checking`, `conn.offline` | |
| P5-8 | Closed | Primary blocked + reason; P0-1 | Blocked, Ban-info | `blocked.pay_closed` | |
| P5-9 | Ordering paused | Primary blocked + reason; P0-2 | Blocked, Ban-warning | `blocked.pay_paused` | |
| P5-10 | Offline before paying | Primary blocked + reason; P0-4 | Blocked, Ban-neutral | `blocked.pay_offline` | |
| P5-11 | Server unreachable | Primary blocked + reason; P0-6 | Blocked, Ban-neutral | `blocked.pay_server` | |
| P5-11a | Basket has unavailable item | Tag `unavailable` in summary; primary blocked + reason; quiet "Change" | Blocked, `--color-item-unavailable-*` | `item.unavailable`, `blocked.basket_unavailable` | |
| P5-12 | Payment failed | **Error** banner replacing progress; primary "Try again", secondary as link "Back to basket" | Ban-error, Btn-P, Btn-S | `checkout.failed`, `checkout.try_again`, `checkout.back_to_basket` | Focus to banner; `role="alert"` |
| P5-13 | Refused before payment | Routes to P3-8 / P3-9 / P3-10 / P4-6 | Ban-warning | (as listed) | patterns.md §10 |
| P5-13a | G1 limit broken | Field errors only (text input error; quantity error under the summary item with "Change") | `--color-error-*` | `pay.name_missing`, `pay.name_too_long`, `blocked.qty_max`, `blocked.qty_min` | Focus to field at fault; no banner |
| P5-14 | Paid just before a change | P6 as normal | — | (P6) | |
| P5-15 | Request never arrived | Routes to P3-7 | Ban-warning | (P3-7) | |

### P6 Order page: status

All rows: order card `full` (money shown), order status `full`, `audience="customer"`. Slots: badge, description, pickup line, ready-by line, timestamps (components.md §8).

| ID | State | Component and variant | Tokens | Copy slots | Notes |
| --- | --- | --- | --- | --- | --- |
| P6-0 | First load | Heading "Order {n}" if known + loading indicator block | `--spinner-size` | `order.loading` | |
| P6-0a | First load, offline | **Offline** banner in content, no "Last updated"; secondary as link "Back to menu" | Ban-neutral | `conn.first_load_offline`, `common.back_to_menu` | Retries automatically |
| P6-0b | First load, server | **Error** banner in content; secondary "Try again"; as link "Back to menu" | Ban-error, Btn-S | `order.first_load_server`, `common.try_again` | `role="status"` (not the person's action) |
| P6-0c | Not found | Empty state; secondary as link "Back to menu" | `--space-7` | `order.not_found` | No status shown |
| P6-1 | Received (ASAP) | Badge `received`; description; pickup "ASAP"; ready-by "Ready around {time}"; "Placed {time}"; secondary "Cancel order" | OS, `--color-status-received`, Btn-S | `status.received`, `status.received.desc`, `detail.asap`, `detail.ready_around`, `detail.placed`, `action.cancel_order` | No primary on P6 |
| P6-2 | Received (scheduled) | As P6-1; scheduled description; pickup "Pickup at {time}"; ready-by slot empty | OS | `status.received.desc_scheduled`, `detail.pickup_at` | Nothing changes at start-by |
| P6-3 | Back to Received after undo | As P6-1 / P6-2 | OS | (P6-1 / P6-2) | Polite announcement |
| P6-4 | Being made | Badge `being_made`; no "Cancel order" | `--color-status-being-made` | `status.being_made`, `status.being_made.desc` | |
| P6-5 | Back to Being made after undo | As P6-4; "Ready {time}" removed; Running late if applies | OS | (P6-4) | No alert |
| P6-6 | Ready (not yet confirmed) | Badge `ready`; timestamp "Ready {time}" | `--color-status-ready` | `status.ready`, `status.ready.desc`, `detail.ready_at` | No alert yet |
| P6-7 | Ready confirmed | Order status state **"Ready alert (phone, ready confirmed)"** (components.md §8, States): success highlight around the order-status block, plus vibration (Build) and the urgent announcement. No extra banner | As defined in components.md §8: `--color-success-subtle`, `--color-success-strong`, `--border-width-accent`, `--duration-slow`; text 16.92, muted 7.38, edge 4.79, Ready badge fill on the success fill 4.79 | (P6-6 copy); push `push.ready` | Only on ready confirmed, never at B3; instant under reduced motion. See PQ1 |
| P6-8 | Picked up within undo window | Straight to P6-10 | OS | (P6-10) | No Ready alert |
| P6-9 | Ready, pickup overdue | As P6-6 + slot 7 **Info** notice (no flag tag) | Ban-info | `flag.pickup_overdue.customer` | Polite, once |
| P6-10 | Picked up | Badge `picked_up`; "Picked up {time}"; secondary as link "Back to menu" | `--color-status-picked-up` | `status.picked_up`, `status.picked_up.desc`, `detail.picked_up_at`, `common.back_to_menu` | |

### P6 Order page: flags, lines, items and choices

| ID | State | Component and variant | Tokens | Copy slots | Notes |
| --- | --- | --- | --- | --- | --- |
| P6-11 | Swap or refund needed | Slot 6 flag tag `swap_or_refund_needed` (once); slot 7 one **Warning** notice per Unavailable item with countdown (customer per item) and secondary "Choose a swap", "Refund this item"; item row tag `unavailable` | OS, Ban-warning, Btn-S, `--color-item-unavailable-*` | `flag.swap_or_refund_needed`, `notice.item_unavailable`, `notice.time_left`, `item.unavailable`, `action.choose_swap` ("Choose a swap for {item}"), `action.refund_item` ("Refund {item}") | Urgent announcement per item; countdown not announced per minute. "Cancel order" stays if Received |
| P6-11a | 1 minute left | Notice adds the 1-minute warning line (`timer`) | `--color-warning-text`, `--color-warning-strong`, `--countdown-warning-threshold-choice` | `countdown.one_minute` | Urgent, once per window |
| P6-11b | Order-level summary | Order status `compact`: flag tag + countdown summary (P7 only) | OS | `flag.swap_or_refund_needed`, `countdown.summary` | Not shown on P6 itself |
| P6-12 | Swapped item unavailable again | As P6-11 for swapped-in item; item row keeps "Swapped from {old item}" | OS, Row | `item.swapped_from` + P6-11 | |
| P6-12a | Menu item available again | No change | — | — | |
| P6-S1 | Swap picker list | Sub-page: heading, hint, countdown line, navigation rows (name, price) | Row, `--font-numeric` | `swap.picker_heading`, `swap.picker_hint`, `notice.time_left` | Not an option chooser: rows open P2-8 |
| P6-S2 | No swaps available | Empty state + secondary "Refund this item" | Btn-S | `swap.none`, `action.refund_item` | |
| P6-S3 | Loading | Loading indicator, block | `--spinner-size` | `swap.loading` | |
| P6-S4 | Window ended / cancelled while open | Closes to P6 (P6-17, P6-18 or P6-26) | — | (as listed) | Focus to the P6 banner |
| P6-13 | Swap in progress | As P2-9 | Btn-P | `swap.in_progress` | |
| P6-14 | Swapped (success) | Item row `swapped` + "Swapped from"; page-level **Success** banner, **not dismissible** (the flow gives no Close; README open question 6) | `--color-item-swapped-*`, Ban-success | `swap.success`, `item.swapped`, `item.swapped_from`, `payment.partly_refunded`, `detail.total_refunded` | Polite |
| P6-15 | Refund in progress | Secondary "Refund this item" loading, label "Refunding…" | Btn-S | `refund.in_progress` | No confirmation |
| P6-16 | Item refunded (customer) | Item row `item_refunded`; **Success** banner, **not dismissible** (as P6-14) | `--color-item-refunded-*`, Ban-success | `refund.item_success`, `item.item_refunded`, `payment.partly_refunded` | Polite |
| P6-17 | Item refunded (system) | Item row `item_refunded`; **Info** banner | Ban-info | `refund.window_ended` | Push `push.window_ended` |
| P6-18 | Choice crossed with window end | **Error** banner; item `item_refunded` | Ban-error | `refund.already` | Focus to banner |
| P6-19 | Running late | Slot 6 flag `running_late` with detail ("Running late. We're working on it."); time-added line removed | OS, `--color-flag-*` | `flag.running_late` | Polite |
| P6-20 | Time-added line | Slot 5 shows `line.time_added`; ASAP: replaces "Ready around {time}"; scheduled: under "Pickup at {time}". No flag tag, no icon | OS (`--type-body-size`, `--color-text`) | `line.time_added` "Now ready around {time}." | Polite |
| P6-21 | Two flags at once | Slot 6 stacks `swap_or_refund_needed` then `running_late`; slot 5 may show the time-added line instead of Running late | OS, `--space-2` | (P6-11 + P6-19 / P6-20) | |

### P6 Order page: Cancelled

All rows: badge `cancelled`, reason label (customer), reason description, "Cancelled {time}", items, payment, secondary as link "Back to menu". Urgent announcement.

| ID | State | Component and variant | Tokens | Copy slots | Notes |
| --- | --- | --- | --- | --- | --- |
| P6-22 | Cancelled by you | Order status reason `customer` | `--color-status-cancelled`, OS | `status.cancelled`, `reason.customer`, `reason.customer.desc`, `detail.cancelled_at`, `payment.refunded` | |
| P6-23 | All items unavailable | Reason `all_items_unavailable`; **no** separate refund banner | OS | `reason.all_items_unavailable`, `reason.all_items_unavailable.desc` | {amount} = Total refunded |
| P6-24 | Not made before closing | Reason `not_made_before_closing` | OS | `reason.not_made_before_closing`, `.desc` | |
| P6-25 | Not picked up | Reason `not_picked_up`; payment "Paid" | OS | `reason.not_picked_up`, `reason.not_picked_up.desc` (ends "If you need help, talk to us at the counter.") | |
| P6-26 | Action lost to system cancellation | **Error** banner first (focus), then the Cancelled view | Ban-error | `conflict.system_cancelled` | |

### P6-C Cancel confirmation

| ID | State | Component and variant | Tokens | Copy slots | Notes |
| --- | --- | --- | --- | --- | --- |
| P6-C1 | Open | Dialog, destructive confirm; stacked full width | Dialog tokens, Btn-D, Btn-S | `cancel.confirm`, `action.cancel_order`, `action.keep_order` | Focus on "Keep order"; scrim tap doesn't close |
| P6-C2 | Cancelling | Destructive loading "Cancelling…"; "Keep order" blocked | Btn-D | `cancel.in_progress` | |
| P6-C3 | Success | Dialog closes; P6-22 | — | (P6-22) | |
| P6-C4 | Too late (barista started) | Dialog closes; **Error** banner on P6; status Being made | Ban-error | `cancel.too_late` | Focus to banner; urgent |
| P6-C5 | Too late (crossed) | As P6-C4 | Ban-error | `cancel.too_late` | |
| P6-C6 | System cancellation first | Closes; P6-26 | Ban-error | `conflict.system_cancelled` | |
| P6-C7 | Offline | Confirm blocked + reason; "Keep order" usable | Blocked | `conn.offline`, `blocked.cancel_offline` | |
| P6-C8 | Item unavailable while open | Dialog stays; P6-11 behind it (inert) | — | (P6-11) | Announced |

### P6 Payment block

Plain text in the order card money block (never a badge).

| ID | State | Component and variant | Tokens | Copy slots | Notes |
| --- | --- | --- | --- | --- | --- |
| P6-P1 | Paid | Order card money block | `--type-body-size`, `--font-numeric` | `payment.paid`, `detail.total` | |
| P6-P2 | Partly refunded | Money block | same | `payment.partly_refunded`, `detail.total`, `detail.total_refunded` | |
| P6-P3 | Refunded | Money block | same | `payment.refunded`, totals | |
| P6-P4 | Refund in progress | Money block | same | `payment.refund_in_progress`, totals | |
| P6-P5 | Refund confirmed | Text updates in place | — | (P6-P2 / P6-P3) | Polite |

### P6 Connection and notifications

| ID | State | Component and variant | Tokens | Copy slots | Notes |
| --- | --- | --- | --- | --- | --- |
| P6-N1 | Offline | **Offline** banner, sticky; order actions blocked with one reason | Ban-neutral, Blocked | `conn.offline`, `blocked.order_offline` (names only allowed actions) | |
| P6-N1a | Offline with countdown | Each notice: countdown continues locally + offline note; at local end, time's-up line replaces time left and warning | Ban-warning, `--type-caption-size` | `notice.time_left`, `countdown.offline`, `countdown.offline_ended` | Never claims a refund |
| P6-N2 | Reconnecting | Offline banner updated in place | Ban-neutral | `conn.reconnecting` | |
| P6-N3 | Back online | Banner goes; content refreshed | — | — | Changes announced once |
| P6-N4 | Action result unknown | Button stays loading until reconnect; then **Info** banner then Cancelled view, or unchanged state | Ban-info | `conn.cancelled_while_offline` | |
| P6-N5 | Notifications offer | Card, flat: text + secondary "Turn on notifications" + quiet "Not now" | Card, Btn-S, Btn-Q | `notify.offer`, `notify.turn_on`, `notify.not_now` | Below the order status |
| P6-N6 | Notifications on | Same card: text + secondary "Turn off notifications" | Card, Btn-S | `notify.on`, `notify.turn_off` | Polite |
| P6-N7 | Notifications off | Same card: text + secondary "Turn on notifications" | Card, Btn-S | `notify.off`, `notify.turn_on` | |
| P6-N8 | Blocked or unsupported | Same card, text only | Card | `notify.unsupported` | No button |
| P6-N9 | Saved on this phone | **Info** banner, dismissible | Ban-info | `order.saved_here`, `common.close_message` | Once |

### P7 Your orders

Card at top of P1; navigation rows each with "Order {n}" + order status `compact` (customer) + visible "View order" + `chevron-right`; accessible name "View order {n}" with the status as `aria-describedby` (patterns.md §14).

| ID | State | Component and variant | Tokens | Copy slots | Notes |
| --- | --- | --- | --- | --- | --- |
| P7-1 | One order today | Card titled "Your order", one navigation row | Card, Row, OS | `orders.heading_one`, `detail.order_number`, status label, `orders.view` | |
| P7-2 | Several orders | Card "Your orders"; open orders, then `<h3>` "Earlier today" | Card, Row, OS | `orders.heading_many`, `orders.earlier` | |
| P7-3 | Needs action | Compact status: badge + flag tag + "Choose within {m} min" | OS, `--color-flag-*` | `flag.swap_or_refund_needed`, `countdown.summary` | Soonest window |
| P7-4 | Ready | Badge `ready` | `--color-status-ready` | `status.ready` | |
| P7-5 | None | No card | — | — | |
| P7-6 | Offline | Card caption "Last updated {time}"; last known statuses | `--type-caption-size`, `--color-text-muted` | `detail.last_updated` | Rows still link to P6 (P6-N1) |
| P7-7 | Not found / day ended | Row removed quietly | — | — | No announcement |

## Proposed additions

None pending. Everything above uses parts accepted in 0.2.0 (README, "Reuse-ladder decisions").

## Questions

- **PQ1 (UX): in-page Ready alert visual.** The flow asks for "visual plus vibration, no sound" but gives no alert copy. This spec uses a success highlight around the order status (P6-7) with no new text, so Ready isn't said twice. Default: as specified; if UX wants alert copy, it becomes a Success banner and Design Systems updates this row.
