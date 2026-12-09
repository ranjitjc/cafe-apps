**Agent role:** ui  
**Task:** phone P2-9 focus note  
**Final status:** Final report saved  
**Date:** 2026-12-07

---

I added the missing focus note to frame P2-9 and updated the header's flow citation and design-system line. I only edited `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/p2-item-options.html`, and only text in the header and the P2-9 notes. Nothing visual changed, and `tokens.css` and every other file are untouched. Open `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/index.html` and go to P2 if you want to check it.

**What changed**
1. **"Built from" line in the header:** it now cites flow revision 2026-12-07e (it said 2026-12-07d). It still says P2-13 was added from 2026-12-07c, and it now also says the P2-9 focus note comes from 2026-12-07e.
2. **Design-system line:** the "Banner announcements" entry said "follow design system 0.6.2". It now reads "Banner markup per 0.6.5 (components.md §9, patterns.md)".
3. **New note on frame P2-9 (also P6-13), after the "Result" note.** When the swap succeeds, swap mode closes back to the order page, which shows the P6-14 banner "Thanks, we'll make {new item} instead." Focus moves to the banner once swap mode has closed. The banner has `tabindex="-1"` and no `role`. Focus reads it once and nothing goes to a live region. After "Close" (accessible name "Close message"), focus goes to the "Order {n}" heading.

**Done means**
- **The note matches the flow:** it follows the P2-9 row (line 403) and §6 item 6 (line 998) of flow 2026-12-07e. It also matches the P6-14 row in `patterns.md` (line 136, which cites 0.6.5).
- **No visual changes:** only header text and one note line changed, with no markup, class or style edits.

**Assumption, worth confirming**
1. The header has two design-system entries: "Design system: 0.3.1 (2026-12-04)" and "Banner announcements". I took "the design-system line" to mean the banner entry, since that is the one about banner markup, and left the 0.3.1 entry as it is, since that is the version the visuals follow. If you meant the 0.3.1 entry, the fix is a one-line edit. My recommendation is to leave it as done.

**For later**
- The other phone previews (P0, P1, P3 to P7, P6-C, P6-S and `index.html`) still say "follow design system 0.6.2" for banners. Your Goal says one note was missing, so I didn't touch them. If they should also say 0.6.5, that's a separate brief.
- The P6-14 frame in `p6-order-page.html` may also need checking against the same 2026-12-07e focus rule. I didn't check it because it was outside this brief.
