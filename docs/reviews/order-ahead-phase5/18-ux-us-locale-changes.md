**Agent role:** ux  
**Task:** US locale changes (contract rev 5)  
**Final status:** Final report saved  
**Date:** 2026-12-07

---

## Summary

All of the approved US locale changes (A, C, D, E, F, G, H) are applied across `docs/ux/`, along with a sweep for other British wording. This was wording and format only: no status, transition, flag, reason, item state, timer or behavior changed, and no copy key or data key was renamed.

**Files changed (nothing deleted):**
- /Users/ranjit/dev/git/cafe-apps/docs/ux/order-ahead/order-contract.md → **revision 5**, with a dated changelog entry
- /Users/ranjit/dev/git/cafe-apps/docs/ux/order-ahead-phone/flow.md → **2026-12-07b**, with a change-log row
- /Users/ranjit/dev/git/cafe-apps/docs/ux/order-ahead-tablet/flow.md → **2026-12-07b**, with a change-log row
- /Users/ranjit/dev/git/cafe-apps/docs/ux/order-ahead/glossary.md (now points to contract revision 5)

**Key decisions:**
- **Keys stay as they are.** Copy keys (`basket.*`, `status.cancelled`, etc.), the data key `cancelled`, the field `cancelledAt`, the reason keys and the internal checkout state `Basket` keep their names. All four files say so.
- **`{time}` format rule** is now in contract §3, the glossary and both flows' "How to read this file", next to the `{amount}` rule. The format is `en-US`: "7:30 AM" / "2:30 PM", no leading zero, always two-digit minutes ("7:00 AM", not "7 AM"), a space, then capital AM/PM, never the 24-hour clock.
  - "AM"/"PM" must never wrap onto its own line. Current browsers put a narrow no-break space (U+202F) before AM/PM; keeping it is recommended, and tests should normalize that space.
  - A8 keeps its "device preference" wording, with a note that `en-US` decides in practice.
- **Old changelog entries keep their original spelling** as history.
- **One quote left as written:** the Chief of Staff's own words in phone §1.1 ("often walking or in a queue…").

## 1. Changed copy keys (text only; key names unchanged)

| Key | Old text | New text | App |
|---|---|---|---|
| status.cancelled | Cancelled | Canceled | Both |
| reason.customer | Cancelled by you | Canceled by you | Phone |
| reason.customer.barista | Cancelled by customer | Canceled by customer | Tablet |
| reason.customer.desc | You cancelled this order. We've refunded {amount}. | You canceled this order. We've refunded {amount}. | Phone |
| cancel.too_late | We've already started making your order, so it can't be cancelled now. If you need help, talk to us at the counter. | …so it can't be canceled now. If you need help, talk to us at the counter. | Phone |
| conflict.system_cancelled | This order was cancelled before your change went through. | This order was canceled before your change went through. | Phone |
| conn.cancelled_while_offline | Order {n} was cancelled: {customer reason label}. | Order {n} was canceled: {customer reason label}. | Phone |
| push.closing_sweep (sent by the server) | Order {n} was cancelled: {customer reason label}. | Order {n} was canceled: {customer reason label}. | Phone |
| push.window_ended_last (sent by the server) | Order {n} was cancelled: All items unavailable. | Order {n} was canceled: All items unavailable. | Phone |
| detail.cancelled_at | Cancelled {time} | Canceled {time} | Phone |
| ts.cancelled | Cancelled {time} | Canceled {time} | Tablet |
| cancel.in_progress | Cancelling… | Canceling… | Phone |
| a11y.cancelled | Order {n}, Cancelled, {customer reason label}. | Order {n}, Canceled, {customer reason label}. | Phone |
| a11y.cancelled | Order {n} for {first name}, Cancelled, {barista reason label}. | Order {n} for {first name}, Canceled, {barista reason label}. | Tablet |
| refusal.barista | (template unchanged) | "{status}" now renders "It's now Canceled." | Tablet |
| checkout.back_to_basket | Back to basket | Back to cart | Phone |
| checkout.connection_dropped | …You haven't been charged. Your basket is saved. Please try again. | …Your cart is saved. Please try again. | Phone |
| refusal.r1_closed | We're closed. Ordering ahead opens at {time}. You haven't been charged. Your basket is saved. | …Your cart is saved. | Phone |
| refusal.r2_paused | Ordering ahead is paused right now. You haven't been charged. Your basket is saved. Please try again in a few minutes. | …Your cart is saved… | Phone |
| ordering.paused | Ordering ahead is paused right now. Your basket is saved. Please try again in a few minutes. | …Your cart is saved… | Phone |
| refusal.r3_item | Sorry, {menu item} isn't available any more. You haven't been charged. Remove it or change it, then try again. | …isn't available anymore… | Phone |
| refusal.r3_option | Sorry, {option} isn't available any more. … | …isn't available anymore… | Phone |
| refusal.r4_pickup | {time} isn't available any more. Choose another pickup time. You haven't been charged. | {time} isn't available anymore. … | Phone |
| pickup.no_longer_valid | {time} isn't available any more. Choose another pickup time. | {time} isn't available anymore. Choose another pickup time. | Phone |
| menu.basket_button | Basket ({count}); accessible names "Basket, 1 item" / "Basket, {count} items"; "Basket" when empty | Cart ({count}); "Cart, 1 item" / "Cart, {count} items"; "Cart" | Phone |
| menu.item_added | {quantity} x {menu item} added to your basket. | …added to your cart. | Phone |
| common.back (accessible name, P2 edit mode and P4) | Back to basket | Back to cart | Phone |
| item.add | Add to basket | Add to cart | Phone |
| blocked.qty_min_edit | The lowest quantity is 1. To take it out, remove it from your basket. | …remove it from your cart. | Phone |
| basket.heading | Your basket | Your cart | Phone |
| title.basket | Your basket | Your cart ("Your cart · Kirk's Cafe") | Phone |
| basket.removed | {menu item} removed from your basket. | {menu item} removed from your cart. | Phone |
| basket.empty_title | Your basket is empty. | Your cart is empty. | Phone |
| blocked.basket_unavailable | Remove or change the items marked Unavailable to carry on. | Remove or change the items marked Unavailable to continue. | Phone |
| a11y.basket_unavailable | {menu item} in your basket is unavailable. | {menu item} in your cart is unavailable. | Phone |

**Every `{time}` in every key** (Ready around, Now ready around, Pickup at, Start by, Next start by, opens at, Last updated, timestamps, the T1 clock, push bodies, announcements) changes format only, to 12-hour `en-US`.

## 2. Contract revision 5

The changelog lists all 18 locked strings that changed, old → new:
- the "Canceled" status label and both customer-cancellation reason labels;
- the `customer` description and "Canceled {time}";
- the too-late and system-cancel conflict messages;
- the three "was canceled" strings (§5.5, S1 push, S4 push);
- the "It's now Canceled." example;
- R1 and R2 ("cart"), R3 item, R3 option and R4 ("anymore");
- the S5 paused message, the "request never arrived" message, and the "Back to cart" button.

Also in revision 5:
- **§3:** new `{time}` rule.
- **A8:** confirmed, with the `en-US` note.
- **A10:** now US English, confirmed, listing the keys that keep their spelling.
- **§6:** new "Spelling and keys" note.
- **§2.1 and §3:** say `Basket` and `cancelledAt` stay.
- **Prose updated to match:** basket → cart (Basket kept only for the internal state), colour → color, "dearer" → "more expensive".

## 3. Menu name changes (Build: `apps/server/seed/menu.json` display names; ids stay the same)

| Seed id | Old name | New name |
|---|---|---|
| `semi` (option) | Semi-skimmed milk | 2% milk |
| `soya` (option) | Soya milk | Soy milk |
| `toastie` (menu item) | Cheese and ham toastie | Grilled ham and cheese |

I checked every other name and none need to change. "2% milk" starts with a digit, so options should be sorted and matched by id, not name.

## 4. What Design Systems should check (I didn't edit their files)

- **Width:** 12-hour times are up to 8 characters ("12:45 PM"). Check that these fit and that AM/PM never wraps:
  - the tablet card's timestamp and ready-by lines ("Ready around 12:45 PM", "Now ready around 12:45 PM.", "Start by 12:45 PM");
  - the Later today header ("Next start by …") and the T1 clock;
  - the phone P4 time list.
- **components.md:**
  - "Cancelled" at lines ~302, 405, 412, 424, 432, 474, 538 (status table, reason table, timestamps);
  - "You cancelled this order" at ~432 and "This order was cancelled…" at ~567;
  - "basket" at ~46, 47, 50, 78 ("Back to basket"), 197, 243, 257, 264, 269, 294;
  - 24-hour examples "Ready around 10:25", "Now ready around 10:30.", "Ready 10:29" at ~544–545 and 687;
  - "colour" in prose.
- **patterns.md:**
  - "Basket ({count})" at ~40 and the `basket` row at ~195;
  - "Back to basket" at ~100 and 198;
  - "added to your basket" / "removed from your basket" at ~123;
  - "was cancelled" / "Cancelled view" at ~122 and 225;
  - "Your basket is saved", "any more" and "to carry on" at ~200–205;
  - "colour" throughout.
- **README.md:** "Cancelled red" at ~33 (the token names `--color-status-cancelled` can stay), plus other "Cancelled" and "colour" prose.
- **features/order-ahead-phone.md and order-ahead-tablet.md** have 33 and 12 matches. **tokens.css** has 6, probably comments or token names; names can stay.

## 5. What UI must change in the previews (`docs/ui/`)

Every preview with these strings needs updating. The search finds about 380 matches across 22 files, mostly:
- p6-order-page, order-card and order-list: Cancelled, times;
- p3-basket, p2-item-options, p1-menu: Add to cart, Cart button, Your cart, the menu names;
- p4-pickup-time: 12-hour time list;
- p5-check-and-pay, p0-ordering-banners, p6c-cancel-confirmation: "Canceling…", "Back to cart";
- order-card-unavailable, order-list-connection, finished-today.

Specifically:
- "Cancelled" → "Canceled" in status pills, reasons and timestamps; "Canceling…".
- Basket → Cart (button, heading, page title "Your cart · Kirk's Cafe", accessible names, Back to cart); "to continue"; "anymore".
- All times to "9:41 AM" style, including the P4 list and the tablet clock.
- Menu names: 2% milk, Soy milk, Grilled ham and cheese.
- `lang="en-US"` on the preview pages.
- Whether to rename the file `p3-basket.html` is UI's call; I didn't assume either way.

## 6. `docs/briefs/order-ahead.md`

Decision 4 still spells it "Cancelled". I didn't edit it. Contract A10 now records that "the brief still spells it 'Cancelled' (decision 4); for copy, this contract wins." My suggestion: the brief owner either adds a one-line note to decision 4 ("shown as 'Canceled', US English, contract rev 5") or leaves the brief as the historical approved text.

## Done means
- **No "Cancelled", "basket", "any more" or 24-hour time in copy or examples:** confirmed by searching `docs/ux/`. What's left is changelog history, keys (`cancelled`, `cancelledAt`, `basket.*` and the other key names), the internal state `Basket`, the old → new rename tables, and the revision status lines that describe the change.
- **Contract rev 5 recorded:** yes, with all 18 old → new strings.
- **Revisions bumped:** phone and tablet to 2026-12-07b, contract to revision 5, each with a change-log entry; the glossary now references revision 5.
- **Key table complete:** section 1 above.

## Other British wording changed (all listed)
- **colour → color:** contract ground rule 7 and §9; phone "How to read this file", 1.1 and §6 item 2; tablet "How to read this file", 1.1, 2.5, 2.12, §5 item 4 and §9.
- **catalogue → catalog, customisation → customization, fulfil → fulfill:** glossary "words to avoid" lists.
- **queue / queueing → line / waiting in line:** phone persona, job 1, §1.3, U2. The technical "queued actions" stays.
- **behaviour → behavior:** phone CI-19.
- **full stop → period, lower-case → lowercase:** tablet OC-38, the `offline.times_up.flag` note and the `app.title` note; phone `app.name` note.
- **dearer → more expensive:** contract OQ 2.
- **Glossary "words to avoid":** "Canceled (US spelling)" is replaced with "Cancelled (British spelling, in copy)". "cart" is now the term, and "basket (British; in copy)" is a word to avoid.

## Notes for other specialists
- **`lang` (item C):** both flows' Build sections now say the document, manifest and notifications use `en-US`. Today these say `en-GB`:
  - `apps/phone/index.html`, `apps/phone/public/manifest.webmanifest`, `apps/phone/public/sw.js` (notification `lang`), `apps/phone/scripts/icons.ts`;
  - `apps/tablet/index.html`.
- **Time formatting in code:**
  - The tablet reads the device's 12/24-hour preference (`deviceHour12()` in `apps/tablet/src/App.tsx`), and both test harnesses force `hour12={false}`. Both should give way to `en-US` 12-hour.
  - `packages/design-system` test-utils use `en-GB` with `hour12: false`.
  - Internal 24-hour parsing in `packages/orders/src/time.ts` can stay if it never reaches the screen.
- **Strings:** Build updates the `packages/orders/src/strings.ts` texts and the server's push bodies from the table above; text only.
- **Translation:** no new keys or placeholders. The text changed for the keys in the table.

## Open questions and assumptions
No blocking questions. Two defaults I chose that you may want to confirm:
1. **Space before AM/PM:** keep the browser's narrow no-break space and normalize it in tests. Recommended; the alternative is building the string with a standard no-break space the same way on both apps.
2. **The Chief of Staff's quoted context ("in a queue") stays as written** because it's a quote. Recommended: leave it.
