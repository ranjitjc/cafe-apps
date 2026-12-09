**Agent role:** qa  
**Task:** checkpoint 6 review 1: code (provisional)  
**Final status:** Final report saved  
**Date:** 2026-12-09

---

## QA Checkpoint 6, review 1 of 2 (code review): report

**Verdict: Pass with fixes, provisional.** I found no blocker in the code I could read. It is provisional because I could not run any running-app check. The QA shell has Node 20 and the server needs Node 22 (`node:sqlite`). My guard allows only the exact `npm --prefix tests/qa run qa -- <feature>` form, so I couldn't run `nvm use 22` or set `PATH`, and I didn't try to get around it. This means your "Done means" item that the checks ran and their results are saved is **not met**.

**Issue counts:** 0 blocker, 2 major, 7 minor.

**Review file:** `/Users/ranjit/dev/git/cafe-apps/docs/qa/order-ahead/reviews/2026-12-08-code-review.md`

### Runs
- `/Users/ranjit/dev/git/cafe-apps/docs/qa/order-ahead-phone/runs/2026-12-08_212610/summary.md`: 0 passed, 14 failed. All 14 failed before a page opened, with `No such built-in module: node:sqlite` on Node v20.20.2. This run says nothing about the apps.
- I did not run `order-ahead-tablet`, because it would fail the same way.
- I wrote 25 new checks, and `npm --prefix tests/qa run list` loads all of them. None has run against the stack, so they may need small fixes on their first real run. Each spec starts with a comment naming its sources.
  - `/Users/ranjit/dev/git/cafe-apps/tests/qa/order-ahead-phone/`: `helpers.ts`, `screens.spec.ts`, `states.spec.ts`.
  - `/Users/ranjit/dev/git/cafe-apps/tests/qa/order-ahead-tablet/`: `screens.spec.ts`, `states.spec.ts`.
  - Phone `screens.spec.ts` covers P1–P6 at 390, 320 and 200% text. The tablet one covers T0–T6 at 1194, 1024, 1366 and 200% text.
  - Both `states.spec.ts` files cover the dev-panel states: closed, paused and resumed, offline, payment failed, running late, overdue, the unavailable-item windows, cancel, and the closing sweep.

### Issues
| # | Sev | What's wrong | Where | Source broken | Owner | Fixed means |
|---|---|---|---|---|---|---|
| 1 | Major | The WebSocket accepts any browser origin, and the client picks its own role. Any page on the same computer or network can send `hello` as barista, read all orders (customer first names) and run barista actions. | `apps/server/src/server.ts:422-433` (the upgrade handler checks only the path), `:225-232` (`conn.role = msg.role`), `:311-315` | Your "roles enforced" and "CORS and origin sensible" checks | Build (see Q1) | The upgrade rejects an `Origin` that isn't in an allow-list, with a test. Q1 decides whether the barista role also needs a secret. |
| 2 | Major | A push endpoint can be any URL, including `http:` and internal addresses. When push is on, the server will call whatever a customer supplies. There is no cap per order. | `packages/orders/src/protocol.ts:297-308` (`z.url()`), sent from `apps/server/src/push.ts` | "All incoming messages validated" | Build | The schema requires `https:` and a non-IP, non-localhost host. Tests refuse `http://127.0.0.1/...`. Subscriptions per order are capped. |
| 3 | Minor | `.env.example` sets `DEV_TOOLS=1`, but its comment and the notes say off by default. With `HOST=0.0.0.0` (the documented LAN setup), anyone on the Wi-Fi can move the clock and fail payments. | `.env.example:14-15`; notes §9.2 | "Dev tools refused unless `DEV_TOOLS=1`", notes §9.2 | Build | The example ships it off, and the notes agree. |
| 4 | Minor | The `?dev` panel isn't gated by the build. It shows in production builds with `?dev`, in developer wording that is outside the copy decks. The server still refuses the actions. | `apps/phone/src/config.ts:54`, `apps/phone/src/App.tsx:91`; the tablet is described the same way in its notes §6 | "`?dev` panel isn't reachable otherwise" | Build | The panel renders only with `?dev` and a server that reports `devTools: true` (or a dev build). |
| 5 | Minor | Server config isn't validated: time zone, `CAFE_OPENS`/`CAFE_CLOSES` format, or `close <= open`. A bad value fails later inside date code rather than at start-up. | `apps/server/src/config.ts:51-57`, `packages/orders/src/config.ts:65-67` | Notes §9.2, robustness | Build | A clear start-up error for each case, with tests. |
| 6 | Minor | `docs/build/order-ahead.md` still says money is in pence and GBP, and shows "£" prices. The tablet notes list the OC-48 row twice. | `docs/build/order-ahead.md` lines 93, 143, 260, 485; `docs/build/order-ahead-tablet.md` lines 132-133 | "Accurate build notes", contract rev 5 | Build | The lines say US dollars and cents, and the OC-48 row appears once. |
| 7 | Minor | `checkoutKey` can be one character, and a repeated key returns the order's access token. | `packages/orders/src/protocol.ts:37,263`; replay at `apps/server/src/service.ts:198-207` | "Checkout keys safe" | Build | A key must be at least 16 characters or a UUID, with a test. |
| 8 | Minor | The tablet preview frame T1-5 says "1 change to check", but the deck says "1 order to check". This comes from tablet notes §8.2 (M7); I didn't open the preview. | `docs/ui/order-ahead-tablet/`, frame T1-5 | Tablet copy deck `changes.one` | UI | The frame says "1 order to check". |
| 9 | Minor | The offline banner can build "Last updated ." from an empty time. I couldn't confirm the state is reachable. | `apps/tablet/src/components/Banners.tsx:40-42` | Tablet copy deck `conn.offline` | Build | The state is unreachable (a test says so), or it shows a complete sentence. |

### What looked good
- Copy fidelity is strongly guarded. `packages/orders/src/strings.test.ts:85-116` reads the flows, compares every key to its deck row exactly, and rejects "Cancell", "basket" and "£".
- The server design is sound:
  - Each message is handled synchronously.
  - There is one transaction per change, and memory updates only after commit.
  - Replies are cached by request ID, and checkouts by checkout key.
  - Timers run on the server clock.
  - Dev messages are refused unless `DEV_TOOLS=1`.
  - Role checks run per message type.
- The banner announcement modes are exclusive, per components.md §9 as described in the `Banner.tsx` comments.
- The e2e coverage table adds up to 19 tests, matching `e2e/runs/README.md`.
- Contract rows covered only by unit tests are listed in the review (§4). They match the notes' §12.3 table.

### Setup issues for you, not code issues
- **S-1:** QA needs Node 22. Either make it the default in the QA shell, let the guard allow an `nvm use 22 &&` prefix, or add an env override for the node path in `tests/qa/lib/stack.ts`.
- **S-2:** the shared `findSmallTargets` in `tests/qa/lib/checks.ts:88-112` will falsely flag the design system's radios and checkboxes. They are visually hidden 1×1 px inputs (`sr-only`) inside a 44 px label row (`OptionChooser.tsx:152-169`). It should skip hidden inputs whose visible label is big enough. Until it does, the target-size line on P2, P4 and the T3 dialog will fail for the wrong reason.

### Not checked
All the review lists in full; the main items are:
- **Running-app checks:** axe, contrast, target sizes, focus order and focus hidden by sticky parts, reflow and 200% text, page titles as rendered, banner roles as rendered, and the dev-panel states.
- **Reading gaps:**
  - I had only Read and the QA runner, with no search or directory listing. I opened only files whose paths I knew.
  - I could not search for hard-coded strings, `TODO(design-gap`, `£`, `en-GB` or deprecated names across the repo.
  - I did not read these files: `machine.ts`, `derive.ts`, `checkout.ts`, `time.ts`, `push.ts`, `store.ts`, `scheduler.ts`, `OrderCard`, `OrderStatus`, `Dialog`, most screens, and the tokens output.
  - I did not compare the state inventories ID by ID, read the previews, or read the brief line by line.
- **Needs a person:** screen readers, voice control, real zoom and devices, real push, HTTPS, the tablet sounds and wake lock.

### Questions
1. **Does the tablet need a secret, or may any client on the network act as the tablet for the pilot?** It decides the fix for issue 1. My recommended default is to add the Origin allow-list now, keep the role open for local use, and require a passcode or per-device token before the server is reachable from any network you don't control.
2. **How does QA get Node 22?** Without it, the running-app half of this review and all of review 2 are blocked. My recommended default is Node 22 as the default in the QA shell. Then I re-run both features and update the review.
3. **May the shared target-size check skip visually hidden inputs inside a 44 px label (S-2)?** My recommended default is yes. Please change `tests/qa/lib/checks.ts`, and I'll re-run.

Review 2 (cross-device sync) is not started, and it needs the same Node 22 fix.
