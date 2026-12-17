> Part of [Counter tablet: order-ahead flow (`order-ahead-tablet`)](../flow.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

## 4. Copy deck

### 4.1 Contract and glossary copy used on the tablet (word for word)

| Key | Text | Notes |
| --- | --- | --- |
| status.received | Received | Status label and group heading |
| status.being_made | Being made | |
| status.ready | Ready | |
| status.picked_up | Picked up | |
| status.cancelled | Canceled | |
| group.later_today | Later today | Tablet group; not a status |
| screen.finished_today | Finished today | |
| screen.menu | Menu | Menu screen heading |
| action.start_making | Start making | B1. Accessible name: "Start making, Order {n}" (UI T2) |
| action.mark_ready | Mark ready | B3. Accessible name: "Mark ready, Order {n}" (UI T2) |
| action.mark_picked_up | Mark picked up | B5. Accessible name: "Mark picked up, Order {n}" (UI T2) |
| action.undo | Undo | B2, B4. Accessible name: "Undo, Order {n}, {s} seconds left" |
| action.mark_unavailable | Mark unavailable | B6 (item) and B8 (menu entry); also the confirm button in T3 and T6 (primary, not destructive). Accessible names (UI T2): on an item row in T2, "Mark unavailable, {menu item}"; on a T5 entry, "Mark unavailable, {menu item}" or "Mark unavailable, {option}". The confirm buttons in T3 and T6 keep the plain name "Mark unavailable" (the dialog heading gives the context) |
| action.make_available | Make available | B9. Accessible name: "Make available, {menu item}" / "Make available, {option}" (changed in 2026-12-04c from "Make {menu item} available" so the name starts with the visible text, WCAG 2.5.3 Label in Name). The T1f-4 shortcut uses the same name |
| action.add_time | Add 5 min | B7. Accessible name: "Add 5 min, Order {n}" (QA #9: follows the "{visible label}, {target}" pattern, so the name contains the visible label) |
| action.acknowledge | Got it | Accessible name: "Got it, Order {n}" |
| reason.customer.barista | Canceled by customer | Tablet only |
| reason.all_items_unavailable | All items unavailable | |
| reason.not_made_before_closing | Not made before closing | |
| reason.not_picked_up | Not picked up | |
| flag.swap_or_refund_needed.barista | Swap or refund needed. Waiting for {first name} ({m} min left). | Once per order; {m} = window ending soonest, whole minutes rounded up, never 0 |
| flag.running_late.barista | Running late | |
| line.time_added | Now ready around {time}. | Not a flag; while the moved time is in the future (so only while Received or Being made). Replaces "Ready around {time}" on ASAP orders; added under "Pickup at {time}" on scheduled orders |
| flag.pickup_overdue | Pickup overdue | |
| item.unavailable | Unavailable | Also used for menu entries on T5 |
| item.swapped | Swapped | |
| item.item_refunded | Item refunded | Never "Refunded" for an item |
| item.swapped_from | Swapped from {old item} | Stays for the order's life; never chains |
| order.number | Order {n} | Never "#42" |
| order.item_line | {quantity} x {menu item} | Options below, in menu order |
| order.pickup.asap | ASAP | |
| order.pickup.scheduled | Pickup at {time} | Always kept, even after Add 5 min |
| order.ready_by.asap | Ready around {time} | ASAP only, and only while Received or Being made: not shown on Ready, Picked up or Canceled cards, or in T4 (contract §3, Phase 4 clarification; 3.2). {time} is the current ready-by time: after Add 5 min, when the moved time passes and Running late shows again, this line comes back with the moved time (OC-25) |
| order.start_by | Start by {time} | Scheduled orders only |
| ts.placed | Placed {time} | |
| ts.started | Started {time} | A timestamp, never a status |
| ts.ready | Ready {time} | Always with a time |
| ts.picked_up | Picked up {time} | |
| ts.cancelled | Canceled {time} | |
| pay.paid | Paid | |
| pay.partly_refunded | Partly refunded | |
| pay.refunded | Refunded | |
| pay.refund_in_progress | Refund in progress | |
| pay.total | Total {amount} | |
| pay.total_refunded | Total refunded {amount} | Only when above zero. Shown while "Refund in progress" too, with {amount} as it will be (OC-32, contract §3) |
| refusal.barista | Order {n} changed before your tap went through. It's now {status}. | §5.8; conflicts only, not duplicates |
| conn.first_load_offline | Can't load orders. The tablet is offline. | No "Last updated" |
| conn.offline | Tablet offline. Last updated {time}. Orders may be out of date. | |
| conn.reconnecting | Reconnecting… | |
| conn.paused | Customers can't order ahead until the tablet is back online. | After 2 min offline, tablet's own count (drives only this line) |
| conn.back_online | Back online. | If the server pause state fetched on reconnect says ordering wasn't paused |
| conn.back_online_resumed | Back online. Customers can order again. | If the server pause state fetched on reconnect says ordering was paused (S6) |

### 4.2 Tablet copy (new, screen-specific)

| Key | Text | Notes |
| --- | --- | --- |
| start.heading | Orders | Also the T1 heading |
| start.body | Tap Show orders so the tablet can play order sounds. | |
| start.button | Show orders | Avoids "Open" (a word to avoid for Received) |
| list.loading | Loading orders… | |
| list.first_load_offline.body | Trying again automatically. If this keeps happening, check the tablet's Wi-Fi. | Under conn.first_load_offline |
| list.empty.title | No orders right now. | Also outside ordering hours (S9) |
| list.empty.body | Orders appear here as soon as customers pay. | Avoids "New" |
| list.empty_later.title | Nothing to make right now. | |
| list.empty_later.body | Next: Order {n} for {first name}, start by {time}. | |
| list.later_today.count | Later today ({count}) | |
| list.later_today.next | Next start by {time} | |
| cue.arrival | Just in | Attention cue; clears on first touch. Kept through a reload by the tablet's own record, not the server (2.5 rule 8) |
| cue.start_by | Time to start | Attention cue at S8; clears on first touch. Kept through a reload as cue.arrival (2.5 rule 8) |
| cue.change | Check this order | Attention cue; clears on Got it, or when the closing sweep cancels the order (2.3 rule 3) |
| changes.one | 1 order to check | T1b when exactly one order has changes waiting. Counts orders, not changes (2026-12-05a; was "1 change to check") |
| changes.many | {count} orders to check | {count} = number of orders with changes waiting, each order once (2026-12-05a; was "{count} changes to check"). Translation: use the language's plural rules |
| sound.off | Order sounds are off. | |
| sound.turn_on | Turn on sounds | |
| undo.countdown | {s} s left | On the card next to "Undo", 10 to 0. Announced once at the start, not every second |
| undo.too_late | Too late to undo. Order {n} is {status}. | Only for an Undo after the 10 s window. An Undo refused because the order moved on uses refusal.barista |
| offline.times_up.flag | Swap or refund needed. Waiting for {first name} | OC-38. Exact string, no minutes and no final period. Shown instead of flag.swap_or_refund_needed.barista when the local countdown ends while offline; the words are the contract flag's, only "({m} min left)." is dropped |
| offline.times_up | Time's up. Waiting to reconnect. | OC-38. The next line of the flag detail, directly under offline.times_up.flag; shown until reconnect, then the server result |
| blocked.mark_ready | Can't mark ready until {first name} chooses a swap or refund. | Next to the blocked "Mark ready". Also the second line of the message strip, under refusal.barista, when Mark ready is refused because an item became Unavailable first (OC-48) |
| blocked.offline | Can't be used while the tablet is offline. | Next to every blocked action while the tablet has no connection, including while it retries (T1d-1, T1d-2) |
| blocked.refreshing | Can't be used until the tablet is back online. | T1-6 (UI T5). Replaces blocked.offline next to every blocked action, including "Got it", once the connection is back but open orders are still being fetched. Goes when the fetch finishes. "Back online" as in the glossary (connected and fetched) |
| blocked.choose_first | Choose what can't be made first. | Next to the blocked confirm in T3 |
| busy | Updating… | Screen-reader text for any button in progress |
| action.failed | Couldn't update Order {n}. Try again. | |
| action.try_again | Try again | |
| picked_up.moved | Order {n} moved to Finished today. | |
| finished.empty | No finished orders yet today. | T4-1 |
| t3.heading | What can't you make? | |
| t3.choice.item | {menu item}, whole item | |
| t3.choice.option | {option} only | |
| t3.this_order | On this order: {item list}. We'll ask {first name} to choose a swap or a refund. | {item list} = item lines, e.g. "2 x Latte, 1 x Flat white" |
| t3.other_orders | Affects {order list}. We'll ask each customer to choose a swap or a refund. | {order list} = "Order {n} ({first name})", comma-separated, all listed |
| t3.no_other_orders | No other open orders include it. | |
| t3.menu_effect | Customers can't order it until you make it available again on the Menu screen. | |
| t3.keep | Keep item | Back out; never "Cancel" |
| menu.link | Menu | |
| menu.link.count | Menu ({count} unavailable) | When count is above zero |
| menu.body | Mark anything you can't make right now. Customers can't order it until you make it available again. | |
| menu.note | Making something available again doesn't change open orders. | |
| menu.loading | Loading menu… | |
| menu.load_failed | Couldn't load the menu. Try again. | |
| menu.failed | Couldn't update the menu. Try again. | |
| t6.heading.item | Mark {menu item} unavailable? | |
| t6.heading.option | Mark {option} unavailable? | |
| t6.orders | Affects {order list}. We'll ask each customer to choose a swap or a refund. | Same as t3.other_orders |
| t6.no_orders | No open orders include it. | |
| t6.menu_effect | Customers can't order it until you make it available again. | |
| t6.keep | Keep available | Back out |
| menu.done.item | {menu item} is unavailable. Customers can't order it. | After B6 or B8 |
| menu.done.option | {option} is unavailable. Customers can't choose it. | After B6 or B8 |
| menu.available.item | {menu item} is available again. | After B9 |
| menu.available.option | {option} is available again. | After B9 |
| nav.back | Back to orders | |
| nav.close | Close | T2 |
| detail.heading | Order {n}, {first name} | |
| passcode.* | (20 keys, `passcode.checking` to `passcode.signed_out.paused`, plus `title.passcode`) | **Source of truth: [passcode.md](../passcode.md) section 4.1**, not repeated here, so the wording can't drift. The passcode step reuses `start.button` "Show orders", `start.heading`, `conn.first_load_offline` and `list.first_load_offline.body` unchanged. Added 2026-12-10a |

### 4.3 Screen-reader announcements (tablet copy)

Each one gives the order number, the status label, and the reason or flag label where there is one (Design Systems). Status, reason and flag labels inside them are contract copy.

| Key | Text | When |
| --- | --- | --- |
| a11y.arrived | Order {n} for {first name}, Received. {pickup time}. | C1. {pickup time} = "ASAP" or "Pickup at {time}" |
| a11y.start_by | Order {n} for {first name}, Received. Start by {time}. | S8 |
| a11y.status | Order {n}, {status}. | B1–B5, S10 not announced separately |
| a11y.undo_open | Order {n}, {status}. Undo for 10 seconds. | After B1, B3 (once) |
| a11y.cancelled | Order {n} for {first name}, Canceled, {barista reason label}. | C3; last item refunded; S4 (S4 has no alert but is still announced) |
| a11y.swapped | Order {n}, {status}. Swapped: {new item}. Swapped from {old item}. | C5 |
| a11y.item_refunded | Order {n}, {status}. Item refunded: {item}. | C6, S1 |
| a11y.unavailable | Order {n}, {status}, Swap or refund needed. | B6, B8, per affected order |
| a11y.flag | Order {n}, {status}, {flag label}. | S2, S3 |
| a11y.time_added | Order {n}, {status}. Now ready around {time}. | B7 |
| a11y.offline | Tablet offline. Last updated {time}. Orders may be out of date. | §5.5 |
| a11y.back_online | Back online. / Back online. Customers can order again. | §5.5, S6 |
| (passcode step) | No new `a11y.*` keys. The passcode messages announce themselves (urgent live, once: T0-7, T0-9, T0-10, T0-13, T0-14; polite live, once: T0-12) or are read by focus (T0-5, T0-11, Focused, no live announcement). The lockout countdown and "Checking…" aren't announced as they change. See passcode.md 4.2 | 2026-12-10a |

### 4.4 Glossary

Revision 4 of the glossary covers every term this file uses: Menu screen, Later today, Finished today, start-by time, time-added line, make available, back online, acknowledge, ready confirmed (internal). No new glossary terms are needed. The cue texts ("Just in", "Time to start", "Check this order") are screen copy, not named things, and stay in this copy deck only (answered in section 7). The tablet's base title "LEVEL Brew counter" (4.5) is an app name, not a glossary term. **Added to the glossary (2026-12-10b, decided by the Chief of Staff; additive only):** "passcode" and "signed out", tablet only, with the words to avoid (PIN, password, log in, lock, token); see passcode.md 4.4 and `docs/ux/order-ahead/glossary.md`.

### 4.5 Page titles (2026-12-05c, WCAG 2.2 criterion 2.4.2)

The browser tab title (`<title>`) says which screen the tablet is on, so a screen-reader user can tell the screens apart and the tablet can't be mistaken for the customer site in the browser's tab list or history. Same pattern as the phone (phone flow 5.5): the screen's name first, then the app's name.

**4.5.1 Base title and format**

| Key | Text | Notes |
| --- | --- | --- |
| app.title | LEVEL Brew counter | **New app-name wording (T copy), for the Chief of Staff to confirm.** The tablet's name: the static `<title>` before the app draws a screen, the fallback when no screen title applies, and the `{app title}` part of every screen title. "counter" because the tablet lives at the counter and this file already calls it the counter tablet; it tells the tablet apart from the customer site "LEVEL Brew" (phone `app.title`). Not "LEVEL Brew orders" (the tablet shell's `index.html` says "Kirk's Cafe counter" today; Build changes it, see rename-to-level-brew.md): every T1 title would read "Orders · LEVEL Brew orders". **2026-12-12 (rebrand):** name part only; was "Kirk's Cafe counter". Straight apostrophe, lowercase "counter", no period. Not a glossary term. The tablet has no install name (no manifest), so this is its only app-name key. |
| title.format | {screen title} · {app title} | Same as the phone. {screen title} = the screen's `title.*` key below, filled in; {app title} = `app.title`. Separator: space, middle dot (·, U+00B7), space. The "no ·" rule in Design System components.md §8 covers visible timestamps only. |

**4.5.2 Title for each screen**

| Screen | Key | {screen title} | Full title example | Notes |
| --- | --- | --- | --- | --- |
| T0 Start screen | title.orders | Orders | Orders · LEVEL Brew counter | Same words as `start.heading`. T0 and T1 share the heading, so they share the title: T0 is the way in to the order list, not a different place. Also for T0-1, T0-2 and T0-3. |
| T0 passcode step (T0-4 to T0-14, T0-17) | title.passcode | Barista passcode | Barista passcode · LEVEL Brew counter | **Added 2026-12-10a.** Same words as `passcode.heading`. One title for every state of the step (wrong, locked out, checking, signed out: no states or counts in the title). Set in the same step as focus when the step appears, including when it replaces T1 after a sign-out. Never announced. |
| T1 Order list | title.orders | Orders | Orders · LEVEL Brew counter | Same words as `start.heading`. Unchanged by loading, empty, offline, reconnecting, sound blocked, Later today open or closed, and new orders or changes waiting (no counts in the title). T1a to T1f are parts of T1 and never change it. |
| T2 Order detail | title.order | Order {n}, {first name} | Order 42, Sam · LEVEL Brew counter | Same words as `detail.heading`. Also for the read-only T2 opened from T4. Unchanged by any order state, including when the order leaves the list while T2 is open (2.16). |
| T3 Mark unavailable from an order | none | — | Order 42, Sam · LEVEL Brew counter | A dialog on T2: keeps `title.order`. |
| T4 Finished today | title.finished | Finished today | Finished today · LEVEL Brew counter | Same words as `screen.finished_today`. Also when empty (T4-1). |
| T5 Menu screen | title.menu | Menu | Menu · LEVEL Brew counter | Same words as `screen.menu`. Unchanged by loading, failure or menu results. |
| T6 Mark unavailable from the Menu screen | none | — | Menu · LEVEL Brew counter | A dialog on T5: keeps `title.menu`. |

**4.5.3 When the title changes**

1. **On every screen change, and only then.** Set the title when T0, T1, T2, T4 or T5 is shown, by any route ("Show orders", an order card, the changes summary, "Close", "Back to orders", the browser's back button, a reload). Set it in the same step as the screen's focus handling, so it's already right when focus lands.
2. **Dialogs and parts of a screen don't change it.** T3, T6, the connection banner, the message strip, the changes summary and Later today keep the title of the screen they're on.
3. **States don't change it.** Loading, empty, offline, reconnecting, status changes, flags, cues, Undo, "Got it", arrivals and changes waiting leave the title as it is. The announcements (4.3), sounds and attention cues (2.5) already cover these. No counts, status words or symbols are added to the title (no "(2) Orders"): a changing title would be a second, unreliable alert channel.
4. **No announcement.** A title change is never sent to a live region and never moves focus.
5. **Fallback.** `app.title` "LEVEL Brew counter" on its own is the static title before the app has drawn a screen, and is used if a screen's placeholder can't be filled. T2 always has {n} and {first name}, because it only opens from an order the tablet already shows.

---
