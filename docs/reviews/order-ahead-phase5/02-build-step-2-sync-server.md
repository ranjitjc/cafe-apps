**Agent role:** build  
**Task:** step 2 sync server  
**Final status:** Final report saved  
**Date:** 2026-12-07

---

## Phase 5 step 2 (sync server): done

The server is built, tested, documented and committed on `claude/order-ahead-phase5` in 3 commits. Nothing is pushed. `pnpm typecheck`, `pnpm lint`, `pnpm test` and `pnpm build` all pass from the root.

The uncommitted changes in `docs/ux/` and `docs/design-system/` belong to the agents working in parallel. I didn't stage or touch them.

### Commits
- `998ad65` orders: dev connection actions and `requestId` on `error` (an additive protocol change).
- `9a3af05` The server: WebSocket sync, SQLite storage, scheduler, checkout, push, dev tools and tests.
- `10731d9` Build notes §9, README run notes, and one more closing-sweep test.

### Results (real counts)
- **typecheck:** passes in all 5 packages.
- **lint:** ESLint and Prettier are clean.
- **test:** 698 passing, 0 failing.
  - `@kirks/orders`: 447 (446 before, plus 1 new).
  - `@kirks/server`: 84.
  - `@kirks/design-system`: 165.
  - Each app: 1.
  - I ran the server suite at least 3 times in a row with no flaky results. It takes about 2.5 s.
- **build:** passes. I also started the built bundle and the dev server, and both ran with clean logs and a clean shutdown.

**Node version:** this machine's default shell runs Node 20, which has no `node:sqlite`. Use `nvm use` (22.23.5 is installed). All my runs used Node 22.

### Files (all under `/Users/ranjit/dev/git/cafe-apps/`)
- **Main code** in `apps/server/src/`:
  - `server.ts`: HTTP, the `/ws` hub, validation, roles, broadcast, dev tools, shutdown.
  - `service.ts`: the in-memory copy kept in step with SQLite, and all the request handlers.
  - `scheduler.ts`, `store.ts`, `push.ts`, `payment.ts`, `clock.ts`, `logger.ts`, `menu-seed.ts`, `scripts/vapid.ts`.
  - `index.ts` and `config.ts`: changed. A relative `DATABASE_PATH` is now read from the repo root.
- **Tests** in `apps/server/src/`: `sync`, `protocol`, `scheduler`, `persistence`, `dev-tools`, `push` and `menu-seed` (`*.test.ts`), plus `test/harness.ts`.
- **Other server files:**
  - `apps/server/seed/menu.json`
  - `apps/server/tsup.config.ts`
  - `apps/server/package.json`: `vapid` now prints `.env` lines, `start` runs `dist`, and there's a new `start:src`.
- **Orders package:** `packages/orders/src/protocol.ts` and `protocol.test.ts`.
- **Docs:** `docs/build/order-ahead.md` (new §9; §4, §6, §7 and §8 updated) and `README.md`.

### Commands
`pnpm dev` (repo root) starts both apps and the server on `ws://localhost:8787/ws`. The other commands:
- `pnpm --filter @kirks/server dev` runs the server alone.
- `pnpm --filter @kirks/server test` runs its tests.
- `pnpm --filter @kirks/server vapid` prints the push keys as `.env` lines.
- `pnpm build && pnpm --filter @kirks/server start` runs the built server.

### How each "Done means" criterion is met
- **Root checks pass:** yes, counts above.
- **Every §4 and §5 contract row is covered:**
  - B1 to B9, C1 to C7 (including C2a), S1 to S10, and every §5.1 to §5.9 server-side case has a phone-plus-tablet test.
  - After each action the test checks that the phone's copy equals the tablet's copy and the server's record, at the same version.
  - The row-by-row map is in build notes §9.10. It also lists the client-only rows and why the server can't test them: offline wording, "Time's up" while offline, and "server unreachable".
- **Orders survive a restart:** tested. That covers orders, the menu, "Got it" state, guest access, order numbering, repeated `requestId`s and checkout keys. The scheduler also catches up after a restart: the closing sweep and "ready confirmed" both run.
- **Push:** off without the keys (no public key, nothing sent). With keys it sends exactly the deck wording, for the push-worthy events only, tested with web-push mocked.
- **Dev messages refused unless `DEV_TOOLS=1`:** every dev action gets `error not_allowed` and changes nothing. A clock offset saved by an earlier dev session is ignored.
- **Build notes are enough for step 3:** §9.3 covers connecting step by step, with a table of each request, its reply and what's broadcast, plus events, close codes and the ordering pause. §9.7 covers dev tools and §9.8 the push setup, including iPhone.
- **Committed, not pushed:** yes.

### Design-system version, tokens and components
None: the server has no UI. The menu seed follows `docs/ui/order-ahead-phone/` p1 and p2.

### Changes to `@kirks/orders` (both additive; protocol stays v1; behaviour unchanged)
1. The dev message gains `drop_connections {target: self/customers/baristas/all, refuseReconnectMs?}` and `restore_connections`. You asked for server-side drop and refuse, and step 1's protocol only allowed client-side.
2. `error` gains an optional `requestId`, so a client can settle a request the server refused.

### Gaps and open questions (build notes §9.11)
1. **Options for three menu items:** the designs list the iced macchiato (from £4.60), hot chocolate (from £3.20) and the toastie (£5.50) without showing their options. **Owner: UX / Chief of Staff** (menu content). The seed uses placeholder data: Size + Extras for the macchiato, Size + Milk for the hot chocolate, no options for the toastie. **Recommendation:** have the owner confirm.
2. **Push title and tap target:** the copy deck gives push bodies only. The service worker also needs a title and somewhere to go when the notification is tapped. **Owner: UX.** The payload carries `key`, `body`, `orderId`, `orderNumber` and `tag`. **Recommendation:** decide before step 3 writes `sw.js`.
3. **Ordering pause at server start:** the 2-minute pause also counts from server start, so ordering pauses if no tablet ever connects. **Owner: UX** to confirm. It's a one-line change if they disagree.
4. **iPhone push:** it needs HTTPS and the site added to the home screen, and the local setup is plain HTTP. **Owner: Chief of Staff.** It's documented, and I added no HTTPS tooling because that would be a new dependency.
5. **Step 1 build bug, fixed:** the bundled server crashed on start because the bundler turned `node:sqlite` into `sqlite`. Fixed in `tsup.config.ts`.

UX's new contract note (2026-12-05) confirms step 1's gap 5: the closing sweep clears changes still waiting for "Got it". The S4 test now checks this, and gap 5 is marked resolved.

### Assumptions and stubs
- **Payment** is the stub: it's synchronous, charges at most once per checkout key, and refunds instantly. A refund and its confirmation therefore arrive as one update, so "Refund in progress" never shows.
- **No new dependencies** were added.
- **No secrets** are in the repo.
- **Memory:** every order is loaded into memory at start, which is fine for one cafe.

### For the step 3 app agents and QA
- **Follow §9.3:**
  - Keep `clientId` stable per browser.
  - Use `version`, not `seq`, to decide which update is newer.
  - After checkout, take the order from `checkout_result`; there's no separate update for the creation.
  - The tablet's snapshot can say "paused" with a resume message right after it.
  - Treat close codes 4000 and 4001 as normal drops.
- **QA:** check iPhone push only from a home-screen install over HTTPS. The `?dev` panel can now drop and refuse connections from the server, which reaches offline, "Reconnecting…" and the ordering pause.
