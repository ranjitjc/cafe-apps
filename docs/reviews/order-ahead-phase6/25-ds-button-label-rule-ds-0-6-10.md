**Agent role:** design-systems  
**Task:** button label rule, DS 0.6.10  
**Final status:** Final report saved  
**Date:** 2026-12-09

---

Design system is now at 0.6.10 with the button-label wrapping rule written in. I did not touch `tokens.css`, and I deleted nothing. I did not open the screenshots or the code. I wrote the rule from the existing spec and the cause in your brief, so Build should confirm the exact selectors against the code.

**The rule** (`components.md` §1 "Label wrapping: between words only")
- A button label wraps between words and never inside a word. This holds for every variant, both apps and every text size.
- The button grows taller instead of using a fixed height:
  - `min-block-size: var(--control-height)`
  - `white-space: normal`
  - `min-inline-size: max(var(--target-min), min-content)`
  - `max-inline-size: 100%`
- `overflow-wrap: break-word` on the label is the last resort, for a single word wider than the whole box. `overflow-wrap: anywhere` and `word-break: break-all` are banned on a button label. `anywhere` shrinks `min-content`, which is the likely cause of "Try aga / in".
- The target stays at least `--control-height` by `--target-min`. The focus ring is never clipped, so no `overflow: hidden` on a row of buttons.
- A row of buttons is `flex-wrap: wrap` with gap `--space-target-gap`, and each button is `flex: 0 1 auto`. A button drops to its own line before its label breaks a word.

**Banner actions** (`components.md` §9 "Actions never break a word"). These are the four cases and the option the code must use for each:
1. **Fits beside the message:** they share a row, as before.
2. **Longest word doesn't fit beside the message:** the actions wrap under the message at the inline start (the 0.6.7 rule). The actions group must be `flex: 0 1 auto`, `min-inline-size: min-content`, `max-inline-size: 100%`. It must not be `flex-shrink: 0` together with `min-inline-size: 0`.
3. **Still doesn't fit the line:** the button stays at its natural width at the inline start, and the label wraps between words inside it, so the button gets taller. I chose not to stretch it to full width, because that would change the look for a label that wraps fine. `flex-basis: 100%` on the group is used only when a single word doesn't fit beside the message.
4. **One word wider than the whole row:** `overflow-wrap: break-word` on the label.

**Other places where a button sits in a row**
- **Dialog actions (§10):** the rule applies. On the phone the full-width stacked buttons grow taller. On the tablet the row is `flex-wrap: wrap`, and the confirm drops under the dismiss at the inline end before a label breaks. The dialog error banner's "Try again" follows the §9 banner rule.
- **Order card actions area (§7, which `BaristaActions` implements):** I added a pointer. The row already wraps, so only the label rule is new.
- **Phone bottom bar and every other button:** they follow §1. The bar just gets taller, and the existing runtime-measured `scroll-padding-bottom` already covers that.
- **Contradiction fixed:** the Button content rule said "One line". It now reads "short enough for one line at 100% text; wraps between words at large text". Other large-text rules (tags, rows, option rows) are untouched.

**Files changed**
- `docs/design-system/components.md`: §1, §7, §9, §10, and the version line.
- `docs/design-system/patterns.md`: §1 "Large text" pointer, and the version line.
- `docs/design-system/README.md`: version, the "Text resize" pointer, and the 0.6.10 changelog row.
- `docs/design-system/features/order-ahead-phone.md` and `order-ahead-tablet.md`: one sentence each in their large-text bullets, since both quote the 0.6.9 wrap rule.

**What Build must implement**
- The banner actions group: `flex: 0 1 auto; min-inline-size: min-content; max-inline-size: 100%`. Remove any `min-inline-size: 0`, `flex-shrink: 0` or `overflow-wrap: anywhere` that lets it or the button shrink below its longest word.
- The `Button` component:
  - `min-block-size` instead of a fixed height
  - `min-inline-size: max(var(--target-min), min-content)`
  - `max-inline-size: 100%`
  - label `white-space: normal; overflow-wrap: break-word; text-align: center`
  - icon aligned to the first line
- Make button rows wrap (the tablet dialog row, the order card actions row) with buttons at `flex: 0 1 auto`.
- Add a test at 320 px and 390 px with 200% text for P3-12b and the menu's P1-7 ("Try again"). Also test "Turn on sounds" and "Close". Each label should break only between words, with no horizontal scroll.
- `tokens.css`, colors and the one-line button height at 100% text are all unchanged.

**UI:** nothing required. Previews with a large-text frame should show the button label wrapping between words.

**Questions and assumptions:** no open questions. The one judgement call is that case 3 keeps the button at natural width rather than full width. If you want the full-width option instead, I'd need to change that line in §9.
