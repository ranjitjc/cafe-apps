# QA run 2026-12-09_063354: order-ahead-phone

- **Overall:** failed
- **Passed:** 25, **failed:** 3, **skipped:** 0
- **Target:** running apps (real stack: phone app, tablet app and order server, started by the run)
- **Full results:** [results.json](results.json)

## Checks

| Check | Result | Error | Evidence |
| --- | --- | --- | --- |
| first-load-cart.spec.ts › Phone first load, saved cart (app) › /basket with the server unreachable and the phone clock a day ahead of the server: the saved cart is not reported as empty, and it shows once the server answers | failed | Error: while the server is unreachable the cart page does not say the cart is empty (flow F7) | [test-failed-1.png](artifacts/order-ahead-phone-first-lo-0ddb1-ows-once-the-server-answers-chromium/test-failed-1.png), [test-failed-2.png](artifacts/order-ahead-phone-first-lo-0ddb1-ows-once-the-server-answers-chromium/test-failed-2.png), [error-context.md](artifacts/order-ahead-phone-first-lo-0ddb1-ows-once-the-server-answers-chromium/error-context.md) |
| first-load-cart.spec.ts › Phone first load, saved cart (app) › /basket with the server unreachable and the phone clock a day behind the server: the saved cart is not reported as empty, and it shows once the server answers | failed | Error: while the server is unreachable the cart page does not say the cart is empty (flow F7) | [test-failed-1.png](artifacts/order-ahead-phone-first-lo-5387a-ows-once-the-server-answers-chromium/test-failed-1.png), [test-failed-2.png](artifacts/order-ahead-phone-first-lo-5387a-ows-once-the-server-answers-chromium/test-failed-2.png), [error-context.md](artifacts/order-ahead-phone-first-lo-5387a-ows-once-the-server-answers-chromium/error-context.md) |
| large-text.spec.ts › Phone rows at 200% text (app), 390 wide › P2 option rows wrap inside the column (issue 11), the radio dot still shows, and every control and price stays on screen | passed |  |  |
| large-text.spec.ts › Phone rows at 200% text (app), 390 wide › P2: tabbing to each option row keeps at least part of the row, and the focused input, below the sticky header (WCAG 2.4.11 AA: not entirely hidden) | passed |  |  |
| large-text.spec.ts › Phone rows at 200% text (app), 390 wide › P3 cart: with three lines, rows wrap inside the column and the price, edit and remove controls stay on screen (issue 11 follow-up, components.md section 6) | passed |  |  |
| large-text.spec.ts › Phone rows at 200% text (app), 390 wide › P6-N9 banner: the Close button stays on screen and does not push the page sideways (issue 10) | passed |  |  |
| large-text.spec.ts › Phone rows at 200% text (app), 320 wide › P2 option rows wrap inside the column (issue 11), the radio dot still shows, and every control and price stays on screen | passed |  |  |
| large-text.spec.ts › Phone rows at 200% text (app), 320 wide › P2: tabbing to each option row keeps at least part of the row, and the focused input, below the sticky header (WCAG 2.4.11 AA: not entirely hidden) | passed |  |  |
| large-text.spec.ts › Phone rows at 200% text (app), 320 wide › P3 cart: with three lines, rows wrap inside the column and the price, edit and remove controls stay on screen (issue 11 follow-up, components.md section 6) | passed |  |  |
| large-text.spec.ts › Phone rows at 200% text (app), 320 wide › P6-N9 banner: the Close button stays on screen and does not push the page sideways (issue 10) | passed |  |  |
| large-text.spec.ts › Phone first load (app) › order page, server unreachable, phone clock a day ahead of the server: "Can't load your order right now. We'll keep trying.", never "not found"; it recovers on its own | passed |  |  |
| large-text.spec.ts › Phone first load (app) › order page, server unreachable, phone clock a day behind the server: "Can't load your order right now. We'll keep trying.", never "not found"; it recovers on its own | passed |  |  |
| large-text.spec.ts › Phone first load (app) › order page, server unreachable, phone clock two days ahead of the server: "Can't load your order right now. We'll keep trying.", never "not found"; it recovers on its own | passed |  |  |
| large-text.spec.ts › Phone first load (app), order not on this phone › P6-0c: an order id this phone never saved says "We can't find this order" once the server has answered | passed |  |  |
| screens.spec.ts › Phone screens (app), 390x844 › title, language, axe, targets, focus and reflow on every screen of the order flow | passed |  |  |
| screens.spec.ts › Phone screens (app), 320 wide › title, language, axe, targets, focus and reflow on every screen of the order flow | passed |  |  |
| screens.spec.ts › Phone screens (app), 390x844 with text at 200% › title, language, axe, targets, focus and reflow on every screen of the order flow | passed |  |  |
| screens.spec.ts › Phone screens (app), 320 wide with text at 200% › title, language, axe, targets, focus and reflow on every screen of the order flow | failed | Error: focus hidden behind a sticky or fixed part (WCAG 2.4.11)<br>- input#extras-_r_2_-extra_shot.sr-only "Extra shot+$0.60" is covered by header.mx-auto.flex.w-full when focused<br>- input#extras-_r_2_-vanilla.sr-only "Vanilla syrup+$0.50" is covered by header.mx-auto.flex.w-full when focused | [test-failed-1.png](artifacts/order-ahead-phone-screens--f5c83-ry-screen-of-the-order-flow-chromium/test-failed-1.png), [error-context.md](artifacts/order-ahead-phone-screens--f5c83-ry-screen-of-the-order-flow-chromium/error-context.md) |
| screens.spec.ts › Phone app (app), page basics › the dev panel is only there with ?dev, and money, times and wording follow the US rules | passed |  |  |
| screens.spec.ts › Phone app (app), page basics › a placed order shows dollars, the 12-hour cafe-zone time and the order-number heading | passed |  |  |
| screens.spec.ts › Phone app (app), page basics › the cart link name carries the count ("Cart, 1 item") and the menu announces the add | passed |  |  |
| states.spec.ts › Phone states (app) › P0-1 closed: the message, no live role on first load, accessible at 390 and with text at 200% | passed |  |  |
| states.spec.ts › Phone states (app) › P0-2 and P0-3 paused, then resumed when a tablet reconnects: paused text, resumed is polite | passed |  |  |
| states.spec.ts › Phone states (app) › P0-4 offline: "You're offline. Last updated", polite not alert, then back online | passed |  |  |
| states.spec.ts › Phone states (app) › P5-12 payment failed: the locked sentence, the banner is focused with no live role, Try again works | passed |  |  |
| states.spec.ts › Phone states (app) › P6 Received, Being made, Running late, Ready, Pickup overdue: wording, polite status and accessibility | passed |  |  |
| states.spec.ts › Phone states (app) › P6-11 to P6-17 unavailable item: notice, one minute left, window ends with a system refund and cancel | passed |  |  |
| states.spec.ts › Phone states (app) › P6-C1 cancel dialog: a real dialog with the locked question, focus inside, Escape closes, then Canceled by you | passed |  |  |
