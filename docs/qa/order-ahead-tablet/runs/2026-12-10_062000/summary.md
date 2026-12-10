# QA run 2026-12-10_062000: order-ahead-tablet

- **Overall:** failed
- **Passed:** 0, **failed:** 1, **skipped:** 0
- **Target:** HTML designs in docs/ui/ (opened from disk)
- **Full results:** [results.json](results.json)

## Checks

| Check | Result | Error | Evidence |
| --- | --- | --- | --- |
| passcode.spec.ts › Barista passcode, tablet screens (app) › T0-7 focus rule (3.2 rule 3): after every invalid submit by tap, focus is in the field, also the second time in a row with the same message; Enter in the field submits | failed | Error: the same invalid message submitted 3 times is set into the alert slot 3 times (so it is announced each time, WCAG 4.1.3)<br>Received:    1<br>Error: focus after each tap on Show orders with an invalid entry<br>- submit 2: focus on button "Show orders"<br>- submit 3: focus on button "Show orders" | [test-failed-1.png](artifacts/order-ahead-tablet-passcod-f8eaf--Enter-in-the-field-submits-chromium/test-failed-1.png), [error-context.md](artifacts/order-ahead-tablet-passcod-f8eaf--Enter-in-the-field-submits-chromium/error-context.md) |
