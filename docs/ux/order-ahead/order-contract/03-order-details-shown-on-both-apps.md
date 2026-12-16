> Part of [Order-ahead order contract](../order-contract.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

## 3. Order details shown on both apps

Both apps show the same facts with the same names. The Phase 2 flows decide layout and emphasis per device; neither app may rename these.

| Detail | Label used on both apps | Suggested field | Customer phone | Counter tablet | Notes |
| --- | --- | --- | --- | --- | --- |
| Customer first name | (none; the name itself is shown) | `customerFirstName` | Yes, as "for {first name}" on the order | Yes, prominent, used to call the customer | Guests type it; account holders get it from their account (brief, decision 8). Required, up to 20 characters; the server enforces this and refuses a checkout without a valid first name. The phone requires a valid first name before the customer can pay, so the contract defines no new message; if the server guard ever fires, see G1 in 5.6. |
| Order number | "Order {n}" | `orderNumber` | Yes, prominent | Yes, prominent | Restarts at 1 each day (Assumption A3). Used with first name at the counter. Spoken and shown as "Order 42", not "#42". |
| Items | (list) | `items[]` | Yes | Yes | Each item: quantity, menu item name, options, price. Format: "2 x Latte" then options. Quantity is 1 to 10 per item; the server enforces this and refuses a checkout outside it. The phone stops the customer going outside the limit, so the contract defines no new message; if the server guard ever fires, see G1 in 5.6. |
| Options | (listed under each item) | `items[].options[]` | Yes | Yes | Listed in menu order, e.g. "Large, Oat milk, Extra shot". |
| Item state | Unavailable / Swapped / Item refunded (section 2.4) | `items[].state` | Yes | Yes | Normal items show nothing extra. A swapped item shows the new item and "Swapped from {old item}", following the "Swapped from" rule in 2.4. |
| Pickup time | "ASAP" or "Pickup at {time}" | `pickupTime` (`asap` or a time) | Yes | Yes | Scheduled only later the same day (brief, decision 3). The customer picks a scheduled time with the "Later today" choice. "Pickup at {time}" is always kept for scheduled orders, even after Add 5 min. Shown in every status. |
| Ready-by time | ASAP: "Ready around {time}". Scheduled: not shown separately (the pickup time is the ready-by time). After Add 5 min: the time-added line "Now ready around {time}." | `readyBy` | Yes, while Received or Being made | Yes, while Received or Being made | One ready-by line at a time, the same on both apps. On ASAP orders the time-added line **replaces** "Ready around {time}" while the moved time is in the future (5.3). Scheduled orders keep "Pickup at {time}" and add the time-added line under it. **Which statuses (Phase 4 clarification):** the ready-by line shows only while the status is Received or Being made. On Ready, Picked up and Canceled it is not shown on either app; the timestamps ("Ready {time}", "Picked up {time}", "Canceled {time}") say what happened instead. If an Undo of Mark ready (B4) returns the order to Being made, the ready-by line comes back (with Running late if the ready-by time has passed). `readyBy` itself is still kept in the data. |
| Start-by time | "Start by {time}" | `startBy` | No | Yes, scheduled orders only | Pickup time minus the fixed preparation time (A2). Drives the Later today rule (2.2). |
| Status | One of the five labels | `status` | Yes, with customer description | Yes, label only (plus action buttons) | See section 6. |
| Flags | Swap or refund needed / Running late / Pickup overdue | `flags[]` (worked out by the server, ground rule 8) | Swap or refund needed, Running late; Pickup overdue as a reminder line, no label | All three | Pickup overdue reminder: proposal, OQ 13. |
| Cancellation reason | Customer or barista reason label (section 2.3) | `cancellationReason` | Yes, when Canceled | Yes, when Canceled | |
| Payment state | Paid / Partly refunded / Refunded / Refund in progress | `paymentState` | Yes, with amounts | Yes, label only | Tablet doesn't need card details; there are none in the stub. |
| Total paid | "Total {amount}" | `totalPaid` | Yes | Yes | Currency per Assumption A9. |
| Total refunded | "Total refunded {amount}" | `totalRefunded` | Yes, when above zero | Yes, when above zero | Sum of all item refunds, swap price differences and full refunds, **including any still in Refund in progress** (Phase 4 clarification): while a refund is in progress both apps show the amount as it will be, and S7 changes only the payment state. |
| Placed at | "Placed {time}" | `placedAt` | Yes | Yes | Time the server created the order (payment succeeded). |
| Started at | "Started {time}" | `startedAt` | No (status is enough) | Yes | A timestamp, not a status. Cleared if Start making is undone. |
| Ready at | "Ready {time}" | `readyAt` | Yes, once Ready | Yes | A timestamp shown next to the status. Cleared if Mark ready is undone. |
| Picked up at | "Picked up {time}" | `pickedUpAt` | Yes | Yes | |
| Canceled at | "Canceled {time}" | `cancelledAt` | Yes | Yes | Field name keeps its spelling (revision 5): data keys and field names don't change; only the shown text does. |
| Last updated | "Last updated {time}" | (client-side) | Only while offline or reconnecting, after a first load | Only while offline or reconnecting, after a first load | See 5.5, including the first-load variant. |
| Acknowledged | (not shown as text) | `acknowledgedChanges` (server, tablet-only) | No | Used to decide which changes still need "Got it" | Ground rule 4. |

Times are shown as clock times in the cafe's local time (Assumption A8).

**How `{time}` is written (revision 5):** 12-hour clock, `en-US`, the default for both apps: "7:30 AM", "12:15 PM", "2:30 PM". Hour with no leading zero, always two-digit minutes ("7:00 AM", never "7 AM"), a space, then capital "AM" or "PM" with no periods. Never the 24-hour clock. This applies to every `{time}` in this contract and both flows: "Ready around {time}", "Now ready around {time}.", "Pickup at {time}", "Start by {time}", "opens at {time}", "We've got your order for {time}.", "{time} isn't available anymore.", "Last updated {time}" and every timestamp ("Placed {time}", "Started {time}", "Ready {time}", "Picked up {time}", "Canceled {time}"). It sits alongside the `{amount}` rule ("$4.60", Assumption A9): both use `en-US`. Internally every order also has an **order ID** (unique, never shown to people; see glossary) and a version number the server increases on every change (used for first-request-wins, section 5.8).

---
