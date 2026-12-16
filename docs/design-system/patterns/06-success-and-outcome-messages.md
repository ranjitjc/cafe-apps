> Part of [Patterns](../patterns.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

## 6. Success and outcome messages

**Uses:** the result itself first ([order status](../components/08-order-status.md#8-order-status) changes, the item shows its new tag), then a [banner](../components/09-banner.md#9-banner) or [toast](../components/11-toast.md#11-toast) if extra words are needed.

| Message (exact) | Where | Tone |
| --- | --- | --- |
| "Thanks, we'll make {new item} instead." | Phone order page, page-level | Success, **dismissible** with "Close" (accessible name "Close message"); stays until closed, replaced by another outcome, or the person leaves the page (phone P6-14). A **focused** banner on every route (no `role`, `tabindex="-1"`, nothing sent to a live region; components.md §9; phone flow 2026-12-07e, 0.6.5); after "Close", focus to the "Order {n}" heading |
| "We've refunded {amount} for {item}." | Phone order page, page-level | Success, dismissible, focused (as above; P6-16) |
| "We didn't hear back, so we've refunded {amount} for {item}." | Phone order page | Info (the customer didn't act) |
| "Order {n} was canceled: {customer reason label}." | Phone order page, after reconnect, then the Canceled view | Info |
| "{quantity} x {menu item} added to your cart." / "{menu item} removed from your cart." | Phone P1 / P3 | No banner: the visible change plus a polite live-region announcement |
| Tablet menu results and "Order {n} moved to Finished today." | Tablet | Toast ([message strip](18-tablet-message-strip.md#18-tablet-message-strip)) |

- The best confirmation is the changed thing: after "Pay and place order" the order page with status Received; after "Mark ready" the card in Ready.
- Don't confirm the same thing twice.

---
