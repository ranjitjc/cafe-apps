> Part of [Components](../components.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

## 11. Toast

**For:** a short, non-blocking confirmation of something the person just did, optionally with one action: on the tablet, the message strip's confirmations ("{menu item} is unavailable. Customers can't order it." with "Make available" after T3 only; "{option} is available again."; "Order {n} moved to Finished today.").

**When a toast gets an action (0.3.0):** only when the action is **not** already on screen. After T3 (Mark unavailable from an order, T1f-4) the barista is on T2, so the toast offers "Make available". After T6 (from the Menu screen, T6-4) the same row's "Make available" is right there and gets focus, so the toast is message only: a second target for the same action would add nothing.
**Not for:** errors, refusals or anything the person must read or act on (use a [banner](09-banner.md#9-banner)); Undo on the tablet (Undo lives on the order card, tablet flow §2.12); the only place a status appears; offline.

**Anatomy:** container (`--color-surface-inverse`, `--radius-lg`, `--shadow-overlay`, max width `--toast-max-width`, padding `--space-3` `--space-4`); message (`--color-text-inverse`, `--type-body-size`); optional action button (quiet style in `--color-text-inverse`, underlined, `--target-min` tall).

**Variants:** message only; message with action.

**Placement:** bottom center on phone, above any sticky bottom bar and safe area; bottom right on tablet. One toast at a time; a new one replaces the old. `--z-toast`. While a toast shows, its height is added to the scroll container's `scroll-padding-bottom`, so a focused element is never hidden under it (WCAG 2.4.11; patterns.md §1, "Sticky parts and focus").

**States and timing**

| State | Behavior |
| --- | --- |
| Entering / leaving | `--duration-base`; instant under reduced motion |
| Shown | At least `--toast-duration`; the timer pauses while it has focus or hover. An action in a toast must also be available somewhere permanent (the "Make available" shortcut is also on the Menu screen), so its disappearing never blocks the task (WCAG 2.2.1) |
| Action focus | focus ring in `--color-focus-inverse` (9.34 on inverse) |

**Tokens:** `--color-surface-inverse`, `--color-text-inverse`, `--color-focus-inverse`, `--radius-lg`, `--shadow-overlay`, `--toast-max-width`, `--space-3`, `--space-4`, `--target-min`, `--type-body-size`, `--z-toast`, `--duration-base`, `--toast-duration`.

**Accessibility:** rendered into a persistent `role="status"` container (polite). Never steals focus. The action is reachable by keyboard; if the toast disappears while the action has focus, focus returns to the element that triggered it. Text on inverse 15.08.

**Content rules:** one short sentence; words from the UX copy deck.

| Do | Don't |
| --- | --- |
| Use a toast for confirmations the person can safely miss. | Put "Payment failed" or a barista refusal in a toast. |
| Keep any toast action available elsewhere too. | Make a toast the only way to do something. |

---
