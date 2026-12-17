> Part of [Components](../components.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

## 13. Countdown

**For:** showing time left on a window that ends on its own: the barista's 10-second **Undo** window and the 5-minute swap-or-refund **choice window** (contract OQ 1 and OQ 5).
**Not for:** clock times ("Ready around 10:25 AM" is plain text; [Times on one line](08.13-times-on-one-line-0-5-0.md#times-on-one-line-050)); loading progress (use the [loading indicator](14-loading-indicator.md#14-loading-indicator)).

**Anatomy:** time-left text (always present, `--font-numeric`); optional bar (track `--color-countdown-track`, fill `--color-countdown-fill`, height `--countdown-bar-height`, radius `--radius-pill`), decorative and `aria-hidden="true"`. The bar is used only with the Undo countdown; minute countdowns are text only.

**Variants (text formats; copy from the UX copy decks)**

| Variant | Text (exact) | Updates | Used in |
| --- | --- | --- | --- |
| Minutes, barista | "({m} min left)" inside the flag line | once a minute | Tablet `swap_or_refund_needed` flag (window ending soonest) |
| Minutes, customer per item | "Choose within {m} min or we'll refund it." | once a minute | Phone swap-or-refund notice (that item's window); swap picker P6-S1 |
| Minutes, customer summary | "Choose within {m} min" | once a minute | Phone "Your orders" (P7-3), window ending soonest |
| Seconds | "{s} s left" | once a second | Undo on the tablet order card, beside the Undo button |
| Seconds, wait (0.7.0) | "Try again in {s} s." (`passcode.locked_count`) | once a second, from the time the server reports, not the tablet's clock | Tablet passcode lockout (T0-10, T0-11, T0-17), under the lockout message. Text only, no bar. Not a time limit on the person: it is a security delay (WCAG 2.2.1 doesn't apply) |

{m} is whole minutes, **rounded up, never 0** (contract §5.1). While offline, the countdown keeps counting locally to the end time the server sent.

**States**

| State | Look |
| --- | --- |
| Running | text; Undo bar fill `--color-countdown-fill` |
| Final stretch | Undo bar fill `--color-countdown-fill-low` from `--countdown-low-threshold-undo` seconds. Customer per-item: the 1-minute warning line appears at `--countdown-warning-threshold-choice` ([order status](08-order-status.md#8-order-status) slot 7) |
| Ended, online | the countdown is removed and replaced by the server's result (Undo gone; the item shows "Item refunded"). The wait countdown (0.7.0) is removed with its lockout message at 0 and replaced by an info banner "You can try again now." (patterns.md §20) |
| Ended, offline | minutes stop. Phone: "Time's up. We'll show what happened when you're back online." replaces the time-left line and the 1-minute warning. Tablet: the flag detail drops its minutes ("Swap or refund needed. Waiting for {first name}") and "Time's up. Waiting to reconnect." follows as the next line (OC-38). Kept until reconnect, then the server's result |

Reduced motion: the bar jumps once per update instead of sliding, and nothing pulses (no opacity or size change). Any spinner shown with it follows the [loading indicator](14-loading-indicator.md#14-loading-indicator) rule: a static ring.

**Tokens:** `--color-countdown-track`, `--color-countdown-fill`, `--color-countdown-fill-low`, `--countdown-bar-height`, `--radius-pill`, `--font-numeric`, `--type-caption-size` or the parent's size, `--countdown-low-threshold-undo`, `--countdown-warning-threshold-choice`.

**Accessibility**
- Text uses `role="timer"` (not announced on every tick). Don't put a ticking countdown in a live region.
- Announce only meaningful thresholds through the [live region](12-live-region.md#12-live-region): the customer's 1-minute warning (once per window, urgent); Undo is announced once when it opens ("Order {n}, {status}. Undo for 10 seconds.").
- Time limits (WCAG 2.2.1): the Undo window is a convenience for the barista's own action. The customer's choice window relies on the real-time exception (contract §5.1): no "More time" action; mitigations are the 1-minute warning, the push, and the time shown as text.
- Fill on track 5.89 and 4.31 (decorative).

| Do | Don't |
| --- | --- |
| Always show the time as text. | Show only a shrinking bar. |
| Use tabular figures so digits don't jump. | Announce every second or minute. |

---
