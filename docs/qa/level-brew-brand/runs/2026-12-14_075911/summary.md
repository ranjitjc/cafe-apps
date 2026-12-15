# QA run 2026-12-14_075911: level-brew-brand

- **Overall:** failed
- **Passed:** 1, **failed:** 1, **skipped:** 0
- **Target:** running apps (real stack: phone app, tablet app and order server, started by the run)
- **Full results:** [results.json](results.json)

## Checks

| Check | Result | Error | Evidence |
| --- | --- | --- | --- |
| final-recheck.spec.ts › Blocked option row at large text (app) › add mode, Oat milk unavailable: the blocked row (name, Unavailable tag, price) stays inside the screen at 320 px wide, text at 200% | failed | Error: row "Whole milk" right edge inside the 320 px screen<br>Received:    323.9<br>Error: row "2% milk" right edge inside the 320 px screen<br>Received:    323.9<br>Error: row "Oat milk" right edge inside the 320 px screen<br>Received:    323.9<br>Error: row "Soy milk" right edge inside the 320 px screen<br>Received:    323.9<br>Error: no sideways scroll<br>Received:    324 | [test-failed-2.png](artifacts/level-brew-brand-final-rec-fb550-at-320-px-wide-text-at-200--chromium/test-failed-2.png), [test-failed-1.png](artifacts/level-brew-brand-final-rec-fb550-at-320-px-wide-text-at-200--chromium/test-failed-1.png), [test-failed-3.png](artifacts/level-brew-brand-final-rec-fb550-at-320-px-wide-text-at-200--chromium/test-failed-3.png), [error-context.md](artifacts/level-brew-brand-final-rec-fb550-at-320-px-wide-text-at-200--chromium/error-context.md) |
| final-recheck.spec.ts › Blocked option row at large text (app) › add mode, Oat milk unavailable: the blocked row (name, Unavailable tag, price) stays inside the screen at 390 px wide, text at 200% | passed |  |  |
