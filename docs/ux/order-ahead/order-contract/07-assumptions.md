> Part of [Order-ahead order contract](../order-contract.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

## 7. Assumptions

| # | Assumption | Why we need it | How to validate |
| --- | --- | --- | --- |
| A1 | The cafe has set opening hours that the system knows. They drive ordering hours (proposal, OQ 15), scheduled pickup limits (OQ 9) and the closing sweep. | All three depend on them. | Confirm hours with the owner; Build confirms where hours are configured. |
| A2 | ASAP orders get a ready-by estimate from a simple rule the cafe sets: a fixed preparation time plus extra time for each order already Received or Being made. Until the owner gives figures, the build uses 10 minutes plus 2 minutes per order as placeholder values. The start-by time for scheduled orders uses the fixed part only (pickup time minus 10 minutes), so it doesn't move around. | Running late needs a time to compare against; the customer needs to know roughly when to arrive; the Later today rule needs a stable start-by time. | Ask the owner what time they'd promise; observe real prep times once live. |
| A3 | Order numbers are short whole numbers that restart at 1 each day. | Easy to say and hear at the counter; one cafe, so no clashes within a day. | Check with baristas that "Order 42" plus first name is enough at handover. |
| A4 | Baristas don't need to sign in individually; the tablet acts as "the barista". | Brief says one tablet; no per-barista tracking requested. | Confirm with owner. |
| A5 | *Retired in revision 4.* Replaced by menu availability (section 2.5, confirmed OQ 14). | — | — |
| A6 | The customer can't edit an order after placing it (other than swap or refund for unavailable items, and cancel). | Not requested in the brief; editing would need a new transition and payment change. | Confirm with owner. |
| A7 | Stubbed refunds always succeed instantly; real refund failure handling is deferred until a provider is chosen. | Brief stubs payment. | Revisit when a provider is chosen. |
| A8 | Times are shown in the cafe's local time using the phone's or tablet's 12- or 24-hour preference. | Customer and barista must see the same clock time. | Confirmed by the user (2026-12-07, revision 5): 12-hour times. **Note:** the "device preference" wording is kept, but `en-US` decides in practice: both apps format every time with `en-US` (their default), so the customer and the barista always see the same 12-hour time ("7:30 AM", "2:30 PM"; rule in §3), whatever the device is set to. |
| A9 | One currency, the cafe's local currency, shown as `{amount}` in this contract. | Copy needs a currency format. | Confirmed by the user (2026-12-07): US dollars, for example "$4.60". |
| A10 | Copy uses US English (`en-US`): US spelling ("Canceled", "Canceling", "color"), US words ("cart", not "basket"; "anymore", not "any more"). *Changed in revision 5;* revision 4 said British English ("Cancelled", as in the brief). Data keys and field names keep their existing spelling and are never shown: the status key `cancelled`, the field `cancelledAt`, the internal checkout state `Basket` and the phone copy keys `basket.*`. | LEVEL Brew is in New York; one spelling everywhere. The brief still spells it "Cancelled" (decision 4); for copy, this contract wins. | Confirmed by the user (2026-12-07): "go ahead all apply recommended US changes". |
| A11 | Customers never mark their own order as picked up; only the barista does, at handover. | Keeps Picked up truthful and owned by one side. | Confirm with owner. |
| A12 | A guest can find their open order again on the same phone (for example after closing the browser) without an account. | Status and swap or refund choices are useless if a guest loses the order page; Checking payment also relies on it. | Phone flow designs the mechanism; Build confirms feasibility. |

---
