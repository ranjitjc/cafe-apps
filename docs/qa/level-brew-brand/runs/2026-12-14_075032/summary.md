# QA run 2026-12-14_075032: level-brew-brand

- **Overall:** failed
- **Passed:** 11, **failed:** 1, **skipped:** 0
- **Target:** running apps (real stack: phone app, tablet app and order server, started by the run) for 9 checks; HTML designs in docs/ui/ (opened from disk) for 3 checks
- **Full results:** [results.json](results.json)

## Checks

| Check | Result | Error | Evidence |
| --- | --- | --- | --- |
| final-recheck-design.spec.ts › Issue 6: frame headers name design system 0.8.0 (design) › order-ahead-tablet: every frame header and preview.css name 0.8.0 | passed |  |  |
| final-recheck-design.spec.ts › Issue 6: frame headers name design system 0.8.0 (design) › order-ahead-phone: every frame header and preview.css name 0.8.0 | passed |  |  |
| final-recheck-design.spec.ts › Issue 3: blocked option name in the P2 frame (design) › every blocked option row (surface-disabled) draws its name in `text` (#281810) at >= 4.5 | passed |  |  |
| final-recheck.spec.ts › Issue 1: option rows at 320 px wide, text at 200% (app) › P2 Latte rows: every row ends inside the screen, no sideways scroll, the price stays inside its row at the inline end (wrapped under the name when needed); a long label wraps | passed |  |  |
| final-recheck.spec.ts › Issue 1: option rows at 390 px wide, text at 200% (app) › P2 Latte rows: every row ends inside the screen, no sideways scroll, the price stays inside its row at the inline end (wrapped under the name when needed); a long label wraps | passed |  |  |
| final-recheck.spec.ts › Issue 1: option rows at 320 px wide, text at 200% (app) › cart with three lines at 200%: no row wider than the screen (cart rows are the other row-like part) | passed |  |  |
| final-recheck.spec.ts › Issue 1: option rows at 390 px wide, text at 200% (app) › cart with three lines at 200%: no row wider than the screen (cart rows are the other row-like part) | passed |  |  |
| final-recheck.spec.ts › Issue 1: option rows at 320 px wide, text at 200% (app) › swap picker and cart rows at 200%: nothing wider than the screen (no regression of the other row-like parts) | failed | Error: swap confirmation at 320: nothing past the screen edge<br>- fieldset.flex.min-w-0.flex-col "MilkWhole milk2% milkOat milkU" 32..324 of 320<br>- label.group.relative.scroll-margin-ring "Whole milk" 32..324 of 320<br>- label.group.relative.scroll-margin-ring "2% milk" 32..324 of 320<br>- label.group.relative.scroll-margin-ring "Oat milkUnavailable+$0.40" 32..324 of 320<br>- label.group.relative.scroll-margin-ring "Soy milk+$0.40" 32..324 of 320<br>Error: swap confirmation at 320: no sideways scroll<br>Received:    324 | [test-failed-2.png](artifacts/level-brew-brand-final-rec-901de-f-the-other-row-like-parts--chromium/test-failed-2.png), [test-failed-1.png](artifacts/level-brew-brand-final-rec-901de-f-the-other-row-like-parts--chromium/test-failed-1.png), [error-context.md](artifacts/level-brew-brand-final-rec-901de-f-the-other-row-like-parts--chromium/error-context.md) |
| final-recheck.spec.ts › Issue 1: option rows at 390 px wide, text at 200% (app) › swap picker and cart rows at 200%: nothing wider than the screen (no regression of the other row-like parts) | passed |  |  |
| final-recheck.spec.ts › Issue 5: links (app) › inline links and a.btn are underlined; a.row and a.ocard--summary are exempt; computed on the phone and the tablet | passed |  |  |
| final-recheck.spec.ts › Numerals fix: order numbers inside headings (app) › tablet T2 heading and phone order heading: digits in Public Sans with tabular figures, text and accessible name unchanged | passed |  |  |
| final-recheck.spec.ts › Issue 3: a blocked option name is `text` on surface-disabled (app) › mark Oat milk unavailable from an order; on the phone menu the Oat milk row is disabled, its name is text on surface-disabled at >= 4.5, the control keeps the disabled look | passed |  |  |
