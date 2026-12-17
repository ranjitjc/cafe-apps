# Counter tablet: order-ahead flow (`order-ahead-tablet`)

**Status:** Rebrand, revision 2026-12-12a (name "Kirk's Cafe" to "LEVEL Brew", name only; see the last change log row and [rename-to-level-brew.md](../order-ahead/rename-to-level-brew.md)). Previous: Phase 5, revision 2026-12-10d (passcode: `passcode.signed_out.body` now says "continue"; the wrong-try count also resets after 15 minutes with no wrong try; the no-token case and passcode question 5 recorded as decided; see the change log). Previous: 2026-12-10c (wording only: when an inline passcode lockout ends, "focus stays where it is"; T0-12 row). Previous: 2026-12-10b (passcode step aligned with the Design Systems passcode spec, five points decided by the Chief of Staff: focus when a lockout ends, signed out together with a lockout (new state T0-17), the "Show passcode" button stays usable while checking and locked out, T0-10 inline vs T0-11 banner; glossary terms "passcode" and "signed out" added; passcode open questions 1 to 4 and 6 to 10 answered, 5 open for Build; no order behavior, order copy or contract change, see the change log). Previous: 2026-12-10a (barista passcode on the start screen T0: new states T0-2 to T0-16, a page title, announcement and focus entries, all in [passcode.md](./passcode.md); additive, no order behavior, order copy or contract change). Previous: 2026-12-07e (where focus goes when a successful action takes the card off the board: new 2.15 focus rule 5, next card in the group, then previous card, then group heading, then list heading, as OC-18; OC-24 and OC-34 aligned; behavior only, no copy changed, see the change log). Previous: 2026-12-07d (where focus goes when the tapped control is gone: an order of preference in 2.15 focus rule 2, with "Got it" as the main action when there's no usable primary button; behavior only, no copy changed, see the change log). Previous: 2026-12-07c (what clears an inline order message, and where focus goes when one appears: 2.15; behavior only, no copy changed, see the change log). Previous: 2026-12-07b (US English and 12-hour times, contract revision 5: "Canceled" for "Cancelled", `{time}` as "7:30 AM" / "2:30 PM", "color", "period"; wording and format only); 2026-12-07a (money in US dollars: `{amount}` follows the phone flow's format rule, for example "Total $10.80"; no other wording changed); 2026-12-05c (a page title for every screen, WCAG 2.2 criterion 2.4.2: new copy deck 4.5 with the tablet's base title `app.title` "LEVEL Brew counter", **new app-name wording for the Chief of Staff to confirm**). Previous: 2026-12-05b (Build step 2 gaps: the ordering pause counted from server start confirmed, 2.14; sample menu recorded in the phone flow 2.1); 2026-12-05a (Build gaps 1, 3, 4 and 5 settled; see the change log). Matches order contract **revision 5** (US English wording and 12-hour times on top of revision 4; Checkpoint 1 signed off), including its Phase 4 clarification on the ready-by line and Total refunded and its Phase 5 clarification on the closing sweep and "Got it". Answers to the tablet UI open questions T1, T2, T5, T8 and the ready-by question are applied (change log, section 10). OQ 4, OQ 7 and OQ 14 are confirmed by the user; every other contract open question stands at its recommended default. The Chief of Staff has answered this flow's earlier open questions 1 to 9 (recorded in section 7). Answers to Design System 0.2.0 open questions 1 to 8 are applied (see the change log at the end).
**Sources:** [brief](../../briefs/order-ahead.md), [order contract](../order-ahead/order-contract.md) (called "the contract", sections as §n), [glossary](../order-ahead/glossary.md).
**Twin document:** the customer phone flow (`order-ahead-phone`) is built from the same contract. Anything here that touches the customer is quoted from the contract, never newly defined here.

How to read this file:

- **Contract copy (C)** is quoted word for word from the contract or glossary. It must not change in build or translation.
- **Tablet copy (T)** is new, screen-specific wording added here (the contract allows Phase 2 to add screen copy, §6). It never renames a status, flag, item state, reason or glossary term.
- This file describes what the barista needs to see and do. How it looks (layout, color, type, sound design) is for Design.
- `{amount}` (T2's "Total {amount}" and "Total refunded {amount}", and any other money the tablet shows) is in US dollars, formatted exactly as in the phone flow's "How to read this file" (2026-12-07a): "$10.80", "+$0.50", never "US$" or "USD". Both apps show the same amount the same way.
- **History note (rebrand):** change-log rows dated before 2026-12-12 keep "Kirk's Cafe" where they quote what the text said then. Live copy never does.
- `{time}` (every clock time: "Ready around {time}", "Now ready around {time}.", "Pickup at {time}", "Start by {time}", "Next start by {time}", "Last updated {time}", the timestamps, and the clock always shown on T1) is 12-hour `en-US` in the cafe's time zone, the same as the phone and contract §3 (revision 5, 2026-12-07b): "7:30 AM", "12:15 PM", "2:30 PM". No leading zero, always two-digit minutes ("7:00 AM"), a space, then capital "AM" or "PM". Never 24-hour. Example card lines: "Ready around 10:25 AM", "Pickup at 2:30 PM", "Start by 2:20 PM", "Placed 9:58 AM".
- Brand: name in the page title and Home Screen only; no in-app wordmark yet. The name is "LEVEL Brew" (rebrand 2026-12-12, name only). The brand boards' app bar (`docs/brand/level-brew/`) is illustrative only; it is not a requirement for this app.
- Copy is US English (contract A10, revision 5): "Canceled", "color", "anymore". The status key stays `cancelled` and the copy keys below keep their names (for example `status.cancelled`, `ts.cancelled`, `a11y.cancelled`); only the text changed.

## Contents

This document is split into one file per section, so a run can read only the part it needs. Find the section here, or search the folder for a state, row or copy key ID, then open just that file. When you add, rename or remove a section, update this list.

- [1. Users and goals](flow/01-users-and-goals.md) (3 KB)
- [2. Flow](flow/02-flow.md) (1 KB)
  - [2.1 Screens and components](flow/02.01-screens-and-components.md) (2 KB)
  - [2.2 Entry points](flow/02.02-entry-points.md) (1 KB)
  - [2.3 Order list: grouping and sort order](flow/02.03-order-list-grouping-and-sort-order.md) (3 KB)
  - [2.4 Scheduled orders: Later today and start-by (§2.2 Later today rule, S8)](flow/02.04-scheduled-orders-later-today-and-start-by-2-2.md) (1 KB)
  - [2.5 Alerts and attention (Phase 2 design choice, contract §4 "tablet alert")](flow/02.05-alerts-and-attention-phase-2-design-choice.md) (4 KB)
  - [2.6 Per-order flow on the tablet](flow/02.06-per-order-flow-on-the-tablet.md) (3 KB)
  - [2.7 Item unavailable from an order (B6 under OQ 3), swap or refund](flow/02.07-item-unavailable-from-an-order-b6-under-oq-3.md) (4 KB)
  - [2.8 Customer cancellation and "Got it"](flow/02.08-customer-cancellation-and-got-it.md) (1 KB)
  - [2.9 Running late and Add 5 min (§5.3)](flow/02.09-running-late-and-add-5-min-5-3.md) (1 KB)
  - [2.10 Pickup overdue (§5.4)](flow/02.10-pickup-overdue-5-4.md) (1 KB)
  - [2.11 Menu screen: mark unavailable and make available (B8, B9; confirmed OQ 14)](flow/02.11-menu-screen-mark-unavailable-and-make-available.md) (1 KB)
  - [2.12 Undo (OQ 1, B2, B4, S10)](flow/02.12-undo-oq-1-b2-b4-s10.md) (1 KB)
  - [2.13 Ordering hours and closing sweep (S9, S4; proposal OQ 15, confirmed OQ 4)](flow/02.13-ordering-hours-and-closing-sweep-s9-s4-proposal.md) (1 KB)
  - [2.14 Offline, reconnecting and the ordering pause (§5.5, S5, S6)](flow/02.14-offline-reconnecting-and-the-ordering-pause-5-5.md) (6 KB)
  - [2.15 Action results that aren't success](flow/02.15-action-results-that-aren-t-success.md) (11 KB)
  - [2.16 Exits (no dead ends)](flow/02.16-exits-no-dead-ends.md) (1 KB)
- [3. State inventory](flow/03-state-inventory.md) (1 KB)
  - [3.1 App-level, list, connection and menu states](flow/03.01-app-level-list-connection-and-menu-states.md) (15 KB)
  - [3.2 Order card and order detail: order states](flow/03.02-order-card-and-order-detail-order-states.md) (12 KB)
  - [3.3 Item unavailable, swap or refund](flow/03.03-item-unavailable-swap-or-refund.md) (8 KB)
- [4. Copy deck](flow/04-copy-deck.md) (18 KB)
- [5. Accessibility and counter needs](flow/05-accessibility-and-counter-needs.md) (4 KB)
- [6. Assumptions](flow/06-assumptions.md) (2 KB)
- [7. Open questions](flow/07-open-questions.md) (2 KB)
- [8. Contract issues (for the Chief of Staff to route; contract and glossary not edited)](flow/08-contract-issues-for-the-chief-of-staff-to-route.md) (1 KB)
- [9. Notes for other specialists](flow/09-notes-for-other-specialists.md) (9 KB)
- [10. Change log](flow/10-change-log.md) (19 KB)
