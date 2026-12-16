> Part of [Counter tablet: order-ahead flow (`order-ahead-tablet`)](../flow.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

## 5. Accessibility and counter needs

These are requirements for Design and Build. How they look is Design's decision.

1. **Large, well-separated targets** sized for wet or imprecise fingers. "Mark unavailable" (which notifies customers and changes the menu) lives behind T2 and a dialog, never next to the main actions.
2. **One tap per main action.** No swipes, long presses, double taps or drags. Undo, not confirmation, protects "Start making" and "Mark ready". The dialogs for "Mark unavailable" use a primary, non-destructive confirm.
3. **Readable at a glance from arm's length.** Order number and first name come first, then the status label, then flags and pickup time. Status, flags, item states and cues are always text.
4. **Never sound alone, never color alone** (2.5). Distinct sounds for arrivals and for changes. A visual marker that works without color vision. The Undo countdown is text.
5. **Persistent attention** for anything that needs "Got it": the cue, the changes summary and the 60-second reminder.
6. **Stable list:** nothing moves under a finger (2.3 rule 4).
7. **Screen stays awake** during service and the app stays full screen (Build: a screen wake lock where the browser supports it).
8. **Screen reader:** announcements as in 4.3. Every repeated button's accessible name names the order or item, starting with the visible text ("Start making, Order 42", "Mark unavailable, Latte", "Make available, Oat milk"; copy deck 4.1). The "{m} min left" countdown and the Undo seconds are not announced on every tick.
9. **Clock times** in the cafe's local time (A8), always 12-hour `en-US` ("7:30 AM", "2:30 PM"; "How to read this file"). Contract A8 still mentions the tablet's 12- or 24-hour setting, but `en-US` decides in practice, so the tablet matches the customer's phone whatever the tablet is set to. Screen readers read "2:30 PM" as a time.
10. **Plain words:** no codes, no jargon, never blaming the barista.
11. **Contract limits for layout:** first names can be up to 20 characters and quantities up to 10. Cards, dialogs (including the T3 and T6 affected-orders lists), Finished today and announcements must fit a 20-character first name and a two-digit quantity ("10 x") without cutting off the order number, status label or main action. Times are now 12-hour and up to 8 characters ("12:45 PM", three more than before), so lines such as "Ready around 12:45 PM", "Now ready around 12:45 PM.", "Start by 12:45 PM" and the timestamps must fit too, and "AM" or "PM" must never wrap away from its time (2026-12-07b).
12. **Page titles** (WCAG 2.4.2, 2026-12-05c). Every screen has its own title in the form "{screen title} · LEVEL Brew counter". The keys, exact words and update rules are in copy deck 4.5. Dialogs and state changes don't change the title, and a title change is never announced.
13. **Passcode step (2026-12-10a).** Numeric field with a visible label, `inputmode="numeric"`, masked by default with a "Show passcode" / "Hide passcode" button, paste allowed, no `maxlength`, `autocomplete="current-password"`, errors linked with `aria-describedby` and `aria-invalid`. Messages use the four announcement modes (components.md §9): focused for T0-5 and T0-11 (never both at once: with T0-5 showing, a lockout is the inline T0-10 message, T0-17), urgent live for the submit results, polite live for the end of a lockout, which never moves focus away from the field (after T0-11 the banner is removed and focus moves to the field). "Show passcode" is never blocked. Focus rules and the full list are in passcode.md sections 3.2 and 5.

---
