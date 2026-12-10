**Agent role:** design-systems  
**Task:** wrap rule, DS 0.6.7 (resume)  
**Final status:** Final report saved  
**Date:** 2026-12-09

---

Both wrapping rules are written and the system is at 0.6.7. The audit found nothing from the interrupted run: every file still read 0.6.6, with no 0.6.7 row and no large-text rule in §9 or §3. I wrote it all fresh. `tokens.css` is untouched and nothing was deleted.

**Files changed (all in `/Users/ranjit/dev/git/cafe-apps/docs/design-system/`)**
- `components.md`: version line, plus new paragraphs in §9, §3 and §6.
- `README.md`: version line, "components.md and patterns.md read 0.6.7", and a 0.6.7 changelog row dated 2026-12-09. The row names the QA issues, the Build and UI follow-ups, and "no deprecations".
- `patterns.md`: version line only.
- `features/order-ahead-phone.md`: the P6-N9 row now has a one-line pointer to the banner rule. The tablet spec and the other banner rows (P6-14, P6-16, P6-17) quote no layout, so I left them alone.

**Rule 1: §9 "Banner layout and large text" (issue 10)**
It applies to every banner on phone and tablet, and to any banner action (the "Close" dismiss button, or a secondary action such as "Turn on sounds"). It changes layout only; the announcement modes are untouched.
- The banner row is a wrapping flex row (`flex-wrap: wrap`, gap `--space-3`). The content is the icon, title, message and extra lines; the actions are the other group.
- The content grows and shrinks (`flex: 1 1`, basis `calc(var(--type-body-size) * 8)`, `min-inline-size: 0`). The actions never shrink (`flex: 0 0 auto`).
- When the actions don't fit beside the content, they drop under the message at the inline start (`margin-inline-start: 0`). They line up with the message text, not under the icon and not at the inline end. Several actions stay together (gap `--space-target-gap`) and wrap among themselves.
- The banner is never wider than its container (`max-inline-size: 100%`, `min-inline-size: 0`). There is no `nowrap` on the message, and a long word may break with `overflow-wrap: anywhere`. No horizontal scroll at 320 px or 390 px with 200% text.
- The action keeps at least `--target-min` in both directions (height `--control-height`). The banner has no `overflow: hidden`, so the focus ring isn't clipped.

**Rule 2: §3 "Option row layout and large text" (issue 11)**
- The option row is a wrapping flex row (gap `--space-3`). It has `min-height` `--control-height`, never a fixed height, and block padding that grows with wrapped lines.
- The indicator never shrinks. The label grows and shrinks (`flex: 1 1`, basis `calc(var(--type-body-size) * 6)`, `min-inline-size: 0`) and wraps. The price (secondary text such as "+$0.50") never shrinks, sits at the inline end beside the label, and moves under the label at the label's inline start when it doesn't fit.
- The row is never wider than its fieldset (`max-inline-size: 100%`, `min-inline-size: 0`). No `nowrap` anywhere in the row.
- The whole row stays the 44 px tap target. The native input stays visually hidden but present (not `display: none`), and the row is `position: relative` so the hidden input can't widen the page. The focus ring surrounds the full wrapped row.

**Check of other rows (§6 "Other rows with a trailing part")**
- **Already have a large-text rule, unchanged:** the navigation row, the item row with trailing actions (T2), and the order card, which has its own layout rules.
- **Had no rule, now follow the same pattern with a pointer to both new rules:**
  - Item row with actions `below` (phone cart P3, order items). The price wraps under the item text at the inline end.
  - Menu entry row (T5). The trailing button wraps under the title at the inline end.

**What Build must implement**
- `Banner.tsx`: make the row wrap as in rule 1. This fixes the P6-N9 "Close" overflow (93 px at 390 px, 161 px at 320 px). It covers every banner, so it also covers P6-14, P6-16, P6-17 and the tablet banners.
- `OptionChooser.tsx`: make the option rows wrap as in rule 2, keeping the 44 px target and the hidden input.
- Cart item row and Menu entry row: apply the §6 rule if they don't already wrap.
- Add no-horizontal-scroll checks at 320 px and 390 px with 200% text for banners, P2 option rows, the cart and the Menu screen.
- No token or component API change.

**For UI (route via Chief of Staff):** if `p6-order-page.html` (P6-N9, P6-14, P6-16, P6-17) and `p2-item-options.html` have large-text frames, they should show the wrapped layout. I didn't touch `docs/ui/`.

**Assumptions to confirm**
- The two label basis values (8 and 6 times the body size) are my choices, mirroring the navigation row's floor. Build can tune them as long as the behavior holds.
- The Close wrap position, under the message at the inline start, follows your brief.

No open questions.
