# QA run 2026-12-14_071317: order-ahead-phone

- **Overall:** failed
- **Passed:** 61, **failed:** 2, **skipped:** 0
- **Target:** running apps (real stack: phone app, tablet app and order server, started by the run) for 57 checks; HTML designs in docs/ui/ (opened from disk) for 6 checks
- **Full results:** [results.json](results.json)

## Checks

| Check | Result | Error | Evidence |
| --- | --- | --- | --- |
| button-labels.spec.ts › Button labels at 200% text (app), 320 wide › P1-7 menu first-load message: "Try again" breaks between words only, no sideways scroll | passed |  |  |
| button-labels.spec.ts › Button labels at 200% text (app), 320 wide › P1-8 menu first-load message: "Try again" breaks between words only, no sideways scroll | passed |  |  |
| button-labels.spec.ts › Button labels at 200% text (app), 320 wide › P6-N9 banner: "Close" breaks between words only, no sideways scroll | passed |  |  |
| button-labels.spec.ts › Button labels at 200% text (app), 320 wide › Status badge "Received" never splits inside the word, on the order page and in "Your orders" | passed |  |  |
| button-labels.spec.ts › Button labels at 200% text (app), 390 wide › P1-7 menu first-load message: "Try again" breaks between words only, no sideways scroll | passed |  |  |
| button-labels.spec.ts › Button labels at 200% text (app), 390 wide › P1-8 menu first-load message: "Try again" breaks between words only, no sideways scroll | passed |  |  |
| button-labels.spec.ts › Button labels at 200% text (app), 390 wide › P6-N9 banner: "Close" breaks between words only, no sideways scroll | passed |  |  |
| button-labels.spec.ts › Button labels at 200% text (app), 390 wide › Status badge "Received" never splits inside the word, on the order page and in "Your orders" | passed |  |  |
| cart-loading.spec.ts › Cart P3-12 loading (app) › P3-12 with the phone clock equal to the server day: loading message, no list or total, blocked "Choose pickup time", never "empty"; then P3-1 | passed |  |  |
| cart-loading.spec.ts › Cart P3-12 loading (app) › P3-12 with the phone clock a day ahead of the server: loading message, no list or total, blocked "Choose pickup time", never "empty"; then P3-1 | passed |  |  |
| cart-loading.spec.ts › Cart P3-12 loading (app) › P3-12 with the phone clock a day behind the server: loading message, no list or total, blocked "Choose pickup time", never "empty"; then P3-1 | passed |  |  |
| cart-loading.spec.ts › Cart P3-12 loading (app) › P3-12 focus: arriving from another screen puts focus on the "Your cart" heading and nothing in the state moves it | passed |  |  |
| cart-loading.spec.ts › Cart P3-12 loading (app) › P3-12 then P3-4: the first snapshot marks a line whose menu item is now Unavailable, and the pickup button stays blocked with the P3-4 reason | passed |  |  |
| cart-loading.spec.ts › Cart P3-12a (app) › P3-12a: exact message replaces the loading text once, politely (role=status), "Try again" keeps the same element, the pickup button stays blocked, never "empty" | passed |  |  |
| cart-loading.spec.ts › Cart P3-12a (app) › P3-12a: focus stays on the heading when the message arrives (arriving from another screen) | passed |  |  |
| cart-loading.spec.ts › Cart P3-12a (app) › P3-12a at 390 wide with text at 200%: no sideways scroll, "Try again" breaks between words only, the blocked button stays on screen | passed |  |  |
| cart-loading.spec.ts › Cart P3-12a (app) › P3-12a at 320 wide with text at 200%: no sideways scroll, "Try again" breaks between words only, the blocked button stays on screen | passed |  |  |
| cart-loading.spec.ts › Cart P3-12b (app) › P3-12b: exact message replaces the loading text once, politely (role=status), "Try again" keeps the same element, the pickup button stays blocked, never "empty" | passed |  |  |
| cart-loading.spec.ts › Cart P3-12b (app) › P3-12b: focus stays on the heading when the message arrives (arriving from another screen) | passed |  |  |
| cart-loading.spec.ts › Cart P3-12b (app) › P3-12b at 390 wide with text at 200%: no sideways scroll, "Try again" breaks between words only, the blocked button stays on screen | passed |  |  |
| cart-loading.spec.ts › Cart P3-12b (app) › P3-12b at 320 wide with text at 200%: no sideways scroll, "Try again" breaks between words only, the blocked button stays on screen | passed |  |  |
| cart-loading.spec.ts › Cart P3-12 layout (app) › P3-12 at 390 wide with text at 200%: no sideways scroll, the loading message and the blocked button are on screen | passed |  |  |
| cart-loading.spec.ts › Cart P3-12 layout (app) › P3-12 at 320 wide with text at 200%: no sideways scroll, the loading message and the blocked button are on screen | passed |  |  |
| first-load-cart.spec.ts › Phone first load, saved cart (app) › /basket with the server unreachable and the phone clock a day ahead of the server: the saved cart is not reported as empty, and it shows once the server answers | passed |  |  |
| first-load-cart.spec.ts › Phone first load, saved cart (app) › /basket with the server unreachable and the phone clock a day behind the server: the saved cart is not reported as empty, and it shows once the server answers | passed |  |  |
| large-text.spec.ts › Phone rows at 200% text (app), 390 wide › P2 option rows wrap inside the column (issue 11), the radio dot still shows, and every control and price stays on screen | passed |  |  |
| large-text.spec.ts › Phone rows at 200% text (app), 390 wide › P2: tabbing to each option row keeps at least part of the row, and the focused input, below the sticky header (WCAG 2.4.11 AA: not entirely hidden) | passed |  |  |
| large-text.spec.ts › Phone rows at 200% text (app), 390 wide › P3 cart: with three lines, rows wrap inside the column and the price, edit and remove controls stay on screen (issue 11 follow-up, components.md section 6) | passed |  |  |
| large-text.spec.ts › Phone rows at 200% text (app), 390 wide › P6-N9 banner: the Close button stays on screen and does not push the page sideways (issue 10) | passed |  |  |
| large-text.spec.ts › Phone rows at 200% text (app), 320 wide › P2 option rows wrap inside the column (issue 11), the radio dot still shows, and every control and price stays on screen | failed | Error: P2 at 320 wide, 200% text: page is wider than the viewport (WCAG 1.4.10): fieldset.flex.min-w-0.flex-col right=324 "SizeRegularLarge+$0.50" \| label.group.relative.scroll-margin-ring right=324 "Regular" \| label.group.relative.scroll-margin-ring right=324 "Large+$0.50" \| fieldset.flex.min-w-0.flex-col right=333 "MilkWhole milk2% milkOat milk+" \| label.group.relative.scroll-margin-ring right=333 "Whole milk" \| label.group.relative.scroll-margin-ring right=333 "2% milk"<br>Received:    13<br>Error: P2: controls and prices inside the viewport<br>- label "Regular" left=32 right=324 (viewport 320)<br>- label "Large+$0.50" left=32 right=324 (viewport 320)<br>- label "Whole milk" left=32 right=333 (viewport 320)<br>- label "2% milk" left=32 right=333 (viewport 320)<br>- label "Oat milk+$0.40" left=32 right=333 (viewport 320)<br>- label "Soy milk+$0.40" left=32 right=333 (viewport 320)<br>- label "Extra shot+$0.60" left=32 right=325 (viewport 320)<br>- label "Vanilla syrup+$0.50" left=32 right=325 (viewport 320) | [test-failed-1.png](artifacts/order-ahead-phone-large-te-dee10-l-and-price-stays-on-screen-chromium/test-failed-1.png), [error-context.md](artifacts/order-ahead-phone-large-te-dee10-l-and-price-stays-on-screen-chromium/error-context.md) |
| large-text.spec.ts › Phone rows at 200% text (app), 320 wide › P2: tabbing to each option row keeps at least part of the row, and the focused input, below the sticky header (WCAG 2.4.11 AA: not entirely hidden) | passed |  |  |
| large-text.spec.ts › Phone rows at 200% text (app), 320 wide › P3 cart: with three lines, rows wrap inside the column and the price, edit and remove controls stay on screen (issue 11 follow-up, components.md section 6) | passed |  |  |
| large-text.spec.ts › Phone rows at 200% text (app), 320 wide › P6-N9 banner: the Close button stays on screen and does not push the page sideways (issue 10) | passed |  |  |
| large-text.spec.ts › Phone first load (app) › order page, server unreachable, phone clock a day ahead of the server: "Can't load your order right now. We'll keep trying.", never "not found"; it recovers on its own | passed |  |  |
| large-text.spec.ts › Phone first load (app) › order page, server unreachable, phone clock a day behind the server: "Can't load your order right now. We'll keep trying.", never "not found"; it recovers on its own | passed |  |  |
| large-text.spec.ts › Phone first load (app) › order page, server unreachable, phone clock two days ahead of the server: "Can't load your order right now. We'll keep trying.", never "not found"; it recovers on its own | passed |  |  |
| large-text.spec.ts › Phone first load (app), order not on this phone › P6-0c: an order id this phone never saved says "We can't find this order" once the server has answered | passed |  |  |
| option-row-focus.spec.ts › P2 option rows, keyboard focus (app), 320 wide, text at 200% › Tab through the Latte options: every focused row's top edge is at or below the sticky header's bottom edge | passed |  |  |
| option-row-focus.spec.ts › P2 option rows, keyboard focus (app), 320 wide, text at 200% › Shift+Tab through the Latte options: every focused row's top edge is at or below the sticky header's bottom edge | passed |  |  |
| option-row-focus.spec.ts › P2 option rows, keyboard focus (app), 390 wide, text at 200% › Tab through the Latte options: every focused row's top edge is at or below the sticky header's bottom edge | passed |  |  |
| option-row-focus.spec.ts › P2 option rows, keyboard focus (app), 390 wide, text at 200% › Shift+Tab through the Latte options: every focused row's top edge is at or below the sticky header's bottom edge | passed |  |  |
| option-row-focus.spec.ts › P2 option rows, keyboard focus (app), 320 wide, 360 tall, text at 200% › Tab through the Latte options: every focused row's top edge is at or below the sticky header's bottom edge | passed |  |  |
| option-row-focus.spec.ts › P2 option rows, keyboard focus (app), 320 wide, 360 tall, text at 200% › Shift+Tab through the Latte options: every focused row's top edge is at or below the sticky header's bottom edge | passed |  |  |
| screens.spec.ts › Phone screens (app), 390x844 › title, language, axe, targets, focus and reflow on every screen of the order flow | passed |  |  |
| screens.spec.ts › Phone screens (app), 320 wide › title, language, axe, targets, focus and reflow on every screen of the order flow | passed |  |  |
| screens.spec.ts › Phone screens (app), 390x844 with text at 200% › title, language, axe, targets, focus and reflow on every screen of the order flow | passed |  |  |
| screens.spec.ts › Phone screens (app), 320 wide with text at 200% › title, language, axe, targets, focus and reflow on every screen of the order flow | failed | Error: P2 item: page is wider than the viewport (WCAG 1.4.10): fieldset.flex.min-w-0.flex-col right=324 "SizeRegularLarge+$0.50" \| label.group.relative.scroll-margin-ring right=324 "Regular" \| label.group.relative.scroll-margin-ring right=324 "Large+$0.50" \| fieldset.flex.min-w-0.flex-col right=333 "MilkWhole milk2% milkOat milk+" \| label.group.relative.scroll-margin-ring right=333 "Whole milk" \| label.group.relative.scroll-margin-ring right=333 "2% milk"<br>Received:    13 | [test-failed-1.png](artifacts/order-ahead-phone-screens--f5c83-ry-screen-of-the-order-flow-chromium/test-failed-1.png), [error-context.md](artifacts/order-ahead-phone-screens--f5c83-ry-screen-of-the-order-flow-chromium/error-context.md) |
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
| cart-loading-design.spec.ts › Cart P3-12 frames (design) › each frame exists, carries the copy deck text word for word, shows no list, price, total or "empty", and loads nothing from the network | passed |  |  |
| cart-loading-design.spec.ts › Cart P3-12 frames (design) › the pickup button is marked as blocked and described by the reason in each frame | passed |  |  |
| cart-loading-design.spec.ts › Cart P3-12 frames (design) › accessibility of the page (axe, WCAG 2.2 AA) | passed |  |  |
| labels-selftest.spec.ts › Per-letter line check (self-test) › flags a mid-word break and reports the lines | passed |  |  |
| labels-selftest.spec.ts › Per-letter line check (self-test) › stays quiet when the label breaks between words only | passed |  |  |
| labels-selftest.spec.ts › Per-letter line check (self-test) › stays quiet for one line | passed |  |  |
