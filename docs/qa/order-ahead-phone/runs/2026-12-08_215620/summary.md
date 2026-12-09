# QA run 2026-12-08_215620: order-ahead-phone

- **Overall:** failed
- **Passed:** 4, **failed:** 3, **skipped:** 0
- **Target:** HTML designs in docs/ui/ (opened from disk)
- **Full results:** [results.json](results.json)

## Checks

| Check | Result | Error | Evidence |
| --- | --- | --- | --- |
| screens.spec.ts › Phone screens (app), 390x844 › title, language, axe, targets, focus and reflow on every screen of the order flow | failed | Error: axe-core WCAG 2.2 AA violations<br>- target-size (serious): All touch targets must be 24px large, or leave sufficient space [wcag22aa, wcag258] at a[href$="toastie"] | [test-failed-1.png](artifacts/order-ahead-phone-screens--97571-ry-screen-of-the-order-flow-chromium/test-failed-1.png), [error-context.md](artifacts/order-ahead-phone-screens--97571-ry-screen-of-the-order-flow-chromium/error-context.md) |
| screens.spec.ts › Phone screens (app), 320 wide › title, language, axe, targets, focus and reflow on every screen of the order flow | passed |  |  |
| screens.spec.ts › Phone screens (app), 390x844 with text at 200% › title, language, axe, targets, focus and reflow on every screen of the order flow | failed | Error: P6 order: page is wider than the viewport (WCAG 1.4.10): button.inline-flex.items-center.justify-center right=446 "Close" \| span right=483 "Close"<br>Received:    93 | [test-failed-1.png](artifacts/order-ahead-phone-screens--86867-ry-screen-of-the-order-flow-chromium/test-failed-1.png), [error-context.md](artifacts/order-ahead-phone-screens--86867-ry-screen-of-the-order-flow-chromium/error-context.md) |
| screens.spec.ts › Phone screens (app), 320 wide with text at 200% › title, language, axe, targets, focus and reflow on every screen of the order flow | failed | Error: P2 item: page is wider than the viewport (WCAG 1.4.10): fieldset.flex.flex-col.gap-target-gap right=372 "SizeRegularLarge+$0.50" \| label.group.relative.flex right=372 "Regular" \| span.flex.min-w-0.flex-1 right=338 "Regular" \| label.group.relative.flex right=372 "Large+$0.50" \| span#size-_r_0_-large-secondary.text-body.font-numeric.text-text-muted right=338 "+$0.50" \| fieldset.flex.flex-col.gap-target-gap right=350 "MilkWhole milk2% milkOat milk+"<br>Received:    63<br>Error: P6 order: page is wider than the viewport (WCAG 1.4.10): div.flex.min-w-0.flex-1 right=355 "This order is saved on this ph" \| div.flex.flex-col.gap-1 right=355 "This order is saved on this ph" \| button.inline-flex.items-center.justify-center right=443 "Close" \| svg.lucide.lucide-x.icon-stroke right=382 "" \| path right=372 "" \| path right=372 ""<br>Received:    161 | [test-failed-1.png](artifacts/order-ahead-phone-screens--f5c83-ry-screen-of-the-order-flow-chromium/test-failed-1.png), [error-context.md](artifacts/order-ahead-phone-screens--f5c83-ry-screen-of-the-order-flow-chromium/error-context.md) |
| screens.spec.ts › Phone app (app), page basics › the dev panel is only there with ?dev, and money, times and wording follow the US rules | passed |  |  |
| screens.spec.ts › Phone app (app), page basics › a placed order shows dollars, the 12-hour cafe-zone time and the order-number heading | passed |  |  |
| screens.spec.ts › Phone app (app), page basics › the cart link name carries the count ("Cart, 1 item") and the menu announces the add | passed |  |  |
