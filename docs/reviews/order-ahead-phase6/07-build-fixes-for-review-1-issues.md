**Agent role:** build  
**Task:** fixes for review 1 issues (origin, push, config, notes)  
**Final status:** Final report saved  
**Date:** 2026-12-09

---

All issues from QA code review 1 are fixed except two things I left alone. Issue 8 needed no action, and the barista passcode is the user's open decision, so I only documented it. Everything is committed on `claude/order-ahead-phase6` and not pushed. Root checks pass and the e2e run is 19 of 19.

## Fixes
1. **WebSocket origin (major).**
   - `apps/server/src/server.ts` now refuses a browser upgrade with HTTP 403 unless the `Origin` is `http(s)://localhost` or `http(s)://127.0.0.1` on any port, or is in `ALLOWED_ORIGINS`. The comma-separated `ALLOWED_ORIGINS` is validated at start-up: full origins only, no wildcards, path or trailing slash. A request with no `Origin` is still allowed.
   - Four new server tests: localhost accepted, a listed LAN origin accepted, foreign origins refused with 403, no `Origin` accepted. The refused cases include `null` and `http://localhost.evil.example`.
   - Documented in `.env.example`, README, and notes §9.2 and new §9.3a. §9.3a says plainly that origin checks only constrain browsers.
   - The barista role is still chosen by the client. §9.3a records that limit and the option (a shared passcode in `.env` sent in `hello`). Nothing is built.
2. **Push endpoint (major).**
   - `isAllowedPushEndpoint` in `packages/orders/src/protocol.ts` requires `https:` and a public host name. It refuses IP addresses in any form, IPv6, `localhost`, single-label names, `.local`, `.internal` and `.localhost` hosts, and URLs with credentials.
   - An order keeps at most 5 push subscriptions (`MAX_PUSH_SUBSCRIPTIONS_PER_ORDER` in `store.ts`), and a sixth replaces the oldest.
   - Tests refuse `http://127.0.0.1/...`, a private-IP host and `localhost`, and accept `https://push.example.com/...`. The existing push tests' `push.example.invalid` endpoints still pass.
3. **`.env.example`.** It ships `DEV_TOOLS=0` with a comment on turning it on. README and the phone, tablet and main notes say `DEV_TOOLS=1` is needed for the panel. The root scripts set nothing themselves, and I didn't touch your `.env`.
4. **`?dev` panel.**
   - Both apps render it only with `?dev` and `snapshot.devTools === true`, or in a Vite dev build (`DevPanelGate` in each app). Otherwise nothing renders, not even the "off" note.
   - `devTools` was already in the snapshot, so there is no protocol change.
   - Tests cover both apps: 2 new in the phone, 3 new in the tablet.
5. **Config validation.**
   - Start-up now fails with a message naming the variable for an invalid time zone, a malformed `CAFE_OPENS` or `CAFE_CLOSES`, a close at or before open, an invalid `ALLOWED_ORIGINS`, and a `PORT` outside 1 to 65535.
   - The rule is `validateOrdersConfig` in `packages/orders/src/config.ts`, also run by `makeConfig`. Tests are in `apps/server/src/config.test.ts`.
6. **Notes.**
   - `docs/build/order-ahead.md` now uses US dollars and cents, `money(cents)` and the real seed prices, and "Canceled" where it described UI text.
   - The tablet notes have one OC-48 row, and M7 is recorded as closed (the preview reads "1 order to check").
   - I also fixed the dev-panel sentences in the phone and tablet notes, and one "cancelled" in the phone notes.
   - I left the data keys (`cancelled`, `basket.*`), the quoted historical text, and the 24-hour values in `.env` examples.
7. **`checkoutKey`.**
   - It must be 16 to 100 characters, on both `checkout` and `checkout_status`.
   - The phone sends a UUID. On plain http over the LAN, `crypto.randomUUID` doesn't exist, so I changed the fallback in `apps/phone/src/lib/storage.ts` to 32 hex characters from `getRandomValues`.
   - The server test harness now uses a UUID, and the one short key in `sync.test.ts` was lengthened. The e2e harness never used short keys.
9. **Tablet offline banner.** It is not reachable. The `offline` phase is only set after a snapshot, and that snapshot also sets the time. A failed first load is `first_load_offline`, which has its own text and never says "Last updated". Two tests pin this in `states.test.tsx`. The empty-time branch stays as a defensive fallback with a comment. No new copy is needed, so there is no question for UX.
8. **Not a defect.** The preview already reads "1 order to check". No action. The tablet note now says so.

## Results
- `pnpm typecheck` passes.
- `pnpm lint` has 0 errors and the 19 known warnings, and Prettier is clean.
- `pnpm test` passes 1117 tests: orders 558, server 98, design-system 192, phone 161, tablet 108. That is 16 more than the 1101 baseline.
- `pnpm build` passes, with the known bundle-size warning.
- `pnpm tokens:check` is in sync.
- `pnpm test:e2e` ran once, on the clean tree after the code commits: 19 passed in 37 s. The run is `e2e/runs/2026-12-08_2140_a9c5383/`, committed with the updated `e2e/runs/README.md`.

## Commits
- `06e7bbb` Server and protocol: origin check, push rules, key length, config validation.
- `47564cb` Apps: `?dev` gating, phone id fallback, offline banner tests.
- `a9c5383` Docs and config: `.env.example`, README, notes.
- The e2e run commit, last in the log.
- I used explicit paths each time. Only QA's own files are left untracked: `docs/qa/`, `tests/qa/order-ahead-phone/` and `tests/qa/order-ahead-tablet/`. I didn't touch `tests/` or `docs/qa/`.

## Notes for the Chief of Staff and QA
1. **Open decision for the user:** does the tablet need a passcode? Until it does, anyone who can reach the port with a program can act as the barista. My recommendation matches QA's: keep `HOST=127.0.0.1`, or use `0.0.0.0` only on a trusted network, and decide before real use.
2. **QA specs:** the dev panel is now hidden when the server has dev tools off, so QA's "dev panel is only there with ?dev" spec should expect that. If QA runs against `pnpm dev` (a Vite dev build) it will still see the panel with the "off" note.
3. **QA stack and origins:** the QA stack sends no `Origin`, so it is unaffected. A QA browser opening a LAN address instead of `localhost` would need `ALLOWED_ORIGINS`.
4. **Allow-list of push services:** none yet. Browsers use several hosts, so any public https name passes. `isAllowedPushEndpoint` is the one place to tighten it.
