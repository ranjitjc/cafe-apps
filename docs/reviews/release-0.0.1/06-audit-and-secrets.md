# 06 - Dependency audit and secret scan (release 0.0.1)

Date: 2026-12-23. Branch: claude/release-0.0.1. Node v22.23.5, pnpm 12.26.0.
No package, lockfile or source file was changed. The passcode value is not recorded anywhere in this file.

## 1. pnpm audit

| Command | Result |
| --- | --- |
| `pnpm audit` (all dependencies, all severities) | No known vulnerabilities found |
| `pnpm audit --prod` | No known vulnerabilities found |

Counts per severity: critical 0, high 0, moderate 0, low 0, info 0 (both runs). The registry was reachable (the command returned a clean verdict, not a network error). Nothing to classify as production or dev only.

## 2. Secret scan for BARISTA_PASSCODE

Method: the value was read from `.env` into a shell variable only (never echoed or written). It was searched with fixed-string matching in tracked files, untracked-but-not-ignored files, and all of history (`git log --all -S`, and `git grep -l -F` over every commit from `git rev-list --all`).

Hygiene checks:

- `git ls-files .env`: empty, so `.env` is untracked.
- `.gitignore` line 12 is `.env*`, so `.env` is ignored. `git log --all -- .env` shows no commit ever contained a `.env` file.
- `.env.example` is placeholder only: the `BARISTA_PASSCODE=` line has an empty value, and the comments say "Placeholder only, never a real passcode in this file". It does not hold the real value.
- The value in `.env` is 7 digits, which is inside the allowed 6 to 8 digit range.

Matches (the value is a 7-digit run, so it also matches inside longer digit strings):

| Location | Looks like the passcode? |
| --- | --- |
| `apps/phone/src/screens/pay.test.tsx`, `apps/phone/src/sync/SyncClient.test.ts`, `apps/phone/src/test/harness.tsx` | No. Inside fake device tokens such as `tok-***890abcdef` (a run of ascending digits then hex letters). |
| `apps/server/src/passcode.test.ts`, `apps/tablet/src/passcode.test.tsx`, `packages/orders/src/protocol.test.ts` | No. Inside test inputs of 6 to 10 digits (valid and invalid entries, for example `***89`). They are test fixtures, not configuration. |
| `tests/qa/order-ahead-tablet/passcode.spec.ts`, `tests/qa/order-ahead-tablet/passcode-server.ts` | No. Same kind of test inputs (`***89`, `***890`). |
| `docs/qa/order-ahead-tablet/runs/*/artifacts/*/error-context.md` and `results.json` (several run folders) | No. Echoes of those same test inputs in failure output. |
| `e2e/runs/*/report/index.html`, `e2e/runs/2026-12-14_0656_56a7102/report/trace/**` (tracked) and `e2e/runs/2026-12-23_0711_8824a48/report/index.html` (untracked, not ignored) | No. Minified Playwright report bundles; the digits are inside a character table (`+,-./0***89:;<=`). |

Matches in non-test application code, config or JSON files: none. No match in any `.env*` file other than the ignored `.env`.

History: `git log --all -S` lists 21 commits where the digit run was added or removed. All are the test, QA-run or report commits above, none touches `.env` or runtime code. Hashes: f7d311a, b758169, 2f50c5f, 73a88e9, 6d25a6b, ad24f86, 438f764, 96c7034, 4c06d20, 43af27b, b39277a, c3bff8b, f466a57, 1468c5a, dda7dd4, f848406, 468c018, 06e7bbb, e6699d6, ba058d9, fbfc1f6. The tracked paths at the tip (8824a48) are those listed in the table.

Verdict: no leak of the passcode as a configured secret. No match is a passcode setting; every one is a digit run inside fixture or report data.

Caveat for the owner (not a release blocker): because the value occurs inside these ascending-digit fixtures, the passcode currently in `.env` is a low-entropy, easily guessed value. It is fine for local development, but it must be replaced with a non-sequential 6 to 8 digit passcode before real cafe use. The server also should not ship with a default.

## 3. Fix applied

`docs/reviews/release-0.0.1/03-node22-checks.md`, the `pnpm lint` row: "0 problems" corrected to "0 errors, 19 warnings".
