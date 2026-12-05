**Agent role:** qa  
**Task:** QA Checkpoint 4  
**Date:** 2026-12-04

---

## QA Checkpoint 4: order-ahead UI designs (phone and tablet)

**1. Verdict: Pass with fixes.** Nothing is a blocker. Every state in both inventories has a frame, the copy matches the decks word for word, and the cross-device sync walk found no row where one side has no designed state. Two major issues and ten minor ones need fixing before or alongside Build. The two majors are an accessible-name (Label in Name) failure on "Refund this item", and the tablet item row placing "Swapped from" differently from the phone and components.md.

**2. What was reviewed**

Designs:
- Phone: all 10 screens in `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/`, plus `index.html`, `preview.css` and `tokens.css`.
- Tablet: all 11 screens in `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-tablet/`, plus `index.html`, `preview.css` and `tokens.css`.

Checked against:
- Brief: `/Users/ranjit/dev/git/cafe-apps/docs/briefs/order-ahead.md`
- Contract revision 4 with the Phase 4 clarification: `/Users/ranjit/dev/git/cafe-apps/docs/ux/order-ahead/order-contract.md`
- Phone flow 2026-12-04c: `/Users/ranjit/dev/git/cafe-apps/docs/ux/order-ahead-phone/flow.md`
- Tablet flow 2026-12-04c: `/Users/ranjit/dev/git/cafe-apps/docs/ux/order-ahead-tablet/flow.md`
- Design system 0.3.0: `/Users/ranjit/dev/git/cafe-apps/docs/design-system/` (README, `tokens.css`, `components.md`, `patterns.md` by reference, and both feature specs where cited).

**3. Requirements check (Done-means)**

1. **Coverage: met.**
   - Tablet: all 94 IDs have a frame, each once; T1-9 shares the T1b-1 frame as intended.
   - Phone: every ID is in exactly one file. P6-13 is only in P2, P6-11b only in P7, and P3-6 shares the P3-1 frame. P5-2, P6-19 and P6-20 each have two frames, as intended.
   - Both indexes link every screen.
2. **Copy: met.** No placeholders and no renamed terms. Exact strings were checked for every frame. Issues #1 and #9 are about accessible names, not visible copy.
3. **Design-system use: partly met** (#2, #8).
   - Each `tokens.css` copy has the same declaration count as the source (170), the same count of raw values (86) and the same line offset below its header. That is consistent with an exact copy, but a byte diff is still needed (see Not checked).
   - PA-1 is applied as accepted.
4. **Shared order-status component: met.**
   - Both apps show the 8 slots in the same order.
   - Slot 5 is absent on every Ready, Picked up and Cancelled frame (grep and read). It comes back on phone P6-5 and tablet OC-13.
   - Slot 8 is one line of spans with no "·" (grep found none). Both apps show "Started" only on the tablet, as specified.
5. **Accessibility: partly met** (#1, #5, #6, #7, #9, #10, #11).
   - Focus management is noted for every dialog.
   - Blocked controls use `aria-disabled` with a reason linked by `aria-describedby`. The no-reason exceptions are the ones approved in 0.3.0: P6-15, P5-4, OC-26 and the T3/T6 in-progress states.
   - Reduced motion: spinners have `animation: none` and transitions use the duration tokens.
   - Status is never shown by colour alone: every badge and tag has text plus an icon.
6. **Cross-device sync: met, with one disagreement and one undocumented phone variant** (#3, #4). Table in section 5.

**4. Issues**

| # | Severity | What's wrong | Where | Breaks | Owner | Fixed means |
|---|---|---|---|---|---|---|
| 1 | Major | The visible label "Refund this item" has the accessible name "Refund {item}" (for example "Refund Latte"). The name doesn't contain the visible words "this item", so a voice user saying "Refund this item" may not activate it. The UX deck, components.md and the designs all specify it this way. | Phone flow P6-11 Copy column (accessible names "Choose a swap for {item}", "Refund {item}"), §6 item 1 ("Refund Latte"). Also components.md §1 Accessibility and §8 slot 7. Designs: `p6-order-page.html` P6-11, P6-11a, P6-12, P6-21, P6-N1a (`aria-label="Refund Latte"` etc.) and `p6s-swap-picker.html` P6-S2. | WCAG 2.5.3 | UX first (copy deck). Then Design Systems (components.md §1, §8), then UI phone. | The name contains the visible label, for example "Refund this item, Latte", in the deck, the component spec and every frame. |
| 2 | Major | On the tablet, "Swapped from {old item}" comes after the options line. components.md §6 says it goes directly under the title, and the phone does that. Build will build one item-row component, so the two designs disagree on its structure. | `order-card.html` OC-23; `order-card-unavailable.html` OC-39, OC-40, OC-45, OC-46; `order-detail.html` T2-1, T2-2; `order-list-connection.html` T1d-4; `order-list-messages.html` T1f-1. In each, `<p class="item__opts">` comes before `<p class="item__from">`. Compare phone `p6-order-page.html` P6-12 and P6-14. | components.md §6 ("directly under the title"); shared component (brief) | UI tablet | `item__from` sits directly under `item__title` in every tablet frame, matching the phone. |
| 3 | Minor | The two apps disagree on "Total refunded" while a refund is in progress. Phone P6-P4 shows "Refund in progress / Total £10.80 / Total refunded £10.80" (flow P6-P4). Tablet OC-32 "Refund in progress (S7)" shows only "Total £14.10". Contract §3 says both apps show the same facts. | `order-card.html` OC-32 (4th panel); phone `p6-order-page.html` P6-P4 | Contract §1 rule 3, §3 Total refunded | UI tablet (see Q1) | Both apps show "Total refunded {amount}" in Refund in progress, or both omit it, per the answer to Q1. |
| 4 | Minor | The phone has no frame or note for the phone side of OC-44. When a customer cancels during swap-or-refund, the Cancelled view should keep "Unavailable" (and "Swapped from" if the item had one) on the item, and drop the flag and notices. The tablet flow and spec say "Same on the phone (P6-22)". P6-22 shows only normal items, and the phone spec row P6-22 is silent. | `p6-order-page.html` P6-22; `features/order-ahead-phone.md` row P6-22 | Tablet flow OC-44; tablet spec OC-44 | UI phone (Design Systems to add the same line to the phone spec P6-22) | P6-22 has a second frame or an explicit note showing an Unavailable item kept on a Cancelled-by-you order. |
| 5 | Minor | Focus could be hidden behind sticky parts. The tablet `.app-top` header is sticky and grows with page banners (T1d-3 has three lines). The tablet toast sits bottom right over the Ready column. Neither preview sets `scroll-padding` or leaves room for focused cards. | `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-tablet/preview.css` lines 102, 184 | WCAG 2.4.11; README "Focus" | UI tablet | Add a scroll-padding rule (top equal to the header height, plus room for the toast), or a note for Build. Then a person confirms by keyboard. |
| 6 | Minor | Same risk on the phone. The `.bottom-bar` sticks to the bottom (up to two buttons plus a reason, as in P5-12) and the `.page-banners--sticky` sticks to the top. There is no scroll-padding. | `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/preview.css` lines 67, 78 | WCAG 2.4.11 | UI phone | Scroll-padding top and bottom matching the sticky parts, or a note for Build, plus a keyboard check. |
| 7 | Minor | Phone `.flag`, `.tag` and `.badge` use `white-space: nowrap`. At 200% text, "Swap or refund needed" (and the Running late tag with its detail) is wider than the content column of about 326 px, so it will overflow. | `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/preview.css` lines 164, 172, 177 | WCAG 1.4.4; phone flow §6 item 7 | UI phone | Tags and flags can wrap inside their box, and a 200% text check shows nothing cut off or overflowing. |
| 8 | Minor | The start screen uses a one-off spacing value, `padding-top: calc(var(--space-7) * 4)` (192 px), that isn't on the spacing scale. It also borrows `--dialog-max-width` for page content. | `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-tablet/start.html` line 39 | README "How to use it" rule 1 | UI tablet (Design Systems if a token is needed) | Spacing from existing tokens or the 12-column grid, or a Proposed addition. |
| 9 | Minor | The visible label "Add 5 min" has the accessible name "Add 5 minutes, Order {n}". The characters "Add 5 min" are in the name, but the word "min" isn't, which can fail word-based voice matching. | Tablet flow copy deck 4.1 `action.add_time`; every "Add 5 min" `aria-label` (for example `order-card.html` OC-13, OC-25, OC-26) | WCAG 2.5.3 (risk) | UX | The name is "Add 5 min, Order {n}" (the visible label plus the target, like the other tablet buttons). |
| 10 | Minor | Double announcement. The banner has `role="status"`, and a separate `aria-live` region repeats the same text. components.md §12 says not to announce twice. | `order-list-connection.html` T1d-1 (lines 58 and 80) and T1d-4 (lines 132 and 158) | components.md §12; WCAG 4.1.3 (good practice) | UI tablet | Each message is announced once: either the banner role or the live region, not both. |
| 11 | Minor | P4 has no `<h1>`. The page heading is a styled `<span>` inside the `<legend>`, and only a note tells Build to wrap it in `<h1>`. Build copying the markup would ship a page with no page heading. | `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/p4-pickup-time.html`, every frame (for example line 46) | WCAG 1.3.1, 2.4.6 | UI phone | The markup shows `<legend><h1 class="t-heading">When will you pick up?</h1></legend>`. |
| 12 | Minor | The design system contradicts itself on reduced-motion spinners. `tokens.css` lines 298–299 say spinners "pulse opacity in steps instead; see components". components.md §14 says no rotation, a static ring and nothing pulses (and both previews use the static ring). | `/Users/ranjit/dev/git/cafe-apps/docs/design-system/tokens.css` lines 298–299; components.md §14, §13 | Design-system consistency | Design Systems | One rule, a static ring, in both files. Re-copy the preview tokens if `tokens.css` changes. |
| 13 | Minor | Two pairs the designs use aren't in the contrast table. Both pass, but the table is meant to list every pair relied on. | README "Contrast pairs relied on". Pair 1: `--color-action-primary` text on `--color-success-subtle` (the quiet "Close" in P6-14 and P6-16; 6.40, from the existing edge row). Pair 2: `--color-text-muted` on `--color-selected-bg` (option price on a selected row, P2; #52525b on #eff6ff, luminance 0.0859 vs 0.9149, so 7.10:1). | README "Colour" rule (every pair stated) | Design Systems | Both pairs are added to the text-pairs table. |
| 14 | Minor | P2-11 sends the customer "Back to swaps" while offline, but the swap picker (P6-S) has no offline state in the inventory. The UI note says it lands "with the Offline banner still showing", which isn't designed. | Phone flow §4.3 P2-11 and §4.8 P6-S1 to S4; `p2-item-options.html` P2-11 note | Phone flow F1 (no dead ends; state coverage) | UX | Fix P2-11's Back to match F1 (P6-S, "Back to swaps"), and add a P6-S offline row (or say P6-S1 works offline as-is with the P0-4 banner). |

About the known P2-11 versus F1 inconsistency: I think UI is right to follow F1. Swap mode is entered from the picker, so going back to the swaps list is the expected path. The P2-11 row ("Back: P6") is the one to correct. Issue #14 is the gap that path exposes.

**5. Sync checklist (contract §4 and §5 row → phone frame → tablet frame → result)**

Contract §4:

| Row | Phone frame | Tablet frame | Result |
|---|---|---|---|
| B1 | P6-4, P6-C4 | OC-7, OC-8 | agree |
| B2 | P6-3 (as P6-1) | OC-9 | agree |
| B3 | P6-6 (slot 5 absent) | OC-12 (slot 5 absent) | agree |
| B4 | P6-5 (note: slot 5 returns, plus P6-19 if late) | OC-13 (drawn with Running late) | agree |
| B5 | P6-10, P6-8 | OC-17, OC-18, T4-2 | agree |
| B6 | P6-11, P6-11a; P1-4, P2-2, P3-4 (OQ 3 menu effect) | T2-1, T3-1 to T3-6, T1f-4, OC-36 | agree |
| B6 again (OQ 11) | P6-12 | OC-39 | wording agrees; item-row order disagrees (#2) |
| B7 | P6-20 (ASAP and scheduled) | OC-26, OC-27 (a and b) | agree ("Now ready around {time}.") |
| B8 | P1-4, P2-2, P2-3, P2-7, P3-4, P5-11a, P6-11 | T5-3, T6-1 to T6-5, OC-36 | agree |
| B9 | P1-5, P3-5, P6-12a | T5-5, T5-6, OC-47 | agree |
| C1 | P5-4, P5-5, P6-1, P6-2 | OC-1, OC-2, T1c-2 | agree ("Pickup at {time}"; "Start by" on tablet only) |
| C2 | P5-12 | OC-5 (nothing) | agree |
| C2a | P3-8 to P3-10, P4-6, P5-13a | OC-6 (nothing) | agree |
| C3 | P6-C1 to P6-C3, P6-22 | OC-19, OC-22 to OC-24, T3-6, T4-2 | agree (audience reason labels correct) |
| C4 | P6-C5 | OC-21 | agree |
| C5 | P6-S1, P2-8, P2-9, P6-14 | OC-40, OC-32 | agree (but see #2) |
| C6 | P6-15, P6-16; last item P6-23 | OC-41, OC-46; OC-43 | agree |
| C7 | P6-N5 to P6-N8 | OC-35 | agree |
| S1 | P6-17, P6-23 | OC-42, OC-43 | agree |
| S2 | P6-19 (two frames) | OC-25 (a and b) | agree |
| S3 | P6-9 | OC-28 | agree |
| S4 | P6-24, P6-25 | OC-29, OC-30 | agree |
| S5 | P0-2, P3-9, P5-9 | T1d-3 | agree |
| S6 | P0-3 | T1d-4 | agree |
| S7 | P6-P4, P6-P5 | OC-32 | **disagree**: Total refunded during Refund in progress (#3) |
| S8 | P6-2 (nothing changes) | OC-4 | agree |
| S9 | P0-1, P0-1a, P1-10, P4-7, P5-8 | T1-7 | agree |
| S10 | P6-7 | OC-14 | agree |

Contract §5:

| Row | Phone frame | Tablet frame | Result |
|---|---|---|---|
| 5.1 item unavailable | P6-11 to P6-18, P6-N1a | OC-36 to OC-47 | agree |
| 5.1 time's up while offline | P6-N1a | OC-38 | agree |
| 5.1 last item refunded | P6-23 | OC-43 | agree |
| 5.1 conflict ("We've already refunded {item}.") | P6-18 | (customer only) | agree |
| 5.1 cancel during swap-or-refund | **no explicit design** | OC-44 | missing on phone (#4) |
| 5.2 cancel and too late | P6-C1 to P6-C7, P6-22 | OC-19, OC-20 | agree |
| 5.2 Undo interplay | P6-3 | OC-9 | agree |
| 5.3 Running late | P6-19, P6-20 | OC-25, OC-27 | agree |
| 5.4 pickup overdue | P6-9 | OC-28 | agree |
| 5.4 sweep | P6-24, P6-25 | OC-29, OC-30 | agree |
| 5.5 first load offline | P6-0a, P1-7 | T1-2 | agree |
| 5.5 offline | P0-4, P6-N1, P7-6 | T1d-1, OC-33, T5-8 | agree; "Got it" blocked |
| 5.5 reconnecting | P0-5, P6-N2 | T1d-2, T1-6 | agree |
| 5.5 back online | P6-N3 | T1d-4, T1d-5 | agree |
| 5.5 action before dropping | P6-N4 | OC-34 | agree |
| 5.6 checkout outcomes | P3-7, P5-6, P5-7, P5-12, P5-13 | OC-5, OC-6 | agree |
| 5.7 duplicate submit | loading states P5-4, P2-9, P6-15, P6-C2 | T1f-2, OC-7 | agree |
| 5.8 cancel vs start | P6-C4 | OC-20 | agree |
| 5.8 choice vs window | P6-18 | OC-42 | agree |
| 5.8 customer action vs system cancel | P6-26, P6-C6, P2-12, P6-S4 | OC-43, OC-29 | agree |
| 5.8 sweep vs pickup | n/a | OC-31 | agree |
| 5.8 late Undo | n/a | OC-15 | agree |
| 5.8 Undo vs S1 | P6-23 | OC-16 | agree |
| 5.8 checkout vs pause | P3-8 to P3-10 | n/a | agree |
| 5.8 Ready window vs pickup | P6-8 | OC-18 | agree |
| 5.9 push not available | P6-N7, P6-N8 | n/a | agree |

**6. Needs a visual or person check (not checked)**

- **Rendering.** Nothing was rendered. Check the layout at 390 × 844 and 1194 × 834 in a browser, including 20-character names and "10 x" (P6-2, OC-28, T3-3, T6-1).
- **Phone reflow and zoom.** Check 320 px wide and 200% text: tag and flag overflow (#7), sticky bottom bar overlap.
- **Keyboard and focus.** Check tab order, focus not hidden under the sticky header, bottom bar or toast (#5, #6), dialog focus traps and return, and focus moving to refusal banners.
- **Screen readers** (VoiceOver on iOS, TalkBack, and the tablet's browser reader). Check the actual output of announcements, `role="timer"` behaviour, the `aria-describedby` reasons on `aria-disabled` controls, and the disabled radio reasons (P2-2, P4-4, P4-7).
- **Voice control.** Check the "Refund this item" and "Add 5 min" names (#1, #9).
- **Motion.** Check reduced-motion behaviour of spinners, the Ready highlight and the change-attention fade. Check that nothing flashes.
- **Byte diff of the token copies.** Diff `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/tokens.css` (ignore lines 1–3) and `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-tablet/tokens.css` (ignore lines 1–7) against `/Users/ranjit/dev/git/cafe-apps/docs/design-system/tokens.css`. I could only compare declaration and value counts and spot-read the start and end of each.
- **Not checked in depth.** Contrast was checked from the token values in the README table. I did not recompute every ratio, only the two pairs that aren't listed (#13). I read `patterns.md` only through the references in the other files.

**7. Questions**

1. **While a refund is in progress, should "Total refunded {amount}" show?** This decides #3. The phone flow (P6-P4) says yes; the tablet flow (OC-32) is silent, and the contract says "when above zero". Recommended: yes on both apps (the amounts as they will be), with UX adding one line to tablet OC-32 and to contract §3 if needed.
2. **Should UX change the tablet accessible name "Add 5 minutes, Order {n}" to "Add 5 min, Order {n}"?** This decides #9. Recommended: yes, which matches the "{visible label}, {target}" pattern used for every other tablet button.

**8. Notes (optional, not issues)**

- Tablet T2 has both an `<h1>` and a visually hidden `<h2>` with the same text ("Order 40, Priya"). One of them is enough.
- Board cards are labelled by the open link's id rather than the heading's id. The result is the same name, but components.md §7 says the heading keeps the id.
- The status class names differ between previews (`badge--being_made` on the phone, `badge--being-made` on the tablet). This only matters if Build copies class names; the shared component should use the contract key.
