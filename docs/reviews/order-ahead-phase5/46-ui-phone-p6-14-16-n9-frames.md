**Agent role:** ui  
**Task:** phone P6-14/16/N9 frames  
**Final status:** Final report saved  
**Date:** 2026-12-07

---

I've updated the phone previews to match phone flow 2026-12-07e. P6-14 and P6-16 are now focused banners with no role, P6-N9 has no role and isn't announced, and the UI Q1 and UI Q2 markers are gone. There are no visual changes, and `tokens.css` and `preview.css` are untouched. I checked the result by searching the files, not in a browser.

**Files changed** (open `index.html` first):
- /Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/index.html
- /Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/p6-order-page.html
- /Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/p6s-swap-picker.html

**Frames changed**
- **P6-1 / P6-N9** (`p6-order-page.html#f-p6-1`): I removed `role="status"` from the info banner, so it has no role and no tabindex. Its note now says: not announced; read in page order; focus after Close goes to the "Order {n}" heading. It cites flow 07e §5.4.2 "Not announced" and §6 item 6.
- **P6-14 / P6-P2** (`#f-p6-14`): the banner now has `tabindex="-1"` and no role. Its note now says Urgent (focus) on every route: the focus reads it and nothing goes to a live region. After "Close", focus goes to the "Order 42" heading. I removed [OPEN: UI Q1] and rewrote the entry-routes note: swap mode always closes on success, so this banner is always focused.
- **P6-15** (`#f-p6-15`): new note. When "Refund this item" is tapped in P6-S2, the picker closes straight away and focus lands on that item's "Refunding…" button. On success, P6-16 takes focus.
- **P6-16** (`#f-p6-16`): the same changes as P6-14, plus a note that the "Refunding…" button goes away on success. I removed [OPEN: UI Q2] and reworded the entry-routes note to say both routes are focused the same way.
- **P6-S2** (`p6s-swap-picker.html#f-p6-s2`): new focus note. "Refund this item" closes the picker and moves focus to the "Refunding…" button on P6 (it links to P6-15 and P6-16).
- **`index.html`, "Banner announcements" table:**
  - P6-14 and P6-16 are now in the Focused row, on every route, with focus after Close on the "Order {n}" heading. Only P6-17 and the per-item notices are left under Silent.
  - I added a "Not announced (first load)" row for P6-N9.
  - I removed the "Open (UI Q1, Q2)" paragraph. In its place is one line on the P6-S2 focus rule, saying `components.md` §9 hasn't caught up with 07e and the previews follow the flow.
  - The intro sentence ("one of four ways") now notes P6-N9 as the one unannounced banner.

**Headers:** in all three files, the flow citation now reads revision 2026-12-07e, with a short note on what 07e changed. The design-system line still reads 0.3.1 (with banner markup per 0.6.2), because nothing in the system changed. That makes 0.3.1 the version I followed, and there are no proposed additions.

**Done means**
- P6-14 and P6-16 have `tabindex="-1"` and no role.
- P6-N9 has no role.
- The notes match flow 07e, and no [OPEN] or "UI Q1/Q2" text remains in the folder.
- Only markup attributes and notes changed. The `tabindex` attribute and the focus ring it brings when focused match the other focused banners.

**For other specialists**
- **Design Systems:** `components.md` §9 still needs the 07e update:
  - P6-14 and P6-16 become focused on every route.
  - Add a "not announced, first load" case for P6-N9.
  - The previews now go beyond §9 on these three banners.
- **Build:** this is behaviour a static design can't show:
  - On the P6-S2 → P6-15 route, focus goes to the "Refunding…" button.
  - On success, focus goes to the P6-16 banner.
  - After Close on P6-14, P6-16 or P6-N9, focus goes to the "Order {n}" heading.
  - P6-N9 must never be sent to a live region.

**Questions:** none.
