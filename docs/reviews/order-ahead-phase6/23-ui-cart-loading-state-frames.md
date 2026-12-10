**Agent role:** ui  
**Task:** cart loading state frames  
**Final status:** Final report saved  
**Date:** 2026-12-09

---

I added frames P3-12, P3-12a and P3-12b to the phone previews and linked them from the index. I haven't opened the pages in a browser, and I didn't check them against `preview.css` classes beyond reusing existing ones.

**Files changed** (both in `/Users/ranjit/dev/git/cafe-apps/docs/ui/order-ahead-phone/`; `tokens.css` and everything outside that folder are untouched):
- `p3-basket.html`: three new frames at the end, with anchors `#f-p3-12`, `#f-p3-12a` and `#f-p3-12b`. I also bumped the header's "Built from" to flow 2026-12-09a and added a design-system 0.6.9 check note.
- `index.html`: the P3 row now reads "P3-1 to P3-11, P3-11a, P3-12, P3-12a, P3-12b". The citation is now flow 2026-12-09a. A new section, "Added for flow 2026-12-09a", links all three frames with their copy keys.

**What each frame shows:**
- **P3-12:** "Your cart" heading and "Loading your cart…" in the existing P1-1 loading block. There are no lines, prices or total, and no "empty" message. "Choose pickup time" is blocked (`aria-disabled`), with `blocked.basket_loading` next to it as its description, the same way as P3-10.
- **P3-12a:** The same layout, with the Offline banner (`role="status"`) reading "Can't load your cart. You're offline." and a secondary "Try again". It follows P1-7.
- **P3-12b:** The same layout, with "Can't load your cart right now. We'll keep trying." and "Try again". It follows P1-8.
- **Notes on every frame:**
  - Focus starts on the "Your cart" heading (`tabindex="-1"`) and doesn't move.
  - The failure messages are announced once, politely. P3-12 announces nothing.
  - There is no P0-4 banner and no "Last updated".
  - Back works throughout.
  - The next state is P3-1, or P3-4 if a line is unavailable.

**Done means:** all three states have frames with the exact copy and are linked from the index. No new styles or components were added. I copied the existing `i-cloud-off` icon from `p1-menu.html` into this file's inline icon set. No proposed additions.

**Not matched, and one assumption:**
- Each frame is built only from the P3 file's existing patterns, so I couldn't match them to anything beyond what's in the flow.
- I used the P1-1 loading block without a live region, since the flow says nothing is announced at P3-12.
