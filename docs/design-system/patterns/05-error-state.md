> Part of [Patterns](../patterns.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

## 5. Error state

**Uses:** [banner](../components/09-banner.md#9-banner) (error, offline), [button](../components/01-button.md#1-button) (retry or way out), field errors in [forms](02-forms-and-validation.md#2-forms-and-validation).

| Error | Where | Shape |
| --- | --- | --- |
| A field is wrong | Under the field | Field error ([text input](../components/02-text-input.md#2-text-input), [option chooser](../components/03-option-chooser.md#3-option-chooser)) |
| Payment failed | Page-level on P5 | Error banner with the contract message, "Try again" (primary) and "Back to cart" (secondary) |
| An action was refused because the order moved on (contract §5.8; too-late cancel §5.2; already refunded §5.1) | Phone: page-level on the order page, focus to it. Tablet: inline for the order, on its card and in T2 ([order card](../components/07-order-card.md#7-order-card) "Action refused"; focus stays where it was, [§18](18-tablet-message-strip.md#18-tablet-message-strip)) or page-level, focus to it, when the card has left the board (OC-34's late result: focused only if focus was still on that card, else `role="alert"`; [§18](18-tablet-message-strip.md#18-tablet-message-strip), 0.6.4) | Error banner with the exact message; the screen shows the server's current state at the same time; no retry (the action is no longer allowed) |
| An action failed (server error, tablet) | Inline in the order card, dialog or Menu screen | Error banner with the copy deck message and "Try again" (secondary) |
| Can't load a screen, connected (P6-0b, T5-2) | Content area | Error banner with "Try again"; keep whatever was already on screen; `role="status"` (a load failure is not the result of an action, even when the person opened the screen) |
| Can't load, offline on first load (P1-7, P6-0a, T1 Error first load offline) | Content area | Offline banner (no "Last updated"); retries automatically |
| Server unreachable (contract §5.5), including the menu's first load (P1-8) | Page-level (P0-6), or in the content area on a first load (P1-8, with "Try again") | Offline banner with `conn.server_unreachable` "We can't take orders right now. Please try again in a few minutes." |

- Errors never use color alone: icon, message and edge.
- **Announced once, one way** (components.md §9, "How a banner is announced", 0.6.2). If focus moves to the error banner, it has **no `role`** and `tabindex="-1"`: focus reads it, and nothing is sent to a live region. If focus doesn't move, it announces itself: `role="alert"` when the error follows the person's own action, otherwise `role="status"`. Never `role="alert"` and focus together.
- Never show success that wasn't confirmed by the server (contract §5.5).

---
