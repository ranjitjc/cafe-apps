> Part of [Patterns](../patterns.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

## 13. Announcing changes

**Uses:** [live region](../components/12-live-region.md#12-live-region).

| App | What is announced | How |
| --- | --- | --- |
| Phone, order page | Order number, status label, reason or flag label (phone flow §6.4); descriptions aren't read | Assertive region for UX's urgent list; polite for the rest |
| Phone, elsewhere | Banners (own roles); stepper values ("Quantity {quantity}"); items added to and removed from the cart; loading start and result | Polite |
| Tablet | Arrivals, start-by, status changes, cancellations, customer choices, flags appearing, Undo opening, offline and back online (tablet flow §4.3) | Polite, starting with "Order {n}", batched if several arrive together |

Countdowns are never announced per tick. Each change is announced once.

**A message that takes focus is not announced** (0.6.2): focus reads it. It has no live role and is not sent to either app region (components.md §9, "How a banner is announced"; phone flow §5.4 rule 3). An announcement that follows it (phone `a11y.cancelled` after P6-26 and P6-C6) is sent only after focus has moved.

---
