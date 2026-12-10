# QA run 2026-12-10_081348: order-ahead

- **Overall:** passed
- **Passed:** 6, **failed:** 0, **skipped:** 0
- **Target:** running apps (real stack: phone app, tablet app and order server, started by the run)
- **Full results:** [results.json](results.json)

## Checks

| Check | Result | Error | Evidence |
| --- | --- | --- | --- |
| time-and-pause.spec.ts › Ordering paused and resumed (app) › S5 + S6: the tablet is away for 2 minutes of server time; customers see the paused message and cannot pay; when the tablet is back both say so, the cart is kept and ordering works again | passed |  |  |
| time-and-pause.spec.ts › Ordering paused and resumed (app) › S5 (tablet side): after 2 real minutes offline the tablet adds "Customers can't order ahead until the tablet is back online." | passed |  |  |
| time-and-pause.spec.ts › Ordering paused and resumed (app) › S5 + S6: the tablet is away for 2 minutes of server time; customers see the paused message and cannot pay; when the tablet is back both say so, the cart is kept and ordering works again | passed |  |  |
| time-and-pause.spec.ts › Ordering paused and resumed (app) › S5 (tablet side): after 2 real minutes offline the tablet adds "Customers can't order ahead until the tablet is back online." | passed |  |  |
| time-and-pause.spec.ts › Ordering paused and resumed (app) › S5 + S6: the tablet is away for 2 minutes of server time; customers see the paused message and cannot pay; when the tablet is back both say so, the cart is kept and ordering works again | passed |  |  |
| time-and-pause.spec.ts › Ordering paused and resumed (app) › S5 (tablet side): after 2 real minutes offline the tablet adds "Customers can't order ahead until the tablet is back online." | passed |  |  |
