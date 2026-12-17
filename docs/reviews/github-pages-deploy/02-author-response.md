# GitHub Pages deploy: response to the code review

Response to [01-code-review.md](01-code-review.md) (CHANGES NEEDED, 0 blockers, 2 majors, 6 minors).

| # | Finding | What was done |
| --- | --- | --- |
| 1 | `ranjitjc.github.io` is one origin shared by all the account's Pages sites | ADR 0006 Consequences and `docs/guides/github-pages.md` now say so: the tablet's device token and the phone's saved orders are readable by those sites, and they pass an `ALLOWED_ORIGINS` check. Preview only; a real cafe gets its own domain. |
| 2 | No test for the 404 redirect | Added `scripts/pages.test.ts` (run by `pnpm test`): deep links in both apps, other paths left alone, no loop, the landing link. |
| 3 | Redirect loop if an app's `index.html` were missing | `404.html` stops when the address already carries `?__route=`; covered by the new test. |
| 4 | `?__route=/\evil.example` throws on base `/`; `/../..` escapes the base | `restoreDeepLink` now rejects a backslash and any `.` or `..` segment; both cases added to the unit tests in each app. |
| 5 | Wrong 404 path in a comment | Fixed in both apps (`scripts/pages/404.html`). |
| 6 | "CI before merge" holds only if CI is required | Checked: the `main` ruleset requires a pull request but no status check. ADR and guide now say a merge with red checks still deploys, and that requiring CI on `main` closes the gap (a repository setting for the owner). |
| 7 | Unset `PAGES_SYNC_URL` behaviour not described | ADR and guide now describe the fallback address, the retries and the offline state after a few seconds. |
| 8 | No requirement cited | ADR says no FR or NFR asks for hosting; this is a preview, and production hosting would need its own ADR and requirements. |

## Checks the reviewer couldn't run

Rerun by the author under Node 22 after these fixes: `pnpm typecheck`, `pnpm lint` and `pnpm test` pass (orders 591, server 132, design system 248, phone 192, tablet 174, scripts 40). Before the fixes, `pnpm tokens:check`, `pnpm build` and `pnpm test:e2e` (19 passed, run recorded in `e2e/runs/2026-12-17_1458_0ba4cff/`) passed, and a build with `APP_BASE=/cafe-apps/<app>/` produced `index.html`, CSS font URLs and the service worker address under `/cafe-apps/<app>/`. The assembled site, served with a 404 fallback like Pages, restored deep links and loaded the phone menu from a local server.
