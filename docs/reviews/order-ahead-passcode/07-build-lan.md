# 07 Build: easier local-network (LAN) running

Branch `claude/order-ahead-lan-dev` (from `claude/order-ahead-passcode`). Not pushed.

## What changed
- `pnpm dev:lan` (`scripts/dev-lan.ts`, pure helpers in `scripts/lan.ts`): finds the LAN IPv4 (`en0`, else the first other non-internal, non-link-local IPv4; `LAN_IP=` overrides), runs the server with `HOST=0.0.0.0` and `ALLOWED_ORIGINS` = the two app origins merged with any already in the environment or `.env`, runs both apps with `vite --host`, prints a banner with the URLs. Exits with a plain message before starting anything if `BARISTA_PASSCODE` is empty (an empty value in the environment beats `.env`, as in the server) or no usable address is found. Reads `.env` only to check the passcode and `ALLOWED_ORIGINS`/`PORT`; never edits it, never prints the passcode. Ctrl+C stops all three (each in its own process group). If one exits, the rest are stopped.
- Flags: `--dry-run` (plan only), `--phone-port`, `--tablet-port`, `--server-port` (alternate ports; sets `VITE_SYNC_URL` for the apps), `--bypass-lock` (tests only, for a second Vite server). `pnpm dev` unchanged.
- Tests: `scripts/lan.test.ts` (9 tests, `node:test` via `tsx`), run by `pnpm test` through a new `test:scripts` script.
- `.env.example`: commented `HOST=0.0.0.0`, `ALLOWED_ORIGINS=http://192.168.x.x:...`, passcode and `dev:lan` notes, `VITE_SYNC_URL` note. `DEV_TOOLS=0` kept.
- README "Running the apps": new sections "On this machine", "From a phone or iPad on the same Wi-Fi" (with the manual three-command route), "If it doesn't load" (table), "Security on a network". Scripts list and `docs/build/order-ahead.md` §1 updated.
- Server (one line): the refused-origin log now reads `refused a WebSocket from origin X (to allow this page, add its full address to ALLOWED_ORIGINS and restart the server)`. The old wording did not say what to do. No test depended on it.

## Verified
- `pnpm test` green (591, 132, 229, 184, 171 plus 9 script tests), `pnpm typecheck` clean, `pnpm lint` 0 errors (19 existing warnings), `pnpm build`, `pnpm tokens:check` ok. `scripts/*.ts` also pass a strict `tsc` check (not in `pnpm typecheck`; no tsconfig for scripts).
- Dry run shows the plan. Empty `BARISTA_PASSCODE` and bad `LAN_IP` both exit 1 with the plain message.
- Trial run on this Mac with alternate ports 5283/5284/8887, temp database, `--bypass-lock`: apps answered 200 at `http://192.168.68.56:<port>/`, `/health` returned ok, a WebSocket upgrade from the LAN origin returned 101, server log listed the merged origins. Ctrl+C stopped all three. Without `--bypass-lock` the script correctly reported the user's running Vite lock and stopped the rest.
- The user's processes (5173, 5174, 8787) were untouched and still listening. `.env` not edited.

## Not verified
- No second physical device (phone or iPad) was used. Firewall prompts, client isolation and VPN rows in the troubleshooting table come from known behavior, not from a test here.
- Only macOS tried; the other-interface fallback is unit-tested only.
- `pnpm dev:lan` with the default ports could not be run (the user's dev servers hold them).

## Notes
- A `.env` with `ALLOWED_ORIGINS` already listing the same origins is fine; duplicates are removed.
- The Vite lock means `pnpm dev` and `pnpm dev:lan` cannot run together (documented).
