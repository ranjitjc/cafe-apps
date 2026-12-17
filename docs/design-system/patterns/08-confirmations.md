> Part of [Patterns](../patterns.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

## 8. Confirmations

**Uses:** [dialog (confirm)](../components/10-dialog-confirm.md#10-dialog-confirm), [button](../components/01-button.md#1-button), [option chooser](../components/03-option-chooser.md#3-option-chooser) (T3).

| Confirmation | Trigger | Confirm | Dismiss | Focus on open |
| --- | --- | --- | --- | --- |
| Cancel order (phone P6-C, contract §5.2) | Secondary "Cancel order" on the order page | Destructive "Cancel order" | Secondary "Keep order" | "Keep order" |
| Mark unavailable from an order (tablet T3) | Quiet "Mark unavailable" on an item row in T2 | Primary "Mark unavailable", blocked until a choice is made ("Choose what can't be made first.") | Secondary "Keep item" | First option (or the confirm when the item has no options) |
| Mark unavailable from the Menu screen (tablet T6) | Secondary "Mark unavailable" on a menu entry row | Primary "Mark unavailable" | Secondary "Keep available" | Confirm |

- While confirming: confirm button loading; dismiss blocked.
- Overtaken (B1 while the cancel confirm is open, C4, a system cancellation): close the dialog and show the message in an error banner on the screen beneath; focus to it (a focused banner: no `role`, `tabindex="-1"`; components.md §9, 0.6.2). **Tablet T3 overtaken (T3-6, order now Ready or Canceled):** the dialog closes and the refusal is an inline order message in T2, above the actions; focus returns to the item's "Mark unavailable" that opened T3, or, if it's gone, follows the fallback in [§18](18-tablet-message-strip.md#18-tablet-message-strip) "Inline order messages" (0.6.1, tablet flow §2.15).
- Offline while open (P6-C7): confirm blocked with its reason; dismiss still works.
- "Make available" has no confirm: one tap, loading state, result toast (tablet flow §2.11).
- Server error while confirming (T3-5, T6-5): the dialog stays; inline error banner with "Try again"; the confirm stays and does the same (components.md §10, "Error").

---
