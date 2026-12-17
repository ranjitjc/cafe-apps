> Part of [Patterns](../patterns.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

## 18. Tablet message strip

**Uses:** [toast](../components/11-toast.md#11-toast) for confirmations; [banner](../components/09-banner.md#9-banner) (error) for refusals and failures.

The tablet flow's "message strip" (T1f) is **not a separate component**: each message maps to an existing one by what it asks of the barista.

| Message (exact) | Maps to | Placement | Clears |
| --- | --- | --- | --- |
| "{menu item} is unavailable. Customers can't order it." / "{option} is unavailable. Customers can't choose it." after **T3** (T1f-4) | Toast, with action (quiet "Make available", accessible name "Make available, {menu item}" / "Make available, {option}", 0.3.0) | Bottom right | After `--toast-duration` (paused on focus); "Make available" is also on the Menu screen |
| The same message after **T6** (T6-4, on the Menu screen) | Toast, message only (the row's own "Make available" is on screen and has focus; components.md §11) | Bottom right | After `--toast-duration` |
| "{menu item} is available again." / "{option} is available again." | Toast, message only | Bottom right | After `--toast-duration` |
| "Order {n} moved to Finished today." | Toast, message only | Bottom right | After `--toast-duration` |
| "Order {n} changed before your tap went through. It's now {status}." (with the `blocked.mark_ready` second line on OC-48) | Error banner | Inline for the order (below) if its card is still on the board; else page-level under the header (OC-31; OC-34, whose mode is chosen when it appears, below) | Inline: see "Inline order messages" below. Page-level: on the barista's next action anywhere |
| "Too late to undo. Order {n} is {status}." | Error banner | Inline for the order (below) | See "Inline order messages" below |
| "Couldn't update Order {n}. Try again." with "Try again" | Error banner with secondary "Try again" | Inline for the order (below) | See "Inline order messages" below |
| "Couldn't update the menu. Try again." with "Try again" | Error banner with secondary "Try again" | Inline on the Menu screen (or in T6) | On "Try again" success, or when the barista leaves T5 (or closes T6) |
| Duplicate refused | Nothing (refused quietly) | — | — |

- Undo never uses the strip (it lives on the card).
- Errors never go in a toast.
- Refusal and failure banners are **never cleared by a timer** (tablet flow §2.15, T1f-1, T1f-3). The menu failure clears on "Try again" success or leaving T5 (or closing T6); the page-level refusal on the barista's next action anywhere; inline order messages as below.

**Inline order messages (0.6.1; tablet flow §2.15, 2026-12-07c, which has the full rule and decides wherever this summary is shorter).** Applies to the barista refusal message (T1f-1, OC-16, OC-20, OC-34, T3-6; OC-48 with its second line), "Too late to undo…" (OC-15) and "Couldn't update Order {n}…" (T1f-3, OC-24).

- **One per order.** It belongs to the order, not the screen: shown on its card on T1 and, while the order is open, in T2, in the same place (above the actions). A new message for the same order replaces it. OC-48's two lines always clear together.
- **Clears when** the barista's next action **on that order**, on the card or in T2, succeeds (or is refused quietly as a duplicate). An action that is refused or fails replaces it with the new message instead. It stays in place while that action is in progress.
- **Also clears when** the order changes on its own so the message is **no longer true** (for example its `{status}` is no longer the one named, or "Mark ready" is no longer blocked on OC-48), with no announcement of its own; and on a **reload**.
- **Doesn't clear on:** opening or closing T2, opening T3 then "Keep item", going to T4 or T5 and back, expanding Later today, an action on **another** order, menu actions, a tap on a blocked (`aria-disabled`) control, going offline and reconnecting by itself, or a **timer**.
- **Focus:** never moved to an inline message; its `role="alert"` announces it once. Focus **stays on the control the barista tapped** while it is still on screen, usable or `aria-disabled` with its blocked reason (for T3-6 that control is the item's "Mark unavailable" in T2 that opened T3). If that control is **gone**, focus goes to the **order's main action** in the same card or T2: the first of these the order shows (tablet flow §2.15 focus rule 2, 2026-12-07d; 0.6.3):
  1. its primary [button](../components/01-button.md#1-button) ("Start making", "Mark ready", "Mark picked up") if it can be used;
  2. "Got it", whenever the order shows it (secondary, but chosen before a blocked primary);
  3. its primary button shown blocked (`aria-disabled`, described by its blocked reason; it stays focusable, [§15](15-blocked-controls.md#15-blocked-controls));
  4. any other action left for the order, the first in reading order ("Add 5 min" on the card, another item's "Mark unavailable" in T2);
  5. if the order has no action left: the card's "Order {n}" open link on T1, or the T2 `<h1>` (`tabindex="-1"`, §1).

  Offline doesn't change the choice (blocked controls stay focusable). This applies only while the card is still on the board, or in T2; if the action took the card off the board, the "card leaves the board" rule below applies instead. Only the **page-level** message (card has left the board: OC-31, and OC-34 when focus rule 3 applies, below) receives focus, made focusable with `tabindex="-1"`; because focus reads it, it has **no `role`** (not `role="alert"`), so it is read once (components.md §9, "Focused", 0.6.2). A message appearing or clearing never moves focus or the scroll position otherwise.
- **OC-34 page-level message: its mode is decided when it appears (0.6.4; components.md §9, "Never switch modes on the same element"; tablet flow OC-34).** When a result fetched after a reconnect refuses an action on an order that has already left the board, the page-level message is rendered in one of two modes, chosen at the moment it is shown, and never switched afterwards:
  - **Focused**, when focus rule 3 moves focus to it (focus was still on that order's card when the result arrived; tablet flow OC-34): `tabindex="-1"`, **no `role`**, standard focus ring; insert, then focus it in the next frame; focus reads it; nothing sent to the live region. Same markup as OC-31.
  - **Urgent live**, when focus is **not** moved (the late result arrives while the barista has moved focus elsewhere, so focus stays there): `role="alert"`, **no `tabindex`**, never focused; the alert announces it once. The `role="alert"` container is in the page before its text is set (components.md §9, "Live banners are in the page before their content").

  Either way it looks the same (page-level Error banner under the header) and clears the same way as OC-31 (the barista's next action anywhere). A later message replacing it is a new element in its own mode.
- **When a card leaves the board while focus is in it** (tablet flow §2.15 **focus rule 5**, 2026-12-07e; 0.6.3; the flow has the full rule). If focus is on the card or a control in it when the order leaves T1, and there is no page-level message (OC-31 takes focus instead), focus moves to the first of these **still on T1**:
  1. the **next card in the same group** (the card that now follows the removed card's place, in the group's sort order);
  2. the **previous card** in that group, if the removed card was the last;
  3. that **group's heading** (`<h2>`; an empty status group keeps it, [§3](03-empty-state.md#3-empty-state), T1-9), or for Later today its show and hide [button](../components/01-button.md#1-button) ([§16](16-collapsible-group.md#16-collapsible-group)); if Later today is no longer rendered (T1c-3), go on to step 4;
  4. the **list heading**, the T1 `<h1>` "Orders" (for example when the board now shows T1-3 or T1-4).

  On a card, focus lands on its "Order {n}" open link ([order card](../components/07-order-card.md#7-order-card), "Open link"), so the order is named. A heading that takes focus this way gets `tabindex="-1"` (out of the tab order) and the standard focus ring (`--color-focus`, `--focus-ring-width`, `--focus-ring-offset`); the show and hide button is already focusable. The move scrolls the target into view clear of the sticky header ([§1](01-page-layouts.md#1-page-layouts), "Sticky parts and focus"). It applies whatever took the card off: "Mark picked up" (OC-18), "Got it" on a Canceled order (OC-23), a "Try again" that completes either, the closing sweep (OC-29, OC-30) or the state fetched after a reconnect (OC-34), including when that action also cleared the card's inline message (the message leaving with its card is not "a message clearing"). If focus wasn't in the card, it stays where it is. Announcements are the flow's, unchanged by this rule.
  - **In T2:** the order leaving the board doesn't close T2; T2 shows the final state, read-only, with focus on the T2 `<h1>` (main-action step 5 above). When the barista then taps "Close", focus on T1 goes where this rule would have sent it, from the place the card had.

---
