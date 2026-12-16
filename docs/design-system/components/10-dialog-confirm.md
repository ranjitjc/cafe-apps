> Part of [Components](../components.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

## 10. Dialog (confirm)

**For:** confirming an action before it happens: the customer's "Cancel order" (destructive confirm, contract §5.2); the barista's "Mark unavailable" from an order (T3) and from the Menu screen (T6) (primary confirm; decided, tablet flow §2.7).
**Not for:** messages that don't need a decision (use a [banner](09-banner.md#9-banner) or [toast](11-toast.md#11-toast)); long forms; anything reversible within the barista's 10 s undo (use the [Undo pattern](../patterns/07-undo.md#7-undo)); full screens such as order detail T2 or the swap picker P6-S1 (those are pages).

**Anatomy:** scrim (`--color-scrim`, decorative); panel (`--color-surface`, `--radius-lg`, `--shadow-overlay`, `--space-card-padding`, max width `--dialog-max-width`); title (`--type-title-size`, `--font-weight-semibold`); body text; optional single-choice [option chooser](03-option-chooser.md#3-option-chooser) (T3); optional inline error [banner](09-banner.md#9-banner); actions: one confirm button (primary, or destructive for cancel) and one dismiss button (secondary); blocked reason when the confirm can't be used yet.

**Variants:** confirm (primary confirm) and destructive confirm. Action layout: **phone** stacked full width, confirm above dismiss, `--space-target-gap` apart; **tablet** side by side at the bottom right, dismiss left, confirm right, `--space-target-gap` apart. **Large text (0.6.10):** the [button label rule](01-button.md#1-button) applies: labels wrap between words, never inside one. On the phone the full-width buttons simply grow taller. On the tablet the row is `flex-wrap: wrap` (buttons `flex: 0 1 auto`, `min-inline-size` as the button rule) and the confirm drops **under** the dismiss, at the inline end, before a label would break inside a word; reading order is unchanged. The inline error banner's "Try again" follows [Banner](09-banner.md#9-banner) actions.

**States**

| State | Behavior |
| --- | --- |
| Open | Focus moves into the dialog: to the **dismiss** button for destructive confirms, to the first option when there is a choice to make (T3), else to the confirm button. Background is inert. The T3 choice list is the [option chooser](03-option-chooser.md#3-option-chooser): when an option takes focus, its whole row scrolls clear of any sticky part inside the dialog's scroll area (the dialog's own `scroll-padding`), as in "Focus scrolls the whole row into view" (0.6.8). |
| Confirm can't be used yet | Confirm `aria-disabled` with the blocked reason (T3: "Choose what can't be made first."). |
| Confirming | Confirm button in loading state; dismiss `aria-disabled`; dialog stays open until the server answers. |
| Error (server error) | Dialog stays open with the choice kept; inline error banner above the actions with secondary "Try again" (T3-5, T6-5). **The confirm stays where it was and does the same thing** (decided in 0.3.0, tablet question 7): both send the same request, so neither tap is wrong and nothing moves under a finger. Whichever is tapped shows its loading state; the other, and the dismiss, are `aria-disabled` (Action pending rule, [order card](07-order-card.md#7-order-card)). The banner goes when either succeeds or the dialog closes. Same rule for "Try again" and "Got it" on a card (OC-24). |
| Refused / overtaken | If the order changes so the action is no longer allowed (B1 while the cancel confirm is open), the dialog closes and the result is shown in an error [banner](09-banner.md#9-banner) on the screen beneath; focus goes to that banner, which is a **focused** banner (no `role`, `tabindex="-1"`; §9, 0.6.2). **Tablet T3 (T3-6, order now Ready or Canceled; 0.6.1):** the dialog closes and the refusal is the order's inline message in T2, above the actions ([order card](07-order-card.md#7-order-card) "Action refused"); focus returns to the trigger, the item's "Mark unavailable", or if that's gone follows patterns.md §18 "Inline order messages" (tablet flow §2.15). |
| Closed | Escape key, the dismiss button, or success. Focus returns to the trigger (or the nearest sensible element if the trigger has gone). |

**Tokens:** `--color-scrim`, `--color-surface`, `--radius-lg`, `--shadow-overlay`, `--space-card-padding`, `--space-target-gap`, `--dialog-max-width`, `--type-title-size`, `--type-body-size`, `--font-weight-semibold`, `--z-dialog`, `--duration-base`, plus [button](01-button.md#1-button) tokens.

**Accessibility:** native `<dialog>` opened with `showModal()` (or `role="dialog"` with `aria-modal="true"`), `aria-labelledby` the title, `aria-describedby` the body. Focus is trapped inside while open; Escape closes as dismiss. Tapping the scrim does **not** close any confirm (prevents mis-taps). Lists of affected orders (T3, T6) must fit 20-character first names; they wrap, never truncate.

**Content rules:** title asks the question or names the action, body states the consequence, buttons name the actions ("Cancel order" / "Keep order"; "Mark unavailable" / "Keep item" or "Keep available"). Never "Yes" / "No" / "OK" / "Cancel" as a back-out.

| Do | Don't |
| --- | --- |
| Make the safe button easy to reach. | Close a dialog on a scrim tap. |
| Close the dialog and explain if the order moved on meanwhile. | Leave a stale confirm open after Start making. |

---
