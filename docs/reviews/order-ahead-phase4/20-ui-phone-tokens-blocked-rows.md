**Agent role:** ui  
**Task:** Phone tokens 0.3.1 and blocked rows  
**Date:** 2026-12-04

---

The phone previews now follow design system 0.3.1. All three "Done means" items are met. Changes are only in `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/`, and no files were deleted. Open `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/index.html` first.

**1. tokens.css** (`/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/tokens.css`)
- I updated the provenance comment (lines 1–3) to "version 0.3.1 (2026-12-04)". Below it I wrote the whole of `docs/design-system/tokens.css` back in, not a line-by-line patch.
- How I checked: I have no shell, so I couldn't run a byte-for-byte diff. Instead:
  - The source has 310 lines and the copy has 313, which is exactly the 3-line provenance comment plus the source.
  - All four 0.3.1 comment changes are in the copy, each exactly 3 lines below its source line: the header (source line 4), `--color-selected-bg` (102), `--color-success-subtle` (110) and the reduced-motion block (300–301).

**2. Blocked navigation rows in P6-S5** (components.md §6 "Navigation row that can't be used"; patterns.md §15 "A blocked list")
- In `preview.css`, the `a.row[aria-disabled="true"]` rule now does this:
  - The fill stays `--color-surface`, on hover too, so there is no hover effect. §6 says to use the "unavailable" look, and that look is a plain surface row.
  - Name, sub-line and price are in `--color-text-muted` (7.72 on surface). `--color-text-disabled` and `--color-surface-disabled` are no longer used on rows.
  - The cursor is `default` instead of `not-allowed`.
  - The rule's comment now cites §6 and §15, and the "Pending DS confirmation" note is gone.
- **One change beyond the brief:** §6 says the blocked row has **no chevron**, and the chevron comes back when the row unblocks. So I removed the chevron from all 9 blocked rows in `p6s-swap-picker.html`: 7 in the main P6-S5 frame and 2 in the "time's up" frame. The markup is otherwise unchanged: no `href`, `role="link"`, `aria-disabled="true"`, `tabindex="0"`, `aria-describedby`. The usable rows in P6-S1 keep their chevrons. A search for blocked rows that still have a chevron finds none.
- The P6-S5 notes now describe the new look and say the `href` and chevron return in place. The back-online note now says "href and chevron restored, text back to default colours".

**3. Reason placement:** checked, nothing to change in the design. There is one reason, `#p6-s5-reason`, directly above the list and after the time-left line, and every row links to it. The note now cites patterns.md §15 "A blocked list" (0.3.1).

**4. Headers and notes**
- Every screen header now says design system 0.3.1 and flow revision 2026-12-04d.
- In `p6s-swap-picker.html`:
  - "Built from" now cites §4.8 P6-S1 to S5, F36, the phone spec's P6-S5 row, components.md §6 and patterns.md §15. The note saying the spec row "was not available" is gone.
  - The two P6-S5 assumptions (the row look and "under" versus "above") are replaced with a line saying both now follow the 0.3.1 decisions.
  - "Proposed additions" is now "None."
- In `index.html`:
  - "Built from" is now just "revision 2026-12-04d".
  - The design-system line says the copy is of the 0.3.1 source, with values unchanged since 0.2.0.
  - The "Proposed additions" note about the row look is removed; it now says "None."
- The `preview.css` header comment and the P0 tokens note are updated too.
- I left four older 0.3.0 mentions alone on purpose. They record when a rule was introduced, not the current basis: `p2-item-options.html` line 37, `p3-basket.html` line 64, and `p6-order-page.html` lines 558 and 735.

**5.** The `[OPEN QUESTION: …]` marker about focus after reconnect is still in the P6-S5 back-online frame, unchanged.

**Design system and proposed additions:** built against 0.3.1, with no proposed additions.

**For Build:** a blocked row has no chevron and no `href`. When the connection comes back, add both back in place without moving the row's layout. Focus stays put unless UX's answer to my question 3 says otherwise.

No new questions.
