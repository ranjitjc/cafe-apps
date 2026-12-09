**Agent role:** ux  
**Task:** contract note: full order incl. R3, R4, G1  
**Final status:** Final report saved  
**Date:** 2026-12-09

---

Done. I changed four spots in /Users/ranjit/dev/git/cafe-apps/docs/ux/order-ahead/order-contract.md and nothing else. `checkCheckout` in `packages/orders/src/checkout.ts` runs the checks in the order you described: R1, R2, `invalid` (empty cart, then cart lines that don't match the menu), R3, R4, G1. I didn't run or test anything; this is wording only.

Changed wording:

1. **Changelog bullet (Revision 5, Phase 6 clarification), now:** "§5.6 records where the `invalid` checkout refusal falls in the order of checks: closed (R1), then paused (R2), then `invalid`, then R3, R4 and G1. A closed cafe or paused ordering is always reported before an `invalid` cart, and `invalid` before R3, R4 and G1. Wording only; this is what the server already does. …" The rest of the bullet is unchanged.

2. **§5.6 Phase 6 paragraph, now:** "The server checks closed (R1) first, then paused (R2), then `invalid` (a cart that no longer matches the menu, or an empty cart), then item or option unavailable (R3), then pickup time no longer valid (R4), and finally the limit guard (G1). A closed cafe or paused ordering is always reported before an `invalid` cart, including when the cart is also empty or out of date. `invalid` is reported before R3, R4 and G1: a cart that can't be priced is never checked for unavailable items, pickup time or limits. The table above lists R1 to R4 by number only; this is the one order. This is the order the server already follows (build notes; code review rerun 2026-12-08, issue 15). Wording only: …" The ending is unchanged.

3. **§5.6 intro line above the table, added at the end:** "The full order is R1, R2, `invalid` (see the Phase 5 and Phase 6 clarifications below the table), R3, R4, then G1." This is what removes the "in this order" versus `invalid` clash.

4. **G1 table row, changed:** "Checked last, after R1 to R4." became "Checked last, after R1 to R4 and `invalid`."

Left alone: "R1 to R4" in the Phase 5 paragraph, the Unknown-outcome bullet (line 368), the Revision 4 changelog and the build-notes lines. They are shorthand for the numbered refusals, not an order claim, and the new intro line covers them. No locked string, status, transition, flag, reason or glossary term changed, and nothing was deleted.

There are no open questions.
