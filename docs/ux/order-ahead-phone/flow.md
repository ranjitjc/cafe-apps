# Order-ahead phone: flow, states and copy

**Feature:** `order-ahead-phone` (customer phone, mobile website, 375 px reference width).
**Status:** Rebrand, revision 2026-12-12a (name "Kirk's Cafe" to "LEVEL Brew", name only; see the last change log row and [rename-to-level-brew.md](../order-ahead/rename-to-level-brew.md)). Previous: Phase 6, revision 2026-12-09a (the cart before the first snapshot from the server, QA Checkpoint 6 issue N1: saved lines are not shown without the menu; a loading message and a blocked "Choose pickup time" with a reason, then the first-load offline or server message if the server stays unreachable; new states P3-12, P3-12a, P3-12b; four new keys; see the change log). Previous: Phase 5, revision 2026-12-07e (how three order-page banners are announced, from the phone preview audit against Design System 0.6.2: the swap and item-refund confirmations, P6-14 and P6-16, now take focus on every route, because the control that sent the request always goes away; the one-time "saved on this phone" note, P6-N9, is not announced and is read in page order; no copy changed; see the change log). Previous: 2026-12-07d (screen-reader announcements aligned with Design System 0.6.2 "How a banner is announced": a focused message is read by focus alone, with nothing sent to a live region for it; `a11y.cancelled` after the system-cancellation message is now polite and sent only after focus has moved; P3-7 and P6-18 messages take focus; answers DS 0.6.2 open questions 1 to 3; no copy changed; see the change log). Previous: 2026-12-07c (customer copy for the server refusals that had none: a cart that no longer matches the menu at checkout, P3-11 and P3-11a; a cancel, swap or refund refused as not valid, failed on the server, or for an order the server can't find, P6-27 to P6-29; five new keys; see the change log). Previous: 2026-12-07b (US English and 12-hour times, contract revision 5: "cart" for "basket", "Canceled" for "Cancelled", "anymore", "to continue", `{time}` as "7:30 AM" / "2:30 PM", US names in the sample menu; wording and format only, copy keys unchanged; see the change log). Previous: 2026-12-07a (money in US dollars, with the same numbers as before, and a format rule for `{amount}` under "How to read this file"; no other wording changed); 2026-12-05d (a page title for every screen, WCAG 2.2 criterion 2.4.2: `title.*` keys and update rules in new copy deck 5.5; `app.title` stays as the plain fallback); 2026-12-05c (app name for the Home Screen and the browser tab: `app.name`, `app.short_name`, `app.title`, copy deck 5.2; confirms Design System 0.4.0 patterns.md §19.1); 2026-12-05b (Build step 2 gaps S1 to S3: sample menu options for three items, section 2.1; push notification title, tap target and replacement, section 4.15 and `push.title`; ordering pause counted from server start confirmed, F15 and P0-2); 2026-12-05a (Build gap 2: every screen-reader announcement keyed, copy deck 5.4); Phase 4, 2026-12-04e (QA Checkpoint 4 fixes; P6-S5 focus rule). Matches contract revision 5 (revision 4 plus US English wording and 12-hour times, including revision 4's Phase 4 clarification on the ready-by line and Total refunded) and the Chief of Staff's answers to the first and second drafts' open questions. Answers to Design System 0.2.0 open questions 3 and 6, and to the phone UI open questions (UI Q1, Q2, Q3, Q5, Q6), are applied (see section 11, change log).
**Built from:** [order contract, revision 5](../order-ahead/order-contract.md), [glossary](../order-ahead/glossary.md) (revision 5), [approved brief](../../briefs/order-ahead.md), plus Design Systems guidance relayed by the Chief of Staff (announcement content, Pickup overdue as an info banner, countdown rounding and 1-minute warning).
**Sister document:** [tablet flow](../order-ahead-tablet/flow.md), designed from the same contract. Every shared label in this file is word for word from the contract and must match the tablet.

**How to read this file**

- "Contract ref" points at the contract: sections (§5.2), mirror rows (B1 to B9 barista actions, C1 to C7 and C2a customer actions, S1 to S10 system events), checkout refusals (R1 to R4, §5.6), open questions (OQ n) and assumptions (A n).
- Copy in "quotes" with a contract ref is **locked**: copied word for word from the contract (§4 to §6) or glossary. Copy marked **new** is screen-specific copy written here. It must not contradict the contract and can be changed in this file.
- Placeholders from the contract: `{first name}`, `{item}`, `{old item}`, `{new item}`, `{menu item}`, `{option}`, `{amount}`, `{time}`, `{n}`, `{m}`, `{customer reason label}`. New in this file: `{quantity}` (how many of one item), `{count}` (number of items in the cart), `{option group}`, `{unavailable option}` and `{new option}` (P2-3 only), `{cafe site}`, and for announcements only (5.4) `{status}` (a status label) and `{payment state}` (a payment state label).
- The quantity cap (1 to 10 per item) and the first-name limit (up to 20 characters) are defined in contract §3. This file points to them and doesn't set them.
- `{m}` (time left to choose a swap or refund) is whole minutes, rounded up, never 0 (§5.1, §6).
- `{amount}` is in US dollars (contract A9; 2026-12-07a), written the US way: "$" straight before the number, no space, always two decimal places after a "." and a comma between thousands: "$4.60", "$0.50", "$51.00", "$1,020.00". Never "US$", "USD" or a trailing currency code. An option price is "+" then the amount ("+$0.50"). The same format on every screen, in push bodies and in the tablet's totals.
- `{time}` is a 12-hour clock time in `en-US`, the default for both apps (contract §3 and A8, revision 5; 2026-12-07b), in the cafe's time zone: "7:30 AM", "12:15 PM", "2:30 PM". Hour with no leading zero, always two-digit minutes ("7:00 AM", never "7 AM"), a space, then capital "AM" or "PM" with no periods. Never 24-hour. The same on every screen, in push bodies, in announcements and on the tablet. Examples: "Ready around 10:25 AM", "Pickup at 2:30 PM", "We're closed. Ordering ahead opens at 7:00 AM.", "You're offline. Last updated 9:41 AM."
- Copy is US English (contract A10, revision 5): "Canceled", "Canceling…", "cart", "anymore", "color". **Copy keys keep their names** even where the text changed (for example `basket.heading` now reads "Your cart", `status.cancelled` reads "Canceled"), so Build changes text only. The status data key stays `cancelled`, and the internal checkout state stays `Basket`.
- Brand: name in the page title and Home Screen only; no in-app wordmark yet. The name is "LEVEL Brew" (rebrand 2026-12-12, name only). The brand boards' app bar (`docs/brand/level-brew/`) is illustrative only; it is not a requirement for this app. Rows in the change log dated before 2026-12-12 keep "Kirk's Cafe" where they record what the text said then.
- Decisions the Chief of Staff answered are marked "(CoS Qn)". Section 7 is a log of how each first-draft contract issue was resolved.
- There is no visual design here: no colors, type, spacing or layout. "Banner", "notice" and "dialog" describe what the customer needs to notice or decide. They don't say how it looks.

## Contents

This document is split into one file per section, so a run can read only the part it needs. Find the section here, or search the folder for a state, row or copy key ID, then open just that file. When you add, rename or remove a section, update this list.

- [1. Users and goals](flow/01-users-and-goals.md) (3 KB)
- [2. Screens](flow/02-screens.md) (5 KB)
- [3. Flow](flow/03-flow.md) (1 KB)
  - [3.1 Entry points](flow/03.01-entry-points.md) (2 KB)
  - [3.2 Happy path (ASAP, payment succeeds)](flow/03.02-happy-path-asap-payment-succeeds.md) (4 KB)
  - [3.3 Branches and edge cases](flow/03.03-branches-and-edge-cases.md) (16 KB)
  - [3.4 Flowcharts](flow/03.04-flowcharts.md) (4 KB)
- [4. State inventory](flow/04-state-inventory.md) (1 KB)
  - [4.1 P0 Ordering banners (on P1, P2, P3, P4, P5)](flow/04.01-p0-ordering-banners-on-p1-p2-p3-p4-p5.md) (2 KB)
  - [4.2 P1 Menu](flow/04.02-p1-menu.md) (2 KB)
  - [4.3 P2 Item options (add, edit and swap modes)](flow/04.03-p2-item-options-add-edit-and-swap-modes.md) (5 KB)
  - [4.4 P3 Your cart](flow/04.04-p3-your-cart.md) (9 KB)
  - [4.5 P4 Pickup time](flow/04.05-p4-pickup-time.md) (2 KB)
  - [4.6 P5 Check and pay (checkout states)](flow/04.06-p5-check-and-pay-checkout-states.md) (6 KB)
  - [4.7 P6 Order page: status](flow/04.07-p6-order-page-status.md) (5 KB)
  - [4.8 P6 Order page: flags, lines, items and choices](flow/04.08-p6-order-page-flags-lines-items-and-choices.md) (10 KB)
  - [4.9 P6 Order page: Canceled](flow/04.09-p6-order-page-canceled.md) (3 KB)
  - [4.9a P6 Order page: a customer change that didn't go through (2026-12-07c)](flow/04.09a-p6-order-page-a-customer-change-that-didn-t-go.md) (4 KB)
  - [4.10 P6-C Cancel confirmation](flow/04.10-p6-c-cancel-confirmation.md) (3 KB)
  - [4.11 P6 Payment block](flow/04.11-p6-payment-block.md) (1 KB)
  - [4.12 P6 Connection and notifications](flow/04.12-p6-connection-and-notifications.md) (4 KB)
  - [4.13 P7 Your orders](flow/04.13-p7-your-orders.md) (2 KB)
  - [4.14 Coverage check against contract revision 4](flow/04.14-coverage-check-against-contract-revision-4.md) (2 KB)
  - [4.15 Push notifications, outside the app (2026-12-05b, Build S2)](flow/04.15-push-notifications-outside-the-app-2026-12-05b.md) (6 KB)
- [5. Copy deck](flow/05-copy-deck.md) (1 KB)
  - [5.1 Locked copy (word for word from contract revision 5 and the glossary; don't edit here)](flow/05.01-locked-copy-word-for-word-from-contract.md) (8 KB)
  - [5.2 New screen copy (this file)](flow/05.02-new-screen-copy-this-file.md) (14 KB)
  - [5.3 Glossary notes](flow/05.03-glossary-notes.md) (1 KB)
  - [5.4 Screen-reader announcements (live regions; 2026-12-05a, Build gap 2)](flow/05.04-screen-reader-announcements-live-regions-2026.md) (7 KB)
  - [5.5 Page titles (2026-12-05d, WCAG 2.2 criterion 2.4.2)](flow/05.05-page-titles-2026-12-05d-wcag-2-2-criterion-2-4-2.md) (5 KB)
- [6. Accessibility](flow/06-accessibility.md) (9 KB)
- [7. Contract issues](flow/07-contract-issues.md) (3 KB)
- [8. Assumptions](flow/08-assumptions.md) (4 KB)
- [9. Open questions](flow/09-open-questions.md) (1 KB)
- [10. Notes for other specialists](flow/10-notes-for-other-specialists.md) (11 KB)
- [11. Change log](flow/11-change-log.md) (23 KB)
