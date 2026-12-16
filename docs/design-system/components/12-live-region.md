> Part of [Components](../components.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

## 12. Live region

**For:** telling screen-reader users about changes they didn't trigger or can't see: an order's status changing, a new order or cancellation on the tablet, the quantity after a stepper tap, a button entering its loading state.
**Not for:** visible messages that already have their own live role (`role="alert"` or `role="status"` banners), or that take focus: focus reads them, so they are **never** sent to either live region, whatever their priority in the flow ([banner](09-banner.md#9-banner), "How a banner is announced", Focused mode; phone flow §5.4 rule 3); or that the flow doesn't announce at all (phone P6-N9, read in page order; 0.6.5). Don't announce twice.

**Anatomy:** visually hidden containers present from page load: one polite (`aria-live="polite"`, `aria-atomic="true"`) per app; on the phone, also one assertive (`aria-live="assertive"`) for the urgent announcements UX lists.

**Variants (0.6.5: agrees with §9 and phone flow 2026-12-07e §5.4, §5.4.2 and §6 item 4)**

| Region | What goes in it | What never goes in it |
| --- | --- | --- |
| **Assertive** (phone only) | Only the flow's plain **"Urgent"** announcements, which have no focused message of their own: Ready on ready confirmed (`a11y.status`), Swap or refund needed per item (`a11y.unavailable`), the 1-minute warning (`countdown.one_minute`), Canceled with its reason (`a11y.cancelled` for P6-22 to P6-25) | Any **"Urgent (focus)"** message: the too-late message (P6-C4, P6-C5), the system-cancellation conflict (P6-26, P6-C6, P2-12), canceled while offline (P6-N4), Payment failed (P5-12), connection dropped (P3-7, also from P5-15), refused before payment (P3-8 to P3-11a, P4-6), "We've already refunded {item}." (P6-18), a change that didn't go through (P6-27 to P6-29), the swap and item-refund confirmations (P6-14 `swap.success`, P6-16 `refund.item_success`, on every route; 0.6.5, flow 2026-12-07e), and P6-17 when it closes a picker or swap mode. These are **read by focus** and sent to no live region. Also never a follow-on announcement (below) |
| **Polite** (both apps) | Everything else the flow lists as polite, including P6-17 (`refund.window_ended`) when no swap picker or swap mode was open, and the follow-on `a11y.cancelled` after P6-26 / P6-C6 / P2-12. Tablet: every announcement (tablet flow §4.3) | Focused messages (since 0.6.5 including P6-14 and P6-16); text already in a `role="alert"` or `role="status"` banner; anything the flow marks **not announced** (phone P6-N9 `order.saved_here`, part of the order page's first load; §9 "First-load banners that aren't announced") |

**Follow-on announcements** (phone flow §5.4 rule 5, 2026-12-07d): an announcement that follows a focused message (only `a11y.cancelled` after the system-cancellation message) is **polite**, and is set only **after** focus has moved to the message (the frame after the focus call, or later), so it queues behind the message instead of cutting it off. Never assertive.

**States:** empty; message set (cleared and re-set to repeat the same text); queued messages are combined or the latest wins to avoid floods (tablet: batch several changes into one message).

**Tokens:** none visible (standard visually-hidden technique, not `display: none`).

**Accessibility:** announcements start with what matters ("Order 42, Being made."); they follow the visible change; they never announce something not on screen; countdowns are never announced on each tick. Each change is announced once; reconnecting doesn't re-announce an unchanged state.

**Content rules:** wording from UX (phone flow §6.4, tablet flow §4.3); status words from the contract by key.

| Do | Don't |
| --- | --- |
| Batch tablet announcements when several orders change at once. | Make every order card a live region. |

---
