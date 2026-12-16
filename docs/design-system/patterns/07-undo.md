> Part of [Patterns](../patterns.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

## 7. Undo

**Uses:** [button](../components/01-button.md#1-button) (quiet, label "Undo"), [countdown](../components/13-countdown.md#13-countdown) (seconds, "{s} s left", with the decorative bar).

For: the barista's 10-second undo after "Start making" and "Mark ready" (contract B2, B4, OQ 1). No undo after "Mark picked up", "Mark unavailable", "Make available", "Add 5 min" or "Got it".

- **On the order card that moved**, never a toast or the message strip (tablet flow §2.12).
- The Undo button is at least `--target-min` and `--space-target-gap` away from the next action, on the opposite side, so a second tap doesn't hit the wrong one.
- Accessible name "Undo, Order {n}, {s} seconds left"; announced once when it opens.
- Undo goes when the countdown ends, on ready confirmed, when the order changes another way, or when the tablet goes offline. A late Undo shows "Too late to undo. Order {n} is {status}." as the card's inline error banner; an Undo refused because the order moved on shows the barista refusal message the same way.
- Cards in an Undo countdown keep their place (tablet flow §2.3 rule 4).

---
