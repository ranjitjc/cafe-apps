**Agent role:** build  
**Task:** cart loading state P3-12, package 0.6.9  
**Final status:** Final report saved  
**Date:** 2026-12-09

---

P3-12, P3-12a and P3-12b are built, tested and checked in a browser. Design-system version is 0.6.9. All root checks and the e2e run pass. Four commits on `claude/order-ahead-phase6`, not pushed. One design-system issue is open: "Try again" breaks mid-word at 320 px with 200% text.

**Commits** (explicit paths each time, nothing from `docs/qa`, `tests/qa/order-ahead*`, `docs/ux`, `docs/ui`, `docs/design-system` or `.env` staged):
- `5b94293` Orders: strings and announcements.
- `9cbbc97` Phone: the three states, tests, state map and build notes.
- `105ba95` Design system: package version 0.6.9.
- `f466a57` e2e: run folder `e2e/runs/2026-12-09_0709_a458718` plus its README index line.

**What changed**
- **Strings:** `packages/orders/src/strings.ts` has `basket.loading`, `basket.first_load_offline`, `basket.first_load_server` and `blocked.basket_loading`, word for word from the copy deck. `common.try_again` already existed. The two failure keys are in `phoneAnnouncements` (polite, `live_region`). `loading` is not listed, so it is silent. `strings.test.ts` passes: 380 tests.
- **Phone cart:** `apps/phone/src/screens/BasketScreen.tsx` now returns early when there are saved lines and `!s.menu`.
  - The heading is the same "Your cart" `ScreenHeading`.
  - Without an error, the screen shows `LoadingBlock` with `basket.loading`.
  - `firstLoadError` is the same signal P1-7 and P1-8 use. `offline` shows `basket.first_load_offline` (P3-12a); `server` shows `basket.first_load_server` (P3-12b).
  - Both failures use one on-page `Banner` (`role="status"`) with "Try again" calling `client.retryNow()`. It is a single element, so it is announced once and politely. A retry that fails again leaves it alone, so nothing is announced again.
  - "Choose pickup time" is blocked with `blocked.basket_loading` as its `describedBy`.
  - There are no lines, prices, total, P0-4 banner or "Last updated".
  - P3-3 still shows only when there are no saved lines.
  - `keepBeforeSnapshot` and the rest of the cart are untouched.
- **Version 0.6.9:** `package.json`, `DESIGN_SYSTEM_VERSION` (`version.ts`, including its comment), the `index.ts` header and `tailwind.test.ts`. `tokens:check` is in sync.
- **Build notes (`docs/build/order-ahead-phone.md`):** new state-map row for P3-12, P3-12a and P3-12b (file, trigger, how to reach, tests). Also a new §9, the header now says rev 2026-12-09a, and the phone test count reads 184.

**Tests**
- Ten new tests in `apps/phone/src/screens/basket.test.tsx`, with the state IDs in the titles and a header comment. They cover:
  - the layout and exact copy;
  - the blocked button and its description (pressing it does nothing);
  - the announcement mechanism;
  - "Your cart is empty." never showing with saved lines, including lines from another day;
  - P3-12 to P3-1, P3-12 to P3-4, P3-12a to P3-1 and P3-12b to P3-1;
  - P3-3 unchanged when there are no lines;
  - axe on the loading and failure states.
- Two points where the tests differ from what you might expect:
  - "Announced once, politely" is tested as one `role="status"` element that stays the same element across a failed retry, with nothing sent through `useAnnounce`. That is how the other banners are tested.
  - On a first load, focus is not moved on any phone screen, so the tests assert it stays where it started and that the heading is focusable (`tabindex="-1"`). `useScreen` focuses the heading only on arrival from another screen. I could not reach P3-12 by in-app navigation, because the cart link only appears once the menu has loaded.

**Root checks (Node 22.23.5)**

| Check | Result |
| --- | --- |
| `pnpm typecheck` | pass |
| `pnpm lint` | 0 errors, 19 warnings, Prettier clean |
| `pnpm test` | all green, 1169 tests: 565, 102, 200, 184 (phone) and 118. I did not map the other four counts to packages. |
| `pnpm build` | pass |
| `pnpm tokens:check` | pass |
| `pnpm test:e2e` | 19 passed (35.5 s), run once |

**Browser check**
I used a throwaway script in `/private/tmp/claude-501/-Users-ranjit-dev-git-cafe-apps/24aaf6b2-2a1c-498f-902a-0898403b6f17/scratchpad/n1/`, with my own copy of `stack.ts` and my own config. I did not run QA's runner or touch QA's files.
- **Clock skew:** phone clock a day ahead, a day behind and equal, at 390 px and 320 px, with the server refusing connections for 12 s.
  - P3-12b showed straight away. The page never said "empty" and never showed "Last updated".
  - "Choose pickup time" was `aria-disabled` and described by the `blocked.basket_loading` text.
  - The saved Latte appeared once the server answered, and the button was usable.
  - This meets what `first-load-cart.spec.ts` asserts.
- **Width at 200% text:** P3-12 (a socket that never answers), P3-12a (navigator offline, socket closed) and P3-12b at 320 px and 390 px had `scrollWidth` equal to `clientWidth` at every sample, so no horizontal scroll. 200% was simulated with `html{font-size:200%}`.
- **P3-12 timing:** a real unreachable server fails faster than the loading message is seen, so I forced P3-12 with the never-answering socket.

**Open: Design Systems**
At 320 px with 200% text, the `Banner` action button "Try again" wraps mid-word ("Try aga / in"). The menu's P1-7 does exactly the same, so the cause is the `Banner` actions layout, not the cart. At 200% the fixed bottom bar also takes most of a 640 px-high viewport, but "Try again" stays reachable above it. I changed nothing in the component. Recommended: Design Systems adds a rule to the Banner for narrow widths with large text, such as full-width actions or no breaking inside a button label. This is not a gap in the P3-12 design.

**Notes for QA**
- Screenshots are at `.../scratchpad/n1/offline-320.png` and `loading-320.png`, and `menu-offline-320.png` shows the same P1-7 wrap.
- Offline cannot be reached in a real browser by blocking the network after load, because the socket is already refused, so I faked `navigator.onLine`.
- Stale lines from a previous day show P3-12 and then clear to P3-3 when the snapshot arrives, as the flow accepts. This is covered by a unit test.

**Open questions:** none blocking. Nothing was stubbed.
