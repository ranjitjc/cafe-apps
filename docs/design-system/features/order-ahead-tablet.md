# Component spec: order-ahead-tablet

**Design system:** 0.6.1 (2026-12-07). **Source flow:** `docs/ux/order-ahead-tablet/flow.md` at Phase 5 revision **2026-12-07b** (change log §10; 07b is US English and 12-hour times), plus revision **2026-12-07c** §2.15 (inline order messages: clearing and focus), contract **revision 5** (US English wording and the §3 `{time}` rule, on top of revision 4 and its clarifications); state inventory section 3, copy deck section 4.
**Changed in 0.5.0 (US English, contract revision 5):** copy quotes follow the 2026-12-07b copy deck word for word ("Canceled", "Canceled by customer", "Canceled {time}", "It's now Canceled."); prose says "canceled", "color"; the changes summary reads "1 order to check" / "{count} orders to check" (flow 2026-12-05a); every `{time}`, including the T1 clock, is 12-hour `en-US` and its "AM"/"PM" never wraps away from the time (components.md §8, "Times on one line"; fit checked for the lines below in "Times"). Copy keys keep their names (`status.cancelled`, `ts.cancelled`, `a11y.cancelled`, `reason.customer.barista`), as do the status key `cancelled` and the token `--color-status-cancelled`.
**Changed in 0.6.0 (Build gaps; every rule matches the approved previews, so no preview change):** one tablet page header for T1, T2, T4, T5 with a leading slot ("Close" / "Back to orders") before the `<h1>`, the clock after the heading, on a `--color-surface` sticky bar (patterns.md §1, "Tablet page header"); T2 detail layout in two columns with item rows' price and "Mark unavailable" on one row (components.md §7, "Detail layout"); T4 summary cards with display-size "Order {n}" and a trailing chevron (components.md §7, "Summary variant look"); "Next start by" beside "Later today ({count})" (patterns.md §16); the card's blocked reason stays beside the buttons (components.md §7, "Actions area layout"); order sounds A and B (patterns.md §12.1).
**Changed in 0.6.1 (tablet flow 2026-12-07c §2.15):** inline order messages are one per order, shown on the card and in T2, clear on the next successful action on that order (card or T2) or when no longer true, and never take focus (patterns.md §18, "Inline order messages"). **T3-6** is now that inline message in T2, above the actions, with focus back on the item's "Mark unavailable" (or the fallback), no longer a page-level banner that takes focus.
**For:** UI, to design every screen and state. This says which parts to use and how; it does not lay out screens. Copy is quoted exactly from the flow's copy deck (keys in `code`).
**Device:** `data-device="tablet"` on `<html>` (56 px targets, 60 px controls, 16 px minimum type).

**Row references.** Rows use the flow's state IDs (T0-1 to T6-5, T1-9, OC-1 to OC-48; 95 IDs; OC-48 added in 0.5.0 from flow 2026-12-05a). OC rows apply to both the order card on the board (T1a) and order detail (T2).

**Changed in 0.3.0:** rows by ID; PA-1 open link; T1-9 empty group (heading only); T1-6 `blocked.refreshing`; T1c-1 collapsed on load; refusals clear on the next action; OC-25 moved-time rule; OC-38 two lines; T4-1 `finished.empty`; every timestamp in order-status slot 8 on the board card, money T2-only; ready-by line only while Received or Being made; T6-4 toast message only; accessible names "{label}, {target}"; OC-26 other actions blocked without a written reason; T3-5 and T6-5 both buttons retry.
**Changed in 0.3.1 (QA Checkpoint 4):** "Add 5 min, Order {n}" accessible name (QA #9 / #1); OC-32 shows "Total refunded {amount}" while Refund in progress (QA #3); badges, tags and flags wrap at large text; sticky parts reserve scroll padding.

## Rules for every tablet screen

- **Order cards:** order card `full` with order status `full`, `audience="barista"`; money hidden on the board (T1a), shown in T2. One primary per card (the next action); "Got it", "Add 5 min" secondary; "Undo" quiet with the seconds countdown, on the side opposite the primary (components.md §7, patterns.md §7).
- **Open link (PA-1, accepted):** on every board card (Received, Being made, Ready, Later today) the "Order {n}" heading text is an `<a href>` to T2: `--color-text`, always underlined (`--border-width-control`, offset `--space-1`), at least `--target-min`, standard focus ring; hover `--color-action-primary`. Accessible name "Order {n}". Not in T2, not on summary cards (components.md §7, "Open link").
- **Order status slots (same as the phone):** 1 badge, 2 reason (Canceled), 3 description (empty for barista), 4 pickup line (always), 5 ready-by line, 6 flags, 7 notices (empty for barista), 8 timestamps. Then, outside the component: start-by line (scheduled, Received), items, money (T2 only), actions.
  - **Slot 5 only while Received or Being made.** Empty on Ready, Picked up and Canceled cards, including Canceled cards waiting for "Got it", and in T4. Comes back after Undo of Mark ready (OC-13).
  - **Slot 8 holds every timestamp the order has, in time order:** "Placed {time}", "Started {time}", "Ready {time}", "Picked up {time}", "Canceled {time}", as the last part of the order status (after flags). Nothing else on the card shows a timestamp; never after the items.
- **Times (0.5.0, contract §3 revision 5; tablet flow §5 item 11).** Every `{time}` and the T1 clock are 12-hour `en-US` ("7:30 AM", "12:45 PM"; up to 8 characters) and follow components.md §8, "Times on one line": the time and its "AM"/"PM" are one unit that never breaks; the line around it wraps between words. Fit at the narrowest card (`--layout-order-card-min-width` less two `--space-card-padding`, 240 px of text at `--type-body-size` 18 px), with the longest time "12:45 PM":
  - "Ready around 12:45 PM" and "Start by 12:45 PM": one line at 100% text.
  - "Now ready around 12:45 PM.": about the full 240 px, so it may wrap at the narrowest card; it breaks only before "12:45 PM." and never between "12:45" and "PM." (the period stays with "PM"). Allowed: nothing is cut off; no `nowrap` on the line.
  - Timestamps (slot 8, `--type-caption-size` 16 px): each "Placed 12:45 PM" is one item in the wrapping row (gap `--space-3`); the row breaks between timestamps, not inside one. Up to five (with "Started" and "Canceled") take two or three lines on a narrow card.
  - Later today summary "Next start by 12:45 PM" (patterns.md §16): one line at 100% text; wraps before the time if needed.
  - T1 clock: directly after the heading, followed by the header's flexible space, which absorbs its width change so header targets never move (patterns.md §1, "Times" and "Tablet page header"; 0.6.0 wording).
  - At 200% text each unit is still far narrower than the card (about 170 px at 36 px body; about 230 px for the clock at 48 px; estimates for system fonts with tabular figures, UI checks them in the previews), so wrapping between words is always enough.
- **Accessible names of repeated buttons** ("{visible label}, {target}"): "Start making, Order {n}", "Mark ready, Order {n}", "Mark picked up, Order {n}", "Got it, Order {n}", "Add 5 min, Order {n}" (0.3.1: the name starts with the whole visible label, WCAG 2.5.3), "Undo, Order {n}, {s} seconds left"; item row and Menu screen "Mark unavailable, {menu item}" / "Mark unavailable, {option}"; "Make available, {menu item}" / "Make available, {option}" (on T5 rows and in the T1f-4 toast). Dialog confirms in T3 and T6 keep the plain "Mark unavailable".
- **Attention:** "Just in" and "Time to start" = attention **new** (clear on first touch, including opening via the open link); "Check this order" = attention **change** (until "Got it") (patterns.md §12).
- **Any action in progress:** the button's loading state, label kept, screen-reader text "Updating…" (`busy`). The card's other actions are `aria-disabled` at once with **no written reason**, and take the "can't be used" look only after `--loading-show-delay` (components.md §7 "Action pending").
- **Blocked actions:** patterns.md §15, one reason per card action area, beside the controls.
- **Message strip (T1f):** toasts for confirmations, error banners for refusals and failures; refusals and failures never clear on a timer (patterns.md §18).
- **Inline order messages (0.6.1, tablet flow §2.15 2026-12-07c):** one per order, on its card and in T2 above the actions. Clears when the barista's next action on that order (card or T2) succeeds, when the order changes so the message is no longer true, or on reload; not on opening T2, actions on another order, blocked taps or a timer. Focus never moves to it: it stays on the tapped control, else the order's main action, else the "Order {n}" link (T1) or T2 `<h1>`. Only the page-level message (OC-31) takes focus (`tabindex="-1"`). Full rule: patterns.md §18, "Inline order messages".
- **Announcements** through the polite live region with the flow §4.3 wording; never per countdown tick.
- **Large text (0.3.1, WCAG 1.4.4):** status badges, flag tags, item-state tags and cue tags ("Just in", "Time to start", "Check this order") wrap inside their box, no `white-space: nowrap`, icon at the start aligned to the first line; on a card, a tag that doesn't fit drops to the next line rather than pushing the order number or an action out (components.md §8, "Badges, tags and flags wrap").
- **Sticky parts and focus (0.3.1, WCAG 2.4.11):** the sticky T1 header, the page-level banner strip (offline, sound off) and any showing toast reserve matching `scroll-padding-top` / `scroll-padding-bottom` (plus the focus ring) on the board's scroll container, measured by Build at runtime (patterns.md §1, "Sticky parts and focus").

Token shorthand: **Btn-P / Btn-S / Btn-Q** = button tokens (components.md §1); **Ban-{tone}** = banner tone tokens; **OS** = order-status tokens (components.md §8); **OC** = order-card tokens incl. attention (components.md §7); **Row** = list-row tokens; **Blocked** = `--color-surface-disabled`, `--color-text-disabled`, reason in `--color-text-muted` `--type-body-size`; **Toast** = toast tokens.

## Screens and components

| ID | Screen or component | Component and variant | Notes |
| --- | --- | --- | --- |
| T0 | Start screen | Pattern "Start screen" (patterns.md §17): `<h1>`, body, primary button | Rung 3 |
| T1 | Order list | Tablet page layout and header (patterns.md §1, "Tablet page header"); sticky header on the surface bar with `<h1>` "Orders", the clock right after it (`--type-title-size`, `--font-numeric`), a flexible space, then the changes summary, secondary as-link "Finished today" and "Menu" / "Menu ({count} unavailable)"; Later today (collapsible group); one section per status group with `<h2>` and a `<ul>` of order cards | Received, Being made, Ready visible together |
| T1a | Order card | Order card `full` (money hidden), order status `full` barista, cue tag, open link | |
| T1b | Changes summary | Button secondary with `eye` icon, in the header; `<button type="button">` (components.md §1 exception) | Rung 2 |
| T1c | Later today group | Pattern "Collapsible group" (patterns.md §16) | Rung 3 |
| T1d | Connection banner | Banner Offline / Info, page-level, sticky | |
| T1f | Message strip | Toast or Banner (error) per patterns.md §18 | Not a component |
| T2 | Order detail | Full screen; tablet page header with secondary as-link "Close" in the leading slot, then `<h1>` "Order {n}, {first name}" (`detail.heading`); order card `full` (money shown) in the **detail layout** (two columns, no heading inside the card, `<article>` labeled by the page `<h1>`; components.md §7); item rows with actions placement `trailing` (price and quiet "Mark unavailable" on the item's row) | Not a dialog |
| T3 | Mark unavailable from an order | Dialog, confirm (primary), with option chooser single choice | |
| T4 | Finished today | Full screen; tablet page header with secondary as-link "Back to orders" in the leading slot, then `<h1>`; order cards `summary` (links to read-only T2; display-size "Order {n}", trailing `chevron-right`) | |
| T5 | Menu screen | Full screen; tablet page header with secondary as-link "Back to orders" in the leading slot, then `<h1>`; menu entry rows (menu items, nested option rows; shared options appear under every item that offers them) | Rung 4 |
| T6 | Mark unavailable from the Menu screen | Dialog, confirm (primary) | |

## 3.1 App-level, list, connection and menu states

| ID | State | Component and variant | Tokens | Copy slots | Notes on correct use |
| --- | --- | --- | --- | --- | --- |
| T0-1 | Ready to open | Start screen pattern: `<h1>`, body, primary "Show orders" | `--type-heading-size`, `--type-body-size`, Btn-P | `start.heading` "Orders", `start.body`, `start.button` | Focus on the button; only control on screen |
| T1-1 | Loading, first load | Loading indicator, block | `--spinner-size`, `--color-text-muted` | `list.loading` | No actions; shown only after `--loading-show-delay` |
| T1-2 | Error, first load offline | Banner **Offline** in the content area, no "Last updated", inline loading indicator | Ban-neutral; on `--color-bg-page` add the decorative `--border-width` `--color-border-subtle` edges (components.md §9) | `conn.first_load_offline`, `list.first_load_offline.body` | `role="status"`; retries automatically; no button. Width from layout tokens, not a raw value |
| T1-3 | Empty | Empty state; header links stay | `--type-title-size`, `--color-text-muted`, `--space-7` | `list.empty.title`, `list.empty.body` | |
| T1-4 | Empty now, Later today has orders | Later today group (collapsed on load) + empty state | as above | `list.empty_later.title`, `list.empty_later.body` | Later today stays usable (open, Start making early) |
| T1-5 | Populated | Group sections with order cards; Later today collapsible | OC, `--layout-grid-gap`, `--layout-order-card-min-width` | `status.received`, `status.being_made`, `status.ready`, `group.later_today`, `list.later_today.count` | Status always text on each card; nothing moves under a finger |
| T1-6 | Refreshing after reconnect | Cards kept. The offline banner **drops** its "Tablet offline. Last updated {time}. Orders may be out of date." line and shows "Reconnecting…" with its inline loading indicator; the paused line, if shown, stays until the fetch finishes. Every order and menu action and "Got it" stay blocked, with the reason **replaced in place** by `blocked.refreshing` | Ban-neutral, Blocked | `conn.reconnecting`, `conn.paused` (if shown), `blocked.refreshing` "Can't be used until the tablet is back online." | Same on T2 and T5. No spinner over content. Then T1d-4 or T1d-5 (patterns.md §9) |
| T1-7 | Ordering hours end or start | No change | — | — | Nothing extra |
| T1-8 | Sound blocked | Banner **Sound off** (`volume-x`), page-level, sticky, with secondary "Turn on sounds" | Ban-warning, Btn-S | `sound.off`, `sound.turn_on` | Stays until sound works |
| T1-9 | Populated, one or two groups empty | The empty group keeps its `<h2>` heading in place with **nothing under it**: no title, no text, no placeholder | — | the group heading only | Not the empty-state pattern (patterns.md §3, 0.3.0). Nothing announced |
| T1b-1 | Hidden | Not rendered; other header controls keep their places | — | — | |
| T1b-2 | Shown | Button secondary, `eye` icon, header | Btn-S, `--icon-size` | `changes.one` / `changes.many` | Counts collapsed Later today too; tap opens the next marked order |
| T1c-1 | Collapsed with orders | Collapsible group, collapsed: quiet button with `chevron-right` and label at `--type-title-size`, + summary line + "Check this order" cue tag if a change is waiting | Btn-Q, `--type-body-size`, OC cue tag | `list.later_today.count`, `list.later_today.next`, `cue.change` (when applicable) | Summary line and cue tag beside the heading in one wrapping row (patterns.md §16, 0.6.0). **Collapsed when the app loads**, then kept for the session. `aria-expanded="false"`, list `hidden` |
| T1c-2 | Expanded | Collapsible group, expanded (`chevron-down`), order cards by pickup time | OC | `order.pickup.scheduled`, `order.start_by` | Kept expanded until collapsed or reload. Start-by line in the card (components.md §7, anatomy 3) |
| T1c-3 | Empty | Group not rendered | — | — | |
| T1d-1 | Offline | Banner **Offline**, page-level, sticky; all actions blocked with reason | Ban-neutral, Blocked | `conn.offline`, `blocked.offline` | |
| T1d-2 | Reconnecting | Same banner: offline line stays, "Reconnecting…" line added with inline loading indicator | Ban-neutral, `--spinner-size` | `conn.offline`, `conn.reconnecting` | Updated in place; reason stays `blocked.offline` while there is no connection |
| T1d-3 | Offline, ordering paused | Extra line inside the Offline banner | Ban-neutral | `conn.paused` | Not a second banner |
| T1d-4 | Back online after a pause | Banner **Info**, replaces Offline, clears after `--banner-auto-clear-duration` | Ban-info | `conn.back_online_resumed` | Offline-time changes get their cues |
| T1d-5 | Back online, no pause | Banner **Info**, auto-clears | Ban-info | `conn.back_online` | |
| T1f-1 | Conflict refused | Banner **Error**, inline in the card (page-level if the card left the board) | Ban-error | `refusal.barista` | `role="alert"`. Inline: an inline order message (rules above; focus stays put). Page-level: clears on the next action anywhere; focus to it |
| T1f-2 | Duplicate refused | Nothing | — | — | Refused quietly |
| T1f-3 | Action failed | Banner **Error** inline in the card, secondary "Try again" | Ban-error, Btn-S | `action.failed`, `action.try_again` | Card shows last known state; an inline order message (rules above): clears on retry success or the next successful action on that order. After a successful "Try again", focus goes to the order's main action (the button is gone) |
| T4-1 | Empty | Empty state (title only); as-link "Back to orders" in the header | `--type-title-size` | `finished.empty` "No finished orders yet today.", `nav.back` | |
| T4-2 | Populated | Order cards `summary` (order status `compact` barista: badge + reason label; then the finishing timestamp), most recent first, each card one link | OC, OS | `screen.finished_today`, status labels, reason labels, `ts.picked_up`, `ts.cancelled` | No ready-by line. Read-only T2 on open |
| T5-1 | Loading | Loading indicator, block | `--spinner-size` | `menu.loading` | "Back to orders" visible |
| T5-2 | Load error | Banner **Error** in content, secondary "Try again" | Ban-error, Btn-S | `menu.load_failed`, `action.try_again` | **`role="status"`** (a load failure is not an action result, components.md §9). Width from layout tokens |
| T5-3 | All available | Menu entry rows, each with secondary "Mark unavailable"; body text | Row, Btn-S | `screen.menu`, `menu.body`, `action.mark_unavailable` ("Mark unavailable, {menu item}" / "Mark unavailable, {option}") | Options nested, indented `--space-5`; a shared option (e.g. "Oat milk") appears under every item offering it |
| T5-4 | Some unavailable | Affected rows: tag `unavailable` + secondary "Make available" (same position); inline **Info** banner (not dismissible) for the note; header link shows the count | Row, `--color-item-unavailable-*`, Btn-S, Ban-info | `item.unavailable`, `action.make_available` ("Make available, {menu item}" / "Make available, {option}"), `menu.note`, `menu.link.count` | Every appearance of a shared option shows the same state |
| T5-5 | Make available in progress | That row's button loading; every other appearance of the same entry also loading | Btn-S | `busy` "Updating…" (screen reader) | Focus stays on the tapped button |
| T5-6 | Made available | Rows back to available; **Toast**, message only | Toast | `menu.available.item` / `menu.available.option` | One toast for all appearances |
| T5-7 | Menu action failed | Banner **Error** inline, secondary "Try again" | Ban-error, Btn-S | `menu.failed`, `action.try_again` | Row unchanged; clears on retry success or leaving T5 |
| T5-8 | Offline | Offline banner; every row button blocked, one reason | Ban-neutral, Blocked | `blocked.offline` (`blocked.refreshing` while T1-6 applies) | Menu stays readable |
| T6-1 | Asking, open orders affected | Dialog, confirm: title, affected orders, menu effect; primary "Mark unavailable", secondary "Keep available" | Dialog tokens, Btn-P, Btn-S | `t6.heading.item` / `t6.heading.option`, `t6.orders`, `t6.menu_effect`, `action.mark_unavailable`, `t6.keep` | Focus to the confirm; order list wraps, never truncates |
| T6-2 | Asking, no open orders affected | As above without the list | same | `t6.no_orders`, `t6.menu_effect` | |
| T6-3 | In progress | Primary loading; dismiss blocked | Btn-P | `busy` | |
| T6-4 | Done | Dialog closes; every row of that entry shows `unavailable` and "Make available"; focus to the tapped row's "Make available"; **Toast, message only** | Toast | `menu.done.item` / `menu.done.option` | No action in the toast (components.md §11): the row's own "Make available" is on screen. Affected cards update (3.3), no alert |
| T6-5 | Error | Dialog stays; inline **Error** banner with "Try again" above the actions; the confirm stays where it is and does the same | Ban-error, Btn-S, Btn-P | `menu.failed`, `action.try_again`, `t6.keep` | Either button retries; whichever is tapped loads, the other and "Keep available" are blocked (components.md §10) |

## 3.2 Order card and order detail: order states

Every row: header ("Order {n}" as the open link on the board, first name `--type-title-size`, cue tag when any), order status `full` barista (badge, reason, pickup line, ready-by line **only while Received or Being made**, flags, then **all timestamps in slot 8**), start-by line for scheduled Received orders, item rows, actions. T2 adds the money block. Money never shows on the board card.

| ID | State | Component and variant | Tokens | Copy slots | Notes on correct use |
| --- | --- | --- | --- | --- | --- |
| OC-1 | Arrived, ASAP | Attention **new** + cue "Just in" (`sparkles`); badge `received`; pickup "ASAP"; slot 5 "Ready around {time}"; slot 8 "Placed {time}"; primary "Start making" | OC (`--color-info-strong`, `--color-info-subtle`), OS, Btn-P | `cue.arrival`, `status.received`, `order.pickup.asap`, `order.ready_by.asap`, `ts.placed`, `action.start_making` | Time-added line replaces slot 5 text after Add 5 min |
| OC-2 | Arrived, scheduled | As OC-1; pickup "Pickup at {time}"; slot 5 empty; start-by line | OC, OS | `cue.arrival`, `order.pickup.scheduled`, `order.start_by` | In Later today or Received |
| OC-3 | Arrived with an Unavailable item | Attention **new** "Just in" + the OC-36 view | OC, OS | `cue.arrival` + OC-36 | No change cue (no customer change yet) |
| OC-4 | Start-by reached | Attention **new** + cue "Time to start" (`alarm-clock`); moves into Received | OC | `cue.start_by`, `order.start_by` | Clears on first touch |
| OC-5 | No order: payment failed | Nothing rendered | — | — | By design |
| OC-6 | No order: refused before payment | Nothing rendered | — | — | By design |
| OC-7 | Start making in progress | Primary loading; other actions blocked (no written reason) | Btn-P | `busy` | |
| OC-8 | Being made, Undo open | Badge `being_made`; slot 8 "Placed", "Started"; primary "Mark ready"; quiet "Undo" + seconds countdown with bar | OS, Btn-P, Btn-Q, `--color-countdown-*`, `--countdown-low-threshold-undo` | `status.being_made`, `ts.started`, `action.mark_ready`, `action.undo`, `undo.countdown` | Card keeps its place during the countdown |
| OC-9 | Back to Received | Badge `received`; "Started" gone from slot 8; primary "Start making" | OS, Btn-P | `status.received`, `action.start_making` | |
| OC-10 | Being made | Badge `being_made`; primary "Mark ready" | OS, Btn-P | `status.being_made`, `ts.started`, `action.mark_ready` | |
| OC-11 | Mark ready in progress | Primary loading | Btn-P | `busy` | |
| OC-12 | Ready, Undo open | Badge `ready`; **slot 5 empty**; pickup line stays; slot 8 adds "Ready {time}"; primary "Mark picked up"; quiet "Undo" + countdown | OS, Btn-P, Btn-Q | `status.ready`, `ts.ready`, `action.mark_picked_up`, `action.undo`, `undo.countdown` | |
| OC-13 | Back to Being made | Badge `being_made`; "Ready {time}" gone; **slot 5 comes back** (ASAP "Ready around {time}", or the time-added line if a moved time is still in the future); flag `running_late` if it applies | OS | `status.being_made`, `order.ready_by.asap` / `line.time_added`, `flag.running_late.barista` | |
| OC-14 | Ready confirmed | Undo and countdown removed; slot 5 empty | OS, Btn-P | `status.ready`, `ts.ready`, `action.mark_picked_up` | |
| OC-15 | Undo too late | Banner **Error** inline in the card, above the actions | Ban-error | `undo.too_late` | Inline order message (rules above). "Undo" is gone, so focus goes to the order's main action |
| OC-16 | Undo refused, order moved on | Banner **Error** inline | Ban-error | `refusal.barista` | As OC-15 |
| OC-17 | Mark picked up in progress | Primary loading | Btn-P | `busy` | |
| OC-18 | Picked up | Card leaves the board; **Toast**; summary card in T4 | Toast, OC summary | `status.picked_up`, `ts.picked_up`, `picked_up.moved` | |
| OC-19 | Canceled by customer | Attention **change** + cue "Check this order" (`eye`); badge `cancelled` (label "Canceled") + reason; **slot 5 empty**; slot 8 ends "Canceled {time}"; secondary "Got it" replaces "Start making"; stays in place | OC (`--color-attention-*`), OS, Btn-S | `status.cancelled`, `reason.customer.barista`, `ts.cancelled`, `action.acknowledge`, `cue.change` | No primary on this card |
| OC-20 | Start making lost to a cancel | As OC-19 + inline **Error** banner | Ban-error | `refusal.barista` (It's now Canceled.) | |
| OC-21 | Customer cancel refused | No change | — | — | |
| OC-22 | Got it in progress | "Got it" loading | Btn-S | `busy` | |
| OC-23 | Acknowledged | Attention and changed-item marks removed; Canceled cards move to T4 | OC | — | |
| OC-24 | Got it failed | Attention stays; inline **Error** banner with "Try again"; "Got it" stays and does the same | Ban-error, Btn-S | `action.failed`, `action.try_again` | Both retry (components.md §10) |
| OC-25 | Running late | Flag `running_late` (`clock`); secondary "Add 5 min" beside the primary. **ASAP:** slot 5 "Ready around {time}" with the **current** ready-by time (the moved time if Add 5 min was used). **Scheduled:** "Pickup at {time}" only, slot 5 empty | OS, `--color-flag-*`, Btn-S | `flag.running_late.barista`, `order.ready_by.asap`, `action.add_time` | No alert or cue; time-added line gone |
| OC-26 | Add 5 min in progress | "Add 5 min" loading; the primary `aria-disabled` with **no written reason**, gray only after `--loading-show-delay` | Btn-S, Btn-P | `busy` | Decided 0.3.0 (tablet Q6) |
| OC-27 | Time added | Flag removed; slot 5 shows the time-added line (ASAP replaces "Ready around {time}"; scheduled under "Pickup at {time}") | OS | `line.time_added` | Re-sort only after the tap completes |
| OC-28 | Pickup overdue | Badge `ready`; **slot 5 empty**; flag `pickup_overdue` (`hourglass`); primary "Mark picked up" | OS, Btn-P | `flag.pickup_overdue`, `action.mark_picked_up` | No alert |
| OC-29 | Swept, not made | Straight to T4 summary card | OC summary, OS | `status.cancelled`, `reason.not_made_before_closing`, `ts.cancelled` | No attention, no "Got it" |
| OC-30 | Swept, not picked up | Straight to T4 | OC summary, OS | `status.cancelled`, `reason.not_picked_up`, `ts.cancelled` | |
| OC-31 | Sweep wins over a tap | Page-level **Error** banner (card has left) | Ban-error | `refusal.barista` | Clears on the next action anywhere. Focus moves to it (`tabindex="-1"`): the only message that takes focus |
| OC-32 | Payment state changes | T2 money block text updates | `--type-body-size`, `--font-numeric` | `pay.paid`, `pay.partly_refunded`, `pay.refunded`, `pay.refund_in_progress`, `pay.total`, `pay.total_refunded` | Plain text, never a badge. **While Refund in progress**, "Total refunded {amount}" is shown with the amount as it will be once confirmed (includes the refund in progress); S7 changes only the label. Same as phone P6-P4 (components.md §7 anatomy 5; 0.3.1, QA #3) |
| OC-33 | Offline | All actions incl. "Got it" blocked, one reason; Undo removed; attention kept | Blocked | `blocked.offline` (`blocked.refreshing` during T1-6) | Card still opens |
| OC-34 | Action sent before dropping | After reconnect: server state; inline **Error** banner if refused | Ban-error | `refusal.barista` | |
| OC-35 | Notifications setting changed | No change | — | — | |

## 3.3 Item unavailable, swap or refund

| ID | State | Component and variant | Tokens | Copy slots | Notes on correct use |
| --- | --- | --- | --- | --- | --- |
| T2-1 | Can mark unavailable | Item row with actions area: quiet "Mark unavailable" | Row, Btn-Q | `action.mark_unavailable` ("Mark unavailable, {menu item}") | Only in T2, never on the board card |
| T2-2 | Can't mark unavailable | Item row without the button | Row | — | Not a blocked button: nothing to explain |
| T3-1 | Choosing | Dialog, confirm; option chooser single choice; primary blocked + reason; secondary "Keep item" | Dialog tokens, `--color-selected-*`, Blocked, Btn-S | `t3.heading`, `t3.choice.item`, `t3.choice.option`, `blocked.choose_first`, `action.mark_unavailable`, `t3.keep` | Focus to first option |
| T3-2 | Item has no options | Whole item preselected; goes to T3-3 | as T3-3 | as T3-3 | Focus to the confirm |
| T3-3 | Choice made, showing effect | Effect text under the chooser; primary "Mark unavailable" usable | Dialog tokens, Btn-P | `t3.this_order`, `t3.other_orders` / `t3.no_other_orders`, `t3.menu_effect` | Primary, not destructive; lists wrap |
| T3-4 | In progress | Primary loading; dismiss blocked | Btn-P | `busy` | |
| T3-5 | Error | Stays open; inline **Error** banner + "Try again"; the confirm stays and does the same | Ban-error, Btn-S | `action.failed`, `action.try_again` | As T6-5 |
| T3-6 | Refused | Closes; **Error** banner inline in T2, above the actions (inline order message, 0.6.1; was page-level with focus) | Ban-error | `refusal.barista` | T2 shows the current state (slot 5 empty if now Ready or Canceled). `role="alert"`, no `tabindex`; focus returns to the item's "Mark unavailable", or if it's gone (Ready or Canceled: T2-2) to the order's main action, else the T2 `<h1>` |
| T1f-4 | Menu result after B6 | **Toast** with action, quiet "Make available" | Toast | `menu.done.item` / `menu.done.option`, `action.make_available` ("Make available, {menu item}" / "Make available, {option}") | Action also on T5 |
| OC-36 | Swap or refund needed | Flag `swap_or_refund_needed` with barista detail + minutes countdown; item rows `unavailable`; primary "Mark ready" blocked + reason | OS, `--color-flag-*`, `--color-item-unavailable-*`, Blocked | `flag.swap_or_refund_needed.barista`, `item.unavailable`, `blocked.mark_ready` | Label once per order; no alert |
| OC-37 | Time left updates | Countdown, minutes barista; `role="timer"` | `--font-numeric` | "({m} min left)" | Not announced |
| OC-38 | Time's up while offline | Flag detail "Swap or refund needed. Waiting for {first name}" (no minutes, no final period), then **its own next line** "Time's up. Waiting to reconnect." (`--type-body-size`, `--color-text`) | OS, Ban-neutral | `offline.times_up.flag`, `offline.times_up`, `conn.offline` | components.md §8 slot 6, §13 |
| OC-39 | Swapped item Unavailable again | As OC-36; item row keeps "Swapped from" | OS, Row | `item.unavailable`, `item.swapped_from` | |
| OC-40 | Swap chosen | Attention **change** + "Check this order"; item row `swapped` in the "changed" state; secondary "Got it"; primary "Mark ready" usable when allowed | OC, Row (`--border-width-accent`, `--color-attention-border`), `--color-item-swapped-*`, Btn-S | `item.swapped`, `item.swapped_from`, `action.acknowledge`, `cue.change` | |
| OC-41 | Item refunded by the customer | Attention **change**; item row `item_refunded` (muted) in "changed" state; "Got it" | OC, `--color-item-refunded-*` | `item.item_refunded`, `pay.partly_refunded`, `pay.total_refunded`, `action.acknowledge`, `cue.change` | Must read as not to be made |
| OC-42 | Item refunded, no answer | As OC-41 | OC | `item.item_refunded`, `action.acknowledge`, `cue.change` | |
| OC-43 | All items unavailable | Attention **change**; badge `cancelled` + reason; **slot 5 empty**; "Got it"; stays in place | OC, OS | `status.cancelled`, `reason.all_items_unavailable`, `pay.refunded`, `action.acknowledge`, `cue.change` | |
| OC-44 | Customer cancels during swap or refund | As OC-19; flag and windows gone; items keep their item states (an Unavailable item still shows "Unavailable", and "Swapped from" if it had one) | OC, OS | `status.cancelled`, `reason.customer.barista`, `action.acknowledge` | Slot 5 empty. Same on the phone (P6-22) and for OC-29 |
| OC-45 | Several changes waiting | Every changed item in "changed" state; one "Got it" | OC, Row | `action.acknowledge` | |
| OC-46 | Partial: some items refunded, rest still to make | Refunded rows `item_refunded`; others normal; primary "Mark ready" if allowed | Row, Btn-P | `item.item_refunded`, `pay.partly_refunded`, `pay.total_refunded` | |
| OC-47 | Made available again | No change | — | — | |
| OC-48 | Mark ready lost to Mark unavailable (flow 2026-12-05a; row added in 0.5.0) | Card as OC-36 ("Mark ready" blocked with its reason); inline **Error** banner (patterns.md §18) whose message is the barista refusal, with the blocked reason as its **second line** of the same banner | Ban-error, Blocked | `refusal.barista` ("Order {n} changed before your tap went through. It's now Being made."), `blocked.mark_ready` "Can't mark ready until {first name} chooses a swap or refund." | Inline order message (rules above): both lines clear together, on the next successful action on the order or once "Mark ready" is no longer blocked; a tap on the blocked "Mark ready" keeps it, and focus stays on that `aria-disabled` button. Never on a timer. No extra alert. Existing parts only (rung 1) |

## Proposed additions

- **PA-1 (UI): order card header link (tablet).** **Accepted** in 0.3.0 as the order card's "Open link (tablet board)" (components.md §7). No other additions pending.

## Questions

None open. README 0.2.0 questions 1, 2, 4, 5, 7 and 8 (the tablet ones) are answered by flow revision 2026-12-04b and built in above; UX items from 2026-12-04c (empty group, accessible names, refreshing reason, ready-by gate) are built in too.
