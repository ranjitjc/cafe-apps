# Code review: deploy the phone and tablet apps to GitHub Pages (ADR 0006)

## 1. Verdict

**CHANGES NEEDED.** The base-path handling and the workflow are correct as far as I can check. Two majors block approval: ADR 0006 misses a real security consequence of hosting on the shared `ranjitjc.github.io` origin, and the new 404 redirect has no automated test.

**ADR 0006: CHANGES NEEDED.** See findings 1 and 6 to 8.

## 2. What was reviewed

- Branch `claude/project-thread-87f3cv`, one commit `f7d311a` on top of `origin/main` (`git diff origin/main...HEAD`, 30 files).
- Checked against: the brief, ADR 0002 to 0005, `CLAUDE.md`, the existing `ci.yml`, Vite's documented `base` behaviour, and GitHub Pages behaviour (one `404.html` per site, no SPA fallback).
- Files read in full: `.github/workflows/pages.yml`, `scripts/pages/404.html`, `scripts/pages/index.html`, `apps/{phone,tablet}/src/app/basePath.ts` and their tests, `apps/{phone,tablet}/src/main.tsx`, both `App.tsx` and `vite.config.ts` files, `apps/phone/public/sw.js`, `apps/phone/src/push/push.ts`, `apps/phone/src/config.ts`, `apps/tablet/src/config.ts`, `apps/tablet/src/passcode/tokens.ts`, `apps/phone/src/lib/storage.ts`, `apps/phone/src/sync/SyncClient.ts`, both `index.html` files, `packages/design-system/src/styles/fonts.css`, ADR 0006, `docs/guides/github-pages.md`, and the README, CLAUDE.md and testing-guide edits.
- Not reviewed: `e2e/runs/2026-12-17_1458_0ba4cff/*` (generated run output; I did not open `results.json`, as my rules require).

## 3. Checks run

My shell runs Node 20.20.2. The role guard blocked `nvm use`, so I couldn't switch to Node 22 from `.nvmrc`. It also blocked env-prefixed commands, so I couldn't build with `APP_BASE` set.

| Command | Result |
| --- | --- |
| `pnpm install --frozen-lockfile` | OK (lockfile unchanged; engine warning for Node 20) |
| `pnpm typecheck` | Pass, all 5 packages |
| `pnpm lint` | Pass: 0 errors, 19 `react-refresh/only-export-components` warnings, all in files this change doesn't touch except `apps/phone/src/App.tsx:35` (already there before). Prettier clean. |
| `pnpm tokens:check` | Pass (tokens, fonts, phone icons, manifest and head tags in sync) |
| `pnpm build` | Pass (default base `/`) |
| `pnpm test` | **Could not run under Node 20.** `packages/orders` passed 591/591. `apps/server` failed to start (`Map.groupBy is not a function`, a Node 22 API); `apps/phone` and `apps/tablet` workers failed to start (`undici ... reading 'bind'`). These are environment failures, not failures caused by this change. CI on the pull request (Node 22) is the evidence to wait for. |
| `pnpm test:e2e` | Not run (needs Node 22 for the server; same block) |
| `APP_BASE=/cafe-apps/phone/ pnpm --filter @levelbrew/phone build` | Blocked by the role guard |

The author reports a green run of all of these under Node 22 (e2e 19 passed). I haven't confirmed that myself. The pull request's CI run is the independent check.

## 4. Findings

| # | Severity | What's wrong | Where | Breaks | Owner | Fixed means |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Major | The ADR's security section and the guide don't say that `https://ranjitjc.github.io` is one origin shared by every Pages project site of that account. On Pages the tablet's barista device token (`kirks.tablet.deviceToken`, `apps/tablet/src/passcode/tokens.ts:13`, a token that never expires, ADR 0005) and the phone's guest order tokens (`kirks.phone.orders.v1`) sit in that origin's localStorage, where any other `ranjitjc.github.io/<repo>/` page can read them. The guide also tells the operator to add `https://ranjitjc.github.io` to `ALLOWED_ORIGINS`, which admits every one of those sites, so the ADR 0005 origin check no longer tells this app apart from the account's other sites. | `docs/adr/0006-static-apps-on-github-pages.md:31,37`; `docs/guides/github-pages.md:36` | ADR 0005 (origin check, token protection); "security and privacy covered" for an ADR | Architect | The ADR's Consequences and Security sections state the shared origin and what it exposes once a server is configured: device token, order tokens, origin allow-list. They either accept that for a preview (for example, no `BARISTA_PASSCODE`-protected production server behind Pages) or name the mitigation (a custom domain via `CNAME`, or a separate server for previews). The guide repeats the warning next to the `ALLOWED_ORIGINS` step. |
| 2 | Major | The deep-link redirect in `404.html` is new behaviour with no automated test: the folder match (`/cafe-apps/phone` versus `/cafe-apps/phonebook`), collapsing leading slashes, keeping the query and hash, the not-found fallback, and the `__SITE_BASE__` substitution. It was only tested by hand. The `basePath.test.ts` files cover the app side only. | `scripts/pages/404.html:13-29`; `.github/workflows/pages.yml:76` | `CLAUDE.md` / reviewer rule: changed behaviour has tests | Backend Build (`scripts/`) | A unit test (for example in `pnpm test:scripts`) loads the 404 script with a stub `location` and asserts the redirect target for `/cafe-apps/phone/order/abc?dev#x`, `/cafe-apps/phone`, `/cafe-apps/phonebook/x`, `/cafe-apps/phone//x` and `/other`, plus finding 3's loop case. Better still, move the logic into a small module that the test imports and the workflow inlines. |
| 3 | Minor | Redirect loop: if `<app>/index.html` is ever missing (a broken or partial artifact), `/cafe-apps/phone/` itself returns 404. The script then redirects to `/cafe-apps/phone/?__route=%2F`, which 404s again and re-wraps its own query: an endless redirect with a URL that grows each time. | `scripts/pages/404.html:19-23` | Robustness; nothing fails silently | Backend Build | The script does nothing when `location.search` already contains `__route=`, or when the path is exactly the app folder plus `/`. The test from finding 2 covers it. |
| 4 | Minor | With base `/` (every local run), `?__route=/\evil.example` makes `history.replaceState` throw `SecurityError`: `/\evil.example` resolves to `//evil.example`, another origin. This is not an open redirect, because `replaceState` never navigates, but the throw happens at module top level in `main.tsx` before `createRoot`, so the page stays blank. Also, `?__route=/../../x` under `/cafe-apps/phone` becomes `/x`, outside the router `basename`: React Router renders nothing and the phone's `*` → `/` route never runs. Both need a crafted link. | `apps/phone/src/app/basePath.ts:24-26`; `apps/tablet/src/app/basePath.ts:24-26` | Errors handled, not silent (reviewer checklist §2) | Frontend Build | Resolve the target with `new URL(base + route, location.origin)` and apply it only if it is same-origin and its pathname starts with the base. Otherwise ignore it, or `try/catch` the call. Add both cases to `basePath.test.ts`. |
| 5 | Minor | The doc comment points to `.github/pages/404.html`; the file is `scripts/pages/404.html`. | `apps/phone/src/app/basePath.ts:6`; `apps/tablet/src/app/basePath.ts:6` | Accuracy | Frontend Build | The comment names `scripts/pages/404.html`. |
| 6 | Minor | The ADR says the workflow needn't rerun checks because "`ci.yml` runs them on every pull request before it can merge". That holds only if branch protection requires the CI check, which this change doesn't set or verify. A push to `main` starts `pages.yml` and `ci.yml` side by side, so a red `main` still deploys. | `docs/adr/0006-static-apps-on-github-pages.md:19`; `.github/workflows/pages.yml:19-22` | ADR honesty about consequences | Architect (wording); Backend Build if gating is chosen | Either the ADR says that deploy depends on the required-status-check setting and names it in the guide's one-time setup, or `pages.yml` runs on `workflow_run` of CI succeeding on `main`. |
| 7 | Minor | "Unset, the apps open and show their own 'can't reach the cafe' states" leaves out that, with `PAGES_SYNC_URL` unset, both apps fall back to `wss://ranjitjc.github.io:8787/ws` (`apps/phone/src/config.ts:30`, `apps/tablet/src/config.ts:16`). They keep retrying a GitHub host on port 8787 with backoff, and the offline state shows only after the 8 s connect timeout. | `docs/adr/0006-static-apps-on-github-pages.md:18`; `docs/guides/github-pages.md:21` | ADR accuracy | Architect (ADR), Backend Build (guide) | The ADR and the guide state the fallback address and the roughly 8 s delay, or the workflow passes an explicit placeholder that fails fast and the docs say so. |
| 8 | Minor | The ADR's "Requirements: none new" doesn't cite the request it serves. | `docs/adr/0006-static-apps-on-github-pages.md:5` | ADR checklist: context names real requirements | Architect, Requirements if an ID is needed | Cite the owner's request (or a new requirement ID) for a public preview of the apps. |

## 5. Not checked

- **Built output under `APP_BASE`.** The role guard blocked the build. I'm relying on Vite's documented behaviour that public-file URLs in `index.html` (`/manifest.webmanifest`, `/favicon.*`, `/apple-touch-icon.png`, the font preloads) and in CSS `url('/fonts/...')` (`packages/design-system/src/styles/fonts.css:16,24`) get the base prefix at build time. A person should run `APP_BASE=/cafe-apps/phone/ pnpm --filter @levelbrew/phone build`, then `grep -rn '"/\(fonts\|favicon\|manifest\|apple\|assets\|icon\)' apps/phone/dist` and the same for the tablet. Every hit should start with `/cafe-apps/<app>/`.
- **`pnpm test` and `pnpm test:e2e` under Node 22.** Wait for the PR's CI run.
- **On the live site after the first deploy:** install the phone app to the Home Screen from `/cafe-apps/phone/` and confirm the manifest scope and start URL. Check that the service worker registers with scope `/cafe-apps/phone/`. Reload `/cafe-apps/tablet/` on a deep link. Open `/cafe-apps/nope` and confirm it shows "Page not found" and doesn't loop.
- **The copy quoted in the guide** ("We can't take orders right now", "Can't load orders"): I didn't compare it against the copy decks.
- **Branch protection on `main`** (finding 6): not visible from the repo.

## 6. Notes (optional, not findings)

- Workflow permissions are right: `contents: read` at the top level; `pages: write` and `id-token: write` only on the deploy job; `concurrency: pages` without cancelling. Action majors match `ci.yml` (`checkout@v5`, `setup-node@v5`, `pnpm/action-setup@v4`). Nothing is pinned to a commit SHA, which matches the existing CI.
- A `workflow_dispatch` from a non-`main` branch builds, then is stopped by the `github-pages` environment's default branch rule. That's fine, but `if: github.ref == 'refs/heads/main'` on the deploy job would make it explicit.
- The open-redirect concern is handled: `replaceState` can't leave the origin, and `404.html` only builds paths under its own site folder.
- Leaving `__SITE_BASE__` empty on a custom domain gives `APP_BASE=/phone/` and a `/` link in `404.html`. Correct.
- The manifest `id: "./"` resolves to the same `/` locally, so existing local installs keep their identity.
- `basePath.ts` is the same file in both apps. A shared copy (for example in `@levelbrew/design-system`) would keep them from drifting. Taste only.
- The commit includes an e2e run folder named after the *previous* commit (`0ba4cff`), not this change.
