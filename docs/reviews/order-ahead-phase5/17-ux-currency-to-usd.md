**Agent role:** ux  
**Task:** currency to USD  
**Final status:** Final report saved  
**Date:** 2026-12-07

---

## Currency switched to USD in the UX docs

All prices in `docs/ux/` are now in US dollars with the same numbers. The only £ signs left are in change-log entries. I didn't need to change any contract rule, status, transition or non-money wording, and I didn't apply any locale changes.

### Files and sections changed (43 £ replaced in total)

**1. `/Users/ranjit/dev/git/cafe-apps/docs/ux/order-ahead-phone/flow.md`, now rev 2026-12-07a**
- §2.1 Sample menu: 42 £ → $. That covers base prices, "from" prices, every +£ option price, and "$51.00 (10 × $5.10)". "Prices are in pounds" now says US dollars.
- PN-2 example: "We've refunded $3.40 for Latte." (1 £).
- "How to read this file" has a new `{amount}` format rule:
  - "$" goes straight before the number, always with two decimal places and a comma between thousands: "$4.60", "$51.00", "$1,020.00".
  - Option prices are "+$0.50".
  - Never "US$" or "USD". The same format applies on every screen, in push bodies and on the tablet.
- Also updated: the header status line, a §10 Build note on currency, and a change-log entry.
- No copy key's text contained a currency word. Every `{amount}` key now shows dollars through the placeholder: `menu.from_price`, `detail.total`, `detail.total_refunded`, `cancel.confirm`, `refund.*`, `reason.*.desc`, `swap.difference`, `push.window_ended`.

**2. `/Users/ranjit/dev/git/cafe-apps/docs/ux/order-ahead-tablet/flow.md`, now rev 2026-12-07a**
- It had no £ to replace; amounts only appear as `{amount}`.
- Added a "How to read this file" bullet pointing to the phone's `{amount}` format, a §9 Build note, the header status line and a change-log entry.

**3. `/Users/ranjit/dev/git/cafe-apps/docs/ux/order-ahead/order-contract.md`**
- It had no £ either. I added the changelog note "Revision 4, Phase 5 currency note (2026-12-07)", which records that the user confirmed A9 as US dollars.
- I also changed one cell: A9's "How to validate" column went from "Confirm with owner." to "Confirmed by the user (2026-12-07): US dollars, for example "$4.60"." This records the answer; no rule changed. Tell me if you'd rather keep that cell untouched.

**4. Glossary (`docs/ux/order-ahead/glossary.md`):** it has no £ or currency wording, so I left it unchanged.

### What Build must change (not checked by running anything)
- **Money formatter.** In `packages/orders/src/money.ts` the defaults are `'en-GB'` and `'GBP'`. Change them to `'en-US'` and `'USD'`, or pass them from config through `packages/design-system/src/provider.tsx` (`currency` and `locale`).
  - Watch out: an `en-GB` format with `USD` gives "US$4.60", which is wrong. Money must use `en-US`, even if the user keeps other British conventions.
  - The server's push bodies use the same formatting: `apps/server/src/push.test.ts` expects "£7.60".
- **Comments.** In `packages/orders/src/types.ts`, "minor units (pence)" should say cents. Also update the "£" examples in `ListRow.tsx`, `OptionChooser.tsx` and `money.ts`.
- **Menu seed.** `apps/server/seed/menu.json` stores prices in minor units with no currency field, so it needs no change.
- **Tests that check price strings (£ → $, same numbers):**
  - `apps/phone/src/screens/menu.test.tsx` (2)
  - `apps/tablet/src/screens.test.tsx` (1)
  - `apps/tablet/src/states.test.tsx` (2)
  - `apps/server/src/push.test.ts` (1)
  - `packages/orders/src/strings.test.ts` (2)
  - in `packages/design-system/src/__tests__/`: `OrderStatus.test.tsx` (1), `Overlays.test.tsx` (2), `OrderCard.test.tsx` (2), `OptionChooser.test.tsx` (4), `ListRow.test.tsx` (4)
- `docs/build/order-ahead.md` also mentions GBP or en-GB about 4 times.
- Separately, the tablet's `resolveTimeZone` fallback and its test still use `Europe/London`. You said the time zone is already being handled.

### What UI must change in the HTML previews
Replace £ with $, same numbers:
- **Phone (`docs/ui/order-ahead-phone/`):** p6-order-page, p2-item-options, p1-menu, p3-basket, p6s-swap-picker, p5-check-and-pay, p0-ordering-banners and p6c-cancel-confirmation.
- **Tablet (`docs/ui/order-ahead-tablet/`):** order-detail, mark-unavailable-order, order-card and order-list.
- The tablet `index.html` note "£ (A9)" should become "$ (A9)".

Every preview also has `lang="en-GB"`; leave that until locale item C below is answered. Design Systems owns `patterns.md` §19, which has `lang` `en-GB` in two rows, and the README manifest line.

### Locale proposal (not applied; one yes/no per item)

**A. Time format: switch to 12-hour, "7:30 AM"? Recommended: yes.**
- Now: contract A8 says to follow the device's 12- or 24-hour preference. In practice every example and preview uses 24-hour ("Pickup at 14:30", "Ready around 10:25", "closing 17:00"), and the code formats with `en-GB`.
- Affects about 36 copy keys with `{time}` (20 phone, 16 tablet), including pickup, ready-by, timestamps, "opens at {time}", "Last updated {time}" and the P4 time choices.
- Proposal: format times with `en-US`, giving "7:30 AM" and "2:30 PM" (capital AM/PM after a space). Update the examples in the glossary and flows.
- A8's wording ("device preference") can stay. Browsers rarely expose that preference, so the `en-US` default decides in practice.
- Design should check that the longer timestamps still fit the tablet card's timestamp line.

**B. Date format: no change needed.**
- No copy shows a calendar date today; we only use "today", "Earlier today" and "Finished today".
- If a date is added later, use the US style "Dec 7".

**C. `lang` `en-GB` → `en-US`? Recommended: yes, whatever happens to spelling.**
- This mainly makes screen readers use a US voice.
- Affects the phone and tablet `index.html`, `manifest.webmanifest`, the notification `lang` in `apps/phone/public/sw.js`, `apps/phone/scripts/icons.ts`, DS `patterns.md` §19 (2 rows) and README, and about 20 UI preview files.
- No copy text changes.

**D. US spelling "Canceled", "Canceling" instead of "Cancelled", "Cancelling"? Recommended: yes, but it is a contract change.**
- Affects about 11 phone keys and about 5 tablet keys: the status label, `reason.customer`, the reason descriptions, `cancel.too_late`, `conflict.system_cancelled`, `detail.cancelled_at`, `ts.cancelled`, two push bodies, `cancel.in_progress`, `a11y.cancelled`, and others.
- It also touches contract A10 and §6, the glossary (which currently lists "Canceled" as a word to avoid), the brief's wording, and many tests.
- The data key `cancelled` should stay as it is.
- It changes locked status wording, so it needs contract revision 5. I would stop and route that through you first.

**E. "any more" → "anymore"? Recommended: yes.**
- 4 strings: `refusal.r3_item`, `refusal.r3_option`, `refusal.r4_pickup` and `pickup.no_longer_valid`.
- R3 and R4 are locked contract text, so this also needs a contract wording change.

**F. "basket" → "cart"? Recommended: yes.** This is a word change, not spelling: "Add to cart" is what US customers expect.
- About 17 phone strings, including `item.add`, `menu.basket_button`, `menu.item_added`, `basket.*`, `title.basket`, `checkout.back_to_basket` ("Back to cart"), "Your basket is saved" in R1, R2, `checkout.connection_dropped` and `ordering.paused`, the "Back to basket" accessible names, `blocked.qty_min_edit` and `a11y.basket_unavailable`.
- It also touches the glossary term "basket" and the contract's R1, R2, C2a and §5.6 wording.
- The tablet is not affected. The internal checkout state name `Basket` can stay.

**G. "to carry on" → "to continue" in `blocked.basket_unavailable`? Recommended: yes.** One string; it is not contract text.

**H. US names in the sample menu? Recommended: yes.**
- "Semi-skimmed milk" → "2% milk", "Soya milk" → "Soy milk", "Cheese and ham toastie" → "Grilled ham and cheese".
- This is sample content (phone §2.1), but changing it touches the seed's display names, the previews and the OptionChooser tests. Option ids can stay.

### How each "Done means" is met
- **No £ or GBP left outside change-log history:** a search of `docs/ux/` finds £ only in the phone, tablet and contract change-log entries, and no "GBP" anywhere.
- **Revisions bumped and change logs updated:** phone and tablet are both 2026-12-07a, each with a change-log entry; the contract has its dated currency note.
- **Locale proposal answerable per item:** items A to H above each have a recommendation and can be answered yes or no.

### Open questions
1. Is it OK that I filled in A9's "How to validate" cell? Recommended: keep it. It records your confirmation and changes no rule.
2. Items D, E and F change locked contract wording. If the user says yes to any of them, I'll draft contract revision 5 and send it to you before editing.
