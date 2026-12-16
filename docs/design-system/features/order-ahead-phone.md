# Component spec: order-ahead-phone

**Design system:** 0.6.12 (2026-12-09); contrast numbers and the product name updated for **0.8.0** (LEVEL Brew; no state, part or rule changed; contract revision 6 is the name only, phone flow rebrand revision 2026-12-12a). **Source flow:** `docs/ux/order-ahead-phone/flow.md` at Phase 6 revision **2026-12-09a** (change log §11; 09a adds the cart loading states P3-12, P3-12a, P3-12b, the keys `basket.loading`, `basket.first_load_offline`, `basket.first_load_server`, `blocked.basket_loading`, and their §5.4.2 row), on top of Phase 5 revision **2026-12-07b** (US English and 12-hour times), plus **2026-12-07c** (§5.4 rule 3 and the refusal states P3-11, P3-11a, P6-27 to P6-29, P6-C9, P2-13), **2026-12-07d** (§5.4 rules 3 to 5 and §5.4.2: answers to DS 0.6.2 Q1 to Q3) and **2026-12-07e** (§5.4.2, §6 items 4 and 6: P6-14 and P6-16 focused, P6-S2 → P6-15 focus, P6-N9 not announced), contract **revision 5** (US English wording and the §3 `{time}` rule, on top of revision 4 and its clarifications); state inventory section 4, copy deck section 5.
**Changed in 0.6.12 (phone flow 2026-12-09a; QA closeout C1, documentation only):** rows added for **P3-12, P3-12a, P3-12b** (the cart before the first menu snapshot), all from existing parts (rung 1): the P1-1 loading block, the P1-7 and P1-8 Offline messages with a secondary "Try again", and the blocked "Choose pickup time" with its reason (`blocked.basket_loading`). P3-12 announces nothing; P3-12a and P3-12b are **polite live** (`role="status"`), once; focus stays on the "Your cart" heading throughout; no P0-4 banner and no "Last updated". Header brought up to date (design system, flow 2026-12-09a, contract revision 5). No part, token or variant changes.
**Changed in 0.5.0 (US English, contract revision 5):** copy quotes follow the 2026-12-07b copy deck word for word ("Cart ({count})", "Add to cart", "Back to cart", "Canceled {time}", "Canceling…"); prose says "cart", "canceled", "color"; every `{time}` is 12-hour `en-US` and its "AM"/"PM" never wraps away from the time (components.md §8, "Times on one line"). Copy keys keep their names (`basket.*`, `menu.basket_button`, `checkout.back_to_basket`, `blocked.basket_unavailable`, `status.cancelled`, `detail.cancelled_at`, `conflict.system_cancelled`, `conn.cancelled_while_offline`), as do the status key `cancelled` and the token `--color-status-cancelled`.
**Changed in 0.3.0:** back action `common.back` (every sub-page); step-forward primaries stay `<button>`; singular cart count name (now "Cart, 1 item"); P5 "Change items" / "Change pickup time"; P4-7 banner as reason; ready-by line only while Received or Being made (P6-5, P6-6 to P6-10, P6-22 to P6-26); P6-14 and P6-16 dismissible; P6-19 moved-time rule; blocked "Choose a swap" link has no `href`; timestamps all in slot 8.
**Changed in 0.3.1 (QA Checkpoint 4):** P6-11 "Refund this item" accessible name "Refund this item, {item}"; P6-22 canceled during swap or refund keeps item states and drops flag and notices; P6-P4 shows "Total refunded {amount}" while Refund in progress; new row P6-S5 (swap picker offline, flow 2026-12-04d); P2-11 back goes to P6-S; badges, tags and flags wrap at large text; sticky parts reserve scroll padding.
**Changed in 0.6.0 (Build gaps; every rule matches the approved previews, so no preview change):** P6 "for {first name}" on its own line under "Order {n}" at `--type-title-size` (components.md §7 anatomy 1); P7 rows flush with the card's content edge (components.md §6, "List inside a card"); navigation rows on P1, P6-S and P7 keep the leading content at least `calc(var(--type-body-size) * 8)` wide and wrap the trailing price or "View order" and chevron under it at large text (components.md §6, "Navigation row layout and large text"); sticky bars use the allowed literal `0` (README "How to use it").
**Changed in 0.6.2 (banner announcement, phone flow 2026-12-07c §5.4 rule 3):** every "Focus to banner" row below means a **focused** banner: no `role`, `tabindex="-1"`, focus reads it, nothing sent to a live region (components.md §9, "How a banner is announced"). This also covers the 2026-12-07c states P3-11, P3-11a, P6-27, P6-28 and P6-C9 (listed row by row since 0.6.3). Row P5-12 corrected (it said `role="alert"`).
**Changed in 0.6.3 (phone flow 2026-12-07c states):** rows added for **P2-13, P3-11, P3-11a, P6-27, P6-28, P6-29, P6-C9**, all from existing parts (rung 1): P3 refusals are a focused **Warning** banner (R3's shape, patterns.md §10); P6-27 and P6-28 a focused **Error** banner (as P6-18, P6-26); P6-29 the P6-0c empty state with its title as the focused `<h1 tabindex="-1">`; P6-C9 and P2-13 have no look of their own and land on those. P5-13 now also routes to P3-11 / P3-11a.
**Changed in 0.6.4 (phone flow 2026-12-07d answers DS 0.6.2 Q1 to Q3 with the system's defaults):** P3-7 is focused (also from P5-15); P6-18 is focused however it's reached; P6-17 is focused only when it closes a swap picker or swap mode, otherwise a silent banner announced through the polite region; the follow-on `a11y.cancelled` after P6-26 (P6-C6, P2-12) is polite and waits for focus. Only the plain "Urgent" keys use the assertive region (components.md §12). Rows P3-7, P6-17, P6-18, P6-26 and the announcement rules say so. No part changes.
**Changed in 0.6.5 (phone flow 2026-12-07e §5.4.2, §6 items 4 and 6):** **P6-14** (`swap.success`) and **P6-16** (`refund.item_success`) are **focused** banners on every route (no `role`, `tabindex="-1"`, nothing sent to any live region), no longer polite; each route removes the control that had focus. **P6-S2:** "Refund this item" closes the picker at once and focus moves to that item's "Refunding…" button on P6 (**P6-15**). **P6-N9** is **not announced**: part of the order page's first load, no `role`, no `tabindex`, read in page order (components.md §9 "First-load banners that aren't announced"). After "Close" on P6-14, P6-16 or P6-N9, focus goes to the "Order {n}" heading. Rows P2-9, P6-S2, P6-14, P6-15, P6-16, P6-N9 and the announcement rules say so. No part, token or variant changes.
**For:** UI, to design every screen and state. This says which parts to use and how; it does not lay out screens. Copy is quoted exactly from the flow's copy deck (keys in `code`); where a cell says "(as P…)" the copy is that row's.
**Device:** phone, no `data-device` attribute (44 px targets, 48 px controls).

## Rules for every phone screen

- One primary button per screen (components.md §1). Main action at the end of content or in a sticky bottom bar (patterns.md §1).
- Every control that "can't be used" follows patterns.md §15 (blocked reason under it, `aria-describedby`).
- One ordering banner at a time, priority offline / reconnecting / server unreachable, then closed, then paused (patterns.md §9).
- The order page (P6) uses the order card `full` with order status `full`, `audience="customer"`. Never re-type status, reason, flag or notice copy: pass keys.
- Navigation actions ("Back to menu", "Back to cart" as navigation, "View order") use the button **as link** option; "Back to cart" after Payment failed is a button that navigates, also as link.
- **Step-forward primaries stay `<button>`** (components.md §1, decided 0.3.0): "Choose pickup time" (P3) and "Continue" (P4) are primary `<button>`s, not links, even though they open the next page. On P4 (a form step) use `type="submit"` inside the `<form>` so the P4-3 and P4-5 checks run on submit.
- **Back action (`common.back`, F1).** On P2, P3, P4, P5 and P6-S, in the app header: quiet button, as-link option, visible text "Back", accessible name naming the destination and starting with "Back": P2 add mode and P3 "Back to menu"; P2 edit mode and P4 "Back to cart"; P2 swap mode "Back to swaps"; P5 "Back to pickup time"; P6-S "Back to Order {n}". **Not shown on P5 while Paying or Checking payment** (P5-4, P5-6, P5-7). It replaces every `[COPY NEEDED: back action]` placeholder.
- **Order status on P6:** slots 1 to 8 in order (components.md §8). **Slot 5 (ready-by line) only while the status is Received or Being made**; empty on Ready, Picked up and Canceled; back after Undo of Mark ready (P6-5). Slot 4 (pickup line) in every status. **Every timestamp in slot 8**, in time order ("Placed", "Ready", "Picked up", "Canceled"), nowhere else on the card.
- **Times (0.5.0, contract §3 revision 5):** every `{time}` is 12-hour `en-US` ("7:30 AM", "12:45 PM"; up to 8 characters) and is one unit that never breaks between the digits and "AM"/"PM" (components.md §8, "Times on one line"). The line around it still wraps between words at large text.
- Announcements (0.6.5, components.md §12; flow §5.4 and §6 item 4, 2026-12-07e): only the plain "Urgent" keys (Ready, Swap or refund needed, the 1-minute warning, Canceled for P6-22 to P6-25) go to the assertive live region; "Urgent (focus)" messages (since 07e including P6-14 and P6-16) are read by focus and go to no live region; P6-N9 is not announced (page order); everything else polite. The follow-on `a11y.cancelled` after P6-26 (also from P6-C6, P2-12) is **polite** and sent only after focus has moved to the message.
- **Banners are announced once, one way (0.6.2; components.md §9, "How a banner is announced").** Focus moves to the message (the "Urgent (focus)" keys in flow §5.4.2, 2026-12-07e, including P3-7, P6-18 however it's reached, P6-14 and P6-16 on every route, and P6-17 only when it closes a swap picker or swap mode): **focused** banner, no `role`, no accessible name, `tabindex="-1"`, focus ring; not sent to any live region. Otherwise: ordering, connection and can't-load banners `role="status"`; polite P6 outcomes (now only P6-17 when no picker was open) either `role="status"` or silent with the app's polite region announcing them, never both. **P6-N9** is neither: no `role`, no `tabindex`, read in page order (components.md §9 "First-load banners that aren't announced"). Never `role="alert"` together with focus.
- **Large text (0.3.1, WCAG 1.4.4):** status badges, flag tags, item-state tags wrap inside their box, no `white-space: nowrap`, icon at the start aligned to the first line; labels wrap at word boundaries only, and a label whose longest word doesn't fit beside the icon drops under it (0.6.9; components.md §8, "Badges, tags and flags wrap"). Button labels, including banner actions ("Try again", "Close"), wrap between words only (0.6.10; components.md §1 "Label wrapping", §9). The 320 px and 200% text check applies to this app (0.6.11); where one word plus the icon and button padding can't fit, case 4 in §9 lets the label break inside the word as a last resort.
- **Sticky parts and focus (0.3.1, WCAG 2.4.11):** the sticky banner strip, the bottom bar and any showing toast reserve matching `scroll-padding-top` / `scroll-padding-bottom` (plus the focus ring), measured by Build at runtime (patterns.md §1, "Sticky parts and focus").

Token shorthand used in the tables: **Btn-P / Btn-S / Btn-Q / Btn-D** = button primary / secondary / quiet / destructive tokens (components.md §1); **Ban-{tone}** = banner tone tokens (`--color-{tone}-subtle`, `--color-{tone}-strong`, `--color-text`, `--border-width-accent`); **OS** = order-status tokens (components.md §8); **Row** = list-row tokens; **Blocked** = `--color-surface-disabled`, `--color-text-disabled`, reason in `--color-text-muted` `--type-body-size`.

## Screens

| Screen | Component and variant | Notes |
| --- | --- | --- |
| P0 Ordering banners | Banner, page-level, sticky (`--z-banner`): Closed, Paused, Info, Offline variants | One at a time; `role="status"` |
| P1 Menu | Page; navigation rows grouped under `<h2>` section headings; secondary button "Cart ({count})" (as link) | P7 panel at the top when there are orders today |
| P2 Item options | Sub-page; back action; option chooser (single / multiple); quantity stepper; primary "Add to cart" / "Update item" / "Swap for {menu item}" | Sticky bottom bar for the primary |
| P3 Your cart | Page; back action; item rows with actions area (quiet "Change", "Remove"); total; primary `<button>` "Choose pickup time" | |
| P4 Pickup time | Page (form); back action; option chooser single choice (ASAP / Later today) + dropdown (times); primary `<button type="submit">` "Continue" | |
| P5 Check and pay | Page; back action (hidden while Paying or Checking payment); text input (first name); flat cards (summary, pickup, payment) each with quiet as-link "Change"; primary "Pay and place order" | Checkout states: patterns.md §10 |
| P6 Order page | Order card `full` (money shown) with order status `full`, customer | Heading "Order {n}" (`--type-display-size`), then "for {first name}" on its own line under it (`--type-title-size`, regular; components.md §7 anatomy 1, 0.6.0) |
| P6-C Cancel confirmation | Dialog, destructive confirm | patterns.md §8 |
| P6-S Swap picker | Sub-page; back action ("Back to Order {n}"); navigation rows; countdown text | patterns.md §11 |
| P7 Your orders | Card + navigation rows with order status `compact`, flush with the card's content edge (components.md §6, "List inside a card") | patterns.md §14 |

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
| P1-2 | Loaded | Navigation rows (name, "from {amount}" secondary text, price, `chevron-right`); secondary button as link "Cart ({count})" | Row, `--font-numeric`, Btn-S | `menu.heading`, `menu.from_price`, `menu.basket_button` (accessible name "Cart, 1 item" when {count} is 1, else "Cart, {count} items"; {count} = item lines) | Cart button sticky bottom; just "Cart" (visible and accessible name) when empty. At 200% text the price and chevron wrap under the name (components.md §6, "Navigation row layout and large text"); no horizontal scroll |
| P1-3 | Item added | No banner; polite live region | — | `menu.item_added` | Cart count updates in place |
| P1-4 | Menu item unavailable | Navigation row **unavailable** state + item-state tag `unavailable` | Row, `--color-text-muted`, `--color-item-unavailable-*` | `item.unavailable` "Unavailable" | Static row, not a link; updates live without announcement |
| P1-5 | Available again | Navigation row default | Row | — | Tag goes; no announcement |
| P1-6 | Nothing available | Empty state above the rows (rows all unavailable) | `--type-title-size`, `--color-text-muted` | `menu.none_available` | No action |
| P1-7 | First load, offline | Banner **Offline**, in content area, no "Last updated"; secondary "Try again" | Ban-neutral, Btn-S | `menu.first_load_offline`, `common.try_again` | Retries automatically |
| P1-8 | First load, server | Banner **Offline** (server unreachable) in content area; secondary "Try again" | Ban-neutral, Btn-S | `conn.server_unreachable`, `common.try_again` | |
| P1-9 | Refreshing | Current content kept; no indicator | — | — | patterns.md §4 |
| P1-10 | Closed | As P1-2 with P0-1 | Ban-info | (P0-1) | Browsing and cart stay usable |

### P2 Item options

| ID | State | Component and variant | Tokens | Copy slots | Notes |
| --- | --- | --- | --- | --- | --- |
| P2-1 | Default (add) | Option chooser groups (single / multiple), stepper, primary "Add to cart" | `--color-selected-*`, `--color-border-control`, Btn-P | `item.heading`, `item.quantity_label`, `item.decrease` "Decrease quantity", `item.increase` "Increase quantity", `item.add`, `common.back` ("Back to menu") | Price updates: plain text `--font-numeric` |
| P2-2 | Option unavailable | Option row **can't be chosen** + tag `unavailable` | Blocked, `--color-item-unavailable-*` | `item.unavailable`; accessible name `item.option_unavailable_name` "{option}, unavailable" | Updates live |
| P2-3 | Chosen option became unavailable | Option chooser + inline **Info** banner next to the group | Ban-info | `item.option_moved` | Polite; focus doesn't move |
| P2-4 | No option in a group | Primary blocked + blocked reason | Blocked | `item.group_none` | patterns.md §15 |
| P2-5 | Quantity limits | Stepper at min / max: button `aria-disabled` + blocked reason | Blocked | `blocked.qty_max`, `blocked.qty_min`, `blocked.qty_min_edit` | Value announced "Quantity {quantity}" |
| P2-6 | Edit | As P2-1; primary "Update item" | Btn-P | `item.update`, `common.back` ("Back to cart") | Back returns to P3 unchanged |
| P2-7 | Menu item became unavailable while open | Inline **Warning** banner + tag `unavailable`; primary blocked; secondary as link "Back to menu" / "Back to cart" | Ban-warning, Blocked, Btn-S | `item.unavailable`, `item.now_unavailable`, `common.back_to_menu` | Polite announcement |
| P2-8 | Default (swap) | As P2-1 but quantity as text; options above price **can't be chosen** with reason; difference line; primary "Swap for {menu item}" | Blocked, Btn-P | `swap.heading_mode`, `swap.quantity`, `swap.difference`, `blocked.swap_option_price`, `action.swap_for`, `common.back` ("Back to swaps") | Stepper not used. The item's time-left line may stay visible (countdown, customer per item) |
| P2-9 | Swap in progress | Primary loading, label "Swapping…" | Btn-P, `--spinner-size` | `swap.in_progress` | On success swap mode closes back to P6, which shows P6-14 with focus on the confirmation banner (focused; flow 2026-12-07e; 0.6.5) |
| P2-10 | Window ended / already refunded | Sub-page closes to P6 (P6-17 / P6-18) | — | (P6-17 / P6-18) | Focus to the P6 banner |
| P2-11 | Offline | Offline banner + primary blocked + reason | Ban-neutral, Blocked | `conn.offline`, `blocked.swap_offline`, `common.back` ("Back to swaps") | Back goes to P6-S (P6-S5 while still offline), flow 2026-12-04d |
| P2-12 | Order canceled meanwhile | Closes to P6-26 | Ban-error | `conflict.system_cancelled` | |
| P2-13 | Swap refused as not valid, server error or order not found (flow 2026-12-07c) | **No look of its own.** On `failed`, P2-9 stays exactly as it is (primary loading, "Swapping…") while the order is fetched again. Then swap mode closes **back to P6, not to the picker**, which shows P6-27 (`invalid`), P6-28 (`failed`; (a) swapped after all is P6-14) or P6-29 (`not_found`) | Btn-P (loading), then as those rows | (P6-27 / P6-28 / P6-29) | Focus to the message on P6 (the focused banner, or the P6-29 `<h1>`), not back to "Swap for {menu item}". Page title becomes `title.order`. To try another swap the customer uses "Choose a swap" again |

### P3 Your cart

| ID | State | Component and variant | Tokens | Copy slots | Notes |
| --- | --- | --- | --- | --- | --- |
| P3-1 | Has items | Item rows with actions area (quiet "Change" as link, quiet "Remove" button); total; primary `<button>` "Choose pickup time" | Row, Btn-Q, Btn-P | `basket.heading`, `basket.change` ("Change {menu item}"), `basket.remove` ("Remove {menu item}"), `detail.total`, `basket.continue`, `common.back` ("Back to menu") | No stepper in the cart (quantity changes via "Change"). Every "Change" link needs a real `href` (to P2 edit mode) |
| P3-2 | Item removed | Row removed; polite live region | — | `basket.removed` | Focus to the next row's "Change" or the heading |
| P3-3 | Empty | Empty state; secondary as link "Back to menu" | `--space-7` | `basket.empty_title`, `basket.empty_body`, `common.back_to_menu` | No "Choose pickup time" |
| P3-4 | Item unavailable | Item row `unavailable` (tag + option line); primary blocked + reason | `--color-item-unavailable-*`, Blocked | `item.unavailable`, `basket.option_unavailable`, `blocked.basket_unavailable` | Polite |
| P3-5 | Available again | Item row normal; primary usable | Row | — | |
| P3-6 | Back after payment failed | As P3-1 | — | — | Pickup time kept |
| P3-7 | Connection dropped, not charged | **Warning** banner at top + P3-1 | Ban-warning | `checkout.connection_dropped` | Focus to banner (focused: no `role`, `tabindex="-1"`; patterns.md §10; flow 2026-12-07d "Urgent (focus)", also when reached from P5-15) |
| P3-8 | Back, R1 closed | **Warning** banner + P0-1 Closed banner | Ban-warning, Ban-info | `refusal.r1_closed` | Focus to banner; urgent |
| P3-9 | Back, R2 paused | **Warning** banner + P0-2 Paused | Ban-warning | `refusal.r2_paused` | "Choose pickup time" still usable |
| P3-10 | Back, R3 unavailable | **Warning** banner + affected rows as P3-4 + blocked primary | Ban-warning, Blocked | `refusal.r3_item` / `refusal.r3_option`, `blocked.basket_unavailable` | Names the first affected; all affected tagged |
| P3-11 | Back, cart doesn't match the menu (flow 2026-12-07c) | Same parts as P3-10: page-level **Warning** banner (`triangle-exclamation-point`) at the top, **focused**; P3-1 cart as it was; every item the menu check fails gets item-state tag `unavailable` (the P3-4 option line "{option} isn't available right now." only for an option still on the menu and marked unavailable, not for one that's gone); primary "Choose pickup time" blocked + reason in the bottom bar. A row whose **menu item is gone** shows only quiet "Remove": "Change" is not rendered (not blocked: nothing to explain, as tablet T2-2) | Ban-warning, Row, `--color-item-unavailable-*`, Btn-Q, Btn-P, Blocked | `refusal.invalid` "Sorry, something in your cart doesn't match our menu anymore. You haven't been charged. Remove it or change it, then try again.", `item.unavailable`, `basket.option_unavailable` (option still on the menu only), `blocked.basket_unavailable` | Focused banner: no `role`, `tabindex="-1"`, focus ring; focus reads it; not sent to a live region (components.md §9 "Focused"). The banner never names an item; the tags do. "Change" opens P2 edit mode with the choices that still exist. Reason linked with `aria-describedby` (patterns.md §15) |
| P3-11a | Back, refused as not valid, cause not found (flow 2026-12-07c) | Page-level **Warning** banner at the top, **focused**; P3-1 cart as it was, **nothing marked**; primary "Choose pickup time" **usable**. **Empty cart:** the same banner above the P3-3 empty state, no bottom bar | Ban-warning, Row, Btn-Q, Btn-P (P3-3: `--space-7`, Btn-S) | `refusal.invalid_unknown` "Sorry, we couldn't place your order. You haven't been charged. Your cart is saved. Please try again. If it happens again, talk to us at the counter." | Focused banner, as P3-11. The next "Pay and place order" uses a new key (Build) |
| P3-12 | Waiting for the menu (flow 2026-12-09a): cart opened with saved lines, no first snapshot yet | **Existing parts only (rung 1).** Page heading "Your cart" stays visible; **loading indicator, block** as P1-1 (shown only after `--loading-show-delay`); **no item rows, no prices, no total** (the saved lines hold no names or prices) and never the P3-3 empty state; primary `<button>` "Choose pickup time" in the bottom bar **blocked** (`aria-disabled="true"`, stays focusable) with its reason under it. Back action as P3-1 | `--spinner-size`, `--color-text-muted`, `--type-heading-size` (heading as P3-1), Btn-P, Blocked | `basket.heading`, `basket.loading` "Loading your cart…", `basket.continue`, `blocked.basket_loading` "You can choose a pickup time once your cart has loaded.", `common.back` ("Back to menu") | **Announcement: none** (components.md §9, "Silent"; the loading block is not a live region and `basket.loading` isn't announced, flow §5.4.2). **Focus:** starts on the "Your cart" heading (`tabindex="-1"`) and **does not move** through loading, a failure message or the menu arriving. Reason linked with `aria-describedby` (patterns.md §15); it goes when the menu arrives. The first snapshot shows P3-1 (or P3-4) under the heading with no announcement and no focus move |
| P3-12a | Menu never arrives, offline (flow 2026-12-09a) | As P3-12, with the loading block **replaced** (not stacked) by the **Offline** banner (`cloud-off`) in the content area as **P1-7**: no "Last updated"; **no P0-4 banner**; secondary "Try again" inside the banner's message column (components.md §9 actions rules, 0.6.10, 0.6.11). Still no lines, prices or total; "Choose pickup time" stays blocked with the same reason | Ban-neutral, Btn-S, Blocked | `basket.first_load_offline` "Can't load your cart. You're offline.", `common.try_again`, `blocked.basket_loading` | **Announcement: polite live** (`role="status"`, never focused; components.md §9 "How a banner is announced"), **once**, when it replaces the loading message. A retry that fails again keeps the message and isn't announced again. While a retry runs, P0-5 "Reconnecting…" may show. **Focus stays on the "Your cart" heading.** Retries automatically as well as on "Try again" |
| P3-12b | Menu never arrives, server error or timeout (flow 2026-12-09a) | Same layout as P3-12a, with the Offline banner as **P1-8** (server unreachable) and this message; secondary "Try again"; "Choose pickup time" blocked | Ban-neutral, Btn-S, Blocked | `basket.first_load_server` "Can't load your cart right now. We'll keep trying.", `common.try_again`, `blocked.basket_loading` | **Announcement: polite live** (`role="status"`), once, and focus stays on the heading, exactly as P3-12a. Chosen over P3-12a the same way P1-8 is chosen over P1-7 (the phone has a connection but the server errors or times out). The checkout wording ("We can't take orders right now…") is not used here |

### P4 Pickup time

| ID | State | Component and variant | Tokens | Copy slots | Notes |
| --- | --- | --- | --- | --- | --- |
| P4-1 | Default | Option chooser single choice (ASAP selected / Later today); primary `<button type="submit">` "Continue" | `--color-selected-*`, Btn-P | `pickup.heading`, `detail.asap`, `detail.later_today`, `pickup.continue`, `common.back` ("Back to cart") | |
| P4-2 | Later today chosen | Dropdown (native select) | `--color-border-control`, `chevron-down` | `pickup.time_label`, "{time}" options ("7:30 AM", "12:45 PM": 12-hour `en-US`) | Native `<select>`, full width: each option is one line, so "12:45 PM" fits easily (8 characters; at 200% text about 150 px in a 288 px column at 320 px wide). Option text is the time unit exactly as formatted, U+202F kept. No column layout or second line inside an option |
| P4-3 | No time chosen | Option chooser error under the legend; focus to the select | `--color-error-*` | `pickup.choose` | |
| P4-4 | No later times left | "Later today" option **can't be chosen** + reason | Blocked (reason 4.81) | `blocked.pickup_none_left` | |
| P4-5 | Chosen time no longer valid | Field error on the select; time cleared | `--color-error-*` | `pickup.no_longer_valid` | |
| P4-6 | Back, R4 | **Warning** banner at top; time cleared | Ban-warning | `refusal.r4_pickup` | Focus to banner; urgent |
| P4-7 | Closed | P0-1 Closed banner above; "ASAP" stays selected; "Later today" option **can't be chosen**, no times offered; "Continue" usable | Ban-info, Blocked | (P0-1); no separate reason string | The **P0-1 banner is the reason** (flow 2026-12-04c): give the banner an id and link the disabled "Later today" input to it with `aria-describedby`. Exception to "reason next to the control"; no other text |

### P5 Check and pay

| ID | State | Component and variant | Tokens | Copy slots | Notes |
| --- | --- | --- | --- | --- | --- |
| P5-1 | Ready to pay | Text input (first name + hint); flat cards for items summary, pickup and payment; the items and pickup cards each have a quiet as-link "Change"; primary "Pay and place order" | Text input tokens, card flat, Btn-Q, Btn-P | `pay.heading`, `pay.name_label`, `pay.name_hint`, `pay.test_payment`, `detail.total`, `checkout.pay_button`, `pay.change` (accessible names **"Change items"** and **"Change pickup time"**), `common.back` ("Back to pickup time") | `maxlength="20"`, `autocomplete="given-name"`. The two "Change" links take their names from `aria-label` (start with the visible "Change", WCAG 2.5.3), not only from `aria-describedby` |
| P5-2 | Name missing or too long | Text input **Error** / **At length limit** | `--color-error-*` | `pay.name_missing`, `pay.name_too_long` | Focus to field |
| P5-3 | Pickup time no longer valid | Error text by the pickup line; quiet as-link "Change pickup time" (visible text = accessible name) | `--color-error-text` | `pickup.no_longer_valid`, `pay.change_pickup` | |
| P5-4 | Paying | Primary loading, label "Paying…"; rest of form blocked, including both "Change" links (blocked links: no `href`, `role="link"`, `aria-disabled`, names kept); **no back action** | Btn-P | `pay.paying` | Announced |
| P5-5 | Payment succeeded | Navigate to P6-1 / P6-2 | — | (P6) | Focus to "Order {n}" heading |
| P5-6 | Checking payment | Loading indicator, block, whole content | `--spinner-size` | `checkout.checking` | No actions, no back action |
| P5-7 | Checking, offline | As P5-6 + Offline banner | Ban-neutral | `checkout.checking`, `conn.offline` | No back action |
| P5-8 | Closed | Primary blocked + reason; P0-1 | Blocked, Ban-info | `blocked.pay_closed` | |
| P5-9 | Ordering paused | Primary blocked + reason; P0-2 | Blocked, Ban-warning | `blocked.pay_paused` | |
| P5-10 | Offline before paying | Primary blocked + reason; P0-4 | Blocked, Ban-neutral | `blocked.pay_offline` | |
| P5-11 | Server unreachable | Primary blocked + reason; P0-6 | Blocked, Ban-neutral | `blocked.pay_server` | |
| P5-11a | Cart has unavailable item | Tag `unavailable` in summary; primary blocked + reason; quiet "Change" | Blocked, `--color-item-unavailable-*` | `item.unavailable`, `blocked.basket_unavailable` | |
| P5-12 | Payment failed | **Error** banner replacing progress; primary "Try again", secondary as link "Back to cart" | Ban-error, Btn-P, Btn-S | `checkout.failed`, `checkout.try_again`, `checkout.back_to_basket` | Focus to banner (focused: no `role`, `tabindex="-1"`; 0.6.2) |
| P5-13 | Refused before payment | Routes to P3-8 / P3-9 / P3-10 / P4-6; refused as `invalid` to P3-11 or P3-11a (flow 2026-12-07c) | Ban-warning | (as listed) | patterns.md §10 |
| P5-13a | G1 limit broken | Field errors only (text input error; quantity error under the summary item with "Change") | `--color-error-*` | `pay.name_missing`, `pay.name_too_long`, `blocked.qty_max`, `blocked.qty_min` | Focus to field at fault; no banner |
| P5-14 | Paid just before a change | P6 as normal | — | (P6) | |
| P5-15 | Request never arrived | Routes to P3-7 | Ban-warning | (P3-7) | |

### P6 Order page: status

All rows: order card `full` (money shown), order status `full`, `audience="customer"`. Slots: badge, description, pickup line, ready-by line, timestamps (components.md §8). **Ready-by line (slot 5) only in P6-1 to P6-5 and the flag rows while Received or Being made; empty in P6-6 to P6-10** (flow §4.7, 2026-12-04c). Slot 8 holds every timestamp, in time order.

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
| P6-5 | Back to Being made after undo | As P6-4; "Ready {time}" removed from slot 8; **slot 5 comes back** ("Ready around {time}" on ASAP, or the time-added line if a moved time is still in the future); Running late if it applies (P6-19) | OS | (P6-4), `detail.ready_around` / `line.time_added` | No alert |
| P6-6 | Ready (not yet confirmed) | Badge `ready`; pickup line stays; **slot 5 empty**; slot 8 "Placed {time}", "Ready {time}" | `--color-status-ready` | `status.ready`, `status.ready.desc`, `detail.ready_at` | No alert yet |
| P6-7 | Ready confirmed | As P6-6 (slot 5 empty) inside the order status state **"Ready alert (phone, ready confirmed)"** (components.md §8, States): success highlight around the order-status block, plus vibration (Build) and the urgent announcement. No extra banner | As defined in components.md §8: `--color-success-subtle`, `--color-success-strong`, `--border-width-accent`, `--duration-slow`; text 14.63, muted 5.83, edge 5.17, Ready badge fill on the success fill 5.17 | (P6-6 copy); push `push.ready` | Only on ready confirmed, never at B3; instant under reduced motion |
| P6-8 | Picked up within undo window | Straight to P6-10 | OS | (P6-10) | No Ready alert |
| P6-9 | Ready, pickup overdue | As P6-6 (slot 5 empty) + slot 7 **Info** notice (no flag tag) | Ban-info | `flag.pickup_overdue.customer` | Polite, once |
| P6-10 | Picked up | Badge `picked_up`; pickup line; **slot 5 empty**; slot 8 "Placed", "Ready", "Picked up {time}"; secondary as link "Back to menu" | `--color-status-picked-up` | `status.picked_up`, `status.picked_up.desc`, `detail.picked_up_at`, `common.back_to_menu` | |

### P6 Order page: flags, lines, items and choices

| ID | State | Component and variant | Tokens | Copy slots | Notes |
| --- | --- | --- | --- | --- | --- |
| P6-11 | Swap or refund needed | Slot 6 flag tag `swap_or_refund_needed` (once); slot 7 one **Warning** notice per Unavailable item with countdown (customer per item) and secondary "Choose a swap" (as link to P6-S), "Refund this item" (button); item row tag `unavailable`. When "Choose a swap" is blocked (offline, or while "Refund this item" runs, P6-15) it loses its `href` (components.md §1 "A blocked link") | OS, Ban-warning, Btn-S, `--color-item-unavailable-*` | `flag.swap_or_refund_needed`, `notice.item_unavailable`, `notice.time_left`, `item.unavailable`, `action.choose_swap` ("Choose a swap for {item}"), `action.refund_item` ("Refund this item, {item}"; 0.3.1, WCAG 2.5.3) | Urgent announcement per item; countdown not announced per minute. "Cancel order" stays if Received |
| P6-11a | 1 minute left | Notice adds the 1-minute warning line (`timer`) | `--color-warning-text`, `--color-warning-strong`, `--countdown-warning-threshold-choice` | `countdown.one_minute` | Urgent, once per window |
| P6-11b | Order-level summary | Order status `compact`: flag tag + countdown summary (P7 only) | OS | `flag.swap_or_refund_needed`, `countdown.summary` | Not shown on P6 itself |
| P6-12 | Swapped item unavailable again | As P6-11 for swapped-in item; item row keeps "Swapped from {old item}" | OS, Row | `item.swapped_from` + P6-11 | |
| P6-12a | Menu item available again | No change | — | — | |
| P6-S1 | Swap picker list | Sub-page: back action, heading, hint, countdown line, navigation rows (name, price) | Row, `--font-numeric` | `swap.picker_heading`, `swap.picker_hint`, `notice.time_left`, `common.back` ("Back to Order {n}") | Not an option chooser: rows open P2-8 |
| P6-S2 | No swaps available | Empty state + secondary "Refund this item" | Btn-S | `swap.none`, `action.refund_item` ("Refund this item, {item}") | "Refund this item" closes the picker **at once** (no loading state in the picker) and P6 shows **P6-15**, with focus on that item's "Refunding…" button (flow 2026-12-07e; 0.6.5). Back: P6 |
| P6-S3 | Loading | Loading indicator, block | `--spinner-size` | `swap.loading` | |
| P6-S4 | Window ended / canceled while open | Closes to P6 (P6-17, P6-18 or P6-26) | — | (as listed) | Focus to the P6 banner |
| P6-S5 | Offline (new in 0.3.1, flow 2026-12-04d) | **Offline** banner, page-level, sticky, as P6-N1. Heading, hint and time-left line stay. **List as last loaded**, every row a navigation row that **can't be used** (components.md §6: no `href`, `role="link"`, `aria-disabled="true"`, `tabindex="0"`; unavailable look without the tag: name and price `--color-text-muted`, no chevron). **One reason** directly above the rows, linked from every row with `aria-describedby` (patterns.md §15 "A blocked list"). **If P6-S2 was showing:** "Refund this item" (secondary) `aria-disabled` with its own reason under it. **If the list hadn't loaded (P6-S3):** the offline banner and the swap reason replace "Loading swaps…". **Time left:** keeps counting locally, with the offline note under it; at the local end the time's-up line replaces it. Back action stays usable | Ban-neutral, Blocked, Row, Btn-S, `--type-caption-size` (offline note) | `conn.offline`, `blocked.swap_offline` "You can choose a swap once you're back online.", `blocked.refund_offline` "You can refund once you're back online." (P6-S2 case only), `notice.time_left`, `countdown.offline`, `countdown.offline_ended`, `common.back` ("Back to Order {n}") | Existing parts only (offline banner, blocked-controls pattern; reuse ladder rung 1 and 3). Focus doesn't move; the banner is announced politely (`role="status"`). Back goes to P6 (P6-N1). **Back online:** reasons go, rows get `href` and chevron back in place, the list refreshes to P6-S1 or P6-S2; P6-S4 if the window ended or the order was canceled meanwhile (P6-S4 keeps its own focus rule). **Focus back online** (flow 2026-12-04e, §6 Accessibility, focus rules, "Swap picker back online (P6-S5)"): focus stays on the focused control if it still exists after the refresh, menu-item rows matched by **identity (menu item ID), not position**; otherwise focus moves to the "Choose a swap for {item}" heading (`tabindex="-1"`), with **no extra announcement** (patterns.md §15 "A blocked list") |
| P6-13 | Swap in progress | As P2-9 | Btn-P | `swap.in_progress` | |
| P6-14 | Swapped (success) | Item row `swapped` + "Swapped from"; page-level **Success** banner, **dismissible**: quiet button visible "Close" (optional `x`), accessible name "Close message", at least `--target-min` | `--color-item-swapped-*`, Ban-success | `swap.success`, `item.swapped`, `item.swapped_from`, `payment.partly_refunded`, `detail.total_refunded`, `common.close_message` | **Focused banner on every route** (flow 2026-12-07e §5.4.2 "Urgent (focus)", §6 item 6; 0.6.5): no `role`, no accessible name, `tabindex="-1"`, focus ring; `swap.success` sent to **no** live region. Every route removes the control that had focus (swap mode closes on success, P2-9 → P6-14; also when the result arrives after P6-28 (a) or after reconnecting, P6-N3): render it, then move focus to it once swap mode has closed. Stays until closed, replaced by another outcome, or the customer leaves P6. Focus after Close: the "Order {n}" heading |
| P6-15 | Refund in progress | Secondary "Refund this item" loading, label "Refunding…"; "Choose a swap" in the same notice `aria-disabled` with no written reason (patterns.md §15 exception) and no `href` | Btn-S | `refund.in_progress` | No confirmation. Focus stays on the "Refunding…" button when tapped on P6. **From the swap picker (P6-S2):** the picker closes at once and focus moves to **that item's** "Refunding…" button on P6, the same place as a tap on P6 (flow 2026-12-07e §6 item 6; 0.6.5). The button keeps focus while `aria-disabled` in its loading state (components.md §1). On success the notice and button go and P6-16 takes focus |
| P6-16 | Item refunded (customer) | Item row `item_refunded`; **Success** banner, **dismissible** (as P6-14) | `--color-item-refunded-*`, Ban-success | `refund.item_success`, `item.item_refunded`, `payment.partly_refunded`, `common.close_message` | **Focused banner on every route**, as P6-14 (flow 2026-12-07e; 0.6.5): `refund.item_success` sent to no live region. Reached from P6-15 (tapped on P6, or from the picker via P6-S2), when the item's notice and its "Refunding…" button go on success; also after P6-28 (a) or P6-N3. Focus after Close: the "Order {n}" heading |
| P6-17 | Item refunded (system) | Item row `item_refunded`; **Info** banner | Ban-info | `refund.window_ended` | Push `push.window_ended`. Mode chosen when it appears (flow §5.4.2, 2026-12-07d; 0.6.4): **focused** (`tabindex="-1"`, no `role`) when it closes the swap picker or swap mode (P6-S4, P2-10); otherwise **silent** banner (no `role`, no `tabindex`) with `refund.window_ended` sent to the **polite** live region |
| P6-18 | Choice crossed with window end | **Error** banner; item `item_refunded` | Ban-error | `refund.already` | Focus to banner (focused: no `role`, `tabindex="-1"`) however it's reached: straight from "Refund this item" (focus to the message, not back to the button) or when it closes a picker or swap mode (flow 2026-12-07d) |
| P6-19 | Running late | Slot 6 flag `running_late` with detail ("Running late. We're working on it."); time-added line removed. **ASAP:** slot 5 shows "Ready around {time}" with the **current** ready-by time (the moved time if Add 5 min was used), so still one ready-by line. **Scheduled:** slot 4 "Pickup at {time}" only, slot 5 empty | OS, `--color-flag-*` | `flag.running_late`, `detail.ready_around` | Polite. Design both ASAP cases (never moved, moved time passed) |
| P6-20 | Time-added line | Slot 5 shows `line.time_added`; ASAP: replaces "Ready around {time}"; scheduled: under "Pickup at {time}". No flag tag, no icon | OS (`--type-body-size`, `--color-text`) | `line.time_added` "Now ready around {time}." | Polite |
| P6-21 | Two flags at once | Slot 6 stacks `swap_or_refund_needed` then `running_late`; slot 5 may show the time-added line instead of Running late | OS, `--space-2` | (P6-11 + P6-19 / P6-20) | |

### P6 Order page: Canceled

All rows: badge `cancelled` (label "Canceled"), reason label (customer), reason description, pickup line (slot 4), **no ready-by line (slot 5 empty)**, slot 8 with every timestamp the order has ending "Canceled {time}", items, payment, secondary as link "Back to menu". Urgent announcement.

| ID | State | Component and variant | Tokens | Copy slots | Notes |
| --- | --- | --- | --- | --- | --- |
| P6-22 | Canceled by you | Order status reason `customer` | `--color-status-cancelled`, OS | `status.cancelled`, `reason.customer`, `reason.customer.desc`, `detail.cancelled_at`, `payment.refunded` | **Canceled during swap or refund (0.3.1, QA #4; same as tablet OC-44):** items keep their item states: an Unavailable item still shows the `unavailable` tag, plus "Swapped from {old item}" if it had one. The `swap_or_refund_needed` flag (slot 6) and every swap-or-refund notice (slot 7), with their countdowns and buttons, are dropped. Slot 5 empty |
| P6-23 | All items unavailable | Reason `all_items_unavailable`; **no** separate refund banner | OS | `reason.all_items_unavailable`, `reason.all_items_unavailable.desc` | {amount} = Total refunded |
| P6-24 | Not made before closing | Reason `not_made_before_closing` | OS | `reason.not_made_before_closing`, `.desc` | |
| P6-25 | Not picked up | Reason `not_picked_up`; payment "Paid" | OS | `reason.not_picked_up`, `reason.not_picked_up.desc` (ends "If you need help, talk to us at the counter.") | |
| P6-26 | Action lost to system cancellation | **Error** banner first (focus), then the Canceled view | Ban-error | `conflict.system_cancelled` | Focused banner. Then `a11y.cancelled` through the **polite** live region, sent only after focus has moved to the banner (flow §5.4 rule 5, 2026-12-07d; also from P6-C6, P2-12) |

### P6 Order page: change didn't go through (flow 2026-12-07c; rows added in 0.6.3)

A customer cancel, swap or refund refused as `invalid`, `failed` or `not_found`. Any open cancel dialog (P6-C9), swap picker or swap mode (P2-13) closes back to P6 first; the page title is `title.order`. P6-27 and P6-28 put their message where the other outcome messages go (page-level, above the order card, as P6-18 and P6-26), replacing any earlier outcome message, with the same lifetime; not dismissible (the flow gives no "Close"). Focus goes to the message, **not** back to the button that sent the request. All existing parts (rung 1).

| ID | State | Component and variant | Tokens | Copy slots | Notes |
| --- | --- | --- | --- | --- | --- |
| P6-27 | No longer fits (`invalid`) | Page-level **Error** banner (`circle-x`), **focused**; under it the order card `full` as the refusal carries it, with whatever it offers now (for example the P6-11 notice with "Choose a swap" and "Refund this item", "Cancel order" while Received) | Ban-error, then the order's usual tokens (OC, OS, Btn-S) | `action.not_applied` "Sorry, your change didn't go through. Here's your order as it is now." | Focused banner: no `role`, `tabindex="-1"`, focus ring; focus reads it; not sent to a live region (components.md §9 "Focused"). Other changes the refresh brings are shown without their own announcement unless they also arrived as their own live event |
| P6-28 | Server error (`failed`) | While the order is fetched again, the sending control stays in its loading state ("Canceling…" in P6-C2, "Swapping…" in P2-9, "Refunding…" in P6-15; no new look). Then: **(a)** made after all: that change's usual row (P6-22, P6-14, P6-16 or P6-23), **no** failure message; **(b)** same action still offered: page-level **Error** banner, **focused**, and that action's button back to normal (a tap sends a new request); **(c)** otherwise: as P6-27. Connection drops before the fetch: P6-N4 | Ban-error, Btn-S / Btn-D (loading, then default) | (b) `action.failed` "Sorry, something went wrong on our side and your change didn't go through. Please try again."; (c) `action.not_applied` | Focused banner as P6-27, for (b) and (c). No "Try again" button in the banner: the order's own button is the retry |
| P6-29 | Order not found (`not_found`) | The order card is replaced by the P6-0c layout: [empty state](../patterns/03-empty-state.md#3-empty-state), no status, the message as its **title, which is the page `<h1>`**, then secondary as link "Back to menu" | `--space-7`, `--type-title-size`, `--line-height-heading`, `--font-weight-semibold`, Btn-S; focus ring `--color-focus`, `--focus-ring-width`, `--focus-ring-offset` | `action.order_not_found` "Sorry, we can't find this order, so your change didn't go through. If you need help, talk to us at the counter." (in place of `order.not_found`), `common.back_to_menu` | **A heading, not a banner:** `<h1 tabindex="-1">` with the focus ring; focus moves to it and reads it; no `role`, not sent to a live region (components.md §9 "Focused", note on P6-29). Title stays `title.order`. The order leaves P7 (P7-7) |

### P6-C Cancel confirmation

| ID | State | Component and variant | Tokens | Copy slots | Notes |
| --- | --- | --- | --- | --- | --- |
| P6-C1 | Open | Dialog, destructive confirm; stacked full width | Dialog tokens, Btn-D, Btn-S | `cancel.confirm`, `action.cancel_order`, `action.keep_order` | Focus on "Keep order"; scrim tap doesn't close |
| P6-C2 | Canceling | Destructive loading "Canceling…"; "Keep order" blocked | Btn-D | `cancel.in_progress` | |
| P6-C3 | Success | Dialog closes; P6-22 | — | (P6-22) | |
| P6-C4 | Too late (barista started) | Dialog closes; **Error** banner on P6; status Being made | Ban-error | `cancel.too_late` | Focus to banner; urgent |
| P6-C5 | Too late (crossed) | As P6-C4 | Ban-error | `cancel.too_late` | |
| P6-C6 | System cancellation first | Closes; P6-26 | Ban-error | `conflict.system_cancelled` | |
| P6-C7 | Offline | Confirm blocked + reason; "Keep order" usable | Blocked | `conn.offline`, `blocked.cancel_offline` | |
| P6-C8 | Item unavailable while open | Dialog stays; P6-11 behind it (inert) | — | (P6-11) | Announced |
| P6-C9 | Refused as not valid, server error or order not found (flow 2026-12-07c) | On `failed`, P6-C2 stays exactly as it is (destructive loading "Canceling…", "Keep order" blocked) while the order is fetched again. Then the dialog closes and P6 shows P6-27 (`invalid`), P6-28 (`failed`; (a) canceled after all is P6-22; (b) "Cancel order" works again and reopens P6-C1) or P6-29 (`not_found`) | Btn-D (loading), then as those rows | (P6-27 / P6-28 / P6-29) | Focus to the message (the focused banner, or the P6-29 `<h1>`), **not** back to "Cancel order". Title stays `title.order` |

### P6 Payment block

Plain text in the order card money block (never a badge).

| ID | State | Component and variant | Tokens | Copy slots | Notes |
| --- | --- | --- | --- | --- | --- |
| P6-P1 | Paid | Order card money block | `--type-body-size`, `--font-numeric` | `payment.paid`, `detail.total` | |
| P6-P2 | Partly refunded | Money block | same | `payment.partly_refunded`, `detail.total`, `detail.total_refunded` | |
| P6-P3 | Refunded | Money block | same | `payment.refunded`, totals | |
| P6-P4 | Refund in progress | Money block | same | `payment.refund_in_progress`, `detail.total`, `detail.total_refunded` | "Total refunded {amount}" **is shown**, with the amount as it will be once confirmed (includes the refund in progress); S7 changes only the label (components.md §7 anatomy 5; same as tablet OC-32; 0.3.1, QA #3) |
| P6-P5 | Refund confirmed | Text updates in place | — | (P6-P2 / P6-P3) | Polite |

### P6 Connection and notifications

| ID | State | Component and variant | Tokens | Copy slots | Notes |
| --- | --- | --- | --- | --- | --- |
| P6-N1 | Offline | **Offline** banner, sticky; order actions blocked with one reason | Ban-neutral, Blocked | `conn.offline`, `blocked.order_offline` (names only allowed actions) | |
| P6-N1a | Offline with countdown | Each notice: countdown continues locally + offline note; at local end, time's-up line replaces time left and warning | Ban-warning, `--type-caption-size` | `notice.time_left`, `countdown.offline`, `countdown.offline_ended` | Never claims a refund |
| P6-N2 | Reconnecting | Offline banner updated in place | Ban-neutral | `conn.reconnecting` | |
| P6-N3 | Back online | Banner goes; content refreshed | — | — | Changes announced once |
| P6-N4 | Action result unknown | Button stays loading until reconnect; then **Info** banner then Canceled view, or unchanged state | Ban-info | `conn.cancelled_while_offline` | Focus to the banner (flow §5.4.2 "Urgent (focus)"): focused, no `role`, `tabindex="-1"` (0.6.2) |
| P6-N5 | Notifications offer | Card, flat: text + secondary "Turn on notifications" + quiet "Not now" | Card, Btn-S, Btn-Q | `notify.offer`, `notify.turn_on`, `notify.not_now` | Below the order status |
| P6-N6 | Notifications on | Same card: text + secondary "Turn off notifications" | Card, Btn-S | `notify.on`, `notify.turn_off` | Polite |
| P6-N7 | Notifications off | Same card: text + secondary "Turn on notifications" | Card, Btn-S | `notify.off`, `notify.turn_on` | |
| P6-N8 | Blocked or unsupported | Same card, text only | Card | `notify.unsupported` | No button |
| P6-N9 | Saved on this phone | **Info** banner, dismissible (quiet "Close", accessible name "Close message") | Ban-info | `order.saved_here`, `common.close_message` | Once. **Not announced** (flow 2026-12-07e §5.4.2 "Not announced", §6 items 4 and 6; 0.6.5): part of the order page's first load after placing, so **no `role`**, no `aria-live`, **no `tabindex`**, never focused, nothing sent to a live region; read in page order (components.md §9 "First-load banners that aren't announced"). After payment focus starts on the "Order {n}" heading. After "Close", focus moves to the "Order {n}" heading. At 200% text "Close" wraps under the message at the inline start and never widens the page (components.md §9 "Banner layout and large text", 0.6.7) |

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

None pending. UI proposed none for the phone. Everything above uses parts accepted in 0.2.0 or 0.3.0 (README, "Reuse-ladder decisions"). P6-S5 (0.3.1) adds no part: it combines the offline banner, the navigation row with the shared "can't be used" rule and "A blocked link", and the blocked-controls pattern. The 2026-12-07c rows (0.6.3) add no part either: the Warning banner (P3-8 to P3-10), the Error banner (P6-18, P6-26) and the P6-0c empty state, each used as it is (rung 1).

## Questions

None open. PQ1 (in-page Ready alert visual) is closed: the flow (2026-12-04c) still gives no alert copy, so the success highlight without new text (P6-7) stands.
