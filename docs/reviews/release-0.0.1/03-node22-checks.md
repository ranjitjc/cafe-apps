# 03. Node 22 checks for release 0.0.1

- Date: 2026-12-23
- Branch: claude/release-0.0.1, HEAD 8824a48 (plus the uncommitted release changes)
- Node: v22.23.5 (via `PATH=$HOME/.nvm/versions/node/v22.23.5/bin:$PATH`), pnpm 12.26.0
- Result: every command passed on the first run. No failures, so no reruns were needed.

| Command | Result | Counts | Duration |
| --- | --- | --- | --- |
| `pnpm install --frozen-lockfile` | pass | lockfile up to date, nothing changed | <1 s |
| `pnpm typecheck` | pass | 0 errors | 4 s |
| `pnpm lint` (eslint + prettier --check) | pass | 0 errors, 19 warnings | 6 s |
| `pnpm tokens:check` (tokens, fonts, phone icons) | pass | no drift | 2 s |
| `pnpm build` | pass | all packages built (Vite chunk-size/code-split warnings only) | 4 s |
| `pnpm test` (pnpm -r, then scripts) | pass | see below | 19 s |
| `pnpm test:scripts` | pass | 40 tests, 40 pass, 0 fail | 3 s |
| `pnpm test:e2e` | pass | 19 passed, 0 failed (baseline 19/19) | 35 s |
| `pnpm test:e2e:passcode` | pass | 7 passed, 0 failed | 10 s |

## `pnpm test` per package (vitest, in run order, 5 of 6 workspace projects)

| Run | Test files | Tests |
| --- | --- | --- |
| 1 (packages/orders) | 9 | 591 passed (matches baseline 591) |
| 2 | 9 | 132 passed |
| 3 | 17 | 248 passed |
| 4 | 9 | 192 passed |
| 5 | 9 | 174 passed |
| scripts (`tsx --test`) | n/a | 40 passed |

Runs 2 to 5 are server, design-system, phone and tablet in some order. The log lines do not name the package, so I did not map each count to a package. Total vitest tests: 1337.

## Failures

None.

## Side effects of the run (left in place, not committed)

- New e2e run folder: `e2e/runs/2026-12-23_0711_8824a48/` (untracked; summary.md says passed).
- `e2e/runs/README.md` was modified by `pnpm test:e2e` (it appends the run to its index).
- `pnpm test:e2e:passcode` produced no new tracked or untracked files.

## Notes

- `docs/adr/0006-static-apps-on-github-pages.md` and `docs/adr/README.md` show as modified (ADR 0006 status Proposed to Accepted, plus a deep-link sentence). These were not in the starting git status and were not edited by this run. Another process changed them while this ran.
- No code, config, lockfile, `.env` or `tests/qa/docs/` was touched. The BARISTA_PASSCODE value was not read or printed. Nothing was committed, tagged or pushed.
