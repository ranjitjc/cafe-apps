**Agent role:** ui  
**Task:** Phone fix pass after DS review  
**Date:** 2026-12-04

---

## Phone fix pass: done (order-ahead-phone, Phase 4)

All nine review issues (P-1 to P-9) are fixed, and every UX answer and Design Systems decision in the brief is applied. Open `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/index.html` first. I checked everything with searches through the files. I did not open the pages in a browser, so nothing was checked visually or with a screen reader.

On your "state ID exactly once" check: three states have two frames each — P5-2, P6-19 and P6-20 — so each of those IDs shows twice. It was like this before this pass. Each pair is two cases of one state (empty versus too-long name; original versus moved ready-by time; ASAP versus scheduled). Every other state ID has exactly one frame. If QA needs strictly one chip per ID, I'd need a convention for marking the second case.

Changed (I edited files only in this folder, and deleted none):
- `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/index.html`
- `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/preview.css`
- `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/p1-menu.html`
- `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/p2-item-options.html`
- `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/p3-basket.html`
- `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/p4-pickup-time.html`
- `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/p5-check-and-pay.html`
- `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/p6-order-page.html`
- `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/p6s-swap-picker.html`
- Header lines only (flow 2026-12-04c, design system 0.3.0): `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/p0-ordering-banners.html`, `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/p6c-cancel-confirmation.html`, `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/p7-your-orders.html`
- `tokens.css` is untouched. Its header still says 0.2.0, as you asked, and it has the same 170 token lines as the source.

### Issue → fixed (file) → how I checked it

| # | Fixed (file) | How I checked it |
| --- | --- | --- |
| P-1 | `p6-order-page.html`: removed the ready-by line (slot 5) from P6-6, P6-7, P6-9, P6-10, P6-22, P6-23 and P6-25. The pickup line stays. Slot 5 is kept in P6-1 to P6-5, the Received and Being made flag frames, P6-N1 and P6-N1a. The P6-5 note now says slot 5 comes back after Undo. The old header assumption ("shown in every state") is removed. | Searched for "Ready around" / "Now ready around": the only remaining hits are Received or Being made frames (plus the Being made frame in `p6c-cancel-confirmation.html`). No Ready, Picked up or Cancelled frame has either phrase. P6-24, P6-26 and P6-N4 never had one. |
| P-2 | Back action in `p2`, `p3`, `p4`, `p5`, `p6s` and `index.html`: visible text "Back". Accessible names: P2 add mode "Back to menu" (P2-1 to P2-5, P2-7), edit mode "Back to basket" (P2-6), swap mode "Back to swaps" (P2-8, P2-9, P2-11). P3 "Back to menu", P4 "Back to basket", P5 "Back to pickup time", P6-S "Back to Order 42". | Search for `[COPY NEEDED` in the folder returns nothing. Back actions: 10 in P2, 8 in P3, 7 in P4, 11 in P5, 3 in P6-S. P5-4, P5-6 and P5-7 still have an empty header with no back action. |
| P-3 | `p5-check-and-pay.html`: the "Change" links have `aria-label` "Change items" (P5-1, P5-4, P5-11a, P5-13a) or "Change pickup time" (P5-1, P5-4). The old `aria-describedby` was dropped. P5-3's visible "Change pickup time" is unchanged. | Searched for the `aria-label` values: 4 for items and 2 for pickup time. |
| P-4 | `p1-menu.html`: the count is now basket lines, not total quantity. P1-2 and P1-4 "Basket (2)", "Basket, 2 items" (the P3 sample basket has 2 lines). P1-3 is 2 → 3 and the note is updated. P1-10 "Basket, 1 item". | Searched every "Basket" label across the folder: only P1 has one, and every count matches the lines rule. |
| P-5 | `p6-order-page.html` P6-15: removed the `href` and added `tabindex="0"`; `role="link"` and `aria-disabled="true"` are kept. Lines 1054 and 1062 (P6-N1a) did not actually have `tabindex="0"`, so I added it there too, as components.md §1 "A blocked link" requires. I did the same for the two blocked "Change" links on P5-4. | Every `role="link"` element has no `href` and has `tabindex="0"`. |
| P-6 | `preview.css` `.badge`: `gap: var(--space-1)`. | Read back the rule. |
| P-7 | `p4-pickup-time.html`: in all 7 frames, a `<form>` wraps the fieldset, the time select and the bottom bar, and "Continue" is `type="submit"`. The form uses a new layout-only class, `.form-contents { display: contents; }` in `preview.css`, so the sticky bar stays put. | 7 opening form tags, 7 closing form tags, and 7 submit buttons in frames. |
| P-8 | `p6-order-page.html`: header now says 2026-12-04c and 0.3.0, Deviations is "None", and every "Known gap" label is gone from P6-14, P6-16 and the second P6-19 frame. The P6-19 note now cites 0.3.0. Also updated `index.html` (Deviations and Placeholders both "None") and the `preview.css` header. I updated every other screen header too, for consistency. | No "Known gap" or "04b" left; the only "0.2.0" mentions are the `tokens.css` header and notes explaining why it stays. |
| P-9 | `p3-basket.html`: every "Change" link points at `p2-item-options.html#f-p2-6`. | No `href="#"` in `p3`. Placeholder `href="#"` links remain on menu rows in P0, P1 and P6-S, which were outside this issue. |

### UX answers and Design Systems decisions
- **C1 / Q6, P1, P2, P3:** applied as in the table above.
- **P5 (P4-7):** no new string. The disabled "Later today" uses `aria-describedby` pointing at the Closed banner, "Continue" still works, and the note is updated.
- **Decision 2:** "Choose pickup time" (P3) and "Continue" (P4) are primary `<button>`s; P4 is a form with a submit button.
- **Decision 7:** the checkbox tick is Lucide `check` in `--color-text-on-fill` on a `--color-selected-border` fill. The CSS already did this; I updated the P2 header text to say it's now in the system.
- **Decision 8:** linked `tokens.css` and `preview.css` are kept. The extra `.form-contents` rule uses no tokens or colours.
- **Index:** a new "Open questions from the first pass: all answered" table lists questions 1 to 6, each with its answer, source and the screens it changed.

### Cross-device timestamp check (slot 8)
The phone already met the rule:
- All timestamps sit in one slot 8 element, in time order, and nowhere else on the card.
- `.os__timestamps` is one line that wraps, with a `--space-3` gap, as components.md §8 says.

I made one small fix: adjacent timestamps had no text between them, so a screen reader would read "Placed 10:12Ready 10:21". I added a plain space between them; nothing changes visually. The P6 header now states the slot 5 and slot 8 rules for QA.

I did not add the visible "·" from your example, because components.md §8 says to separate timestamps with the gap only. If the tablet adds a dot, the two will differ. See question 2.

### Questions
1. **(For UX) Where does Back go on P2-11, the swap screen while offline?** The flow's P2-11 row says "Back: P6", but F1 says swap mode is "Back to swaps". It matters because the accessible name has to name the real destination. I followed F1 (name "Back to swaps", link to P6-S1) and noted it on the screen. Recommended: UX changes the P2-11 row to "Back: P6-S".
2. **(For Design Systems, to keep the tablet in line) Should timestamps have a visible "·" between them?** Your example had one; components.md §8 says gap only. It matters for the QA sync check if the two devices differ. Recommended: gap only, as the spec says, and the tablet does the same.

### Notes
- **For Build:** the P4 form uses `display: contents` only so the preview keeps its layout. Build can lay it out any way, as long as "Continue" stays a submit button inside the form.
- **For Design Systems:** no proposed additions. `.pv-deviation` stays in `preview.css` (preview chrome, now unused).
- **For QA:** in P1, rows for items other than the one that opens P2 still link to `#`. This is sample data and wasn't in P-9.
