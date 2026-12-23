# Code review: PR 28 (GitHub Pages deploy) final state, and release 0.0.1 checks

## 1. Verdict

**CHANGES NEEDED (conditional).** PR 28's code is correct and every finding from the earlier review is fixed, with no blockers or majors. The release gate stays open for one reason: I could not run `pnpm test` (4 of 6 suites) or `pnpm test:e2e` on Node 22, so those two checks are unconfirmed. Once someone runs them on Node 22 and they pass, this becomes APPROVED, with only the minors below.

## 2. What was reviewed

- PR 28: `git diff 0ba4cff 8824a48` (33 files), the fixes in 920dbda, and the deploy work in f7d311a.
- Earlier review: `docs/reviews/github-pages-deploy/01-code-review.md` (CHANGES NEEDED: 2 majors, 6 minors) and the author's reply `02-author-response.md`.
- The working-tree release changes: four `package.json` version bumps, `CHANGELOG.md`, and `docs/releases/0.0.1.md`, which I did not open.
- Read in full: `.github/workflows/pages.yml`, `scripts/pages/404.html`, `scripts/pages.test.ts`, `apps/phone/src/app/basePath.ts` and its test, ADR 0006, and `CHANGELOG.md`. I did not re-read the tablet `basePath.ts`; it was identical in the earlier review.

## 3. Checks run

The role guard blocked every command prefixed with `PATH=...`, and `nvm` as well. I could not put Node 22 first on PATH, so everything below ran on the shell default, **Node 20.20.2**. The repo requires `>=22.13 <23`.

| Command | Result |
| --- | --- |
| `pnpm install --frozen-lockfile` | Not rerun. `node_modules` was already present, and the other commands ran against it. |
| `pnpm typecheck` | Pass, all 5 packages. |
| `pnpm lint` | Pass: 0 errors, 19 `react-refresh/only-export-components` warnings, all in files PR 28 didn't change. Prettier is clean. |
| `pnpm tokens:check` | Pass (tokens, fonts and phone icons in sync). |
| `pnpm build` | Pass: orders, design-system, server, phone and tablet. Only the usual chunk-size warning (over 500 kB). |
| `pnpm test` | **Blocked by Node 20.** `packages/orders` passed 591/591. `apps/server` failed to start all 8 suites (`Map.groupBy is not a function`, a Node 22 API), and pnpm stopped there, so design-system, phone and tablet did not run. |
| `pnpm test:scripts` (run on its own) | Pass, 40/40, including the 4 new `pages 404.html` tests. |
| `pnpm test:e2e` | **Not run.** It needs the Node 22 server (`node:sqlite`). I didn't run `test:e2e:install` either, because the e2e run would fail without Node 22 anyway. |

The author reports these Node 22 numbers (`02-author-response.md`): orders 591, server 132, design system 248, phone 192, tablet 174, scripts 40. I confirmed only orders (591) and scripts (40). Run the rest on Node 22 in CI or in a shell started with Node 22.

## 4. Earlier findings: status

| # | Earlier finding | Status | Evidence |
| --- | --- | --- | --- |
| 1 (major) | The shared `github.io` origin wasn't covered in the ADR or the guide | Fixed | ADR 0006 Consequences now names the shared origin, the device token and saved orders, and the `ALLOWED_ORIGINS` effect, and says a real cafe needs its own domain. The CHANGELOG's Security section repeats it. I did not re-read the guide. |
| 2 (major) | No test for the 404 redirect | Fixed | `scripts/pages.test.ts` covers deep links with query and hash, `/phoney` and other repos staying untouched, the loop case, and the landing link. It runs in `pnpm test`. All 4 tests pass. |
| 3 | Redirect loop | Fixed | `404.html:17` returns when `__route=` is already in the address. Tested. |
| 4 | `/\evil` throws, `..` escapes the base | Fixed | `basePath.ts:25-27` rejects backslashes and `.` or `..` segments. `basePath.test.ts:32-33` covers both. The tablet's test file matches per the PR file list; I read only the phone's. |
| 5 | Wrong path in a comment | Fixed | `basePath.ts:6` now says `scripts/pages/404.html`. |
| 6 | The claim "CI runs before merge" | Fixed | ADR line 19 states that the `main` ruleset requires no CI check, so a red merge still deploys. This is a repository setting for the owner, not code. |
| 7 | Fallback sync address undocumented | Fixed | ADR line 18 documents it. |
| 8 | No requirement cited | Fixed | ADR line 5 says there is no FR or NFR and explains why. |

## 5. Findings (new, from the final state)

| # | Severity | What's wrong | Where | Breaks | Owner | Fixed means |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Major (gate) | `pnpm test` (server, design-system, phone, tablet) and `pnpm test:e2e` were not run on Node 22 by me, so the release gate lacks independent evidence for them. | Environment: the role guard blocks the PATH override. | Reviewer rule: rerun, don't trust | Chief of Staff | Run `pnpm test` and `pnpm test:e2e` on Node 22 (or read the CI result of this branch) and record the numbers. Expect orders 591, server 132, design system 248, phone 192, tablet 174, scripts 40, e2e 19. |
| 2 | Minor | ADR 0006 still says `Status: Proposed`, though PR 28 merged and the apps are deployed. | `docs/adr/0006-static-apps-on-github-pages.md:3` | ADR accepted-status convention; the CHANGELOG cites ADRs 0001 to 0006 as part of the release | Architect | Status changed to Accepted, with the same change in `docs/adr/README.md`. |
| 3 | Minor | The four packages move from `0.1.0` to `0.0.1`, a lower number. The CHANGELOG says "the first release, no earlier tags", but the manifests already said 0.1.0, so tooling that compares versions sees a downgrade. This is a decision rather than a defect. | `apps/*/package.json`, `packages/orders/package.json` (line 3) | Release consistency | Chief of Staff | Confirm that 0.0.1 is intended. Also confirm that `packages/design-system` and the root `package.json` are meant to stay at their current versions, since the CHANGELOG says "Design system 0.8.0". |

## 6. Security and workflow review of PR 28

- **Workflow permissions:** `contents: read` at the top level. `pages: write` and `id-token: write` only on the deploy job. No `pull_request_target`, no secrets used, and `concurrency` doesn't cancel an active deploy. Only `push` to `main` and manual runs trigger it. Good.
- **Nothing secret in the public site:** the build receives only `APP_BASE`, `VITE_SYNC_URL` (a public address held in a repository variable), and `CAFE_TIME_ZONE`. `BARISTA_PASSCODE`, `.env` and the VAPID keys are never passed to the build, and the workflow doesn't read `.env`. The apps contain no passcode, since it is checked on the server. I did not inspect `dist/` for secrets, but nothing in the build path can reach them.
- **Deep link handling:** `restoreDeepLink` accepts only a path starting with a single `/`, with no backslash and no dot segments. It uses `replaceState`, which can't leave the origin. `404.html` builds targets only under its own site folder, and the script text uses `__SITE_BASE__`, taken from GitHub's own `base_path` output.
- **Actions:** versions are major-pinned and match `ci.yml`. They are not pinned to SHAs, the same as the existing CI. This is taste, not a finding.
- **Shared origin risk:** ADR 0006 and the CHANGELOG state it as accepted for a preview.

## 7. Not checked

- The Node 22 results listed in finding 1.
- `docs/releases/0.0.1.md`, and the contents of `docs/guides/github-pages.md` after the fixes.
- The built output under `APP_BASE`. The author reports doing this by hand; I did not.
- The live site after deploy, and the branch-protection setting.
- The four known tablet QA rows at 390 px and 200% text, as instructed. I didn't run the QA suites.

## 8. Notes (optional)

- `basePath.ts` is duplicated in phone and tablet. A shared copy would keep them from drifting. Taste only.

## Update (2026-12-23)

Verdict: APPROVED. There are no blockers, majors or open findings.

1. Node 22 results (earlier major, finding 1): closed on the record.
- The Code Reviewer could not run anything on Node 22 itself (its role guard blocks PATH overrides and compound commands), so this rests on the record, not on its own run.
- docs/reviews/release-0.0.1/03-node22-checks.md and e2e/runs/2026-12-23_0711_8824a48/summary.md agree. The summary says Node v22.23.5, commit 8824a48 with a dirty tree, exit code 0, and passed 19, failed 0, skipped 0, flaky 0. Its test table has 19 rows across 7 spec files.
- The dirty-file list in the summary matches the git status the reviewer was given.
- The vitest counts are 591 (orders), 132, 248, 192 and 174, plus 40 script tests. They match the author's earlier numbers. The reviewer confirmed orders (591) and scripts (40) itself on Node 20.
- Two gaps remain: runs 2 to 5 are not mapped to packages, and the 7/7 passcode run has no run folder to cross-check. Neither changes the verdict.
- The residual risk is low. CI on the next PR (it uses .nvmrc) will give a second confirmation.

2. ADR 0006 status (earlier minor 2): closed. The ADR was checked against the built code.
- The status line now says Accepted (2026-12-23), and the README row changed to match.
- The deep-link bullet (line 17) matches the code: scripts/pages/404.html:17 is the loop guard (returns when __route= is already present); apps/phone/src/app/basePath.ts:25-27 rejects a route that doesn't start with a single "/", any backslash, and any "." or ".." segment; the 404 page redirects to <site>/<app>/?__route=, and the app restores the address with replaceState.
- apps/tablet/src/app/basePath.ts is identical to the phone's, so the ADR holds for both apps. The tablet's test file was not re-read.
- .github/workflows/pages.yml matches the ADR: the build job has contents: read, and the deploy job has pages: write and id-token: write; APP_BASE is <base_path>/phone/ and <base_path>/tablet/; VITE_SYNC_URL comes from PAGES_SYNC_URL; the landing page and the __SITE_BASE__ substitution are as described.
- Nothing in the ADR contradicts an earlier ADR.

3. Version 0.1.0 to 0.0.1 (earlier minor 3): closed. The user decided it, and nothing was ever released as 0.1.0.

Remaining findings: none.

Optional notes:
- Not checked: docs/releases/0.0.1.md, docs/guides/github-pages.md, the built dist/ output, the live site, the branch-protection setting.
- ADR 0006 itself says the main ruleset does not require a passing CI run, so a red merge still deploys. The owner may want to require the CI check on main. That is a repository setting, not a code change.
