**Agent role:** design-systems  
**Task:** badge wrap rule, DS 0.6.9  
**Final status:** Final report saved  
**Date:** 2026-12-09

---

The badge wrapping rule is written into the design system, now at 0.6.9, with a changelog row. `tokens.css` is untouched. Build has nothing further to change.

**Exact rule** (new bullet "Word boundaries only (0.6.9)" in `components.md` §8, "Badges, tags and flags wrap"):
- A badge, tag or flag label wraps between words, never inside a word.
- The box is a wrapping flex row (icon, then label).
- The label's minimum width is its longest word (flex basis `min-content`). When that word doesn't fit beside the icon, the whole label drops under the icon. The icon keeps its own first line at the inline start, and the label's words wrap at spaces inside the box.
- A single word longer than the whole box may break (`overflow-wrap: break-word`) as a last resort.
- It applies at every text size and on both apps.
- The bullet gives the measured examples: "Received" at 320 px and 200% text is the icon alone on line one and "Received" on line two; at 390 px it is one line. "Swap or refund needed" stays one line when there is room and wraps at spaces when there isn't.
- No color, contrast, radius or token change.

**Two older lines in the same section needed rewording:**
- The earlier "single word longer than the box may break (`overflow-wrap: anywhere`)" sentence is replaced by the new bullet's `break-word` wording.
- The icon bullet said the icon "never moves under or after the text". It now says the icon never moves after the text, and when the label drops, the icon stays alone on its first line.

**Files changed** (all in `/Users/ranjit/dev/git/cafe-apps/docs/design-system/`):
- `components.md`:
  - §8 rule, plus the pointer in the status badge entry.
  - §6 "Other rows with a trailing part", compact order status bullet.
  - The version line.
  - §9 banner tone icons don't quote the badge rule, so I left them alone.
- `patterns.md`: version line and the §1 "Large text" paragraph.
- `README.md`: version line, the "unchanged tokens" list, the "Text resize" line, and a new 0.6.9 changelog row.
- `features/order-ahead-phone.md` and `features/order-ahead-tablet.md`: the large-text bullet in each now states the rule.

**Build:** `packages/design-system/src/styles/utilities.css` and `components/Tags.tsx` already match the rule: `badge-box`, `tag-box-edged` and `tag-box` are `flex-wrap`, and the label uses `badge-text`. Keep a 320 px and 200% text check for this.

**UI:** nothing required. Any preview with a large-text frame should show the label under the icon.

No open questions and no deprecations.
