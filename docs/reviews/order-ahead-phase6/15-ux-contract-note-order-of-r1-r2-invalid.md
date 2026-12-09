**Agent role:** ux  
**Task:** contract note: order of R1, R2, invalid  
**Final status:** Final report saved  
**Date:** 2026-12-09

---

I added the R1, R2, then `invalid` order to §5.6 and the changelog of `/Users/ranjit/dev/git/cafe-apps/docs/ux/order-ahead/order-contract.md`. That is the only file I changed.

**Wording added in §5.6** (a new paragraph right after the "Phase 5 clarification (2026-12-07)" paragraph):
"**Phase 6 clarification (2026-12-09): where `invalid` falls in the order.** The server checks closed (R1) first, then paused (R2), then `invalid` (a cart that no longer matches the menu, or an empty cart). A closed cafe or paused ordering is always reported before an `invalid` cart, including when the cart is also empty or out of date. This is the order the server already follows (build notes; code review rerun 2026-12-08, issue 15). Wording only: no behavior, status, transition, locked wording, flag, reason or glossary term changed."

**Wording added in the changelog** (a new bullet right after the Phase 5 clarification bullet, around line 55):
"- **Revision 5, Phase 6 clarification (2026-12-09):** §5.6 records where the `invalid` checkout refusal falls in the order of checks: closed (R1), then paused (R2), then `invalid`. A closed cafe or paused ordering is always reported before an `invalid` cart. Wording only; this is what the server already does. No status, transition, locked wording, flag, reason or glossary term changed."

**Phone flow** (`docs/ux/order-ahead-phone/flow.md`): I left it unchanged because nothing in it contradicts the order. P3-11, P3-11a and F29a never say where `invalid` falls. They only say it is refused before payment, and step 6 says "R1 to R4 in order". Its P5-13 row lists the outcomes without ranking them.

**Open question:** the contract still doesn't say where `invalid` falls relative to R3, R4 and G1, and I didn't guess. The wording above only fixes it after R1 and R2, as you asked.
1. Should the contract also say where `invalid` falls relative to R3, R4 and G1? My recommended default is no, until the code or build notes fix an order. Please check what the code does first.

The R1 to R3 wording is also a little loose. The §5.6 table says "R1 to R4" are checked "in this order", and `invalid` sits outside that table. That reads fine today, but the answer to question 1 would settle it.
