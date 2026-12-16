> Part of [Order-ahead phone: flow, states and copy](../flow.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

## 2. Screens

| ID | Screen | Purpose |
| --- | --- | --- |
| P0 | Ordering banners (shown on P1 to P5) | Closed (outside ordering hours), ordering paused or resumed, offline, reconnecting, server unreachable. |
| P1 | Menu | Browse menu items, including ones that are unavailable. See "Your orders" if this phone has orders today. Go to the cart. |
| P2 | Item options (add, edit and swap modes) | Choose options and quantity, with unavailable options shown but not choosable. Add to the cart, update a cart item, or (in swap mode) choose a swap. |
| P3 | Cart ("Your cart") | Review, change or remove items; see unavailable items; go on to the pickup time. |
| P4 | Pickup time | Choose "ASAP" or "Later today" with a time. |
| P5 | Check and pay | First name, summary, test payment, "Pay and place order". Checkout states Paying, Checking payment and Payment failed. |
| P6 | Order page ("Order {n}") | The live order: status, flags, notices, items and item states, payment state, actions (cancel, swap, refund), notifications. |
| P6-C | Cancel confirmation (on P6) | Confirm or back out of "Cancel order". |
| P6-S | Swap picker (on P6; choosing an item opens P2 in swap mode) | Choose a swap for an unavailable item. |
| P7 | Your orders (panel at the top of P1) | Find today's orders on this phone again (A12). |

### 2.1 Sample menu (placeholder content, 2026-12-05b)

**This is sample menu content for building and testing, not final business content.** The cafe owner will replace it (CoS Q2). It matches the phone designs (`docs/ui/order-ahead-phone/p1-menu.html`, `p2-item-options.html`, `p6-order-page.html`) and the option patterns already used in this file. Prices are in US dollars (2026-12-07a: the cafe is in New York; see the change log); "+" is the price added to the menu item's base price.

**Rules this sample follows (and any replacement menu must follow too):**

- The menu shows "from {amount}" (`menu.from_price`) only when an option can change the price; {amount} is the base price with every default chosen. An item with no options, or whose options all cost +$0.00, shows its plain price.
- Every single-choice group has a default (CoS Q2); the default is the first choice and costs +$0.00. A choose-any group ("Extras") has nothing chosen by default.
- Options are shared by name across menu items, so marking an option unavailable (B8) affects every item that offers it (§2.5).
- Options are listed in the cart, check-and-pay and order page in the order below (menu order), e.g. "Regular, Oat milk".

| Section | Menu item | Base price | Menu shows | Option groups (choice: price; **default** in bold) | Source |
| --- | --- | --- | --- | --- | --- |
| Coffee | Latte | $3.40 | from $3.40 | Size (choose one): **Regular** +$0.00, Large +$0.50. Milk (choose one): **Whole milk** +$0.00, 2% milk +$0.00, Oat milk +$0.40, Soy milk +$0.40. Extras (choose any): Extra shot +$0.60, Vanilla syrup +$0.50 | Designs (P2-1) |
| Coffee | Flat white | $3.30 | from $3.30 | As Latte | Designs |
| Coffee | Cappuccino | $3.40 | from $3.40 | As Latte | Designs |
| Coffee | Americano | $2.90 | from $2.90 | As Latte | Designs |
| Coffee | Iced caramel oat-milk macchiato with cold foam | $4.60 | from $4.60 | Size (choose one): **Regular** +$0.00, Large +$0.50. Extras (choose any): Extra shot +$0.60, Vanilla syrup +$0.50. **No Milk group:** oat milk is part of the drink (it's in the name). | **Decided here (S1).** Matches the P6 design, where "10 x … macchiato" shows only "Large" at $51.00 (10 × $5.10) |
| Tea and more | English breakfast tea | $2.50 | $2.50 | None | Designs |
| Tea and more | Hot chocolate | $3.20 | from $3.20 | Size (choose one): **Regular** +$0.00, Large +$0.50. Milk (choose one): **Whole milk** +$0.00, 2% milk +$0.00, Oat milk +$0.40, Soy milk +$0.40. No Extras. | **Decided here (S1)** |
| Food | Almond croissant | $3.20 | $3.20 | None | Designs |
| Food | Grilled ham and cheese | $5.50 | $5.50 | **None.** The design shows a plain price (no "from"), so no option may change its price; none are added, to keep the sample small. P2 shows only the quantity and "Add to cart", like the tea. | **Decided here (S1)** |
| Food | Banana bread | $3.00 | $3.00 | None | Designs |

Option display names: "Regular", "Large", "Whole milk", "2% milk", "Oat milk", "Soy milk", "Extra shot", "Vanilla syrup".

**US names (2026-12-07b):** three display names changed to US English; prices, defaults, order and ids are unchanged. The server seed (`apps/server/seed/menu.json`) needs its `name` fields updated to match, and nothing else:

| Seed id (unchanged) | Old display name | New display name |
| --- | --- | --- |
| `semi` (option) | Semi-skimmed milk | 2% milk |
| `soya` (option) | Soya milk | Soy milk |
| `toastie` (menu item) | Cheese and ham toastie | Grilled ham and cheese |

The other names were checked and are already natural in US English: "Latte", "Flat white", "Cappuccino", "Americano", "Iced caramel oat-milk macchiato with cold foam", "English breakfast tea", "Hot chocolate", "Almond croissant", "Banana bread", "Regular", "Large", "Whole milk", "Oat milk", "Extra shot", "Vanilla syrup". "2% milk" starts with a digit: sort and match options by id, not by name. Apart from these names, the sample is the same as the seed.

---
