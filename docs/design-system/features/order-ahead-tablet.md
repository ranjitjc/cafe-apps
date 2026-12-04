# Component spec: order-ahead-tablet

**Design system:** 0.2.0. **Source flow:** `docs/ux/order-ahead-tablet/flow.md` (Phase 2, contract revision 4), state inventory section 3.
**For:** UI, to design every screen and state. This says which parts to use and how; it does not lay out screens. Copy is quoted exactly from the flow's copy deck (keys in `code`).
**Device:** `data-device="tablet"` on `<html>` (56 px targets, 60 px controls, 16 px minimum type).

**Row references.** The tablet state inventory has no row IDs, so each row below is identified by the flow's exact "Screen or component" and "State" text (README open question 1). Rows in flow §3.2 apply to both the order card on the board (T1a) and order detail (T2).

## Rules for every tablet screen

- Order cards: order card `full` with order status `full`, `audience="barista"`; money hidden on the board (T1a), shown in T2. One primary per card (the next action); "Got it", "Add 5 min" secondary; "Undo" quiet with the seconds countdown, on the side opposite the primary (components.md §7, patterns.md §7).
- Attention: "Just in" and "Time to start" = attention **new** (clear on first touch); "Check this order" = attention **change** (until "Got it") (patterns.md §12).
- Any action in progress: the button's loading state, label kept, screen-reader text "Updating…" (`busy`).
- Blocked actions: patterns.md §15, one reason per card action area.
- The message strip (T1f) is toasts for confirmations and error banners for refusals and failures (patterns.md §18).
- Announcements through the polite live region with the flow §4.3 wording; never per countdown tick.

Token shorthand: **Btn-P / Btn-S / Btn-Q** = button tokens (components.md §1); **Ban-{tone}** = banner tone tokens; **OS** = order-status tokens (components.md §8); **OC** = order-card tokens incl. attention (components.md §7); **Row** = list-row tokens; **Blocked** = `--color-surface-disabled`, `--color-text-disabled`, reason in `--color-text-muted` `--type-body-size`; **Toast** = toast tokens.

## Screens and components

| ID | Screen or component | Component and variant | Notes |
| --- | --- | --- | --- |
| T0 | Start screen | Pattern "Start screen" (patterns.md §17): heading, body, primary button | Rung 3 |
| T1 | Order list | Tablet page layout; header with `<h1>` "Orders", clock (`--type-title-size`, `--font-numeric`), changes summary, secondary as-link "Finished today" and "Menu" / "Menu ({count} unavailable)"; one section per group with `<h2>` and a list of order cards | Received, Being made, Ready visible together |
| T1a | Order card | Order card `full` (money hidden), order status `full` barista, cue tag | |
| T1b | Changes summary | Button secondary with `eye` icon, in the header | Rung 2 |
| T1c | Later today group | Pattern "Collapsible group" (patterns.md §16) | Rung 3 |
| T1d | Connection banner | Banner Offline / Info, page-level, sticky | |
| T1f | Message strip | Toast or Banner (error) per patterns.md §18 | Not a component |
| T2 | Order detail | Full screen: order card `full` (money shown, all timestamps), item rows with quiet "Mark unavailable"; secondary as-link "Close" | Not a dialog |
| T3 | Mark unavailable from an order | Dialog, confirm (primary), with option chooser single choice | |
| T4 | Finished today | Full screen; order cards `summary` (links to read-only T2); secondary as-link "Back to orders" | |
| T5 | Menu screen | Full screen; menu entry rows (menu items, nested option rows); secondary as-link "Back to orders" | Rung 4 |
| T6 | Mark unavailable from the Menu screen | Dialog, confirm (primary) | |

## 3.1 App-level, list, connection and menu states

| Screen or component | State | Component and variant | Tokens | Copy slots | Notes on correct use |
| --- | --- | --- | --- | --- | --- |
| T0 Start | Ready to open | Start screen pattern: `<h1>`, body, primary "Show orders" | `--type-heading-size`, `--type-body-size`, Btn-P | `start.heading` "Orders", `start.body`, `start.button` | Focus on the button; only control on screen |
| T1 Order list | Loading, first load | Loading indicator, block | `--spinner-size`, `--color-text-muted` | `list.loading` | No actions |
| T1 Order list | Error, first load offline | Banner **Offline** in content area, no "Last updated", inline loading indicator | Ban-neutral | `conn.first_load_offline`, `list.first_load_offline.body` | Retries automatically; no button needed |
| T1 Order list | Empty | Empty state; header links stay | `--type-title-size`, `--color-text-muted` | `list.empty.title`, `list.empty.body` | |
| T1 Order list | Empty now, Later today has orders | Empty state in the active area + Later today group below | as above | `list.empty_later.title`, `list.empty_later.body` | Later today stays usable (open, Start making early) |
| T1 Order list | Populated | Group sections with order cards; Later today collapsible | OC, `--layout-grid-gap`, `--layout-order-card-min-width` | `status.received`, `status.being_made`, `status.ready`, `group.later_today`, `list.later_today.count` | Status always text on each card; nothing moves under a finger |
| T1 Order list | Refreshing after reconnect | Cards kept; offline banner shows "Reconnecting…"; actions stay blocked | Ban-neutral, Blocked | `conn.reconnecting` | No spinner over content |
| T1 Order list | Ordering hours end or start | No change | — | — | Nothing extra |
| T1 Order list | Sound blocked | Banner **Sound off** (`volume-x`), page-level, sticky, with secondary "Turn on sounds" | Ban-warning, Btn-S | `sound.off`, `sound.turn_on` | Stays until sound works |
| T1b Changes summary | Hidden | Not rendered | — | — | |
| T1b Changes summary | Shown | Button secondary, `eye` icon, header | Btn-S, `--icon-size` | `changes.one` / `changes.many` | Counts collapsed Later today too; tap opens the next marked order |
| T1c Later today | Collapsed with orders | Collapsible group, collapsed: quiet button `chevron-right` + summary line + cue tag if a change is waiting | Btn-Q, `--type-body-size`, OC cue tag | `list.later_today.count`, `list.later_today.next`, `cue.change` (when applicable) | `aria-expanded="false"` |
| T1c Later today | Expanded | Collapsible group, expanded (`chevron-down`), order cards by pickup time | OC | `order.pickup.scheduled`, `order.start_by` | Start-by line in the card (components.md §7, anatomy 3) |
| T1c Later today | Empty | Group not rendered | — | — | |
| T1d Connection banner | Offline | Banner **Offline**, page-level, sticky; all actions blocked with reason | Ban-neutral, Blocked | `conn.offline`, `blocked.offline` | |
| T1d Connection banner | Reconnecting | Same banner + "Reconnecting…" line with inline loading indicator | Ban-neutral, `--spinner-size` | `conn.reconnecting` | Updated in place |
| T1d Connection banner | Offline, ordering paused | Extra line inside the Offline banner | Ban-neutral | `conn.paused` | Not a second banner |
| T1d Connection banner | Back online after a pause | Banner **Info**, replaces Offline, clears after `--banner-auto-clear-duration` | Ban-info | `conn.back_online_resumed` | Offline-time changes get their cues |
| T1d Connection banner | Back online, no pause | Banner **Info**, auto-clears | Ban-info | `conn.back_online` | |
| T1f Message strip | Conflict refused | Banner **Error**, inline in the card (page-level if the card left the board) | Ban-error | `refusal.barista` | Clears on the next action |
| T1f Message strip | Duplicate refused | Nothing | — | — | Refused quietly |
| T1f Message strip | Action failed | Banner **Error** inline in the card, secondary "Try again" | Ban-error, Btn-S | `action.failed`, `action.try_again` | Card shows last known state |
| T4 Finished today | Empty | Empty state; as-link "Back to orders" | `--type-title-size` | "No finished orders yet today." (flow §3.1; no copy-deck key), `nav.back` | |
| T4 Finished today | Populated | Order cards `summary` (order status `compact` barista: badge + reason label; timestamp), most recent first, each a link | OC, OS | `screen.finished_today`, status labels, reason labels, `ts.picked_up`, `ts.cancelled` | Read-only T2 on open |
| T5 Menu screen | Loading | Loading indicator, block | `--spinner-size` | `menu.loading` | "Back to orders" visible |
| T5 Menu screen | Load error | Banner **Error** in content, secondary "Try again" | Ban-error, Btn-S | `menu.load_failed`, `action.try_again` | |
| T5 Menu screen | All available | Menu entry rows, each with secondary "Mark unavailable"; body text | Row, Btn-S | `screen.menu`, `menu.body`, `action.mark_unavailable` | Options nested, indented `--space-5` |
| T5 Menu screen | Some unavailable | Affected rows: tag `unavailable` + secondary "Make available" (same position); inline **Info** banner (not dismissible) for the note; header link shows count | Row, `--color-item-unavailable-*`, Btn-S, Ban-info | `item.unavailable`, `action.make_available` ("Make {menu item} available" / "Make {option} available"), `menu.note`, `menu.link.count` | |
| T5 Menu screen | Make available in progress | That row's button loading | Btn-S | `busy` "Updating…" (screen reader) | |
| T5 Menu screen | Made available | Row back to available; **Toast** | Toast | `menu.available.item` / `menu.available.option` | |
| T5 Menu screen | Menu action failed | Banner **Error** inline, secondary "Try again" | Ban-error, Btn-S | `menu.failed`, `action.try_again` | Row unchanged |
| T5 Menu screen | Offline | Offline banner; every row button blocked, one reason | Ban-neutral, Blocked | `blocked.offline` | Menu stays readable |
| T6 Menu dialog | Asking, open orders affected | Dialog, confirm: title, affected orders, menu effect; primary "Mark unavailable", secondary "Keep available" | Dialog tokens, Btn-P, Btn-S | `t6.heading.item` / `t6.heading.option`, `t6.orders`, `t6.menu_effect`, `action.mark_unavailable`, `t6.keep` | Focus to the confirm; order list wraps, never truncates |
| T6 Menu dialog | Asking, no open orders affected | As above without the list | same | `t6.no_orders`, `t6.menu_effect` | |
| T6 Menu dialog | In progress | Primary loading; dismiss blocked | Btn-P | `busy` | |
| T6 Menu dialog | Done | Dialog closes; row shows `unavailable`; **Toast** with "Make available" | Toast | `menu.done.item` / `menu.done.option` | Affected cards update (3.3), no alert |
| T6 Menu dialog | Error | Dialog stays; inline **Error** banner with "Try again" | Ban-error, Btn-S | `menu.failed`, `action.try_again`, `t6.keep` | |

## 3.2 Order card and order detail: order states

Every row: header ("Order {n}", first name `--type-title-size`, cue tag when any), order status `full` barista (badge, reason, pickup line, ready-by line, flags), start-by line for scheduled orders, item rows, the timestamps each row lists ("Placed {time}", "Started {time}", "Ready {time}" show on the board card, as the flow's rows do), actions. T2 adds every timestamp and the money block. This follows the flow's rows, not its §3.2 preamble ("Added in T2"), which disagrees (README open question 8).

| Screen or component | State | Component and variant | Tokens | Copy slots | Notes on correct use |
| --- | --- | --- | --- | --- | --- |
| Order card | Arrived, ASAP | Attention **new** + cue "Just in" (`sparkles`); badge `received`; pickup "ASAP"; ready-by "Ready around {time}"; primary "Start making" | OC (`--color-info-strong`, `--color-info-subtle`), OS, Btn-P | `cue.arrival`, `status.received`, `order.pickup.asap`, `order.ready_by.asap`, `ts.placed`, `action.start_making` | Time-added line replaces ready-by after Add 5 min |
| Order card | Arrived, scheduled | As above; pickup "Pickup at {time}"; start-by line | OC, OS | `cue.arrival`, `order.pickup.scheduled`, `order.start_by` | In Later today or Received |
| Order card | Arrived with an Unavailable item | Attention **new** "Just in" + the "Swap or refund needed" view (3.3) | OC, OS | `cue.arrival` + 3.3 | No change cue (no customer change yet) |
| Order card | Start-by reached | Attention **new** + cue "Time to start" (`alarm-clock`); moves into Received | OC | `cue.start_by`, `order.start_by` | Clears on first touch |
| Order card | No order: payment failed | Nothing rendered | — | — | By design |
| Order card | No order: refused before payment | Nothing rendered | — | — | By design |
| Order card | Start making in progress | Primary loading; other actions blocked | Btn-P | `busy` | |
| Order card | Being made, Undo open | Badge `being_made`; primary "Mark ready"; quiet "Undo" + seconds countdown with bar | OS, Btn-P, Btn-Q, `--color-countdown-*`, `--countdown-low-threshold-undo` | `status.being_made`, `ts.started`, `action.mark_ready`, `action.undo` ("Undo, Order {n}, {s} seconds left"), `undo.countdown` | Card keeps its place during the countdown |
| Order card | Back to Received | Badge `received`; primary "Start making" | OS, Btn-P | `status.received`, `action.start_making` | |
| Order card | Being made | Badge `being_made`; primary "Mark ready" | OS, Btn-P | `status.being_made`, `ts.started`, `action.mark_ready` | |
| Order card | Mark ready in progress | Primary loading | Btn-P | `busy` | |
| Order card | Ready, Undo open | Badge `ready`; primary "Mark picked up"; quiet "Undo" + countdown | OS, Btn-P, Btn-Q | `status.ready`, `ts.ready`, `action.mark_picked_up`, `action.undo`, `undo.countdown` | |
| Order card | Back to Being made | Badge `being_made`; flag `running_late` if it applies | OS | `status.being_made`, `flag.running_late.barista` | |
| Order card | Ready confirmed | Undo and countdown removed | OS, Btn-P | `status.ready`, `ts.ready`, `action.mark_picked_up` | |
| Order card | Undo too late | Banner **Error** inline in the card | Ban-error | `undo.too_late` | |
| Order card | Undo refused, order moved on | Banner **Error** inline | Ban-error | `refusal.barista` | |
| Order card | Mark picked up in progress | Primary loading | Btn-P | `busy` | |
| Order card | Picked up | Card leaves the board; **Toast**; summary card in T4 | Toast, OC summary | `status.picked_up`, `ts.picked_up`, `picked_up.moved` | |
| Order card | Cancelled by customer | Attention **change** + cue "Check this order" (`eye`); badge `cancelled` + reason; secondary "Got it" replaces "Start making"; stays in place | OC (`--color-attention-*`), OS, Btn-S | `status.cancelled`, `reason.customer.barista`, `ts.cancelled`, `action.acknowledge` ("Got it, Order {n}"), `cue.change` | No primary on this card |
| Order card | Start making lost to a cancel | As above + inline **Error** banner | Ban-error | `refusal.barista` (It's now Cancelled.) | |
| Order card | Customer cancel refused | No change | — | — | |
| Order card | Got it in progress | "Got it" loading | Btn-S | `busy` | |
| Order card | Acknowledged | Attention and changed-item marks removed; Cancelled cards move to T4 | OC | — | |
| Order card | Got it failed | Attention stays; inline **Error** banner with "Try again" | Ban-error, Btn-S | `action.failed`, `action.try_again` | |
| Order card | Running late | Flag `running_late` (`clock`); secondary "Add 5 min" beside the primary | OS, `--color-flag-*`, Btn-S | `flag.running_late.barista`, `action.add_time` ("Add 5 minutes, Order {n}") | No alert or cue |
| Order card | Add 5 min in progress | "Add 5 min" loading | Btn-S | `busy` | |
| Order card | Time added | Flag removed; ready-by slot shows the time-added line (ASAP replaces "Ready around {time}"; scheduled under "Pickup at {time}") | OS | `line.time_added` | Re-sort only after the tap completes |
| Order card | Pickup overdue | Flag `pickup_overdue` (`hourglass`); primary "Mark picked up" | OS, Btn-P | `flag.pickup_overdue`, `action.mark_picked_up` | No alert |
| Order card | Swept, not made | Straight to T4 summary card | OC summary, OS | `status.cancelled`, `reason.not_made_before_closing`, `ts.cancelled` | No attention, no "Got it" |
| Order card | Swept, not picked up | Straight to T4 | OC summary, OS | `status.cancelled`, `reason.not_picked_up`, `ts.cancelled` | |
| Order card | Sweep wins over a tap | Page-level **Error** banner (card has left) | Ban-error | `refusal.barista` | |
| Order card | Payment state changes | T2 money block text updates | `--type-body-size`, `--font-numeric` | `pay.paid`, `pay.partly_refunded`, `pay.refunded`, `pay.refund_in_progress`, `pay.total`, `pay.total_refunded` | Plain text, never a badge |
| Order card | Offline | All actions incl. "Got it" blocked, one reason; Undo removed; attention kept | Blocked | `blocked.offline` | Card still opens |
| Order card | Action sent before dropping | After reconnect: server state; inline **Error** banner if refused | Ban-error | `refusal.barista` | |
| Order card | Notifications setting changed | No change | — | — | |

## 3.3 Item unavailable, swap or refund

| Screen or component | State | Component and variant | Tokens | Copy slots | Notes on correct use |
| --- | --- | --- | --- | --- | --- |
| T2 item row | Can mark unavailable | Item row with actions area: quiet "Mark unavailable" | Row, Btn-Q | `action.mark_unavailable` (accessible name includes the item) | Only in T2, never on the board card |
| T2 item row | Can't mark unavailable | Item row without the button | Row | — | |
| T3 Order dialog | Choosing | Dialog, confirm; option chooser single choice; primary blocked + reason; secondary "Keep item" | Dialog tokens, `--color-selected-*`, Blocked, Btn-S | `t3.heading`, `t3.choice.item`, `t3.choice.option`, `blocked.choose_first`, `action.mark_unavailable`, `t3.keep` | Focus to first option |
| T3 Order dialog | Item has no options | Whole item preselected; goes to the next row | as below | as below | |
| T3 Order dialog | Choice made, showing effect | Effect text under the chooser; primary "Mark unavailable" usable | Dialog tokens, Btn-P | `t3.this_order`, `t3.other_orders` / `t3.no_other_orders`, `t3.menu_effect` | Primary, not destructive; lists wrap |
| T3 Order dialog | In progress | Primary loading; dismiss blocked | Btn-P | `busy` | |
| T3 Order dialog | Error | Stays open; inline **Error** banner + "Try again" | Ban-error, Btn-S | `action.failed`, `action.try_again` | |
| T3 Order dialog | Refused | Closes; **Error** banner on T2 | Ban-error | `refusal.barista` | Focus to banner |
| T1f Message strip | Menu result after B6 | **Toast** with action "Make available" | Toast | `menu.done.item` / `menu.done.option`, `action.make_available` | Action also on T5 |
| Order card | Swap or refund needed | Flag `swap_or_refund_needed` with barista detail + minutes countdown; item rows `unavailable`; primary "Mark ready" blocked + reason | OS, `--color-flag-*`, `--color-item-unavailable-*`, Blocked | `flag.swap_or_refund_needed.barista`, `item.unavailable`, `blocked.mark_ready` | Label once per order; no alert |
| Order card | Time left updates | Countdown, minutes barista; `role="timer"` | `--font-numeric` | "({m} min left)" | Not announced |
| Order card | Time's up while offline | Countdown "Ended, offline": the minutes part becomes the time's-up text | OS, Ban-neutral | `offline.times_up`, `conn.offline` | Rendering per README open question 2 |
| Order card | Swapped item Unavailable again | As "Swap or refund needed"; item row keeps "Swapped from" | OS, Row | `item.unavailable`, `item.swapped_from` | |
| Order card | Swap chosen | Attention **change** + "Check this order"; item row `swapped` in the "changed" state; secondary "Got it"; primary "Mark ready" usable when allowed | OC, Row (`--border-width-accent`, `--color-attention-border`), `--color-item-swapped-*`, Btn-S | `item.swapped`, `item.swapped_from`, `action.acknowledge`, `cue.change` | |
| Order card | Item refunded by the customer | Attention **change**; item row `item_refunded` (muted) in "changed" state; "Got it" | OC, `--color-item-refunded-*` | `item.item_refunded`, `pay.partly_refunded`, `pay.total_refunded`, `action.acknowledge`, `cue.change` | Must read as not to be made |
| Order card | Item refunded, no answer | As above | OC | `item.item_refunded`, `action.acknowledge`, `cue.change` | |
| Order card | All items unavailable | Attention **change**; badge `cancelled` + reason; "Got it"; stays in place | OC, OS | `status.cancelled`, `reason.all_items_unavailable`, `pay.refunded`, `action.acknowledge`, `cue.change` | |
| Order card | Customer cancels during swap or refund | As "Cancelled by customer"; flag removed | OC, OS | `status.cancelled`, `reason.customer.barista`, `action.acknowledge` | |
| Order card | Several changes waiting | Every changed item in "changed" state; one "Got it" | OC, Row | `action.acknowledge` | |
| Order card | Partial: some items refunded, rest still to make | Refunded rows `item_refunded`; others normal; primary "Mark ready" if allowed | Row, Btn-P | `item.item_refunded`, `pay.partly_refunded`, `pay.total_refunded` | |
| Order card | Made available again | No change | — | — | |

## Proposed additions

None pending; all parts used are accepted in 0.2.0 (README, "Reuse-ladder decisions").

## Questions

See README open questions 1 (row IDs), 2 (time's-up rendering), 4 (Later today default), 5 (refusal banners clear on next action), 7 (T4 empty text has no copy-deck key) and 8 (§3.2 preamble vs rows).
