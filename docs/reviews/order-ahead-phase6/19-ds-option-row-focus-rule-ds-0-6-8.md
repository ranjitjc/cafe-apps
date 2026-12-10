**Agent role:** design-systems  
**Task:** option-row focus rule, DS 0.6.8  
**Final status:** Final report saved  
**Date:** 2026-12-09

---

The focus-scrolling rule for option rows is written into the design system at 0.6.8, with a changelog row. `tokens.css` is untouched, nothing was deleted, and I edited only `docs/design-system/`. I wrote it from your brief and did not open QA's issue N2 file.

**The rule** (`components.md` §3, new paragraph "Focus scrolls the whole row into view (0.6.8)", right after the "Option row layout and large text" paragraph). It applies at every text size, not only at large text.
- When a row's native input gets focus (keyboard, screen reader or script), the whole row, at least its top edge and focus ring, must end up in view and clear of every sticky part (header, banner strip, bottom bar, toast).
- The ring surrounds the full wrapped row, so it is the row's box, not the 1×1 px input, that must be clear.
- The row's scroll margin is the `patterns.md` §1 reserve: the scroll container's `scroll-padding-top` and `scroll-padding-bottom` (Build's measured sticky heights). The row adds `--focus-ring-width` plus `--focus-ring-offset` of scroll margin on its block start and block end so the ring isn't clipped. No new token, and no measured value is copied into the row.
- A row taller than the clear area aligns its top edge to the clear edge.
- The 44 px target, the hidden-input rule and the focus look are unchanged.
- The implementation is Build's choice. The text suggests either anchoring the hidden input to the row's block start with the scroll margin on it, or calling `scrollIntoView({ block: "nearest" })` on the row from the input's `focus` event. The outcome is what gets tested.

**Other sections changed**
- **`components.md` §10 (Dialog, "Open" state):** a pointer says the T3 choice list is the same option chooser, so its rows scroll clear of any sticky part inside the dialog's scroll area. This is the only other place a hidden native input is used. The `<select>` and text inputs don't hide their inputs, and no other component does, so nothing else needed the line.
- **`patterns.md` §1, "Sticky parts and focus":** a new bullet, "Controls with a hidden native input (0.6.8)", points to the §3 rule.
- **`README.md`:** version is now 0.6.8, the `tokens.css` unchanged list includes 0.6.8, and there is a new changelog row.
- **Versions:** the `components.md` and `patterns.md` headers now read 0.6.8.
- **Feature specs:** not edited. They only cite "option chooser" generically and don't quote the wrapped-row rule or the hidden-input text.

**What Build must implement**
1. In `OptionChooser.tsx` (the P2 and P4 phone rows and the T3 tablet dialog list), make focus on an option's input bring the whole row clear of the sticky header and bottom bar. Use the scroll container's measured `scroll-padding-*` from `patterns.md` §1, plus `--focus-ring-width` and `--focus-ring-offset` as the row's block start and end scroll margin.
2. Add a check at 320 px and 200% text on P2 (Extra shot, Vanilla syrup rows) that tabbing to each row leaves its top edge and ring below the header. Add the same check for the T3 dialog.
3. No token or component API change.

No questions. UI has nothing to do.
