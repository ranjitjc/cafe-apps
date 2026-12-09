**Agent role:** ux  
**Task:** server-found gaps (push title, pause, menu)  
**Final status:** Final report saved  
**Date:** 2026-12-07

---

I've decided all three gaps in the two flow docs and bumped both to revision 2026-12-05b, with change-log entries. I didn't change the contract or the glossary, and I left statuses and transitions alone.

**What Build has to change:** one thing, the push tag. The server currently tags pushes per order and kind; the decision is one tag per order, `order-{orderId}`. Either change it in the server's push code (better, so the tag is defined in one place) or have `sw.js` use `order-{orderId}` instead. Expect `push.test.ts` to need updating if it checks tags. The other two gaps need no code change.

| Gap | Decision | Exact copy, keys and data | Files and sections changed |
| --- | --- | --- | --- |
| **S2: push title and tap target** | **Title:** the same for every push, and it names the order. Several bodies don't name it (for example "Sorry, {item} is unavailable…"), and a customer can have several open orders. **Body:** the locked `push.*` text from the payload's `body`, unchanged. **One notification per order:** a newer one for the same order replaces the older one and alerts again. Different orders never replace each other. A notification is shown even if the order page is open. **Tap:** close the notification. If a window already shows that order's page, bring it to the front without reloading. Otherwise open a new window on that order's page and leave other windows (menu, basket, checkout) as they were. On iPhone this may replace what's on screen, but the basket is kept and an interrupted Paying is recovered by Checking payment. The page always shows the server's current state, so a Ready push tapped after pickup shows Picked up. If the order isn't on this phone, isn't on the server, or is from an earlier day, show P6-0c. If offline, show P6-N1 if the order is known, otherwise P6-0a. **On arrival from a tap:** focus at the top of the page, nothing announced, and the in-page Ready alert isn't replayed. **When any order page becomes visible:** close that order's notification if it's still showing. **iPhone:** push works only from the Home Screen app. In Safari the phone shows P6-N8, with no add-to-home-screen prompt. | **New key `push.title`: "Order {n}"**, with {n} from the payload's `orderNumber` (same words as the locked `detail.order_number`). Tag `order-{orderId}`, set to alert again when it replaces. The tap target is the order page for the payload's `orderId`. | Phone `flow.md`: header; E3; F38; F40; **new 4.15** (rows PN-1 to PN-10); 4.14 push row; copy deck 5.1 note; **5.2 `push.title`**; U11; section 10 Build and Translation notes; change log. |
| **S3: ordering pause at server start** | **Confirmed as built; no change.** If no tablet connects within 2 minutes of the server starting, ordering pauses. Reason: with no tablet, nobody at the counter sees paid orders, which is what the pause prevents. A restart during the day doesn't pause ordering, because the tablet reconnects within seconds. Outside ordering hours customers see the closed banner instead. **Tablet's first connection:** it resumes ordering, and customers who saw the pause get the "back on" message. The tablet shows **no** back-online message on first load, because T1d-4 and T1d-5 are only for reconnecting after the list has loaded. **After a server restart:** the tablet's back-online wording still comes from the server's pause state, so it's "Back online." even if the tablet's own count had shown the paused line. | No new copy. | Phone `flow.md`: F15, P0-2 trigger, section 10. Tablet `flow.md`: header, **new 2.14 step 6**, section 9 Build note, change log. |
| **S1: options for three items** | Recorded as **sample menu content the owner will replace** (new phone section 2.1). It lists all ten items and the rules any replacement menu must follow. **It is identical to the current `seed/menu.json`, so the seed needs no change.** | **Iced caramel oat-milk macchiato with cold foam**, £4.60, menu shows "from £4.60". Size (choose one): Regular +£0.00 (default), Large +£0.50. Extras (choose any, none by default): Extra shot +£0.60, Vanilla syrup +£0.50. **No Milk group**, because oat milk is part of the drink. The P6 design confirms this: it shows "10 x … macchiato", option line "Large", £51.00. **Hot chocolate**, £3.20, "from £3.20". Size: Regular +£0.00 (default), Large +£0.50. Milk (choose one): Whole milk +£0.00 (default), Semi-skimmed milk +£0.00, Oat milk +£0.40, Soya milk +£0.40. No Extras. **Cheese and ham toastie**, £5.50, plain price, **no options**. P2 shows only quantity and "Add to basket". Rule: "from" shows only when an option can change the price. | Phone `flow.md`: header, **new 2.1 Sample menu**, P1-2, U10, section 10, change log. Tablet `flow.md`: section 9 points to phone 2.1. |

**Assumptions:**
- **U10:** because the macchiato's oat milk is built in, marking "Oat milk" unavailable doesn't affect the macchiato; the barista would mark the macchiato itself unavailable. Check with the owner how they want built-in ingredients handled.
- **U11:** phones handle replacing, re-alerting and closing notifications differently, and on iPhone notifications may stack. That's acceptable because the order page is always the truth. Build should check on Android Chrome and an iPhone Home Screen app.

**For other specialists:**
- **Translation:** `push.title` has to be available to the service worker along with the `push.*` bodies.
- **Design:** the notification icon, badge and vibration are yours.

**Optional contract wording:** contract S5 says "tablet offline for more than 2 minutes". I've read "since server start, no tablet yet" as offline, so I didn't add a contract clarification. If you want it in the contract, it would be a one-line dated note on S5.

No questions need the user.

Files changed:
- /Users/ranjit/dev/git/cafe-apps/docs/ux/order-ahead-phone/flow.md
- /Users/ranjit/dev/git/cafe-apps/docs/ux/order-ahead-tablet/flow.md
