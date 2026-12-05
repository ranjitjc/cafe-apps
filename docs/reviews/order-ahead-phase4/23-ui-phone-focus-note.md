**Agent role:** ui  
**Task:** Phone P6-S5 focus note, flow 04e  
**Date:** 2026-12-04

---

All three tasks are done, all within `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/`. Nothing was deleted and `tokens.css` was not touched. The heading already showed in every picker state UX assumed (S1, S2, S3 and S5), but none of them had `tabindex="-1"`, so I added it everywhere.

**What I changed**

1. **Back-online focus rule** (`p6s-swap-picker.html`, frame `#f-p6-s5-online`): the `[OPEN QUESTION: …]` marker is gone. In its place is a "Focus on back online" note that quotes UX's rule word for word, citing flow.md P6-S5, revision 2026-12-04e. Under it I added a "Build:" note: match menu items by identity, not position, and the heading has `tabindex="-1"` in every picker state, so script can focus it but it isn't in the tab order.
2. **The heading**:
   - "Choose a swap for {item}" appears in all seven picker frames: P6-S1, P6-S2, P6-S3, and all four P6-S5 frames (list loaded, was S2, list hadn't loaded, time's up).
   - All seven now read `<h1 class="t-heading" tabindex="-1">`. Before this change none of them had the attribute.
   - P6-S4 has no heading because the picker closes, which is correct.
3. **Flow revision**: "2026-12-04d" is now "2026-12-04e" in the "Built from" line of all 11 HTML files. I also changed the same citation in the header comment of `preview.css`, the folder's shared stylesheet.

**How I checked it (searching the folder after the edits)**
- `OPEN QUESTION`, `04d` and `Q3` all return no matches.
- `2026-12-04e` appears in all 12 files (11 HTML plus `preview.css`). The swap-picker file has it twice: once in its header and once in the new focus note.
- The pattern `<h1[^>]*>Choose a swap` returns exactly seven lines, all with `tabindex="-1"`.

**One small difference in wording:** UX's rule says that when P6-S4 applies, focus moves to "the message on P6". The P6-S4 frame's own note, which I didn't change, still says "to that banner on P6". Both mean the P6-17, P6-18 or P6-26 banner. I can change that word to "message" if you want them to match exactly.

Open first: `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/index.html`, then `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/p6s-swap-picker.html#f-p6-s5-online`.
