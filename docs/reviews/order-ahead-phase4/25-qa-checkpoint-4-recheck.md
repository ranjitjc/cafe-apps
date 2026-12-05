**Agent role:** qa  
**Task:** QA Checkpoint 4 re-check  
**Date:** 2026-12-04

---

## QA Checkpoint 4 re-check: Kirk's Cafe order-ahead, Phase 4 (UI designs)

### 1. Verdict
**Pass with fixes.** All 14 original issues are fixed, the two cross-device sync rows now agree, coverage is complete on both apps, and nothing blocks the PR. I found four new minor issues, each a small markup or note fix the UI agent can make. The phase can go to PR and Build once they are fixed, or with them logged as follow-ups. None needs another full review.

### 2. What was reviewed
- **Designs:** every file in `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/` and `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-tablet/` (11 HTML files, `preview.css` and `tokens.css` in each).
- **Checked against:**
  - `/Users/ranjit/dev/git/cafe-apps/docs/ux/order-ahead/order-contract.md`, revision 4 with the Phase 4 clarification (line 27, §3 lines 173 and 180)
  - `/Users/ranjit/dev/git/cafe-apps/docs/ux/order-ahead-phone/flow.md`, 2026-12-04e
  - `/Users/ranjit/dev/git/cafe-apps/docs/ux/order-ahead-tablet/flow.md`, 2026-12-04d
  - `/Users/ranjit/dev/git/cafe-apps/docs/design-system/`, version 0.3.1: `README.md`, `tokens.css`, `components.md`, `patterns.md`, `features/order-ahead-phone.md` and `features/order-ahead-tablet.md`
  - WCAG 2.2 AA

### 3. Original issues 1 to 14

| # | Result | Evidence |
| --- | --- | --- |
| 1 Refund accessible name | Resolved | Flow copy deck line 585 and P6-11 / P6-S2 rows; components.md line 466 (§8 slot 7) and §1; phone spec P6-11 row. Every live "Refund this item" button has `aria-label="Refund this item, {item}"`: `p6-order-page.html` lines 406, 414, 457, 497, 795, 1080 and 1088, and `p6s-swap-picker.html` lines 77 and 179. P6-15 shows "Refunding…" as its visible name, which is correct. The `<span>`s in `p6c-cancel-confirmation.html` line 186 sit in an `inert` background, which is fine. |
| 2 Tablet "Swapped from" order | Resolved | All 9 `item__from` lines come straight after `item__title` and before `item__opts`. A search for an options line before "Swapped from" finds nothing. Includes T2-1 and T2-2 (`order-detail.html` lines 51 and 78), OC-23, OC-39, OC-40, OC-45, OC-46, T1d-4 and T1f-1. |
| 3 Total refunded during Refund in progress | Resolved | Contract §3 line 180 and changelog line 27. Tablet flow OC-32 (line 426) and `pay.total_refunded` (line 509). `order-card.html` OC-32 fourth panel (line 447). Phone flow P6-P4 (line 491), phone spec line 214, and the `p6-order-page.html` P6-P4 frame (line 1000). |
| 4 Phone side of OC-44 | Resolved | Phone flow P6-22 (line 465) is explicit, and the phone spec P6-22 row matches. The new frame `#f-p6-22b` (lines 849 to 878) keeps "Unavailable" and "Swapped from Latte", with no flag, no notice and no ready-by line. Its money adds up (£1.00 + £9.80 = £10.80). |
| 5 Tablet focus not obscured | Resolved | Tablet `preview.css` lines 203 to 222 set `scroll-padding` for `.app-top`, with and without banners, and for the toast, plus the focus ring. The Build note is in tablet `index.html` line 131. |
| 6 Phone focus not obscured | Resolved | Phone `preview.css` lines 81 to 94 cover the sticky banner strip and the bottom bar. The Build note is in phone `index.html` line 71. The phone has no toasts, so no toast rule is needed. |
| 7 Tags wrapping at 200% | Resolved | Phone `preview.css` lines 186 to 208 and tablet lines 282 to 330: no `nowrap` on badges, tags or flags; `min-height`, `max-width: 100%` and the icon aligned to the first line. The rule is in components.md §8 (lines 514 to 520) and patterns.md §1 "Large text". |
| 8 Tablet start.html spacing | Resolved | `start.html` lines 39 to 46 use `.cols.cols--start` (columns 5 to 8). Tablet `preview.css` lines 118 to 126 no longer contain `calc(--space-7 * 4)` or `--dialog-max-width`. |
| 9 "Add 5 min" name | Resolved | All 5 buttons read "Add 5 min, Order {n}": `order-list.html` line 169 and `order-card.html` lines 195, 350, 355 and 366 (the loading state included). The flow copy deck (line 479) matches. |
| 10 Double announcement on T1d-1 / T1d-4 | Resolved | In `order-list-connection.html`, T1d-1's app live region is empty (line 80) and the banner has `role="status"`. T1d-4's live region holds only order changes (line 158), and "Back online. Customers can order again." comes only from the banner (line 132). |
| 11 Phone P4 `<h1>` | Resolved | `p4-pickup-time.html` lines 46, 70, 105, 139, 162, 201 and 240: `<legend class="legend"><h1 class="t-heading">` in all 7 frames. |
| 12 Reduced-motion spinner | Resolved | `tokens.css` lines 298 to 310, components.md §14 line 735, README line 214 and components.md line 709 all say "static ring". Both preview CSS files set `animation: none`. |
| 13 Contrast table | Resolved | README lines 129 and 130. I recalculated both: `--color-action-primary` #1d4ed8 on `--color-success-subtle` #f0fdf4 is 6.40, and `--color-text-muted` #52525b on `--color-selected-bg` #eff6ff is 7.10. |
| 14 P2-11 Back and P6-S5 | Resolved | Flow P2-11 (line 353) says "Back: P6-S". Flow P6-S5 (line 448), `blocked.refund_offline` (line 675) and the back-online focus rule (line 770) are in. The spec row (line 169) is in. components.md §6 line 260 and patterns.md §15 line 280 describe the blocked list. `p6s-swap-picker.html` has 5 P6-S5 frames. Blocked rows have no `href`, `role="link"`, `aria-disabled="true"`, `tabindex="0"`, a shared `aria-describedby`, no chevron and `--color-text-muted` text (`preview.css` lines 169 to 175). The reason sits above the list, and the heading has `tabindex="-1"`. Two small leftovers are listed as issues N2 and N3. |

**Your earlier notes:**
- **T2 single heading:** confirmed. Only the visible `<h1>` remains, and the card uses `aria-labelledby` pointing at it (`order-detail.html` lines 44 and 46; `mark-unavailable-order.html` lines 184, 188, 209 and 211).
- **Board cards labelled by the heading id:** confirmed on all 82 board cards.
- **Status classes:** confirmed. There are no hyphenated `badge--being-made`, `badge--picked-up` or `*--item-refunded` classes anywhere in `docs/ui/`.

### Other checks you asked for
- **Token copies:** both match the source. I read all three files in full and compared them line by line. The source is 310 lines. The phone copy is 313 lines: a 3-line provenance comment, then source lines 1 to 310 in order. The tablet copy is 318 lines: an 8-line comment (7 lines plus a blank line), then the same 310 lines. I found no differences in values or comments. This is a visual comparison, not a byte diff, so trailing whitespace or line endings could still differ.
- **Cross-device sync:**
  - S7 / OC-32 and P6-P4 agree, and both cite contract §3.
  - The cancel during swap or refund rows (tablet OC-44, line 452, and phone P6-22, line 465) agree, cross-reference each other, and match the designs (`order-card-unavailable.html` OC-44 and `p6-order-page.html#f-p6-22b`).
- **Coverage:**
  - Tablet: 94 unique frame ids (T0 to T6, T1b, T1c, T1d, T1f, and OC-1 to OC-47), matching the index's count of 94.
  - Phone: every state id in the flow has a labelled frame, including all 5 P6-S5 frames. P6-13 shares the P2-9 frame, P6-11b sits in P7, and P6-N5, P6-N9 and P6-P1 share the P6-1 frame.
- **Placeholders and marks:**
  - No `[OPEN QUESTION`, `[COPY NEEDED` or `TODO` text anywhere in either designs folder.
  - "Proposed additions" appears only as headings reading "None".
  - The tablet index records PA-1 as accepted.
  - `{cafe site}` in P6-N9 is a copy-deck variable that was already accepted (CoS Q12).
  - No external resources. The one inline `<script>` (`p6-order-page.html` line 1213) is a local preview aid whose element ids exist.
- **Repairs from the interrupted run:**
  - "Order40": all 82 `ocard__open` links match `>Order {n}</a></h3>`. I found no missing or doubled spaces.
  - T1-5 live region: well-formed (`order-list.html` line 214), with a single message. I did find that other T1 frames have no live region, although the file says they do (issue N1).

### 4. New issues

| # | Severity | What's wrong | Where | Breaks | Owner | Fixed means |
| --- | --- | --- | --- | --- | --- | --- |
| N1 | Minor | The file header says an app live region is "in every T1 frame from load", but only T1-5 has one in this file, and only T1d-1 and T1d-4 have one in the connection file. This may be damage from the interrupted run, since `docs/ui/` is untracked and I can't check its history. Build could read it either way. | `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-tablet/order-list.html` line 50 ("Live region") against frames T1-1 to T1-4, T1-6 to T1-8, T1b and T1c; also `order-list-connection.html` T1d-2, T1d-3 and T1d-5 | components.md §12 (live region present from load); WCAG 4.1.3 as a design intent | UI | Either every T1 frame has the empty or filled `.sr-only aria-live="polite" aria-atomic="true"` element, or line 50 says it is shown only where something is announced and that Build renders it on every T1 screen from load. |
| N2 | Minor | P2-11 Back links to `#f-p6-s1`, but while still offline the swap picker shows P6-S5. The frame note already says "with the Offline banner still showing", so the note and the link disagree. | `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/p2-item-options.html` line 363 (`href="p6s-swap-picker.html#f-p6-s1"` in the P2-11 frame) | Phone spec P2-11 row ("P6-S5 while still offline"); flow P2-11 | UI | The P2-11 Back `href` points to `p6s-swap-picker.html#f-p6-s5`. |
| N3 | Minor | Out-of-date notes still say "UX is correcting the flow's P2-11 row to match". Flow 2026-12-04e already says "Back: P6-S". | `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/p2-item-options.html` lines 29 and 385; `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/index.html` line 74 | Accuracy of notes for Build (flow P2-11, line 353) | UI | The notes say the flow (2026-12-04e) and the design agree, with no pending correction. |
| N4 | Minor | Tablet buttons (`.btn`) and the card number (`.ocard__num`) still have `white-space: nowrap`. At 200% text, "Order 40" at 2 × 40 px bold is about 350 px wide, against about 318 px inside a 366 px column. Long button labels next to a blocked reason could also overflow the card. The badge and tag fix did not cover these, while the phone `.btn` has no `nowrap`. This is a risk; whether it really overflows has to be checked in a browser. | `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-tablet/preview.css` line 134 (`.btn`) and line 250 (`.ocard__num`) | WCAG 1.4.4; patterns.md §1 "Large text" (nothing cut off or overlapping at 200%) | UI (Design Systems only if a button wrap rule is wanted in components.md §1) | At 200% text in a 366 px board column, the card number and every card button stay inside the card: they wrap, or the actions row stacks. |

### 5. Not checked (manual checks for the user)
1. **Visual layout:** open both `index.html` files and every linked screen in a browser. Check the 390 × 844 phone frames and the 1194 × 834 tablet frames. Check the P6-S5 blocked rows: muted text, no chevron, reason above the list.
2. **Keyboard:**
   - Tab through P6-S5. Blocked rows and the blocked "Refund this item" should stay focusable and do nothing when activated. Back should still work.
   - Check the focus ring is visible on blocked `a.row` elements.
   - Check tab order on the tablet board cards: open link, then actions.
3. **Focus not obscured (WCAG 2.4.11):**
   - On the phone, tab through a screen with a sticky banner and a bottom bar (for example P2-11 or P5) and confirm nothing focused is hidden.
   - On the tablet, do the same on T1d-1, with the sticky header and banner, and T1f-4, with the toast.
   - Confirm the `scroll-padding` values are right for the common case.
4. **Screen reader (VoiceOver on iOS for the phone; the tablet's browser and screen reader for the tablet):**
   - "Refund this item, Latte" is read as one name.
   - P6-S5 rows read as name, price, dimmed or unavailable, then "You can choose a swap once you're back online."
   - T1d-1 and T1d-4 are each announced once.
   - Board cards are named "Order {n}".
   - P4 reads "When will you pick up?" as both heading and group label.
5. **Voice control:** say "Tap Refund this item" and "Tap Add 5 min" (Label in Name, WCAG 2.5.3).
6. **200% text, and 320 px width on the phone:** badges, tags and flags should wrap inside their boxes on both apps. Check tablet card numbers and buttons (N4). Check the P6-S5 rows.
7. **Reduced motion:** with the OS setting on, spinners should show a static ring, not spin or pulse.
8. **Byte diff of token copies:** run, for example, `tail -n +4 docs/ui/order-ahead-phone/tokens.css | diff - docs/design-system/tokens.css` and `tail -n +9 docs/ui/order-ahead-tablet/tokens.css | diff - docs/design-system/tokens.css`. Both should produce no output.
9. **Back-online focus (P6-S5):** this is behaviour, so it can only be checked once built.

### 6. Questions
None block this review.

### 7. Notes (optional)
- The phone spec header (`features/order-ahead-phone.md` line 5) dates the P6-S5 row to "flow 2026-12-04d". That is historically correct, and line 3 cites 04e, so I left it alone.
- In the tablet T2-2 frame and on the board cards, the blocked reason sits before the button. That matches patterns.md §15 ("tablet: beside"), so it is fine.
