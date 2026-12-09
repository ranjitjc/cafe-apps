**Agent role:** design-systems  
**Task:** phone flow 07e, DS 0.6.5  
**Final status:** Final report saved  
**Date:** 2026-12-07

---

The design system is now at 0.6.5 and matches phone flow 2026-12-07e for P6-14, P6-16, P6-S2 → P6-15 and P6-N9. `tokens.css` is untouched. I didn't need to stop for any questions.

**Files changed** (all in `/Users/ranjit/dev/git/cafe-apps/docs/design-system/`)

1. **`components.md`** (header now 0.6.5)
   - **§9 Success row:** P6-14 and P6-16 are focused banners on every route. After "Close", focus goes to the "Order {n}" heading.
   - **§9 "How a banner is announced", opening sentence:** names the one exception, first-load banners that aren't announced (P6-N9).
   - **§9 Focused row:** adds P6-14 and P6-16 "on every route", citing flow 07e §6 item 6. The routes listed are P2-9 → P6-14 and P6-15 → P6-16, plus results that arrive after P6-28 (a) or after reconnecting (P6-N3). Each route removes the control that had focus.
   - **§9 Polite live row:** now says "except" a first-load banner the flow doesn't announce, so it can't catch P6-N9.
   - **§9 Silent row:** P6-14 and P6-16 are removed. The example now names only P6-17 when no picker or swap mode was open.
   - **New rule under the §9 table, "First-load banners that aren't announced":** such a banner has no `role`, no `aria-live` and no `tabindex`. It is never focused, nothing goes to a live region for it, and it is read in page order. It applies to P6-N9 only. After "Close", focus goes to the "Order {n}" heading. The rule must not be used for any banner that can appear after the screen has loaded.
   - **§9 dismiss-button rule:** after "Close" on P6-14, P6-16 or P6-N9, focus goes to the "Order {n}" heading.
   - **§12:** the "Not for" line now covers messages the flow doesn't announce (P6-N9). The variants heading cites 0.6.5 and flow 07e. The assertive region's "never" list adds P6-14 and P6-16. The polite region's "never" column adds P6-14, P6-16 and P6-N9.
2. **`patterns.md`** (header now 0.6.5): this goes slightly beyond the brief, but it is inside `docs/design-system/`. §6 rows P6-14 and P6-16 now say "focused", so they no longer contradict §9.
3. **`features/order-ahead-phone.md`**
   - The header is now 0.6.5 and cites flow 07e.
   - It has a new "Changed in 0.6.5" note.
   - The rules "Announcements" and "Banners are announced once, one way" are updated.
   - **Rows updated:**
     - **P6-14 and P6-16:** focused on every route, nothing sent to any live region, focus to the "Order {n}" heading after "Close".
     - **P6-15:** coming from the picker, focus goes to that item's "Refunding…" button. On success, P6-16 takes focus.
     - **P6-S2:** "Refund this item" closes the picker at once and shows P6-15 with focus on the button.
     - **P6-N9:** not announced, no role and no tabindex, read in page order, focus to the heading after "Close".
     - **P2-9:** a note that swap mode closes to P6-14 with focus on it. This wasn't in the brief, but the flow changed this row too.
4. **`README.md`**
   - Version 0.6.5, and the list of versions that left `tokens.css` unchanged now includes 0.6.5.
   - The line saying `components.md` and `patterns.md` read 0.6.5.
   - "Built against" now says phone flow 2026-12-07e.
   - New changelog row 0.6.5.

**Reuse ladder:** nothing new was added. Every case uses an existing part as it is (step 1): the Focused mode and the Success and Info banners. The P6-N9 rule only explains how existing banner markup is used. No deprecations. Nothing is accepted, rejected or pending.

**Done means**
- **§9 and §12 match flow 07e:** P6-14 and P6-16 are in the Focused row and in the "Urgent (focus)" list in §12. P6-N9 is covered by its own rule, and both the Polite live row and §12 exclude it.
- **Phone spec rows:** P6-14, P6-15, P6-16, P6-N9 and P6-S2 are updated and cite flow 07e, and the "Changed in 0.6.5" note is in.
- **Version:** bumped to 0.6.5 with a changelog row. `tokens.css` was not opened for editing.

**Note on the version type:** README's versioning rule says a patch is for changes that alter no design and no code, and this change does alter code. I followed the brief and the precedent of 0.6.2 to 0.6.4. The changelog row explains why: nothing is added, renamed or retired, and the system is quoting UX decisions.

**What UI must change** (the agent updating previews in parallel)
- **`docs/ui/order-ahead-phone/p6-order-page.html`:**
  - The P6-14 and P6-16 frames need no `role` and no `role="status"`, but do need `tabindex="-1"` and a focus ring.
  - Their notes should say focus reads them, not that they are polite.
  - The P6-N9 frame needs no `role`, no `tabindex` and no live role. Its notes should say it is read in page order and that "Close" sends focus to the "Order {n}" heading.
- **`docs/ui/order-ahead-phone/p6s-swap-picker.html`:** the P6-S2 note should say the picker closes at once and focus goes to that item's "Refunding…" button on P6.
- **`docs/ui/order-ahead-phone/p2-item-options.html`:** the P2-9 note should say that on success, P6-14 takes focus.

**What Build must change** (phone app; no token or component API change)
- Render P6-14 and P6-16 as focused banners on every route, including results after P6-28 (a) and after reconnecting (P6-N3). Move focus to them after swap mode has closed.
- Stop sending `swap.success` and `refund.item_success` to the polite live region.
- Render P6-N9 with no live role, never focus it, and never announce it. After payment, focus starts on the "Order {n}" heading.
- In the picker, "Refund this item" closes the picker immediately and focuses that item's "Refunding…" button on P6.
- "Close" on P6-14, P6-16 and P6-N9 moves focus to the "Order {n}" heading (`<h1 tabindex="-1">`).
- The screen-reader check in §9 now includes P6-14 and P6-16.

**Open questions:** none. **Assumption:** the "Refunding…" button keeps focus while it is `aria-disabled` and loading, which is already the rule in components.md §1 ("the button keeps focus").
