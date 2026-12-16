> Part of [Components](../components.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

## 8. Order status

**The one shared order-status component** (brief: "one shared order-status component in the design system, used by both apps"). **It has the same slots, variants and tokens on the phone and the tablet**; only size tokens differ. Each slot is filled from order data by key; the only text differences are the ones the contract defines by audience (the `customer` reason label, customer descriptions, flag wording, per-item notices, the Pickup overdue reminder).

**For:** showing where an order is, when it will be ready and what's wrong with it, anywhere an order appears.
**Not for:** checkout states (the cart, which the contract's internal state name calls `Basket`; Paying, Checking payment, Payment failed): they are not orders and are never shown as a status (contract §2.1); see patterns.md, "Checkout states". Not for payment state (plain text in the [order card](07-order-card.md#7-order-card)). Not for connection state (use the offline [banner](09-banner.md#9-banner)). Not for one-off results of an action ("Thanks, we'll make {new item} instead."): those are page banners (patterns.md).

**Inputs (by key, from the orders package)**

| Input | Values |
| --- | --- |
| `status` | `received`, `being_made`, `ready`, `picked_up`, `cancelled` (required, exactly one) |
| `audience` | `customer` (phone) or `barista` (tablet) |
| `variant` | `full` or `compact` |
| `cancellationReason` | `customer`, `all_items_unavailable`, `not_made_before_closing`, `not_picked_up` (required when `cancelled`) |
| `flags` | zero or more of `swap_or_refund_needed`, `running_late`, `pickup_overdue` |
| `pickup` | `asap` or a scheduled `{time}` |
| `readyBy` | the ready-by `{time}` |
| `timeAdded` | true while the ready-by time has been moved by Add 5 min and the new time is still in the future (contract §2.1, §5.3) |
| `unavailableItems` | per Unavailable item: `{item}` and its window end time (drives `{m}`) |
| `connection` | `online` or `offline` (drives the offline countdown lines) |
| placeholder values | `{time}`, `{amount}`, `{first name}`, `{m}` |

**Key form (0.3.1, QA Checkpoint 4 note):** every input value above is the **contract key exactly as written, in snake case** (`being_made`, `picked_up`, `swap_or_refund_needed`, `all_items_unavailable`). Both apps pass these keys, and any key exposed in markup (for example a `data-status` attribute) uses the same form. Hyphenated forms appear only inside token names (`--color-status-being-made`, `--color-status-picked-up`), which the component maps to from the key; never use the hyphenated form as a status value.
