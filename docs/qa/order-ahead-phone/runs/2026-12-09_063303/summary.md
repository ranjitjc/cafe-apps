# QA run 2026-12-09_063303: order-ahead-phone

- **Overall:** failed
- **Passed:** 0, **failed:** 2, **skipped:** 0
- **Target:** running apps (real stack: phone app, tablet app and order server, started by the run)
- **Full results:** [results.json](results.json)

## Checks

| Check | Result | Error | Evidence |
| --- | --- | --- | --- |
| first-load-cart.spec.ts › Phone first load, saved cart (app) › /basket with the server unreachable and the phone clock a day ahead of the server: the saved cart is not reported as empty, and it shows once the server answers | failed | Error: while the server is unreachable the cart page does not say the cart is empty (flow F7) | [test-failed-1.png](artifacts/order-ahead-phone-first-lo-0ddb1-ows-once-the-server-answers-chromium/test-failed-1.png), [test-failed-2.png](artifacts/order-ahead-phone-first-lo-0ddb1-ows-once-the-server-answers-chromium/test-failed-2.png), [error-context.md](artifacts/order-ahead-phone-first-lo-0ddb1-ows-once-the-server-answers-chromium/error-context.md) |
| first-load-cart.spec.ts › Phone first load, saved cart (app) › /basket with the server unreachable and the phone clock a day behind the server: the saved cart is not reported as empty, and it shows once the server answers | failed | Error: while the server is unreachable the cart page does not say the cart is empty (flow F7) | [test-failed-1.png](artifacts/order-ahead-phone-first-lo-5387a-ows-once-the-server-answers-chromium/test-failed-1.png), [test-failed-2.png](artifacts/order-ahead-phone-first-lo-5387a-ows-once-the-server-answers-chromium/test-failed-2.png), [error-context.md](artifacts/order-ahead-phone-first-lo-5387a-ows-once-the-server-answers-chromium/error-context.md) |
