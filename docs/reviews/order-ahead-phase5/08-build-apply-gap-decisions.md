**Agent role:** build  
**Task:** apply gap decisions (resume)  
**Final status:** Final report saved  
**Date:** 2026-12-07

---

All the decisions are now in the shared packages and the server, each with a test. The work is committed on `claude/order-ahead-phase5` as `8472728` and not pushed. All five checks pass under Node 22.

**What the previous run had left.** Most of the code was there but not committed: the design-system changes, the phone screen-reader keys and rules, the tablet strings, the cue helper and its 15 tests, and the Mark ready refusal field in the state machine and protocol. Three things were still to do: the push changes, the build notes and the commit. The suite also had two real failures:
- `machine.test.ts` still expected the old refusal without `blocked: 'mark_ready'`. I updated it to match the decision and added a test that a plain conflict has no `blocked`.
- A version test I had written (in the uncommitted work) required the design-system README version to equal the package version. A Design Systems agent has since moved the README to **0.4.0**, so it failed. I changed it: package version = `DESIGN_SYSTEM_VERSION` = 0.3.2, the README must have a changelog row for it, and the README may be ahead of the code but never behind. Nothing was skipped.

**Each decision:**
- **Icon:** `triangle-exclamation-point` is used in the icon map, the swap-or-refund flag and the warning banner. Tests check there is no alias and that every icon named in the README table is in the map.
- **Radio dot:** a `size-radio-dot` utility gives `calc(var(--icon-size) / 2)`, centred, `--color-selected-border`. The compiled CSS passes the token-only check.
- **Start screen:** on the 12-column grid, block in columns 5–8, centred vertically, as `preview.css:111–126`. `max-w-layout-content-max-width` and `pt-7` are gone. To fill the page height I added a `min-h-viewport` utility (`100dvh`); the CSS check now allows `100dvh` like `100%`, and other viewport units are still refused.
- **Tablet strings:** "1 order to check" / "{count} orders to check", still counting per order.
- **Phone screen-reader keys:** the eight new keys replace `a11y.status_with_label`; `a11y.status` is kept. `phoneAnnouncements` holds each key's priority (urgent or polite) and whether it goes to a live region or is read by moving focus. `a11y.status` is urgent only for Ready. The four usage rules are stored word for word, and the tests check all of this against copy deck §5.4.
- **Closing sweep:** the code was already right, so no fix. New tests show a swept order's waiting change is cleared and stays cleared after a server restart and a tablet reload. An order already Cancelled before closing stays marked until "Got it".
- **Cue helper (`packages/orders/src/cues.ts`):** cues come back after a reload with no sound. An order that arrived or reached its start-by time during the reload gets the normal alert. With no stored record there are no cues. It never marks every unseen Received order "Just in", and that plan is removed from the build notes.
- **Mark ready refusal:** the server's refusal now carries `blocked: 'mark_ready'`. `baristaRefusalLines()` returns `refusal.barista` then `blocked.mark_ready` as a second line, cleared on the next action. Tested in the state machine, protocol, strings, and over the wire in the server's B6 test.
- **Push:** `pushTag(orderId)` in `apps/server/src/push.ts` is the only place the `order-{orderId}` tag is built. The payload now carries `title` ("Order {n}", from the new phone key `push.title`), `tag` and `renotify: true`. `push.test.ts` checks the full payload and one tag and title across four kinds of push.

**Check results (Node 22):**

| Check | Result |
| --- | --- |
| `pnpm typecheck` | passes (5 projects) |
| `pnpm lint` | passes (eslint and prettier) |
| `pnpm tokens:check` | in sync |
| `pnpm build` | passes (5 projects) |
| `pnpm test` | 745 passed, 0 failed |

Test counts by package: orders 486, server 86, design-system 171, phone shell 1, tablet shell 1.

**Build notes** (`docs/build/order-ahead.md`): now built from DS 0.3.2 and flows 2026-12-05b. Gaps 1–7 and S1–S3 are marked resolved. The new §10 gives the step 3 agents the cue helper's functions and how to wire them, the refusal message rule, the push payload and service-worker rules, and the sweep behaviour. The README line now says 0.3.2.

**Committed:** code under `packages/` and `apps/server/`, `docs/build/order-ahead.md` and `README.md`. Not staged: `docs/ux/`, `docs/design-system/` and `.env.example`.

**Questions for you:**
1. `.env.example` has an uncommitted change I didn't make: `CAFE_TIME_ZONE=United States/New_York`. That isn't a valid time zone name (`America/New_York` is), so a server started from a copy of it would get an invalid zone. Is the cafe in New York? Owner: the user. My default is to leave it uncommitted and keep `Europe/London` until the owner confirms; if New York is right, it should read `America/New_York`.
2. Design System 0.4.0 (phone app icon, manifest and notification icons, patterns.md §19) appeared in the docs during this run. It doesn't affect the shared packages, so I kept the package at 0.3.2. Should step 3 build to 0.4.0? Owner: you. My default is yes, as part of the phone app.

**For QA and step 3:** check the start screen at tablet size against the T0 preview, the radio dot on the phone and tablet, and the push tag replacing and alerting again on Android Chrome and an iPhone Home Screen app (phone flow U11).

Main files:
- /Users/ranjit/dev/git/cafe-apps/packages/orders/src/cues.ts
- /Users/ranjit/dev/git/cafe-apps/packages/orders/src/strings.ts
- /Users/ranjit/dev/git/cafe-apps/apps/server/src/push.ts
- /Users/ranjit/dev/git/cafe-apps/packages/design-system/src/patterns/StartScreen.tsx
- /Users/ranjit/dev/git/cafe-apps/docs/build/order-ahead.md
