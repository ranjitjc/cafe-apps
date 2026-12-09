# QA run 2026-12-08_223952: order-ahead

- **Overall:** passed
- **Passed:** 2, **failed:** 0, **skipped:** 0
- **Target:** HTML designs in docs/ui/ (opened from disk)
- **Full results:** [results.json](results.json)

## Checks

| Check | Result | Error | Evidence |
| --- | --- | --- | --- |
| checkout.spec.ts › Checkout outcomes, duplicates and failures (app) › C2a invalid (5.6 Phase 5 clarification): a checkout the server cannot price against the menu is refused before payment; the phone is back in the cart with the locked message, not charged, and the tablet sees nothing; the next try is a new attempt and works | passed |  |  |
| checkout.spec.ts › Checkout outcomes, duplicates and failures (app) › C2a G1 (server-only guard): a checkout with no first name, or a quantity of 11, is refused by the server before payment; the phone shows the field message, nothing is charged, the tablet sees nothing | passed |  |  |
