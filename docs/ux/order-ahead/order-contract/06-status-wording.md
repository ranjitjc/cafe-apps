> Part of [Order-ahead order contract](../order-contract.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

## 6. Status wording

Locked wording for the shared order-status component (brief: one shared component used by both apps). Phase 2 copy decks reuse these exactly and add only screen-specific copy.

| Status | Label (both apps) | Customer description | Customer description, scheduled variant | Barista label | Barista next action (button) |
| --- | --- | --- | --- | --- | --- |
| Received | Received | We've got your order. We'll start making it soon. | We've got your order for {time}. We'll have it ready then. | Received | Start making |
| Being made | Being made | Your order is being made now. | (same) | Being made | Mark ready |
| Ready | Ready | Your order is ready. Pick it up at the counter. | (same) | Ready | Mark picked up |
| Picked up | Picked up | You've picked up this order. Enjoy! | (same) | Picked up | (none) |
| Canceled | Canceled | Reason label plus description, below. | (same) | Canceled | (none; "Got it" to acknowledge a new cancellation, except closing-sweep cancellations) |

Canceled: what each side sees, in this order (status label, reason label, description).

| Reason key | Customer reason label | Customer description | Barista reason label |
| --- | --- | --- | --- |
| `customer` | Canceled by you | You canceled this order. We've refunded {amount}. | Canceled by customer |
| `all_items_unavailable` | All items unavailable | Sorry, nothing in this order was available. We've refunded {amount}. ({amount} = Total refunded.) | All items unavailable |
| `not_made_before_closing` (confirmed, OQ 4) | Not made before closing | Sorry, we couldn't make your order before closing. We've refunded {amount}. | Not made before closing |
| `not_picked_up` (confirmed, OQ 4) | Not picked up | This order wasn't picked up before closing. If you need help, talk to us at the counter. | Not picked up |

Flag and ready-by wording:

| Flag or line | Customer wording | Barista wording |
| --- | --- | --- |
| Swap or refund needed | Label "Swap or refund needed", once per order. Then, per Unavailable item: "Sorry, {item} is unavailable. Choose a swap or a refund for it." and "Choose within {m} min or we'll refund it." | Swap or refund needed. Waiting for {first name} ({m} min left). ({m} = the window ending soonest.) |
| Running late | Running late. We're working on it. | Running late |
| Time-added line (not a flag) | Now ready around {time}. | Now ready around {time}. |
| Pickup overdue (proposal, OQ 13) | (no label) Your order is waiting at the counter. Shown while the condition holds. | Pickup overdue |

{m} is whole minutes, rounded up; never 0.

Item-state labels (both apps): Unavailable, Swapped, Item refunded (section 2.4). "Swapped from {old item}" follows the "Swapped from" rule in 2.4: once shown, it stays under the item in every later item state, and names the item originally ordered.

Push notification text (proposal, OQ 6; matches in-app copy):

| Trigger | Push text |
| --- | --- |
| Ready confirmed (B3, S10) | Order {n} is ready. Pick it up at the counter. |
| Item unavailable (B6, B8), one per item | Sorry, {item} is unavailable. Choose a swap or a refund. |
| Choice window ended (S1), not the last item | We've refunded {amount} for {item}. |
| Choice window ended (S1), last item | Order {n} was canceled: All items unavailable. |
| Pickup overdue (S3), once | Order {n} is waiting at the counter. |
| Closing sweep (S4) | Order {n} was canceled: {customer reason label}. |

Words never to use for statuses are listed in the glossary.

**Spelling and keys (revision 5):** the status label is "Canceled" (US English, A10), and so are "Canceled by you", "Canceled by customer", "Canceled {time}" and "was canceled" / "can't be canceled". The data key stays `cancelled` (status), as do `cancelledAt` and the reason keys; only shown text changed. Likewise the customer's pre-order collection is called "cart" in all copy, while the internal checkout state stays `Basket` and the phone's copy keys keep their names (`basket.*`, `checkout.back_to_basket`).

---
