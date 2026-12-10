# QA run 2026-12-08_223327: order-ahead

- **Overall:** failed
- **Passed:** 1, **failed:** 1, **skipped:** 0
- **Target:** HTML designs in docs/ui/ (opened from disk)
- **Full results:** [results.json](results.json)

## Checks

| Check | Result | Error | Evidence |
| --- | --- | --- | --- |
| offline-and-restart.spec.ts › Offline and reconnect (app) › 5.5 offline on first load: both apps say so in the contract wording with no "Last updated", retry by themselves, and then show the same order | failed | Error: phone shows a load failure, not "not found" (it shows: We can't find this order. If you need help, talk to us at the counter. Back to menu)<br>Locator: getByText(/Can't load your order(\. You're offline\.\| right now\. We'll keep trying\.)/).first()<br>Error: element(s) not found | [test-failed-1.png](artifacts/order-ahead-offline-and-re-4ecee-nd-then-show-the-same-order-chromium/test-failed-1.png), [test-failed-2.png](artifacts/order-ahead-offline-and-re-4ecee-nd-then-show-the-same-order-chromium/test-failed-2.png), [error-context.md](artifacts/order-ahead-offline-and-re-4ecee-nd-then-show-the-same-order-chromium/error-context.md) |
| offline-and-restart.spec.ts › Offline and reconnect (app) › 5.5 first load while the server refuses connections: when it answers again both apps retry by themselves and show the same order | passed |  |  |
