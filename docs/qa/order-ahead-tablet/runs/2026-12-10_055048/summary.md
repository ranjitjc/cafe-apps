# QA run 2026-12-10_055048: order-ahead-tablet

- **Overall:** passed
- **Passed:** 14, **failed:** 0, **skipped:** 0
- **Target:** running apps (real stack: phone app, tablet app and order server, started by the run)
- **Full results:** [results.json](results.json)

## Checks

| Check | Result | Error | Evidence |
| --- | --- | --- | --- |
| screens.spec.ts › Tablet screens (app), 1194x834 › title, language, axe, targets, focus and reflow on T0 to T6 | passed |  |  |
| screens.spec.ts › Tablet screens (app), 1024x768 › title, language, axe, targets, focus and reflow on T0 to T6 | passed |  |  |
| screens.spec.ts › Tablet screens (app), 1366x1024 › title, language, axe, targets, focus and reflow on T0 to T6 | passed |  |  |
| screens.spec.ts › Tablet screens (app), 1194x834 with text at 200% › title, language, axe, targets, focus and reflow on T0 to T6 | passed |  |  |
| screens.spec.ts › Tablet screens (app), 1024x768 with text at 200% › title, language, axe, targets, focus and reflow on T0 to T6 | passed |  |  |
| sound-banner.spec.ts › Tablet sound-off banner (app), 390 wide, text at 200% › T1-8: "Turn on sounds" breaks between words only and the page does not scroll sideways | passed |  |  |
| sound-banner.spec.ts › Tablet sound-off banner (app), 1024 wide, text at 200% › T1-8: "Turn on sounds" breaks between words only and the page does not scroll sideways | passed |  |  |
| sound-banner.spec.ts › Tablet sound-off banner (app), 1194 wide, text at 200% › T1-8: "Turn on sounds" breaks between words only and the page does not scroll sideways | passed |  |  |
| states.spec.ts › Tablet states (app) › T1-3 empty board is accessible and says what to expect | passed |  |  |
| states.spec.ts › Tablet states (app) › OC-1, OC-7, OC-11, OC-17: Just in, Start making with Undo, Mark ready, Mark picked up; names follow "{label}, {target}" | passed |  |  |
| states.spec.ts › Tablet states (app) › OC-19 customer cancels: Check this order, 1 order to check, Got it moves it on; Canceled by customer | passed |  |  |
| states.spec.ts › Tablet states (app) › T1d-1 and T1d-2 offline: banner is a status, actions are aria-disabled with the visible reason, then back online | passed |  |  |
| states.spec.ts › Tablet states (app) › OC-25 Running late and OC-28 Pickup overdue: tags, Add 5 min, accessible | passed |  |  |
| states.spec.ts › Tablet states (app) › OC-29 closing sweep: orders leave the board and Finished today shows the reasons | passed |  |  |
