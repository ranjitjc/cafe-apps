> Part of [Patterns](../patterns.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

## 11. Timed choice (swap or refund)

**Uses:** [order status](../components/08-order-status.md#8-order-status) flag `swap_or_refund_needed` and slot 7 notices (warning [banners](../components/09-banner.md#9-banner)), item-state tag `unavailable`, [countdown](../components/13-countdown.md#13-countdown) (minutes), secondary [buttons](../components/01-button.md#1-button), [navigation rows](../components/06-list-row.md#6-list-row) for the swap picker, the [option chooser](../components/03-option-chooser.md#3-option-chooser) in swap mode.

Contract §5.1, B6, B8, C5, C6, S1.

- **Customer (phone):** the label "Swap or refund needed" once; one notice per Unavailable item with its own time left, the 1-minute warning, and "Choose a swap" / "Refund this item" (both secondary). If the order is Received, "Cancel order" stays (secondary). The item row shows "Unavailable" (and "Swapped from {old item}" if it was swapped).
- **Swap picker (P6-S1):** a sub-page with heading "Choose a swap for {item}", the hint, the item's time-left line, then navigation rows (name and price) that open P2 in swap mode. Empty: "There's nothing available to swap at this price." with "Refund this item".
- **Swap picker offline (P6-S5, 0.3.1):** the page-level offline banner ("You're offline. Last updated {time}.") shows as on the order page; the list stays as last loaded, every row a [navigation row that can't be used](../components/06-list-row.md#6-list-row) tied to one reason, "You can choose a swap once you're back online." (`blocked.swap_offline`), shown next to the list ([§15](15-blocked-controls.md#15-blocked-controls)). On the empty case, "Refund this item" is blocked with "You can refund once you're back online." (`blocked.refund_offline`). The time-left line keeps counting with the offline note, then the time's-up line. Back still goes to the order page. Back online, the block lifts in place and the list refreshes.
- **Swap mode (P2-8):** quantity shown as text, options above the price paid can't be chosen ("Costs more than your original item"), the difference line, primary "Swap for {menu item}" ("Swapping…" while loading).
- **Barista (tablet):** the flag line "Swap or refund needed. Waiting for {first name} ({m} min left)."; each Unavailable item named in its own row; "Mark ready" blocked with "Can't mark ready until {first name} chooses a swap or refund."
- **Offline:** both apps keep counting locally; the phone adds the offline note under each notice; when the local count ends, the phone shows "Time's up. We'll show what happened when you're back online." and the tablet's flag detail reads "Swap or refund needed. Waiting for {first name}" with "Time's up. Waiting to reconnect." as its next line (OC-38); on reconnect the server's result replaces them.
- **Result:** the item tag changes (`swapped` with "Swapped from {old item}", or `item_refunded`), the flag goes when no item is Unavailable; the phone shows the outcome banner ([section 6](06-success-and-outcome-messages.md#6-success-and-outcome-messages)); the tablet card enters the change attention state.
- **Conflict:** "We've already refunded {item}." error banner; system cancellation first: "This order was canceled before your change went through." error banner, then the Canceled view.

---
