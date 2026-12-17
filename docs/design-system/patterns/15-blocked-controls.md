> Part of [Patterns](../patterns.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

## 15. Blocked controls

**Uses:** [button](../components/01-button.md#1-button) "can't be used" state and blocked reason; the same for the [quantity stepper](../components/04-quantity-stepper.md#4-quantity-stepper) and [option chooser](../components/03-option-chooser.md#3-option-chooser) "can't be chosen".

For every place a flow says a control "can't be used" (phone flow §4 "Blocked controls"; tablet flow §2.14, §3).

- The control stays visible and focusable (`aria-disabled="true"`), in the "can't be used" look.
- The reason is visible text right next to it (phone: under; tablet: beside), `--type-body-size`, `--color-text-muted`, linked with `aria-describedby`. Words from the copy deck (`blocked.*`).
- One reason may serve every blocked control in the same action area (an offline order card, the offline order page), and names only the actions the state allows (phone `blocked.order_offline`).
- **A blocked list** (0.3.1, phone P6-S5 swap picker offline): one reason for the whole list, placed directly above the list's rows (after the time-left line) so it is seen before a long list, and linked from **every** row with `aria-describedby`. Each row is a [navigation row that can't be used](../components/06-list-row.md#6-list-row) (no `href`, `role="link"`, `aria-disabled`, still focusable, text kept readable in `--color-text-muted`). When the list unblocks and refreshes, focus stays on the focused control if it still exists (rows matched by item identity, not position); otherwise it moves to the list's heading (`tabindex="-1"`), with no extra announcement (phone flow 2026-12-04e, P6-S5).
- When the condition clears, the control becomes usable in place and the reason goes; no announcement needed unless UX lists one. When one blocking condition gives way to another (tablet offline to refreshing, T1-6), the reason text is **replaced in place** under the same id, so `aria-describedby` keeps working.
- **Exception: another action in the same area is in progress** (0.3.0). While one button in an action area is loading (a card's actions, a swap-or-refund notice, a dialog), the others are `aria-disabled` with **no written reason**: the loading button and its announced busy text are the reason, and the wait is short. They ignore taps at once, but take the "can't be used" look only once the wait passes `--loading-show-delay`, so a quick reply doesn't flash the area gray. If the result is unknown and the app re-checks first (tablet flow §2.15), the same rule holds until the check ends.
- A blocked control drawn with the button's as-link option has no `href` while blocked (components.md §1, "A blocked link").

---
