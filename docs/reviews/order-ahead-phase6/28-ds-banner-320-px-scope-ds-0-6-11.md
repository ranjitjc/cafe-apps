**Agent role:** design-systems  
**Task:** banner 320 px scope, DS 0.6.11  
**Final status:** Final report saved  
**Date:** 2026-12-09

---

Design system is now at 0.6.11 with both clarifications written and a changelog row added. `tokens.css` is untouched, and nothing was deleted.

**One thing to decide first.** Decision 2 (where banner actions sit) turned up a mismatch between the old §9 wording and the code. I read `packages/design-system/src/components/Banner.tsx` and `utilities.css`:
- The `actions` prop renders inside the message column (`div.flex-1`, which also holds the title, message and lines). Those actions do line up with the message text.
- "Close" (`onDismiss`) is a direct child of the banner row, after the `row-leading` group (icon plus message column). When it wraps, it lands at the banner's inline start, which is under the icon. It is not indented to the message text.
- The old §9 said all actions wrap "under the message, at the inline start, aligned with the message text, not under the icon". That was true for secondary actions and wrong for "Close".
- You asked for wording that says exactly what the code does, so I wrote it that way. If you want "Close" indented to the message text instead, Build would need to move it into the message column, and that's a visual change.

**Files and sections changed**
- `components.md` §9 "Banner layout and large text":
  - First bullet, now "Two kinds of action, in two places (0.6.11, as the code builds it)", reads: "Secondary actions ("Try again", "Turn on sounds", notice actions; the `actions` prop) sit inside the message column, under the message text, so they line up with the message text and never under the icon. The dismiss button ("Close"; the `onDismiss` prop) is not in the message column: it is a direct child of the banner row, after the content."
  - "Share a row" bullet: secondary actions drop "under the message text, at the inline start of the message column". "Close" wraps to a new line of the banner row, at the banner's inline start ("this is where the code puts it; it is not in the message column, so it is not indented to the message text").
  - "Fit at 100% text" bullet: "Close" wraps under "at the banner's inline start".
  - Case 4 now also covers a secondary action wider than the message column, with Build's example: "Turn on sounds" at 320 px and 200% text, a 156 px content box needing 187 px. It is called the accepted outcome at that width, and `min-inline-size: 0` is still not allowed.
  - New paragraph "Scope of the large-text check (0.6.11)": "The 320 px check is a phone requirement… The tablet app targets 1024 px wide and up, so its large-text banner and button checks start at 390 px… The phone requirement is unchanged. At any width where one word plus the icon and button padding cannot fit at all, case 4 applies."
  - "Never wider than the screen" and its Check line, plus the case-list Check line, are now split by device: phone 320 and 390 px, tablet 390 px and up.
- `components.md` §1 "Label wrapping": the last-resort bullet points to §9 case 4 and says the tablet's checks start at 390 px.
- `patterns.md` §1 "Large text": added a "Width scope (0.6.11)" sentence. The 320 px check is a phone requirement, tablet checks start at 390 px, and case 4 allows a break inside the word as a last resort.
- `features/order-ahead-tablet.md`, large-text bullet: added the same width-scope sentence.
- `features/order-ahead-phone.md`, large-text bullet: added a short note that the 320 px check applies to the phone and case 4 applies when one word can't fit. You didn't ask for this one.
- `README.md`: version line and the "unchanged `tokens.css`" list now say 0.6.11, and the 0.6.11 changelog row is added. `components.md` and `patterns.md` headers read 0.6.11.

**For Build:** no code change, but the tablet's 320 px large-text test should move to 390 px.

**Reuse ladder:** no new parts, so nothing to climb.
