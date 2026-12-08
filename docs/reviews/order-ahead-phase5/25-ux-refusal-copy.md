**Agent role:** ux  
**Task:** refusal copy (resume)  
**Final status:** Final report saved  
**Date:** 2026-12-07

---

All four refusals now have customer copy, and the phone flow is at revision 2026-12-07c.

**Audit first:** the interrupted run had added nothing. `flow.md` was still at 2026-12-07b, with no 07c text and no new refusal keys, so I started from scratch.

**Files changed:**
- `/Users/ranjit/dev/git/cafe-apps/docs/ux/order-ahead-phone/flow.md`
- `/Users/ranjit/dev/git/cafe-apps/docs/ux/order-ahead/order-contract.md` (one dated clarification only)

## Decisions

| Refusal | Key | Exact text | Where it shows | Focus and announcement |
| --- | --- | --- | --- | --- |
| Checkout `invalid`, and the phone can find the cause (new P3-11) | `refusal.invalid` (new) | "Sorry, something in your cart doesn't match our menu anymore. You haven't been charged. Remove it or change it, then try again." | Back to the cart, using the same refusal message as R1 to R3. The phone runs the shared `resolveOptions` check from `@kirks/orders`. Cart items that fail it are marked "Unavailable" (P3-4) and block "Choose pickup time". If the menu item itself is gone, only "Remove" is offered. The next payment uses a new key. | Focus moves to the message. Urgent (focus), nothing extra sent to a live region. |
| Checkout `invalid`, and the phone finds nothing to mark (new P3-11a: an empty cart, or the phone's menu is out of date) | `refusal.invalid_unknown` (new) | "Sorry, we couldn't place your order. You haven't been charged. Your cart is saved. Please try again. If it happens again, talk to us at the counter." | Back to the cart (or P3-3 if it's empty). Nothing is marked, and "Choose pickup time" still works, so the customer can try again or ask for help. | Same as above. |
| Customer action `invalid` (new P6-27) | `action.not_applied` (new) | "Sorry, your change didn't go through. Here's your order as it is now." | Any open dialog, swap picker or swap mode closes back to the order page. The order is refreshed from the view that comes with the refusal. The message shows where `cancel.too_late` and `refund.already` already show. | Focus moves to the message, not back to the button that sent it. Urgent (focus). |
| Customer action `failed` (new P6-28) | `action.failed` (new); reuses `action.not_applied` | (b) "Sorry, something went wrong on our side and your change didn't go through. Please try again." | The progress text stays while the phone fetches the order again with `watch_order`, because this reply carries no order. Then: **(a)** if the change was made after all, the normal success shows; **(b)** if the same action is still offered, the `action.failed` text; **(c)** otherwise, `action.not_applied`. If the connection drops first, the existing P6-N4 rule applies. | Focus moves to the message. Urgent (focus). |
| Customer action `not_found` (new P6-29) | `action.order_not_found` (new) | "Sorry, we can't find this order, so your change didn't go through. If you need help, talk to us at the counter." | The existing "can't find this order" layout (P6-0c), with this text and "Back to menu". The page title stays "Order {n}". The order drops off the phone's "Your orders" panel, as it already does for orders the server doesn't have (P7-7). | Focus moves to the message. Urgent (focus). |

- **"You haven't been charged":** it appears only in the two checkout messages. It's true: the server's checkout handler refuses before it calls the payment step, and logs "checkout refused, not charged". The customer-action messages say nothing about money, because those requests neither charge nor refund.
- **Strings reused:** "talk to us at the counter" and the wording of `order.not_found`. "Change" means cancel, swap or refund, as in the locked `conflict.system_cancelled`. The order page's existing message spot and layouts are reused, so no new component is needed.
- **Messages never use the server's `detail` text.** It stays in the logs only.

## Sections changed in `flow.md`
- Header status line (revision 2026-12-07c)
- 3.3: F11, F13, new F29a, and the exits list
- 3.4: both the checkout and live-order flowcharts
- 4.3: new P2-13 (a swap refused this way closes swap mode back to the order page)
- 4.4: P3-4 trigger extended (the menu check also runs live), new P3-11 and P3-11a
- 4.6: P5-13
- New 4.9a: P6-27, P6-28 and P6-29
- 4.10: new P6-C9 (same for the cancel dialog)
- 4.14: two coverage rows
- 5.2: five new keys, plus location updates for `blocked.basket_unavailable` and `common.back_to_menu`
- 5.4.2: two announcement rows
- Section 6: items 4 and 6
- Section 8: new assumptions U13 and U14
- Section 10: notes for Build, QA, and Design Systems/UI
- Section 11: change-log row

## Done means
- **All four refusals decided, with exact copy:** see the table. Checkout `invalid` has two variants so the customer is never stuck.
- **Revision bumped:** 2026-12-07c, with a change-log entry and state-inventory rows for every new state.

## Contract line added; please check
In `order-contract.md` §5.6, after the G1 row, I added a "Phase 5 clarification (2026-12-07)" paragraph and a matching changelog bullet. It was needed because §5.6 says Checking payment ends in "exactly one of" the listed outcomes, and §5.7's new-key rule lists only R1 to R4 and G1; neither covered `invalid`. The paragraph covers that refusal, its new-key rule and its Checking payment outcome. No locked string changed.

## Assumptions and open questions (no blockers)
1. **Glossary, not edited:** the "refused before payment" entry (glossary line 111) lists only R1 to R4 and G1, and the glossary says term changes go through you. I recommend adding: "…or a cart that no longer matches the menu (contract 5.6, Phase 5 clarification)". The "checkout attempt" entry (line 162) could say "after any refusal" in the same way.
2. **U13:** checkout `invalid` comes from the menu changing under a saved cart, so the phone's check finds the same items the server refused. Build can test it by changing the seed, restarting the server and paying.
3. **U14:** a server error might happen after the change was saved, so the phone fetches the order before saying anything.
4. **Recommendation, not required:** Build treats any `error` reply to a customer action (today logged as `'error'`) like `failed`.

## Notes for other specialists
- **Build (phone), detail in section 10:**
  - `checkout.ts`, the `else` branch that only logs today: send the customer to the cart with a new notice type, and run the menu check (P3-11 or P3-11a). Same handling when Checking payment returns this outcome.
  - `orderSessions.ts`, the `default` branch: handle `invalid` (P6-27), `failed` (fetch the order, then P6-28) and `not_found` (P6-29).
  - Keep logging the refusal with its `detail`.
- **QA:** the dev tools can't force these refusals, so they need phone unit tests with mocked replies, plus the U13 seed test.
- **Translation:** five new keys in 5.2.
- **Design Systems and UI:** no new component. The phone mockups may want a P3-11 and a P6-27 example.
