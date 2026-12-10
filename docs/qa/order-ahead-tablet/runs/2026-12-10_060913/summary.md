# QA run 2026-12-10_060913: order-ahead-tablet

- **Overall:** failed
- **Passed:** 0, **failed:** 2, **skipped:** 0
- **Target:** HTML designs in docs/ui/ (opened from disk)
- **Full results:** [results.json](results.json)

## Checks

| Check | Result | Error | Evidence |
| --- | --- | --- | --- |
| passcode.spec.ts › Barista passcode, tablet screens (app) › T0-10 and T0-11: a tap (or Enter) on the blocked "Show orders" changes nothing; the lockout message, countdown and blocked controls stay until the countdown ends (passcode.md 3.1 rule 2, accessibility note 7) | timedOut |  | [test-failed-1.png](artifacts/order-ahead-tablet-passcod-5c780-ule-2-accessibility-note-7--chromium/test-failed-1.png), [error-context.md](artifacts/order-ahead-tablet-passcod-5c780-ule-2-accessibility-note-7--chromium/error-context.md) |
| passcode.spec.ts › Barista passcode, tablet screens (app) › T0-10, T0-11, T0-12: the fifth wrong try locks the step; a reload stays locked with the banner focused; at the end focus moves to the field, the count is back at 5, and the passcode (with spaces) works (about 75 s) | failed | Error: T0-10 at 390 px, 200% text: page is wider than the viewport (WCAG 1.4.10): div.grid.grid-cols-layout-tablet-columns.gap-x-layout-grid-gap right=576 "Barista passcodeEnter the pass" \| form.col-span-full.tablet-min:col-span-4.tablet-min:col-start-5 right=576 "Barista passcodeEnter the pass" \| div.mb-5.grid.gap-2 right=576 "Barista passcodeEnter the pass" \| h1#passcode-_r_0_-heading.text-heading.font-bold.text-text right=576 "Barista passcode" \| p.text-body.text-text right=576 "Enter the passcode to use this" \| div.mb-5 right=576 "Passcode6 to 8 digits. Ask the"<br>Received:    186<br>Error: T0-11 at 390 px, 200% text: page is wider than the viewport (WCAG 1.4.10): div.grid.grid-cols-layout-tablet-columns.gap-x-layout-grid-gap right=576 "Too many wrong tries. Wait 1 m" \| form.col-span-full.tablet-min:col-span-4.tablet-min:col-start-5 right=576 "Too many wrong tries. Wait 1 m" \| div.flex.flex-wrap.items-start right=576 "Too many wrong tries. Wait 1 m" \| div.row-leading.flex.items-start right=544 "Too many wrong tries. Wait 1 m" \| div.flex.min-w-0.flex-1 right=544 "Too many wrong tries. Wait 1 m" \| div.flex.flex-col.gap-1 right=544 "Too many wrong tries. Wait 1 m"<br>Received:    186 | [test-failed-1.png](artifacts/order-ahead-tablet-passcod-00165-th-spaces-works-about-75-s--chromium/test-failed-1.png), [error-context.md](artifacts/order-ahead-tablet-passcod-00165-th-spaces-works-about-75-s--chromium/error-context.md) |
