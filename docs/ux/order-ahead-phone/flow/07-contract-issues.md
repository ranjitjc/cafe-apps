> Part of [Order-ahead phone: flow, states and copy](../flow.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

## 7. Contract issues

### 7.1 First-draft issues: how revision 4 resolved them

| First draft | Revision 4 resolution | Where it lands here |
| --- | --- | --- |
| CI-1 (P-1) stale status line | Header updated | — |
| CI-2 (P-2) Running late after Add 5 min | Time-added line "Now ready around {time}." is not a flag (§2.1, §5.3) | P6-19, P6-20 |
| CI-3 (P-3) several unavailable items | Label once per order, one notice per item (§5.1) | P6-11 |
| CI-4 (P-4) customer time left | "Choose within {m} min or we'll refund it." per item; the soonest window only for an order-level summary (§5.1) | P6-11, P6-11a, P6-11b, P7-3 |
| CI-5 (P-5) Ready alert timing | Ready confirmed, S10 | P6-6, P6-7, P6-8, section 6 |
| CI-6 (P-6) pickup time refused | R4 | P4-6 |
| CI-7 (P-7) unavailable item in the cart | §2.5, R3 | P3-4, P3-10, P5-11a |
| CI-8 (P-8) closed / near closing | Ordering hours, S9, R1 (OQ 15, proposal) | P0-1, P3-8, P4-7, P5-8 |
| CI-9 (P-9) last item refunded | Only the Canceled view; {amount} = Total refunded | P6-23 |
| CI-10 (P-10) swap quantity and price | Quantity kept; compared per unit | P2-8, P6-S1 |
| CI-11 (P-11) action vs system cancellation | "This order was canceled before your change went through." | P6-26, P6-C6, P2-12 |
| CI-12 (P-12) key on Try again | New key for Try again and after a refusal | P5-4, P5-12, P4-6 |
| CI-13 (P-13) "Your order was canceled" | "Order {n} was canceled: {customer reason label}." | P6-N4 |
| CI-14 (P-14) glossary terms | "menu" and "order page" added | 5.3 |
| CI-15 (P-15) pickup overdue once vs condition | Shown while the condition holds; one push | P6-9 |
| Q14 "Not picked up" next step | Description extended (OQ 4, confirmed) | P6-25 |

**No GAPs remain in this file.**

### 7.2 Second-draft contract issues (all resolved)

| # | Issue | Resolution | Where it lands here |
| --- | --- | --- | --- |
| CI-16 | R3 names one item, but a cart can have several affected items. | In revision 4, §5.6 R3: the message names the first affected item, and every affected item is marked "Unavailable". | P3-10 |
| CI-17 | WCAG 2.2.1: the choice window can't be extended. | In revision 4, §5.1: relies on the real-time exception, with the 1-minute warning and the push as mitigation. No "More time" action. | P6-11a, section 6 item 5 |
| CI-18 | "Isn't offered" vs showing unavailable options. | In revision 4, §2.5: unavailable options are shown, labelled "Unavailable", and can't be chosen. | P2-2, P2-8 |
| CI-19 | The default or chosen option becoming unavailable, or a whole option group being unavailable. | Accepted by the Chief of Staff as screen behavior (U9). | P2-3, P2-4 |
| QA Checkpoint 2 | The quantity cap and first-name limit. | In contract §3, with a server-only guard that refuses a checkout that breaks a limit; this file points to §3. | P2-5, P5-2, P5-13a |

---
