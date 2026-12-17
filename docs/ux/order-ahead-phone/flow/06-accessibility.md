> Part of [Order-ahead phone: flow, states and copy](../flow.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

## 6. Accessibility

1. **Labels.** Every input has a visible label: first name, quantity, option groups (as labelled groups), and pickup time choices. Icon-only controls get names (cart, close, "Decrease quantity", "Increase quantity"). Repeated buttons carry the item or order in their accessible name ("Remove Latte", "Choose a swap for Latte", "Refund this item, Latte", "View order 42", "Change items", "Change pickup time"). The "Back" action names where it goes ("Back to cart"; F1, `common.back`). Accessible names always contain the visible text, starting with it where possible. Unavailable options are named "{option}, unavailable". Counts use singular and plural correctly ("Cart, 1 item").
2. **Status is never shown by color alone** (ground rule 7). The status label, flag label, notices, time-added line and item-state labels are always text. Any icons are decorative and hidden from assistive technology.
3. **Blocked controls stay visible**, with the reason in text next to them, tied to the control as its description. This covers quantity limits, unavailable items in the cart, closed, paused, offline, server unreachable, swap options that cost more, and cancel or swap while offline.
4. **Live-region announcements on P6** (Design Systems rule). An announcement gives the order number, the status label, and the reason label or flag label where there is one. Descriptions aren't read out; they're on screen. **Every announcement has a key and exact wording in copy deck 5.4** (2026-12-05a): for example `a11y.status` "Order {n}, {status}.", `a11y.cancelled` "Order {n}, Canceled, {customer reason label}.", `a11y.unavailable` "Order {n}, {status}, Swap or refund needed. Unavailable: {item}.", `a11y.running_late` "Order {n}, {status}, Running late." The lists below give priority; 5.4 is the source for the words.
   - **Urgent (interrupts):**
     - Ready, on **ready confirmed** (S10) only. Nothing is announced at B3. If B4 undoes it, nothing was announced. If B5 comes inside the window, Picked up is announced politely.
     - Swap or refund needed (each item becoming Unavailable).
     - The 1-minute warning.
     - Canceled, with any reason (except straight after the system-cancellation message, below).
     - The too-late message (focus).
     - The system-cancellation conflict message (focus). The `a11y.cancelled` that follows it is **polite**, sent only after focus has moved to the message (5.4 rule 5; 2026-12-07d).
     - Payment failed (focus).
     - The connection-dropped message after checking payment (P3-7, focus; 2026-12-07d).
     - Refused before payment (including a cart that doesn't match the menu, P3-11 and P3-11a) (focus).
     - "We've already refunded {item}." (P6-18, focus; 2026-12-07d).
     - A cancel, swap or refund that didn't go through (P6-27 to P6-29; 2026-12-07c) (focus).
     - The swap and item-refund confirmations (P6-14, P6-16; focus; 2026-12-07e).
     - "(focus)" means the message takes focus and focus reads it; it has no live role and nothing for it goes to a live region (5.4 rule 3, Design System 0.6.2).
   - **Polite:**
     - Being made; going back to Received or Being made after an undo.
     - Running late; the time-added line; the pickup overdue info banner (once).
     - The refund when a window ends (unless it closes a swap picker or swap mode, then focus); refund confirmed (S7). (The swap and item-refund confirmations moved to focus in 2026-12-07e.)
     - `a11y.cancelled` after the system-cancellation message (P6-26, P6-C6, P2-12), after focus has moved (2026-12-07d).
     - Offline, reconnecting and back online; closed, paused and resumed.
     - Cart added and removed; an item or option in the cart becoming unavailable.
   - **Not announced:** the one-time "saved on this phone" note (P6-N9). It's part of the order page's first load, so it has no live role and is read in page order (5.4 rule 1; 2026-12-07e).
   - Each change is announced once. Reconnecting doesn't re-announce the current state unless it changed while offline.
   - The per-item countdown updates each minute **without** an announcement.
5. **Countdown** (WCAG 2.2.1, Design Systems rule). {m} is rounded up and never reads 0. Each item shows its own time left. One visible and announced warning comes at 1 minute left for each item (P6-11a). See CI-17 on the 2.2.1 exception.
6. **Focus.**
   - Dialogs (P6-C) take focus and give it back on close.
   - When a dialog or the swap picker closes by itself (P6-C4 to C6, P6-S4, P2-10, P2-12), focus moves to the message.
   - Inline errors move focus to the first field in error.
   - Refusal outcomes (P3-8 to P3-11a, P4-6) put focus on the message.
   - The connection-dropped message (P3-7, also from P5-15) takes focus, like P3-8: same moment, same place. Urgent (focus). (2026-12-07d.)
   - "We've already refunded {item}." (P6-18) takes focus however it's reached: straight from "Refund this item" (focus moves to the message, not back to the button), or when it closes a swap picker or swap mode (above). Urgent (focus). (2026-12-07d.)
   - A message that takes focus has no live role and isn't sent to a live region: focus reads it once (5.4 rule 3, Design System 0.6.2). Render it, then move focus to it once any dialog, picker or swap mode has closed. Any follow-on announcement (only `a11y.cancelled` after P6-26) is sent after focus has moved, politely (5.4 rule 5). (2026-12-07d.)
   - **Swap and item-refund confirmations (P6-14, P6-16) take focus on every route** (2026-12-07e). Every way to reach them removes the control that had focus: swap mode closes on a successful swap (P2-9 → P6-14), and the item's notice, with its "Refunding…" button, goes away on a successful refund (P6-15 → P6-16). This includes the result arriving after P6-28 (a) or after reconnecting (P6-N3). Render the confirmation, then move focus to it once swap mode has closed. It's Urgent (focus): no live role, nothing sent to a live region (5.4 rule 3). This matches the rule that every message about the customer's own action takes focus (P6-18, P6-27 to P6-29). After "Close", focus moves to the "Order {n}" heading. P6-17 keeps its own rule (above), because it isn't the result of the customer's action.
   - "Refund this item" in the swap picker (P6-S2) closes the picker straight away. Focus moves to that item's "Refunding…" button on P6 (P6-15), the same place it would be after tapping on P6. On success, P6-16 takes focus (above). (2026-12-07e.)
   - The one-time "saved on this phone" note (P6-N9) never takes focus. After payment, focus starts on the "Order {n}" heading, and the note is reached in page order. After its "Close", focus moves to the "Order {n}" heading. (2026-12-07e.)
   - A cancel, swap or refund that didn't go through (P6-27 to P6-29, including from P6-C9 and P2-13) closes any dialog, picker or swap mode and puts focus on the message, not back on the button that sent it. On P6-29 the message is the page's main message (as in P6-0c), focusable from script.
   - After payment, focus starts on the "Order {n}" heading of P6.
   - **Cart before the first snapshot (P3-12 to P3-12b; 2026-12-09a).** Focus starts on the "Your cart" heading and stays there: loading, the failure message and the menu arriving don't move it. The first-load messages are polite (5.4.2); the menu arriving is not announced (5.4 rule 1). "Choose pickup time" stays focusable, blocked, with `blocked.basket_loading` as its description.
   - Swap picker back online (P6-S5): focus stays on the focused control if it's still there; otherwise it moves to the "Choose a swap for {item}" heading, with no extra announcement.
7. **One-handed and on the move.** Main actions can be reached and hit easily while walking; sizing is Design's call. There are no gestures without a button. Everything works at 200% text zoom without losing the status or actions.
8. **In-page Ready alert** (CoS Q11). Visual plus vibration, no sound. It must be perceivable without vibration, respect reduced-motion settings, and fire only on ready confirmed.
9. **Times and amounts** are read as clock times and currency, not raw digits (A8, A9). Times are 12-hour `en-US` ("2:30 PM") on every phone, whatever the phone's own 12- or 24-hour setting: contract A8 keeps the "device preference" wording, but `en-US` decides in practice (2026-12-07b). "AM" or "PM" never wraps onto a line of its own.
10. **Page titles** (WCAG 2.4.2, 2026-12-05d). Every screen has its own title in the form "{screen title} · LEVEL Brew". The keys, exact words and update rules are in copy deck 5.5. Dialogs, banners, panels and state changes don't change the title, and a title change is never announced.

---
