# Kirk's Cafe: top 10 feature ideas for each app

| | |
| --- | --- |
| **Date** | 2026-12-10 |
| **Author** | UX |
| **Status** | Proposed |
| **Note** | No feature here is committed or scheduled. Nothing below is built. |
| **Asked by** | The cafe owner: "List top 10 features each for app, I can add to both apps to improve my business." |
| **Related** | [Order contract](../ux/order-ahead/order-contract.md), [Glossary](../ux/order-ahead/glossary.md), [Folder index](README.md) |

Ideas are ranked by expected business impact for effort, for one small cafe run by a few people. This document was written after reading the brief, order contract rev 5, glossary, phone and tablet flows, tablet passcode, build notes and README.

## 1. How to read this

- **Effort** (relative to this codebase): **S** = a few days, one app plus small server change. **M** = a week or two, touches the server, the sync protocol and both apps. **L** = weeks, or needs a provider, hardware or new accounts.
- **Today's stack** = can be built with what runs now (local server, SQLite, WebSockets, stubbed payment, no hosting). **Needs** = something the cafe doesn't have yet.
- **Contract?** = would change `order-contract.md`. Only UX changes it, through the Chief of Staff. "No" means orders, statuses, flags, reasons and wording stay as they are.
- **Evidence**: where I give a number, it is a vendor claim and is labeled that way. Most reasoning is common practice for cafes and is labeled "estimate". Nothing here is a measured result for Kirk's Cafe. After launch, your own order data (feature T1) is the best evidence.
- **Shared** items (marked **SH1** to **SH3**) need both apps. They are written once in section 4 and appear in both lists.

### What exists today (so none of this is repeated)

Guest ordering with a first name, optional account (not designed), stubbed payment, ASAP or later-today pickup in 15-minute steps, five statuses, cancel until making starts, mark unavailable with swap or refund, in-app status, web push (needs HTTPS and, on iPhone, the Home Screen), "Your orders" on the menu page, a barista passcode, one counter tablet with sounds and cues, a fixed preparation time (assumption A2), placeholder hours 7:30 AM to 5:00 PM, a sample menu loaded from a file, orders kept in SQLite.

### What is not there, and shapes the ideas

- No real payment, no receipts, no tax or tip handling, no hosting.
- No way to edit the menu except changing a file on the server (the barista can only mark things unavailable).
- No sales history screen, no reports.
- One tablet, one shared passcode, no individual staff sign-in.
- The phone keeps an order for the business day only (P7-7), so there is no "last order" to reuse.

## 2. Phone app: top 10

| # | Feature | What it is | Why it helps (mechanism) | Effort and what it touches | Needs | Contract? |
| --- | --- | --- | --- | --- | --- | --- |
| P1 | **Order it again** | A short "Your usual" row on the menu showing the last few things this phone ordered, each one tap into the cart. | More repeat visits and a faster order (higher conversion for regulars). Regulars are most of a cafe's sales. | **S to M.** Phone only: save item and option choices on the phone beyond today (new local storage, no account). Items that are now unavailable show as unavailable. | Today's stack | No |
| P2 | **Add-on suggestions in the cart** | Under the cart, "Add a cookie?" style suggestions picked by the owner per item (pastry with a latte, extra shot, size up). | Bigger basket per order. | **S to M.** Menu data gains a "goes well with" list (menu file, shared types, protocol menu message), plus one cart section. | Today's stack. Owner picks pairings. | No |
| P3 | **Ready alerts that reach everyone** (SH2 helps) | Plain help to turn on notifications (and, on iPhone, add to the Home Screen), then an optional text message or email as a backup when push is off. | Fewer cold drinks and crowded counters: customers hear "ready" even without push. Today push needs HTTPS and a Home Screen install, so many people will never get it. | **M.** Phone prompt copy (S, today). Backup message needs a contact field at checkout, a provider and a server sender (M). | HTTPS hosting for push. Text or email provider for the backup. Privacy: contact details, consent, opt out. | No (adds a contact field outside the order contract). |
| P4 | **Honest pickup times** (**SH2**) | "Ready around" and "Later today" times that reflect how busy the counter is, and slots that fill up. | Fewer late orders and fewer frustrated customers; evens out rush hour. | See SH2. | Today's stack | Likely no |
| P5 | **Menu with photos, descriptions and allergen and dietary labels** (**SH1**) | Each item shows a photo, a short description, and labels such as "Contains milk", "Vegan", "Contains nuts". | Higher conversion and bigger baskets when people can see what they get. Fewer questions at the counter. Allergen labels also protect customers. | See SH1. The phone side is **S to M**. | Photos and accurate allergen facts from the owner. Legal: allergen information must be correct and kept up to date; check local rules before showing it. | No |
| P6 | **Loyalty stamps or points with an optional account** | Customers earn a stamp or points per drink and see a progress line. A reward is applied at checkout. Guests can still order. | More repeat visits. Vendors claim loyalty apps raise visit frequency (one vendor claims about 30%; that is their data, not independent). Also gives a way to know who comes back. | **L.** Accounts (never designed), sign-in, a rewards ledger on the server, a reward line in the cart and order totals, refunds that take rewards back. | Real accounts. Owner's loyalty rules (decision 3). Privacy policy. Best with HTTPS hosting. | **Yes** (totals, refunds, cancel). |
| P7 | **Pay with Apple Pay or Google Pay** | One-tap wallet payment on the payment screen, plus a saved card for returning customers. | Faster checkout, fewer abandoned carts. Also what makes the order real: until a real provider exists, nothing is charged. | **L.** Replace the payment stub with the provider (server), a new payment step on the phone, receipts. | A payment provider (decision 1). HTTPS and a verified domain (decision 2). Tax and receipts. | Maybe (payment states such as "needs extra confirmation"). |
| P8 | **"I'm here" button** (**SH3**) | After the order is Ready (or close to it), the customer taps "I'm here" and the counter sees them arrive. | Faster handoffs, fewer ready orders sitting. | See SH3. | Today's stack | **Yes** (a new customer signal) |
| P9 | **Optional tip** | A tip choice (for example three presets and "No tip") before paying. | Extra income for staff, which also helps keep them. | **M.** Cart and payment screens, totals, server. Refund rules for the tip when an order is canceled or items are refunded. | Provider support for tips. Owner policy on tip pooling. Tax and payroll treatment: ask an accountant. | **Yes** (money amounts, refunds). |
| P10 | **Quick feedback after pickup** | After "Picked up", a thumbs up or down with an optional one-line note, shown once. | Insight: catches slow or wrong orders you would never hear about. Feeds the sales report (T1). | **S to M.** A new small message and server table; one phone screen; a count in the tablet report. | Today's stack | No (it happens after the order ends) |

**Ranking reasoning.** P1 to P4 are the cheapest big wins. P5 is mostly the owner's content. P6 and P7 are the biggest but need decisions and providers first. P7 is ranked low only because of effort: it is a **go-live requirement**, not an option. P9 waits for the payment provider.

**Why P1 first.** A cafe's sales lean on regulars, and the phone already knows the first name and saved orders. One tap from "usual" to "Pay" is the strongest speed-up we can add without new money rules.

**Common-practice evidence (labeled).**
- P1, P2: standard in cafe ordering apps. Suggested items raise basket size (estimate; the size depends on the menu and the pairings).
- P6: loyalty claims come from vendors. Treat as directional ([DoorDash merchant blog](https://merchants.doordash.com/en-us/blog/restaurants-with-loyalty-programs)). Survey data on one big chain's app found frequent order-ahead users also visit often, which is correlation, not proof ([Numerator](https://numerator.com/resources/blog/mobile-mastery-insights-starbucks-app)).
- P3: the browser limits are documented in the README (push needs HTTPS; iPhone needs Home Screen). The share of customers affected is an estimate until we see real data.

## 3. Counter tablet app: top 10

| # | Feature | What it is | Why it helps (mechanism) | Effort and what it touches | Needs | Contract? |
| --- | --- | --- | --- | --- | --- | --- |
| T1 | **Sales and orders report** | A passcode-protected screen: today and this week, with orders, sales, average order, top items, busiest hours, cancels and refunds, average time from paid to ready, and later feedback counts (P10). | Insight: shows what to stock, when to staff, and which items to push. Tells you if P1, P2 and the rest actually worked. | **S to M.** Server queries over the existing SQLite orders, one tablet screen. Confirm orders are kept after the day (assumption 1). | Today's stack. Tax: decide whether prices include tax (question 3). | No (read only) |
| T2 | **Hours, holidays and early close** | The barista (or owner) can set special hours, close for a holiday, or tap "Stop taking orders now" and "Close early today" from the tablet. | Fewer refunds and angry customers when the cafe runs out of time. No file editing to change hours. | **S to M.** Hours move from `.env` to the server database, plus one tablet screen. Reuses the phone's existing closed and ordering-ended states. | Today's stack | No (reuses P0-1 and R1; confirm with UX) |
| T3 | **Busy mode and pickup limits** (**SH2**) | One tap for "Busy: add 10 minutes" or "Pause new orders for 15 minutes", and a limit on how many later pickups fit in a time slot. | Less staff stress, fewer late orders and remakes. Spreads orders across the day. | See SH2. | Today's stack | Likely no |
| T4 | **Menu editor and scheduled availability** (**SH1**) | The owner changes prices, adds or hides items, sets seasonal items, and schedules availability ("Muffins, mornings only"; "Back tomorrow"). Sold-out resets itself each morning. | No developer call for a menu change. Fewer swaps and refunds from items the cafe knew it would run out of. | See SH1. Tablet side is **M**. | Today's stack | No |
| T5 | **Item checklist on each order** | On a card with several items, the barista ticks each item as made, with options in large type. | Fewer wrong or missing items in multi-item orders. | **S.** Tablet screen only. Ticks stay on the tablet (not shared) so the contract is untouched; if kept on the server they would need protocol changes (M). | Today's stack | No (tablet-only ticks) |
| T6 | **Find an order and ready shelf** (**SH3**) | A search box (name or number) and a "Ready" view sorted by name for quick handoff. | Faster, fewer wrong handoffs when a customer says "it's under Sam". | See SH3. | Today's stack | Yes if "I'm here" is included; no for search alone |
| T7 | **Remake and waste log** | A barista taps "Remade" on an order or item and picks a reason (wrong drink, spilled, customer changed their mind). | Insight into where mistakes come from and what they cost. | **S to M.** New tablet action and server table, shown in the report (T1). Does not change the order or what the customer sees. | Today's stack | No (internal log; confirm it never changes the order) |
| T8 | **Cup labels and ticket printing** | Print a label or ticket for each drink with name, number and options. | Fewer mix-ups at the bar; faster when busy. | **L.** Printer driver or print service, a print layout, a way to reprint. | A label or ticket printer, power and network, maybe a small bridge app (browsers can't print directly to most label printers). | No |
| T9 | **Barista sign-in by person** | Each barista has their own code. Remove one person without changing the shared passcode. | Security (README: today the only way to sign out a lost tablet or ex-employee is to change the passcode for everyone). Also a base for knowing who did what. | **M.** Server codes and tokens, tablet sign-in and a small staff screen. Builds on the passcode work. | Today's stack | No (protocol, not orders) |
| T10 | **Counter orders in the same queue** | Take a walk-in order on the tablet so the bar sees one queue. | One place for all orders, so pacing (T3) and reports (T1) cover everything. | **L.** New order source with no in-app payment, a card reader or POS link, new totals and refund rules. | A payment terminal or POS integration. Likely a different payment path from P7. | **Yes** (orders not paid in the app). |

**Ranking reasoning.** T1 and T2 are cheap and need no outside help. T3 and T4 matter most once real customers arrive. T5 to T7 are daily-use improvements at counter level. T8 to T10 need hardware, people or a payment terminal, and the first orders will show whether they are needed.

**Evidence (labeled).** T1: you can't improve what you can't see; every small cafe POS includes a sales report (estimate of need, not a measured result). T3: queue overload is the standard complaint about order-ahead in busy cafes. T8: label printers are standard for order-ahead cafes; the effect on mistakes is an estimate.

## 4. Shared features (written once)

Each needs both apps. Counts: **phone list 3 of 10 are shared** (P4, P5, P8); **tablet list 3 of 10 are shared** (T3, T4, T6). Loyalty (P6), tips (P9), feedback (P10) and wallet pay (P7) are phone features whose results also show up in the tablet report (T1) and on order totals, but they need no tablet screen of their own, so they are not counted as shared.

### SH1. Menu editor with photos, allergen labels and scheduled availability (phone P5, tablet T4)

- **Tablet:** edit prices, descriptions, photos, allergen labels, seasonal items, and availability by time or day. Sold-out resets at the start of the next business day unless set otherwise.
- **Phone:** show the photos, descriptions and labels on the menu and item pages. Items that are not available now say when they are back ("Back tomorrow").
- **Touches:** menu data and shared types in `packages/orders`, the sync protocol (menu message), the server (menu stored in the database instead of only the seed file), design system (photo, label), and both apps.
- **Effort:** M to L in total.
- **Risk:** allergen data must be right. Photos need rights and size limits. Ask the owner who is responsible for keeping labels correct.
- **Contract:** no. Item and option wording on the order stay as they are.

### SH2. Pacing: busy mode, pickup limits and honest times (phone P4, tablet T3)

- **Tablet:** "Busy: add 10 minutes", "Pause new orders for 15 minutes", and a limit per pickup slot.
- **Phone:** "Ready around" reflects the busy setting. A full slot doesn't appear in the Later today list. A paused cafe shows the existing paused message.
- **Touches:** server (replaces the fixed preparation time A2 with a changeable one), protocol, both apps.
- **Effort:** M.
- **Risk:** A2 is a fixed number today. Changing it per hour makes "Ready around" less steady for customers; keep the message simple and honest.
- **Contract:** likely no, because it can reuse R2 (paused) and R4 (time not available), but A2 is a contract assumption and UX must confirm.

### SH3. Pickup handoff: "I'm here", find an order, ready shelf (phone P8, tablet T6)

- **Phone:** an "I'm here" button on the order page when the order is Ready (and an optional "I'm outside" line). Confirms "We know you're here."
- **Tablet:** the arrival shows on the order card and on a ready shelf sorted by name. Search by name or number.
- **Touches:** protocol (new customer message), server, both apps, an arrival cue and sound on the tablet.
- **Effort:** S to M.
- **Risk:** the arrival must not move the order's status. Customers will tap it too early; it must stay a hint, not a rule.
- **Contract:** **yes** for "I'm here" (a new customer signal). Search and the ready shelf alone need no contract change.

## 5. Needs outside things vs today's stack

| Needs | Features |
| --- | --- |
| **Real payments** (provider) | P7 wallet pay, P9 tip, P6 loyalty (if redeemed as discounts), T10 counter orders. Receipts depend on this. |
| **Hosting with HTTPS** | P3 push (and backup alerts), P7 wallet pay. Also keeps the tablet awake (secure context) and makes passcode traffic private (README). |
| **Text or email provider** | P3 backup alerts (receipts too, if added later). |
| **Loyalty rules and accounts** | P6 |
| **Printer or POS hardware** | T8 label printing, T10 counter orders |
| **Owner content** (photos, allergen facts, add-on pairings) | P2, P5/SH1 |
| **Today's stack, no outside help** | P1, P2, P4/T3 (SH2), P5/T4 (SH1, content aside), P8/T6 (SH3), P10, T1, T2, T5, T7, T9 |

## 6. Recommended order

### Next 3 to build: phone

1. **P1 Order it again.** Smallest effort and the most direct lift in repeat orders, with no money or contract change.
2. **P2 Add-on suggestions.** Raises basket size on the same orders. Small once the owner picks pairings.
3. **P4 Honest pickup times (SH2).** Protects the experience as volume grows, and the tablet needs it too (T3), so it is built once for both.

Next after that: P3 once hosting is chosen, P5 (SH1), P8 (SH3), then P7 when the provider is chosen. P7 is required before the cafe can charge anyone, so it has a deadline even though it ranks low.

### Next 3 to build: tablet

1. **T1 Sales and orders report.** It answers "is this working?" for everything else. Cheap, no contract change.
2. **T2 Hours, holidays and early close.** Removes the file edit that today stands between the owner and a changed closing time.
3. **T3 Busy mode and pickup limits (SH2).** The staff stress fix. Built together with P4.

### The 3 decisions the owner must make first

Write your choice in the last row of each decision.

| # | Decision | Why now | Recommended default |
| --- | --- | --- | --- |
| 1 | **Which payment provider?** | Nothing is charged today; wallet pay, tips, receipts and counter orders all depend on it. | Use the provider that matches your existing card reader or POS, so one set of money reports. If you have none, choose a mainstream provider that supports Apple Pay, Google Pay and tips (Stripe or Square are the common choices). Tips and loyalty can wait until after launch. |
| 2 | **Where does the server live (with HTTPS)?** | Push, wallet pay, tablet wake lock and safe passcode all need it. | A small managed host with a fixed web address and HTTPS, one server always on, and the order database on a disk that is backed up. No deployment yet; just choose. |
| 3 | **Loyalty rules and whether to require an account.** | Decides P6 scope, P9 tip handling and the accounts design. | Start simple: guests keep ordering without an account. Offer an optional account with one stamp per drink and a free drink at a number the owner sets. Decide the number from your margins. Skip tips at launch. |

**Owner's answer, decision 1:** _______________

**Owner's answer, decision 2:** _______________

**Owner's answer, decision 3:** _______________

## 7. Honorable mentions (not in the top 10)

Promo codes and off-peak discounts (shift demand to slow hours; needs price breakdown and refund rules, so a contract change). Email receipts (comes with real payments). Gift cards. Group or catering orders. Menu search and filters. A second tablet at the bar. Item notes ("less ice") on the phone: popular, but they raise remakes and need a barista rule, so ask the owner first.

## 8. How to pick the next one

Run this checklist for the idea you are considering. Each "yes" adds work or a wait before building can start.

- [ ] **Does it need a contract change?** Check the Contract? column. If yes, UX must update [`order-contract.md`](../ux/order-ahead/order-contract.md) first, one idea at a time (P6, P8, P9, T10). Allow extra time.
- [ ] **Does it need an outside provider?** Payments, hosting with HTTPS, text or email, or printer and POS hardware (section 5). If yes, make the matching owner decision first. If none is made, pick something else for now.
- [ ] **Does it need content from you?** Photos, allergen facts, add-on pairings, loyalty rules, tip policy. If yes, can you supply it, and who will keep it up to date?
- [ ] **Does it need both apps?** Shared items (SH1 to SH3) cost more but are built once. Pair them: P4 with T3, P5 with T4, P8 with T6.
- [ ] **Is it on today's stack?** If yes, it can start as soon as you say go.
- [ ] **Will you be able to tell it worked?** Prefer ideas that the sales report (T1) can measure. Build T1 early.
- [ ] **Is there a legal or privacy side?** Allergen labels, phone numbers or emails, tips and tax. Ask your accountant or check local rules first.

If every box is "no" apart from "today's stack", the idea is ready to start. The cheapest starting points are P1, P2, T1 and T2.

## 9. Assumptions

| # | Assumption | How to check |
| --- | --- | --- |
| 1 | Orders stay in SQLite after the day ends, so reports can use history. | Check the server notes; confirm no cleanup job deletes old orders. |
| 2 | Most customers are regulars. | Your sales data or a week of counting. |
| 3 | The owner (not a developer) will maintain the menu and hours. | Ask the owner. Drives T2 and T4 priority. |
| 4 | One tablet, a few baristas, no staff accounts needed yet. | Ask how many baristas work per shift. |
| 5 | Prices are shown tax-exclusive or inclusive? Unknown; reports assume amounts as shown. | Question 3. |
| 6 | Effort sizes are for this code; they are estimates from reading the notes, not a spike. | Build gives a real estimate before work starts. |

## 10. Open questions for the owner

Each has a default that applies if you don't answer. Write your answer on the line under each question.

1. **Busiest times, average order and number of baristas.** Why it matters: decides whether pacing (SH2) or handoff (SH3) comes before the menu editor, and how large the report needs to be. Default: assume a weekday morning rush and 2 baristas; reorder if wrong.

   **Owner's answer:** _______________

2. **Does the cafe have a card reader or POS already?** Matters for decision 1, T8 and T10. Default: assume none.

   **Owner's answer:** _______________

3. **Do menu prices include sales tax?** New York taxes prepared food. Matters for receipts, reports and tips. Default: confirm with your accountant; show prices as the cafe sets them until then.

   **Owner's answer:** _______________

4. **Is the cafe willing to keep allergen labels up to date?** Matters for SH1. Default: do not show allergen labels until someone owns them.

   **Owner's answer:** _______________

5. **Are tips wanted at all?** Matters for P9 and payroll rules. Default: no tips at launch.

   **Owner's answer:** _______________

6. **Do you want text or email backup alerts, and are you comfortable collecting phone numbers or emails?** Matters for P3 and privacy copy. Default: email only, optional.

   **Owner's answer:** _______________

7. **Should UX update the contract for each contract-changing idea before it is built?** P6, P8 (SH3), P9 and T10 change `order-contract.md`. Default: yes, UX updates the contract for each one before it is built, one at a time.

   **Owner's answer:** _______________
