**Agent role:** ui  
**Task:** Tablet HTML designs  
**Date:** 2026-12-04

---

The tablet previews are done: all 93 state IDs from the updated flow each appear in exactly one labelled frame. I checked this with a search, which found 93 frame IDs across the 11 screen files. I haven't opened the files in a browser, so nobody has looked at the layouts or checked them visually yet.

**Open first:** `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-tablet/index.html`. It links to every screen and has the coverage table, the proposed addition, the spec differences and the open questions.

## Files (all in `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-tablet/`)
- `index.html`
- `start.html`: T0-1
- `order-list.html`: T1-1 to T1-8, T1b-1, T1b-2, T1c-1 to T1c-3
- `order-list-connection.html`: T1d-1 to T1d-5
- `order-list-messages.html`: T1f-1 to T1f-3
- `order-card.html`: OC-1 to OC-35
- `order-card-unavailable.html`: OC-36 to OC-47
- `order-detail.html`: T2-1, T2-2
- `mark-unavailable-order.html`: T3-1 to T3-6, plus T1f-4 (the result of the T3 action, shown over T2)
- `finished-today.html`: T4-1, T4-2
- `menu.html`: T5-1 to T5-8
- `mark-unavailable-menu.html`: T6-1 to T6-5
- `tokens.css`: unchanged copy of the design-system tokens, with a header comment saying it's a copy
- `preview.css`: shared component styles using role tokens only

Every file opens offline by double-click. `data-device="tablet"` is set on `<html>`, so the tablet sizes apply: 56 px targets, 60 px controls and 16 px minimum text. Icons are inline Lucide SVGs, drawn from memory, so Build should check them against the pinned Lucide version.

**Coverage (ID → file):**

| IDs | File |
| --- | --- |
| T0-1 | start.html |
| T1-1 to T1-8, T1b-1, T1b-2, T1c-1 to T1c-3 | order-list.html |
| T1d-1 to T1d-5 | order-list-connection.html |
| T1f-1 to T1f-3 | order-list-messages.html |
| T1f-4, T3-1 to T3-6 | mark-unavailable-order.html |
| T2-1, T2-2 | order-detail.html |
| T4-1, T4-2 | finished-today.html |
| T5-1 to T5-8 | menu.html |
| T6-1 to T6-5 | mark-unavailable-menu.html |
| OC-1 to OC-35 | order-card.html |
| OC-36 to OC-47 | order-card-unavailable.html |

Each frame has the anchor `#<ID>`. States where the flow says nothing is shown (T1-7, T1b-1, T1c-3, T1f-2, OC-5, OC-6, OC-21, OC-35) still get a labelled frame that says so.

## Proposed addition (for Design Systems)
**PA-1: the order number on a board card is a link to order detail (T2).** It is underlined in the normal text colour, at least 56 px tall, with the standard focus ring, using existing tokens only. The flow needs "order card opens T2", and opening counts as the first touch that clears "Just in", but the full order card in 0.2.0 has no way to open it. It's marked "Proposed addition PA-1" in each file's header and explained in index.html.
- **Making the whole card a link:** ruled out, because the card holds buttons.
- **Using a navigation row:** ruled out, because a card isn't a row and it would duplicate the header.
- **A separate "Open" button:** ruled out, because it needs new copy ("Open" is a word to avoid) and adds a target next to the main actions.

## Key visual decisions
- **T1 layout:** a sticky header with "Orders", the clock, the changes summary, "Finished today" and "Menu" / "Menu ({count} unavailable)". Page-level banners sit inside that sticky area.
- **Later today:** a full-width bar at the top of the board, collapsed on load. When expanded, its cards sit three across.
- **Columns:** Received, Being made and Ready below it, 366 px each at 1194 px wide (about 309 px at 1024 px, still above the 288 px minimum). The page scrolls under the sticky header.
- **Card order:** order number (40 px) and first name, cue tag, order-status block, start-by line, items, "Placed" / "Started", actions.
- **Undo:** "Undo" and its countdown sit on the left, opposite the main action on the right.
- **T2:** the heading "Order {n}, {first name}" is the card header. Status and items are on the left, with a quiet "Mark unavailable" on each item row. Money, timestamps and the actions are on the right.
- **T5:** menu items are cards, two columns wide, with their options nested underneath. Each row has one trailing button that stays in the same place.

## How "Done means" is met
- **IDs:** all 93 appear once, labelled; the index lists and links every screen.
- **Design system only:** only design-system tokens, components and variants are used, as the spec says. The one gap is marked PA-1.
- **Order-status block:** it uses the same slots as components.md §8 and the phone:
  1. Status badge
  2. Reason label
  3. Description (empty for the barista)
  4. Pickup line
  5. Ready-by or time-added line
  6. Flags
  7. Notices (empty for the barista)
  8. Timestamp

  The barista flag reads as the contract string. OC-25, OC-27 and OC-38 follow the updated flow.
- **Accessibility:**
  - Markup is semantic: articles labelled by their order heading, h1/h2/h3, real buttons and links, fieldset with radio options.
  - Repeated buttons have accessible names that include the order or item.
  - Blocked controls use `aria-disabled` plus a visible reason linked with `aria-describedby`; dialogs use `aria-modal` with focus notes.
  - Errors use `role="alert"`; banners and toasts use `role="status"`; countdowns use `role="timer"`.
  - Each frame notes the polite live-region text it announces, using flow §4.3 wording.
  - Focus-visible rings are on everything; targets are at least 56 px.
  - Status, flags, cues and item states always have text and an icon, not just colour.
  - The only animation is the loading spinner, which stops under reduced motion; nothing flashes.

## Where the spec and the updated flow differ (I followed the flow)
- Frames are labelled with the flow's new row IDs; the spec still names rows by text.
- **T1c-1:** Later today is collapsed on load and stays as the barista leaves it for the session.
- **Refusals and failures** (T1f-1, T1f-3 and the others) clear on the barista's next action, never on a timer.
- **OC-25:** ASAP orders show "Ready around {time}" with the moved time, alongside "Running late".
- **OC-38:** the flag reads "Swap or refund needed. Waiting for {first name}", with "Time's up. Waiting to reconnect." as the next line. The spec said the minutes part becomes the time's-up text.
- **T4-1:** uses the new copy key `finished.empty`.
- **Timestamps and money:** timestamps show on the board card; payment state and totals show only in T2.
- **T6-4:** the toast is message only, as in the flow row. The spec adds "Make available" to it, but that button is already on the same row on the Menu screen.

## Open questions (default in brackets)
1. **(UX)** There's no text for an empty Received, Being made or Ready column while the others have orders. It's marked [COPY NEEDED] in T1b-1. [Heading only, no text.]
2. **(UX)** The copy deck has no accessible names for "Start making", "Mark ready", "Mark picked up", or per-item / per-row "Mark unavailable". I used "Start making, Order {n}" and "Mark unavailable, {menu item}". [Add these to copy deck §4.]
3. **(UX / Design Systems)** A shared option like Oat milk is one entry but appears under every item that offers it, so T5 shows four rows for it that change together. [Keep as designed; the alternative is listing options once in their own section.]
4. **(Design Systems)** Accept or reject PA-1.
5. **(UX)** T1-6 (refreshing after reconnect): the only blocked reason available is "Can't be used while the tablet is offline.", even though the tablet is connected while it fetches. [Keep it until the fetch finishes.]
6. **(Design Systems)** OC-26: while one action on a card is in progress, the card's other actions are shown blocked without a written reason. [As designed.]
7. **(Design Systems)** T3-5 and T6-5: the error banner's "Try again" and the normal confirm button both retry. [As designed; alternatively hide the confirm while the banner shows.]
8. **(UX)** OC-44: I assumed an item keeps its "Unavailable" tag when the customer cancels during a swap or refund. [As designed.]
9. **(UX)** Flow §3.2 shows the ready-by line in every state, so Ready cards show both "Ready around {time}" and "Ready {time}". [Keep, per the flow.]

## Assumptions
- Sample data is invented: names, menu and prices. Times use a 24-hour clock (contract A8), prices are in £ (A9), and closing is 17:00.
- The phone designs will probably use different sample data, so QA's sync check should compare slots and wording, not the data.
- `tokens.css` and `preview.css` are linked relatively rather than inlined. The brief allowed this for tokens; I extended it to the component styles to keep files readable. Inline `style` attributes use tokens only.
- Preview pages hold several screens, so they contain several `<h1>` and `<main>` elements. Inside each frame, the structure is what Build should produce.

## Notes for other specialists
- **Build:**
  - The Undo button's accessible name and the countdown change every second, but must not be announced each tick.
  - On "Couldn't update" failures with an unknown result, re-fetch the order (buttons in loading state) before allowing another tap.
  - Focus targets after the action:
    - After Picked up, focus goes to the next card in the group.
    - After T1f-4, focus goes to "Close".
    - After a T3 or T6 refusal, focus goes to the page error banner.
  - The dialogs are shown with `role="dialog"`; build them as a native `<dialog>` with `showModal()`. Tapping the scrim never closes them.
- **UX:** the missing copy is in questions 1, 2 and 5.
- **Design Systems:** PA-1 and questions 3, 6 and 7.
