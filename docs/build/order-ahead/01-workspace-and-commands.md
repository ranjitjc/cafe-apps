> Part of [Build notes: order-ahead](../order-ahead.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

## 1. Workspace and commands

```
package.json            root scripts; packageManager pnpm@12.26.0; engines node 22
pnpm-workspace.yaml     packages/*, apps/*; allowBuilds: esbuild
tsconfig.base.json      strict, Bundler resolution, .ts imports allowed, noEmit
eslint.config.js        typescript-eslint, react-hooks, jsx-a11y (DS and apps)
.prettierrc.json        .prettierignore keeps docs/, .claude/, tests/qa/ and generated tokens untouched
.env.example            one root .env for the server and both apps (placeholders only)
packages/orders         @levelbrew/orders
packages/design-system  @levelbrew/design-system (version 0.6.10, the version of the system it implements; the docs may be ahead for wording-only changes)
apps/phone              @levelbrew/phone  (Vite, port 5173)
apps/tablet             @levelbrew/tablet (Vite, port 5174; <html data-device="tablet">)
apps/server             @levelbrew/server (tsx in dev, tsup bundle for build)
```

Packages are consumed as TypeScript source (`exports` point at `src/*.ts`); Vite, Vitest and tsx compile them, and tsup bundles `@levelbrew/orders` into the server build. No package needs a build step before another can use it.

| Command (repo root) | What it does |
| --- | --- |
| `pnpm install` | Installs everything. Step 3 agents must not need to add dependencies. |
| `pnpm dev` | `dev` in every app in parallel (phone 5173, tablet 5174, server). |
| `pnpm dev:lan` | Server and both apps for the local network in one command (`scripts/dev-lan.ts`): finds the LAN IPv4 (`en0` first; `LAN_IP=` overrides), runs the server with `HOST=0.0.0.0` and `ALLOWED_ORIGINS` (the two app origins merged with any already set), apps with `vite --host`, prints the URLs. Refuses without `BARISTA_PASSCODE` or a LAN address; never edits `.env`. `--dry-run` prints the plan. Pure parts tested in `scripts/lan.test.ts` (`pnpm test:scripts`, part of `pnpm test`). |
| `pnpm --filter @levelbrew/phone dev:lan` | One app on the local network (`vite --host`); the manual route: server `HOST=0.0.0.0`, `BARISTA_PASSCODE` and `ALLOWED_ORIGINS` in `.env`. |
| `pnpm test` | All unit tests, one package at a time. Includes the token drift check and the Tailwind token checks. |
| `pnpm typecheck` | `tsc` in every package. |
| `pnpm lint` | `eslint . && prettier --check .` |
| `pnpm build` | `tsc` + `vite build` for the apps; `tsup` for the server; `tsc` for the packages. |
| `pnpm test:e2e:install` / `pnpm test:e2e` | Download Chromium once / run the end-to-end test (§12). Not part of `pnpm test`. |
| `pnpm tokens` / `pnpm tokens:check` | Regenerate / verify `packages/design-system/src/tokens/` from `docs/design-system/tokens.css`. |
| `pnpm --filter @levelbrew/server vapid` | Print a new VAPID key pair as `.env` lines (never commit them). |
| `pnpm --filter @levelbrew/server start` | Run the built server (`node dist/index.js`, after `pnpm build`); `start:src` runs the source with tsx, no watch. |

Installed for later steps: `react-router` (apps), `ws`, `web-push`, `zod` (server), `@playwright/test` (root; browsers are not downloaded yet: step 4 runs `pnpm exec playwright install chromium`), `tsx`, `tsup`. No service-worker tooling: web push needs only the browser's Push API and a plain `apps/phone/public/sw.js` (step 3).

**SQLite driver: `node:sqlite`** (Node's built-in `DatabaseSync`, unflagged since Node 22.13). Why: no native module to compile or download and no install script to allow-list (pnpm 12 blocks build scripts by default), nothing tied to the Node ABI, and a synchronous API like `better-sqlite3`'s, which suits a single small server. Trade-off: it is still marked experimental in Node 22 and prints one `ExperimentalWarning` at start; the API surface we need (`prepare`, `run`, `get`, `all`, `exec`, manual `BEGIN`/`COMMIT`) is stable in practice. Keep storage behind a small repository module so swapping to `better-sqlite3` later is a one-file change. A test in `apps/server` proves the driver works on the pinned Node.

**Troubleshooting: the tablet or phone is blank on a real device over the LAN (`pnpm dev:lan`).** Plain `http://<LAN IP>:5174` is not a secure context, so `crypto.randomUUID`, service workers, notifications and wake lock are missing or limited there. Symptom: a completely blank page (empty `#root`) on an iPad or phone, while `localhost` on the computer works. Cause (found 2026-12-10): the tablet called `crypto.randomUUID()` directly and threw `crypto.randomUUID is not a function` at start. Fix: use `newId()` from `apps/tablet/src/config.ts` (the phone has the same helper in `lib/storage.ts`); never call `crypto.randomUUID` in an app. Easiest: `pnpm dev:lan` (README "Running the apps"). Manual setup for a LAN run: `.env` `HOST=0.0.0.0`, `BARISTA_PASSCODE` and `ALLOWED_ORIGINS=http://<LAN IP>:5173,http://<LAN IP>:5174`, restart the server, then `pnpm --filter @levelbrew/tablet dev:lan` and `pnpm --filter @levelbrew/phone dev:lan`. If the page shows but says offline, the cause is the server (loopback `HOST`, or the origin missing from `ALLOWED_ORIGINS`), not the app. Web push needs https and will not work over plain LAN http. Tablet passcode step: only a lost connection or no reply shows "The tablet is offline" (T0-13); an error from the server or an unexpected exception in the app shows T0-14. The reason is written to the browser console as `[passcode] the check did not reach a verdict (...)` (never the passcode), for example in Web Inspector on an iPad.

---
