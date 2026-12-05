**Agent role:** ui  
**Task:** Phone HTML designs  
**Date:** 2026-12-04

---

## Phone UI previews: order-ahead-phone (Phase 4)

Every state in the phone flow's state inventory (flow.md §4, revision 2026-12-04b) now has a labelled design. There are 10 screen files plus an index, and all of them open offline by double-click. I added no proposed additions. The only spec deviations are the two known gaps. I couldn't open the files in a browser here, so I haven't seen them render. What I did check: a search for state-ID labels found all 125 frames, which covers every inventory ID in exactly one file.

**Open first:** `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/index.html`

### Files (all in `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/`)
- `index.html`: links every screen and lists which state IDs each file holds.
- `tokens.css`: unchanged copy of design-system 0.2.0 tokens, with a header comment saying it's a copy.
- `preview.css`: component styles named after components.md parts. Uses role tokens only, no palette tokens. Classes starting `.pv-` are preview labels and notes, not design.
- Screens: `p0-ordering-banners.html`, `p1-menu.html`, `p2-item-options.html`, `p3-basket.html`, `p4-pickup-time.html`, `p5-check-and-pay.html`, `p6-order-page.html`, `p6c-cancel-confirmation.html`, `p6s-swap-picker.html`, `p7-your-orders.html`.

Each file opens with a header: feature, screen, the UX doc and spec sections it was built from, design-system version, assumptions and proposed additions. Each state is a 390 px phone frame labelled with its state ID, followed by notes on components, focus, what is announced and push messages. States that only send the customer to another screen are dashed note frames with a link to the target state. Icons are inline Lucide SVGs. The only script is an optional "Show order-status slots" checkbox on P6, and every state is visible without it.

### State-ID coverage (ID → file)
| IDs | File |
| --- | --- |
| P0-1, P0-1a, P0-2 to P0-6 | p0-ordering-banners.html |
| P1-1 to P1-10 | p1-menu.html |
| P2-1 to P2-12, **P6-13** (same state as P2-9, so it is designed only here) | p2-item-options.html |
| P3-1 to P3-10 | p3-basket.html |
| P4-1 to P4-7 | p4-pickup-time.html |
| P5-1 to P5-15, P5-11a, P5-13a | p5-check-and-pay.html |
| P6-0, 0a, 0b, 0c; P6-1 to P6-12, P6-11a, P6-12a; P6-14 to P6-26; P6-P1 to P6-P5; P6-N1, N1a, N2 to N9 | p6-order-page.html |
| P6-C1 to P6-C8 | p6c-cancel-confirmation.html |
| P6-S1 to P6-S4 | p6s-swap-picker.html |
| P7-1 to P7-7, **P6-11b** (the flow says it appears in P7 only) | p7-your-orders.html |

- **Several IDs in one frame:** P3-1 with P3-6; P6-1 with P6-N5, P6-N9 and P6-P1; P6-14 with P6-P2; P6-22 with P6-P3; P7-3 with P6-11b.
- **Two frames for one ID:** P5-2 (name missing, and at the 20-character limit); P6-19 (original time passed, and moved time passed); P6-20 (ASAP and scheduled).

### Proposed additions
None. Everything uses parts already in 0.2.0. One small note: the checkbox tick uses Lucide `check` inside the option indicator. components.md §3 calls for a "check mark" there, but the README icon table doesn't list `check`.

### Deviations from the spec (only the two known gaps; flagged in the HTML)
- **(a) P6-14 and P6-16:** the success banners are dismissible. They show a quiet "Close" button with an `x` icon and the accessible name "Close message". They stay until closed, replaced by another outcome, or the customer leaves the page.
- **(b) P6-19 on ASAP orders, after the moved time also passes:** the time-added line goes, and the ready-by line (slot 5) shows "Ready around 10:27" with the moved time, next to the Running late flag. This is drawn as a second P6-19 frame.

### Order-status component (for the cross-device check)
- **Slots:** every order-status block is marked up with `data-slot` 1 to 8, in the reading order from components.md §8: 1 badge, 2 reason, 3 description, 4 pickup, 5 ready-by, 6 flags, 7 notices, 8 timestamp. The checkbox at the top of the P6 file outlines them so QA can compare with the tablet.
- **Phone-only content:**
  - Slots 3 and 7 are customer-only.
  - The Pickup overdue reminder is an info notice in slot 7 with no flag tag.
  - P7 uses the compact variant: slots 1, 2 and 6, plus "Choose within {m} min".
- **Order card:** header with "Order {n}" in `--type-display-size` and "for {first name}", then status, items, money as plain text, then actions. "Cancel order" is a secondary button; the destructive red appears only inside the dialog.

### Key visual decisions
- **One action per screen:** the single primary sits in a sticky bottom bar on P2 to P5. P6 has no primary.
- **Ordering banners:** sticky, under the header, one at a time.
- **R1 to R4 refusals:** warning banners; P3 to P5 receive focus on the banner.
- **Errors:** error banners are used for payment failed and for conflicts.
- **Swap or refund:** the flag shows once, then one warning notice per unavailable item. Each notice has its own `role="timer"` countdown and two secondary buttons. The 1-minute warning line uses the `timer` icon in `--color-warning-text`.
- **Offline countdown:** shows the offline note, and "Time's up…" replaces the countdown when it runs out offline.
- **Ready alert (P6-7):** a success highlight around the order-status block, with no new text, as the spec says.
- **Dialog (P6-C):** buttons stacked, "Cancel order" above "Keep order"; focus goes to "Keep order". In the offline state (P6-C7) the offline message sits inside the dialog as an inline banner, so it isn't hidden by the scrim.
- **Sample data:** Order 42 for Sam with 2 x Latte and an almond croissant, £10.80. It includes the awkward cases: a 20-character name ("Maximilian-Alexander"), "10 x" with a long item name, two unavailable items, and several orders in P7.

### How each "Done means" is met
- **Every ID in exactly one file, labelled; index links every screen:** yes (table above). I found no duplicates across files.
- **Only design-system parts:** tokens, components and variants follow the spec and use role tokens. No proposed additions were needed.
- **Order-status block:** uses the exact slots from components.md §8, marked in the markup and visible with the toggle.
- **Accessibility shown in the markup:**
  - Semantic elements: real buttons and links, `fieldset` and `legend`, labelled inputs, `role="dialog"` with `aria-modal`.
  - Blocked controls use `aria-disabled` with `aria-describedby` pointing at a visible reason.
  - Repeated buttons carry the item or order in their accessible names ("Remove Latte", "Refund Latte", "View order 42").
  - Visible `:focus-visible` rings.
  - Targets are at least 44 px; controls are 48 px.
  - Status is always badge text plus an icon, never colour alone.
  - Each frame notes what is announced and whether politely or urgently.

### Open questions
1. **(UX) Back action label.** P2 to P5 and P6-S need a back action, but the copy deck has no text for it. I used the placeholder `[COPY NEEDED: back action]`. It changes the header on every sub-page. Recommended: "Back", with a fuller accessible name if UX wants one.
2. **(UX) "Basket, {count} items" with one item.** It reads "Basket, 1 items". Recommended: add a singular form, "Basket, 1 item".
3. **(UX) P5 "Change" accessible names.** Two "Change" links sit on one screen. For now each is described by the content it changes (`aria-describedby`). Recommended: "Change items" and "Change pickup time", the second matching the existing "Change pickup time".
4. **(Design Systems) Primary button that only navigates.** "Choose pickup time" and "Continue" are each screen's primary but only move to the next screen. The "as link" option is never allowed a primary look, so I made them `<button>`s. Recommended: confirm this, or allow a primary link.
5. **(UX) P4-7 Closed: no reason text for "Later today".** It is blocked and described by the Closed banner. Recommended: keep it that way, with no new string.
6. **(UX) Ready-by line in terminal states.** Flow §4.7 says every P6 state shows "Ready around {time}", so I kept it on Ready, Picked up and Cancelled. On a cancelled order it may mislead. Recommended: drop slot 5 on Picked up and Cancelled. If agreed, the tablet should drop it too, to keep the slots the same.

### Assumptions
- Prices use £ and times are 24-hour (contract A8 and A9 are unconfirmed).
- Menu sections, option groups and prices are placeholder menu data (CoS Q2).
- Option price differences are shown as "+£0.50".
- The live price on P2 is unlabelled text above the main button.
- The P5 summary cards have no titles, because the copy deck gives none.
- P1 and P6 have no app header, because they have no back action and the flow gives no app name.
- On P6 the notifications card sits below the order card. It is drawn only in P6-1 and the P6-N frames.

### Notes for other specialists
- **Build:**
  - The frames show these interactions as static states; build them as behaviour:
    - Ready alert: fades in over `--duration-slow`, instant under reduced motion, plus one vibration, and only on S10.
    - Countdowns update once a minute and are never announced per tick. The offline countdown counts down locally.
    - Focus moves as each frame's notes say.
    - Live regions: one polite and one assertive, present from page load.
  - In the preview, `.app-main` stands in for `<main>`. The dialog uses `role="dialog"` here; build it as native `<dialog>` with `showModal()`.
- **Design Systems:** update spec rows P6-14, P6-16 and P6-19 for the two gaps, and answer question 4.
- **UX:** questions 1, 2, 3, 5 and 6.
- **QA:** use the slot toggle on P6 for the cross-device check against the tablet designs.
