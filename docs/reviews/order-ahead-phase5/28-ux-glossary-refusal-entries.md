**Agent role:** ux  
**Task:** glossary refusal entries  
**Final status:** Final report saved  
**Date:** 2026-12-07

---

I updated both glossary entries and added a dated change note. The glossary had no change log, so I created a small "Changes" list for it. The only file I changed is /Users/ranjit/dev/git/cafe-apps/docs/ux/order-ahead/glossary.md. I deleted nothing.

**1. Contract reference (line 5)**
- Old: "Source of truth for how these terms behave: [order-contract.md](./order-contract.md) (revision 5). "OQ n" refers to the contract's open questions (section 8)."
- New: "Source of truth for how these terms behave: [order-contract.md](./order-contract.md) (revision 5, plus its Phase 5 clarification of 2026-12-07 in §5.6). "OQ n" refers to the contract's open questions (section 8)."

**2. Change note (new, right after line 5)**
"**Changes:**
- **2026-12-07 (Phase 5 clarification):** **refused before payment** and **checkout attempt** now also cover the server's `invalid` refusal, a cart that no longer matches the menu (contract §5.6, Phase 5 clarification; phone flow 2026-12-07c, P3-11 and P3-11a). Definitions widened only: no term added, renamed or removed, and no locked wording changed."

**3. "refused before payment" (Checkout states table)**
- Old: "The server turned a checkout down before taking any payment: outside ordering hours, ordering paused, an item or option unavailable, or the pickup time no longer valid (contract 5.6, R1 to R4). It also covers the server-only guard G1 (quantity or first name outside its limit), which returns the customer to Check and pay. The customer isn't charged, and goes back to the cart, the pickup-time step or Check and pay with a matching message."
- New: "The server turned a checkout down before taking any payment: outside ordering hours, ordering paused, an item or option unavailable, or the pickup time no longer valid (contract 5.6, R1 to R4). It also covers the server-only guard G1 (quantity or first name outside its limit), which returns the customer to Check and pay, and a cart that no longer matches the menu (refusal `invalid`, contract 5.6, Phase 5 clarification), which returns the customer to the cart (phone flow P3-11, P3-11a). The customer isn't charged, and goes back to the cart, the pickup-time step or Check and pay with a matching message."

**4. "checkout attempt" (Payment table)**
- Old: "…"Try again" after Payment failed, and any new try after a refusal (R1 to R4) or guard G1, use a new key."
- New: "…"Try again" after Payment failed, and any new try after any refusal (R1 to R4, guard G1 or `invalid`, contract 5.6), use a new key."

**Key decisions**
- The "Words to avoid" columns and the "Checking payment" entry are unchanged. "Checking payment" already ends in "refused before payment", so it now includes `invalid` through that entry, which matches the contract ("Checking payment can end in this outcome too").
- No new glossary term was added. The wording "a cart that no longer matches the menu" follows contract §5.6 and phone flow P3-11.

**Done means**
- Both entries are updated (items 3 and 4).
- The change note is added (item 2), and the contract reference now says revision 5 plus the clarification (item 1).

**Worth knowing**
- The contract clarification says "No … glossary term changed". That still holds, because no term was added, renamed or removed; two definitions just got wider. If you'd rather the contract mention this glossary edit, the contract would need its own small change. I didn't make it, because my brief limited me to the glossary.
- Nothing changes for the tablet, so the parallel edit to the tablet flow is unaffected.

There are no open questions and no new assumptions.
