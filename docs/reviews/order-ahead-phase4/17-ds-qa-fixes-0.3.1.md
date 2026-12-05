**Agent role:** design-systems  
**Task:** QA CP4 fixes, 0.3.1  
**Date:** 2026-12-04

---

## Design Systems: Phase 4 QA Checkpoint 4 items (0.3.1) are finished

All eight items are now recorded in `docs/design-system/`. The interrupted run had already finished items 1 to 6, so I checked each one against the files and didn't redo any of it. This run added item 7 (P6-S5), item 8 (the wrap and scroll-padding rules), the version headers, the flow revision references and the rest of the changelog row. Nothing in `docs/ui/` or `docs/ux/` was touched.

The three Done-means searches ("Refund {item}", "Add 5 minutes", "pulse opacity") return nothing in `docs/design-system/`.

### Item by item

1. **QA #1, accessible names (done before this run, checked now).**
   - The phone button name is "Refund this item, {item}" in components.md §1 Accessibility, §8 slot 7 and phone spec P6-11.
   - The tablet name is "Add 5 min, Order {n}" in §1 and the tablet spec rules.
   - I checked every other name pattern against the "starts with the whole visible label" rule: Choose a swap for {item}, Change items / Change pickup time, Remove / Change {menu item}, View order {n}, Got it / Start making / Mark ready / Mark picked up / Undo, Order {n}, Mark unavailable / Make available, {target}, Back to…, Close message, Basket, {count} items. All pass; nothing else needed changing.
2. **QA #12, reduced-motion spinner (done before, checked).** There is one rule, the static ring, in `tokens.css`, components.md §13 and §14, and README Motion.
3. **QA #13, contrast pairs (done before, checked).** I recomputed both ratios myself:
   - `--color-action-primary` on `--color-success-subtle`: 6.402, recorded as 6.40.
   - `--color-text-muted` on `--color-selected-bg`: 7.102, recorded as 7.10.
4. **QA #4, phone P6-22 (done before, checked).** On a cancel during swap-or-refund, items keep "Unavailable" and "Swapped from"; the flag and notices are dropped. This matches tablet OC-44.
5. **QA #3, Total refunded during a refund (done before, checked).** It is aligned in components.md §7 anatomy 5, phone P6-P4 and tablet OC-32.
6. **Status key form (done before, checked).** components.md §8 has a "Key form" note: contract keys in snake case (`being_made`); the hyphenated forms appear only inside token names.
7. **P6-S5, swap picker offline (new).**
   - Added the P6-S5 row to `features/order-ahead-phone.md`. It covers:
     - the offline banner, as on P6-N1;
     - the list kept as last loaded, every row blocked and tied to one `blocked.swap_offline` reason placed directly above the rows;
     - "Refund this item" blocked with `blocked.refund_offline` if P6-S2 was showing;
     - the case where the list hadn't loaded (P6-S3);
     - time left with `countdown.offline`, then `countdown.offline_ended`;
     - Back to P6, and what happens back online.
   - It uses existing parts only. To support it:
     - components.md §6 explains how a navigation row uses the existing "can't be used" rule and "A blocked link" rule: no `href`, still focusable, and the existing unavailable look without its tag (muted text, 7.72, not the disabled grey).
     - patterns.md §15 has an "A blocked list" bullet, and §11 has a P6-S5 bullet.
   - P2-11 now notes that Back goes to P6-S ("Back to swaps"), following the flow's 04d change.
8. **Rules from the phone UI fix pass (new).**
   - **Wrapping (WCAG 1.4.4):** a new components.md §8 subsection, "Badges, tags and flags wrap". Labels wrap inside their box, never `white-space: nowrap`; boxes use `min-height`, not `height`, with block padding worked out from the existing min-height tokens, so one line looks unchanged; the icon sits at the start, aligned to the first line. Pointers added in §6, §7 (cue tag), slot 1 and slot 6, and patterns.md §1 "Large text".
   - **Scroll padding (WCAG 2.4.11):** a new patterns.md §1 section, "Sticky parts and focus". It is a table for the header and banner strip, the bottom bar and toasts, each reserve adds the focus-ring width and offset, and Build measures the heights at runtime (these are not tokens). Pointers added in components.md §9 and §11 Placement and README Focus.
   - Both rules are also in the "rules for every screen" lists of both feature specs.

### Other edits
- The components.md and patterns.md headers now read 0.3.1.
- Both feature specs and README "Built against" now cite flow revision **2026-12-04d**. The tablet spec has a "Changed in 0.3.1" line.
- README:
  - the QA Checkpoint 4 table has three new rows;
  - the open questions heading is now 0.3.1, with none open;
  - a "Reuse-ladder decisions (0.3.1)" table records P6-S5 as rung 1 and 3, and why the unavailable state as it is, the grey disabled look, and a new blocked-row state were ruled out.
- **Changelog:** I extended the existing 0.3.1 row rather than adding a second one, so one row still covers everything. Version stays **0.3.1**: nothing was added, renamed or retired.

### tokens.css: unchanged in this run, but it did change in 0.3.1 (comments only, no values)
Changed lines in the current file:
- lines 3–4: header comment, now 0.3.1;
- line 102: `--color-selected-bg` comment (muted text on it, 7.10);
- line 110: `--color-success-subtle` comment (action-primary text on it, 6.40);
- lines 298–302: reduced-motion comment block (static ring, nothing pulses).

The preview copies must match `tokens.css` exactly below their provenance comment, so UI should re-copy the whole file rather than patch these lines.

### For other specialists
- **UI (tablet):** apply the wrap rule to badges, flags, item-state and cue tags, and scroll padding for the sticky header and banner strip and the toasts. Use "Add 5 min, Order {n}".
- **UI (phone):** add a P6-S5 frame, plus the P6-S3 offline case. Use "Refund this item, {item}".
- **Build:**
  - measure the sticky heights at runtime and set the scroll padding;
  - treat `--spinner-duration: 0ms` as "don't animate";
  - the blocked navigation rows need no `href`, `role="link"`, `aria-disabled`, `tabindex="0"` and `aria-describedby`;
  - no token values changed.
- **UX:** nothing needed.

### Judgement call to confirm
In components.md §6 I described how a navigation row takes the existing "can't be used" rule and treated it as a clarification, not a new state, which keeps this a patch. If you'd rather count it as a new state (rung 4), the version would become 0.4.0. I recommend staying at 0.3.1.

Files changed:
- /Users/ranjit/dev/git/cafe-apps/docs/design-system/README.md
- /Users/ranjit/dev/git/cafe-apps/docs/design-system/components.md
- /Users/ranjit/dev/git/cafe-apps/docs/design-system/patterns.md
- /Users/ranjit/dev/git/cafe-apps/docs/design-system/features/order-ahead-phone.md
- /Users/ranjit/dev/git/cafe-apps/docs/design-system/features/order-ahead-tablet.md

Checked, not edited in this run:
- /Users/ranjit/dev/git/cafe-apps/docs/design-system/tokens.css
