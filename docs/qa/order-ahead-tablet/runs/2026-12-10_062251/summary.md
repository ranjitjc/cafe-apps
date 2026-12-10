# QA run 2026-12-10_062251: order-ahead-tablet

- **Overall:** passed
- **Passed:** 4, **failed:** 0, **skipped:** 0
- **Target:** HTML designs in docs/ui/ (opened from disk)
- **Full results:** [results.json](results.json)

## Checks

| Check | Result | Error | Evidence |
| --- | --- | --- | --- |
| passcode.spec.ts › Barista passcode, tablet screens (app) › T0-3 then T0-4: the tablet with no token and no server says it is offline, then shows the passcode step by itself; the step is accessible at 1194 px, 390 px and 200% text | passed |  |  |
| passcode.spec.ts › Barista passcode, tablet screens (app) › T0-6, T0-7, T0-9: show/hide, invalid entries (not counted, kept, a 9+ digit paste is not cut), wrong tries count down 4, 3, 2, 1 | passed |  |  |
| passcode.spec.ts › Barista passcode, tablet screens (app) › T0-7 focus rule (3.2 rule 3): after every invalid submit by tap, focus is in the field, also the second time in a row with the same message; Enter in the field submits | passed |  |  |
| passcode.spec.ts › Barista passcode, tablet screens (app) › T0-5 and T0-16: a restart with a changed passcode signs the open tablet out (order screens gone, nothing sent), a restart with the same passcode does not, signing in again brings the list back | passed |  |  |
