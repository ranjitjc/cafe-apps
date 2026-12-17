> Part of [Patterns](../patterns.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

## 10. Checkout states

**Uses:** [button](../components/01-button.md#1-button) loading state, [loading indicator](../components/14-loading-indicator.md#14-loading-indicator) (block), [banner](../components/09-banner.md#9-banner) (warning, error, closed, paused), field errors, [order status](../components/08-order-status.md#8-order-status) once an order exists.

Checkout states are not orders and **never appear in the order-status component** (contract §2.1). The tablet shows nothing for any outcome except success.

| Checkout state or outcome | Where the customer lands | Shown as | Focus and announcement |
| --- | --- | --- | --- |
| `basket` (the cart; internal state key, never shown; contract §2.1) | P3 | Item rows with "Change" and "Remove", total, primary "Choose pickup time" | — |
| `paying` | P5 | "Pay and place order" in its loading state, label "Paying…"; nothing else on the screen can be changed | Announced |
| `checking_payment` | P5 | Block loading indicator, "Checking your payment…"; no actions; with the offline banner if offline (P5-7) | Announced |
| `payment_failed` | P5 | Error banner, "Your payment didn't go through. You haven't been charged. Check your details and try again."; "Try again" (primary), "Back to cart" (secondary) | Focus to the banner; urgent |
| Success | P6 | Order page, order status `received` | Focus to the "Order {n}" heading |
| **R1** outside ordering hours | P3 (P3-8) | Warning banner at the top, "We're closed. Ordering ahead opens at {time}. You haven't been charged. Your cart is saved."; plus the page-level closed banner (P0-1) | Focus to the warning banner; urgent |
| **R2** ordering paused | P3 (P3-9) | Warning banner, "Ordering ahead is paused right now. You haven't been charged. Your cart is saved. Please try again in a few minutes."; plus the paused banner (P0-2) | Focus to the banner; urgent |
| **R3** item or option unavailable | P3 (P3-10) | Warning banner, "Sorry, {menu item} isn't available anymore. You haven't been charged. Remove it or change it, then try again." (option wording for an option; names the first affected); every affected item row gets the `unavailable` tag; "Choose pickup time" blocked with "Remove or change the items marked Unavailable to continue." | Focus to the banner; urgent |
| **R4** pickup time no longer valid | P4 (P4-6) | Warning banner at the top, "{time} isn't available anymore. Choose another pickup time. You haven't been charged."; the time is cleared | Focus to the banner; urgent |
| **G1** limit broken (server-only guard) | P5 (P5-13a) | No banner: the field at fault shows its error (first name in the [text input](../components/02-text-input.md#2-text-input); quantity as an error under the affected item in the summary, with "Change" to P3), using the phone flow's limit messages | Focus to the field or item at fault |
| Request never arrived | P3 (P3-7) | Warning banner, "We couldn't send your order because the connection dropped. You haven't been charged. Your cart is saved. Please try again." | Focus to the banner |
| Paid just before a pause or change (P5-14) | P6 | Order page as normal; an item that became unavailable goes through [timed choice](11-timed-choice-swap-or-refund.md#11-timed-choice-swap-or-refund) | — |

Why warning, not error, for R1 to R4 and the dropped connection: nothing was charged and the customer only needs to change something or wait. Payment failed is the one checkout error.

"Focus to the banner; urgent" in this table means a **focused** banner (components.md §9, 0.6.2): no `role`, `tabindex="-1"`, focus reads it; it is not also `role="alert"` and is not sent to the assertive live region (phone flow §5.4 rule 3). The same applies to "invalid" refusals P3-11 and P3-11a (phone flow 2026-12-07c), which follow R3's shape.

---
