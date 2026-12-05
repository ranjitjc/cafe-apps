**Agent role:** design-systems  
**Task:** Design review, 0.3.0, feature specs  
**Date:** 2026-12-04

---

## Design Systems report: order-ahead Phase 4 review, design system 0.3.0

### What I did
**Audit first.** I checked the previous run's edits in `docs/design-system/` and kept them. These were already in place and I did not redo them: PA-1 accepted as the order card "Open link", the T6-4 toast being message only, all timestamps in slot 8, the Offline banner rule on `--color-bg-page`, Later today collapsed on load, the OC-38 two-line text, the Lucide `check` icon, and the README preview rule (decision 8). Decisions 2 to 5 were also already written into components.md and patterns.md.

**Finished in this run:**
- README.md: the "Built against" line, the open questions, the 0.3.0 changelog row and the reuse-ladder rows.
- UX items a, c, d and e, written into the files.
- Both feature specs brought up to 0.3.0.
- A full re-review of both apps' designs.

**Files changed** (only in `docs/design-system/`):
- `/Users/ranjit/dev/git/cafe-apps/docs/design-system/README.md`: "Built against" now says contract rev 4 plus the Phase 4 clarification, and both flows at 2026-12-04c. The 0.2.0 questions 1 to 8 are closed in a table showing where each answer lives. There is now a 0.3.0 changelog row and a new "Reuse-ladder decisions (0.3.0)" section.
- `/Users/ranjit/dev/git/cafe-apps/docs/design-system/components.md`:
  - §8 slot 5: a status gate. The ready-by line shows only while `received` or `being_made`, comes back after B4, and slot 4 shows always. There is a new do/don't row for it.
  - §1: tablet accessible names follow "{label}, {target}", including "Make available, {menu item}". The phone back action is `common.back`.
  - §6: the menu entry row uses the new names.
  - §7: a new order card state, "Refreshing after reconnect" (`blocked.refreshing`).
- `/Users/ranjit/dev/git/cafe-apps/docs/design-system/patterns.md`:
  - §3: an empty tablet status group shows its heading only and is no longer treated as an empty state (T1-9).
  - §4, §9 and §15: the refreshing-after-reconnect state. The offline line drops and the blocked reason is replaced in place.
  - §14: a pointer to T1-9.
  - §18: the toast's accessible name.
- `/Users/ranjit/dev/git/cafe-apps/docs/design-system/features/order-ahead-phone.md`: now 0.3.0, matching flow 2026-12-04c.
- `/Users/ranjit/dev/git/cafe-apps/docs/design-system/features/order-ahead-tablet.md`: rewritten at 0.3.0, with every row referenced by its ID (94 IDs, including T1-9).
- `tokens.css`: **not changed.** No token was added, changed or removed, so both preview copies stay valid.

**Additions:** PA-1 accepted. Nothing was rejected and nothing is pending. Nothing was deprecated. The old accessible name "Make {menu item} available" is copy, not a part of the system; where it appears in `docs/ui/` is listed below.

### Review verdicts
- **Phone (`docs/ui/order-ahead-phone/`): uses the system correctly overall, but needs a fix pass before QA.** Two high-priority issues: the ready-by line shows on Ready, Picked up and Cancelled screens, and the back-action placeholders are still there. The order-status slots are marked with `data-slot` and come in the right order, 1 to 8.
- **Tablet (`docs/ui/order-ahead-tablet/`): not ready for QA until the fix pass.** There are four high-priority issues. The components, variants and tokens are mostly right; PA-1 is built exactly as accepted.
- **Slot spot-check (do both apps use the same 8 slots in the same order?):** not yet.
  - Phone: slots 1 to 8 in order.
  - Tablet: slots 1, 2, 4, 5 and 6 are in order, and 3 and 7 are correctly empty for the barista. But slot 8 is split. "Ready" and "Cancelled" times sit inside the order status before the flags end, while "Placed" and "Started" sit outside the component, after the items. They are not in time order.
  - The gap between timestamps also differs: `--space-3` on the phone, `--space-4` on the tablet (tablet `preview.css:225`).
  - The badge's icon-to-label gap differs too: `--space-2` on the phone (phone `preview.css:160`), `--space-1` on the tablet. The spec says `--space-1`.
- **tokens.css copies (decision 8):** the phone copy matches the source line by line below its 3-line header. The tablet copy matches on every count I checked (170 declarations, 88 raw values). I had no diff tool, so Build or QA should confirm with a byte diff that ignores the leading comment.

### Issues table: phone (ordered by how much they matter)
| # | Where (`docs/ui/order-ahead-phone/…`) | What's wrong | What "fixed" looks like | Owner |
| --- | --- | --- | --- | --- |
| P-1 High | `p6-order-page.html` lines 261 (P6-6), 290 (P6-7), 330 (P6-9), 365 (P6-10), 833 (P6-22), 864 (P6-23), 918 (P6-25) | The slot 5 "Ready around {time}" line shows on Ready, Picked up and Cancelled screens (UX items a and b; components.md §8 slot 5) | Remove the `data-slot="5"` element in those frames. The pickup line stays. Keep slot 5 in P6-1 to P6-5 and the flag frames | UI |
| P-2 High | `[COPY NEEDED: back action]` in `p2-item-options.html` 50, 96, 119, 151, 179, 208, 253, 288, 330, 363; `p3-basket.html` 41, 73, 101, 120, 166, 203, 239, 276; `p4-pickup-time.html` 41, 63, 96, 128, 149, 180, 217; `p5-check-and-pay.html` 48, 87, 111, 135, 162, 192, 319, 382, 404, 427, 449; `p6s-swap-picker.html` 38, 66, 88; `index.html` 20 | Placeholder copy (`common.back` now exists) | Visible text "Back" with an `aria-label` that names the destination: P2 add mode and P3 "Back to menu"; P2 edit mode and P4 "Back to basket"; P2 swap mode "Back to swaps"; P5 "Back to pickup time"; P6-S "Back to Order {n}". Keep it off P5-4, P5-6 and P5-7 (already the case) | UI |
| P-3 Med | `p5-check-and-pay.html` 61, 171, 205, 247 (items "Change") and 65, 251 (pickup "Change") | The accessible name is just "Change"; the context comes only from `aria-describedby` | Add `aria-label="Change items"` and `aria-label="Change pickup time"` (`pay.change`). Line 142 "Change pickup time" is already correct | UI |
| P-4 Med | `p1-menu.html` 271 | Reads `aria-label="Basket, 1 items"` | Change to "Basket, 1 item" | UI |
| P-5 Med | `p6-order-page.html` 583 (P6-15) | The blocked "Choose a swap" link still has an `href` (components.md §1, "A blocked link") | Remove the `href` and keep `role="link"`, `aria-disabled="true"`, `tabindex="0"`, as lines 1054 and 1062 already do | UI |
| P-6 Med | `preview.css` 160 `.badge` | Icon-to-label gap is `--space-2` (components.md §8 slot 1 says `--space-1`; the tablet uses `--space-1`) | Change to `gap: var(--space-1)` | UI |
| P-7 Low | `p4-pickup-time.html` 50, 84, 115, 137, 168, 204, 232 | "Continue" is `type="button"` | Use `<button type="submit">` inside a `<form>` around the fieldset (decision 2) | UI |
| P-8 Low | `p6-order-page.html` 533, 599 and the P6-19 frames ("Known gap" labels); `index.html` 15 to 20; `preview.css` 3 | They say flow 2026-12-04b, design system 0.2.0, and list "deviations" that the spec now covers | Update to 2026-12-04c and 0.3.0, remove the gap labels, set "Deviations" to none. The `tokens.css` header can stay at 0.2.0 because tokens are unchanged | UI |
| P-9 Low | `p3-basket.html` 53, 136, 179, 184, 220, 256, 293, 298 | "Change" links point to `href="#"` | Point them at the P2 edit-mode frame, as line 48 does | UI |

### Issues table: tablet (ordered by how much they matter)
| # | Where (`docs/ui/order-ahead-tablet/…`) | What's wrong | What "fixed" looks like | Owner |
| --- | --- | --- | --- | --- |
| T-1 High | Every full card and T2. For example `order-list.html` 164 to 166, 175 to 179, 206 to 209; `order-card.html` 350/352, 418/420, 484/486; `order-card-unavailable.html` 66, 82; `order-detail.html` 56, 85 (side column); `mark-unavailable-order.html` 195, 224; same in `order-list-connection.html` and `order-list-messages.html` | Timestamps are split between `.os-ts` (inside the order status) and `.ts` (after the items, or in T2's right-hand column). They are not in time order and not all in slot 8 (components.md §7 anatomy 6, §8 slot 8) | One slot 8 line, last inside `.ostatus` after the flags, in time order, e.g. "Placed 10:02 · Started 10:05 · Ready 10:12". Remove `.ts` after the items and the T2 column copy. In `preview.css`, merge `.ts` and `.os-ts` into one rule with gap `--space-3` | UI |
| T-2 High | Ready-by line on Ready or Cancelled cards: `order-list.html` 177, 207, 212, 254, 302, 370, 387, 468, 502; `order-card.html` 191 (OC-12), 215, 227, 241, 259, 272, 292, 305, 325, 350, 418, 484, 497; `order-card-unavailable.html` 158 (OC-43), 172 (OC-44); `order-list-connection.html` 78, 160; `order-list-messages.html` 67, 114; `mark-unavailable-order.html` 190 | Slot 5 shows when the status is not Received or Being made (UX items a and b) | Remove "Ready around {time}" from those cards. Keep "ASAP" / "Pickup at {time}". OC-13 must show it again (it already does) | UI |
| T-3 High | `order-list.html` T1-6: banner line 236; reasons 245, 251, 257; note 229 to 230 | The banner keeps "Tablet offline…" and the reason is still the offline one (UX item e) | Banner shows only "Reconnecting…" with its spinner (plus the paused line if one was showing). Each reason becomes "Can't be used until the tablet is back online." with the same ids. Add a note that T2 and T5 behave the same. Remove the "question" note | UI |
| T-4 High | `menu.html` 96, 98, 100, 104, 106, 123, 125, 143, 163, 165, 183, 185; `mark-unavailable-menu.html` 82, 84; `mark-unavailable-order.html` 230 (T1f-4 toast) | `aria-label="Make Oat milk available"` does not start with the visible text (WCAG 2.5.3; UX item d) | "Make available, Oat milk" / "Make available, Banana bread" | UI |
| T-5 Med | `order-list.html` T1b-1 frame, 312 to 338 (`copy-needed` at 317 and 338); `index.html` 63, 78, 103 | The empty group shows a COPY NEEDED placeholder | Label the frame "T1b-1 + T1-9" (or add a separate T1-9 frame). The Ready group shows its heading only, with nothing under it. Add T1-9 to the coverage list (94 IDs) and drop open question 1 | UI |
| T-6 Med | `menu.html` 55 (T5-2) and note 52 | The load error uses `role="alert"`; 0.3.0 says a screen that can't load is not the result of an action (components.md §9) | `role="status"` and update the note | UI |
| T-7 Med | `preview.css` 173 `.banner--offline`; shows on `--color-bg-page` at `order-list.html` 85 (T1-2) and `order-card-unavailable.html` 75 | Missing the decorative edges on the page background (components.md §9, Offline, 0.3.0) | Add `border: var(--border-width) solid var(--color-border-subtle)` and keep the left edge at `--border-width-accent` `--color-neutral-strong`, as phone `preview.css` 223 does | UI |
| T-8 Low | `order-list.html` 85 and `menu.html` 55 (`max-width: 48rem`); `preview.css` 336 (`.menu-intro { max-width: 60rem }`) | Raw values in the app layer (README rule 5c) | Use the grid or column layout, or an existing layout token. If a measure really is needed, propose a token | UI |
| T-9 Low | `preview.css` 166 | Focus ring on `tabindex="-1"` banners uses `:focus-visible`, which often does not match when focus is moved by script | Use `.banner[tabindex="-1"]:focus`, as the phone does | UI |
| T-10 Low | `order-card.html` 384 (OC-26 note) | Doesn't say when the grey look appears | Add: "the primary ignores taps at once; it turns grey only after `--loading-show-delay`" (decision 4) | UI |
| T-11 Low | `index.html` 31, 33, 81 to 84, 86 to 97, 100 to 112; `preview.css` 3 and 214 to 215 ("PROPOSED ADDITION"); `.proposed` labels at `order-list.html` 42 and 143; doc-meta in every file (2026-12-04b, 0.2.0); notes at `order-list.html` 45 and `order-detail.html` 29 ("copy deck gives none") | Out of date | Point everything at 2026-12-04c and 0.3.0. Mark PA-1 "Accepted (components.md §7, Open link)" and remove the dashed proposal marks. The deviations list becomes empty. Questions get the answers below. Accessible names now come from copy deck 4.1 | UI |

No issues are owned by Design Systems: every gap the review found in the system was fixed in 0.3.0.

### Decisions 1 to 8 (worded to pass to UI as-is)
1. **PA-1: accepted.** On full order cards on the tablet board (Received, Being made, Ready and Later today), the "Order {n}" heading text is an `<a href>` to that order's detail (T2). Style: `--color-text`, always underlined (`--border-width-control` thick, offset `--space-1`), at least `--target-min` tall and wide, the standard focus ring with `--radius-sm`, and `--color-action-primary` on hover. Its accessible name is just "Order {n}". Opening it counts as the first touch. Don't use it in T2, on summary cards or on the phone. Remove the "Proposed addition" marks; it is now components.md §7 "Open link (tablet board)".
2. **Phone Q4: confirmed as you built them.** "Choose pickup time" (P3) and "Continue" (P4) stay primary `<button>`s; don't make them links. On P4, wrap the choices in a `<form>` and make "Continue" `type="submit"` so the P4-3 and P4-5 checks run. The as-link option is only for plain navigation with no checks and no blocked state ("Back", "Back to menu", "View order").
3. **Tablet Q3: keep as designed.** A shared option such as "Oat milk" shows as a row under every menu item that offers it. All those rows show the same state, change together and load together. The result gives one toast and one announcement, and focus stays on the button that was tapped. Their accessible names are "Make available, Oat milk" and "Mark unavailable, Oat milk".
4. **Tablet Q6: as designed.** While one card action is in progress, the card's other actions get `aria-disabled` straight away, with no written reason; the loading button is the reason. They ignore taps at once but only turn grey once the wait passes `--loading-show-delay`. Add that to the OC-26 note.
5. **Tablet Q7: as designed.** In T3-5 and T6-5, the banner's "Try again" and the dialog's normal "Mark unavailable" both retry the same request. Keep the confirm visible and where it is. Whichever one is tapped shows its loading state, and the other plus the dismiss button are blocked. The banner goes when either succeeds or the dialog closes. "Try again" and "Got it" on a card (OC-24) work the same way.
6. **T6-4: the toast is message only** ("{option} is unavailable. Customers can't choose it."). The row's own "Make available" is on screen and has focus. Only T1f-4 (after T3) keeps the "Make available" action in its toast, with the name "Make available, {menu item}".
7. **Lucide `check` is added** for the checkbox tick in the option chooser: drawn in `--color-text-on-fill` on a `--color-selected-border` fill. No new token.
8. **Accepted, with conditions.** A preview folder may link a local `tokens.css` and a shared `preview.css` with relative paths. The `tokens.css` copy must be identical to `docs/design-system/tokens.css` below a short header comment naming its source and version, and you re-copy it whenever the changelog says tokens changed (0.3.0 did not change them, so your copies stay valid). `preview.css` is yours. It uses role tokens only, except in clearly marked preview chrome (frames, labels, notes). It never adds or overrides a token, and Build never builds from it.

### How each "Done means" item is met
- **Decisions 1 to 8 and UX items a to e are recorded, with a changelog entry:** README 0.3.0 changelog row and "Reuse-ladder decisions (0.3.0)". The rules themselves are in:
  - Item a: components.md §8 slot 5 and the status gate.
  - Item b: both feature specs (P6-6 to P6-10 and P6-22 to P6-26; OC-12, OC-14, OC-19, OC-28, OC-43, OC-44, T4-2).
  - Item c: patterns.md §3 and §14, tablet spec T1-9.
  - Item d: components.md §1 and §6, patterns.md §18, tablet spec rules and rows.
  - Item e: components.md §7, patterns.md §4, §9 and §15, tablet spec T1-6, T5-8 and OC-33.
- **Both feature specs match the 2026-12-04c flows:**
  - Phone: back action, singular basket name, "Change items" / "Change pickup time", P4-7 banner-as-reason, P6-14 and P6-16 with "Close", the P6-19 rule, the status gate.
  - Tablet: rows by ID; T1c-1; refusals clearing on the next action; OC-25; OC-38 on two lines; T4-1 `finished.empty`; timestamps on the board card with money in T2 only; PA-1; T6-4.
- **Issues table complete and specific:** above, with file and line for every finding, including every place the 0.3.0 decisions and UX items a to e change the designs.

### Open questions and assumptions
None blocking, and no product-look decisions were needed. Phone PQ1 (the in-page Ready alert) is closed with the current default, because the flow still gives no alert copy.

### For other specialists
- **Build:**
  - Tokens are unchanged.
  - The shared order-status component must apply the slot 5 gate itself, based on `status` (show only for `received` and `being_made`, show again after B4).
  - Slot 8 must take every timestamp in time order.
  - Add the order card state "Refreshing after reconnect" (`blocked.refreshing`, replacing the offline reason in place, on T1, T2 and T5).
  - Build the open link on tablet board cards.
  - Offline banners on the page background get decorative edges.
  - Tablet accessible names follow "{label}, {target}".
  - The phone back action is `common.back`.
  - Confirm the `tokens.css` copies with a byte diff.
- **UX:** nothing new to answer.
- **QA (Checkpoint 4):** check that slot 8 is a single, time-ordered line on both apps, and that no Ready, Picked up or Cancelled card or page shows "Ready around" or "Now ready around".
