# QA run 2026-12-08_215402: order-ahead-phone

- **Overall:** failed
- **Passed:** 0, **failed:** 14, **skipped:** 0
- **Target:** HTML designs in docs/ui/ (opened from disk)
- **Full results:** [results.json](results.json)

## Checks

| Check | Result | Error | Evidence |
| --- | --- | --- | --- |
| screens.spec.ts › Phone screens (app), 390x844 › title, language, axe, targets, focus and reflow on every screen of the order flow | failed | Error: phone preview exited early (1): | [error-context.md](artifacts/order-ahead-phone-screens--97571-ry-screen-of-the-order-flow-chromium/error-context.md) |
| screens.spec.ts › Phone screens (app), 320 wide › title, language, axe, targets, focus and reflow on every screen of the order flow | failed | Error: phone preview exited early (1): | [error-context.md](artifacts/order-ahead-phone-screens--1cc79-ry-screen-of-the-order-flow-chromium/error-context.md) |
| screens.spec.ts › Phone screens (app), 390x844 with text at 200% › title, language, axe, targets, focus and reflow on every screen of the order flow | failed | Error: phone preview exited early (1): | [error-context.md](artifacts/order-ahead-phone-screens--86867-ry-screen-of-the-order-flow-chromium/error-context.md) |
| screens.spec.ts › Phone screens (app), 320 wide with text at 200% › title, language, axe, targets, focus and reflow on every screen of the order flow | failed | Error: phone preview exited early (1): | [error-context.md](artifacts/order-ahead-phone-screens--f5c83-ry-screen-of-the-order-flow-chromium/error-context.md) |
| screens.spec.ts › Phone app (app), page basics › the dev panel is only there with ?dev, and money, times and wording follow the US rules | failed | Error: phone preview exited early (1): | [error-context.md](artifacts/order-ahead-phone-screens--85b27-wording-follow-the-US-rules-chromium/error-context.md) |
| screens.spec.ts › Phone app (app), page basics › a placed order shows dollars, the 12-hour cafe-zone time and the order-number heading | failed | Error: phone preview exited early (1): | [error-context.md](artifacts/order-ahead-phone-screens--9dff1-nd-the-order-number-heading-chromium/error-context.md) |
| screens.spec.ts › Phone app (app), page basics › the cart link name carries the count ("Cart, 1 item") and the menu announces the add | failed | Error: phone preview exited early (1): | [error-context.md](artifacts/order-ahead-phone-screens--b856f--the-menu-announces-the-add-chromium/error-context.md) |
| states.spec.ts › Phone states (app) › P0-1 closed: the message, no live role on first load, accessible at 390 and with text at 200% | failed | Error: phone preview exited early (1): | [error-context.md](artifacts/order-ahead-phone-states-P-c6076-t-390-and-with-text-at-200--chromium/error-context.md) |
| states.spec.ts › Phone states (app) › P0-2 and P0-3 paused, then resumed when a tablet reconnects: paused text, resumed is polite | failed | Error: phone preview exited early (1): | [error-context.md](artifacts/order-ahead-phone-states-P-7f95e-used-text-resumed-is-polite-chromium/error-context.md) |
| states.spec.ts › Phone states (app) › P0-4 offline: "You're offline. Last updated", polite not alert, then back online | failed | Error: phone preview exited early (1): | [error-context.md](artifacts/order-ahead-phone-states-P-7da36--not-alert-then-back-online-chromium/error-context.md) |
| states.spec.ts › Phone states (app) › P5-12 payment failed: the locked sentence, the banner is focused with no live role, Try again works | failed | Error: phone preview exited early (1): | [error-context.md](artifacts/order-ahead-phone-states-P-2e38c-o-live-role-Try-again-works-chromium/error-context.md) |
| states.spec.ts › Phone states (app) › P6 Received, Being made, Running late, Ready, Pickup overdue: wording, polite status and accessibility | failed | Error: phone preview exited early (1): | [error-context.md](artifacts/order-ahead-phone-states-P-ba355-te-status-and-accessibility-chromium/error-context.md) |
| states.spec.ts › Phone states (app) › P6-11 to P6-17 unavailable item: notice, one minute left, window ends with a system refund and cancel | failed | Error: phone preview exited early (1): | [error-context.md](artifacts/order-ahead-phone-states-P-6e20b--a-system-refund-and-cancel-chromium/error-context.md) |
| states.spec.ts › Phone states (app) › P6-C1 cancel dialog: a real dialog with the locked question, focus inside, Escape closes, then Canceled by you | failed | Error: phone preview exited early (1): | [error-context.md](artifacts/order-ahead-phone-states-P-ce17b-closes-then-Canceled-by-you-chromium/error-context.md) |
