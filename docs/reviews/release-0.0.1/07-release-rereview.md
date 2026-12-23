# 07 - Release re-review, 0.0.1

Date: 2026-12-23. Branch: claude/release-0.0.1 (release files uncommitted).

## Verdict: GO

All five failures from `05-release-review.md` are closed, and the two owner acceptances (tablet overflow, NOTICE holder "Ranjit J") are recorded in the notes. No blocking problem remains. Two non-blocking wording notes are below.

## The five earlier failures

| # | Was | Now | Evidence |
| --- | --- | --- | --- |
| 1 | PR 24 missing from CHANGELOG | Closed | `git log --merges` lists 29 merges: "Merge pull request #1" to "#28" (28) plus "Merge main into claude/agents-sonnet" (1). My earlier count was wrong; only PR 24 was missing. CHANGELOG now cites every PR 1 to 28 (PR 24 is in the grouped "Agent team, CI ..." line). |
| 2 | PR 28 row said code review CHANGES NEEDED | Closed | Row in `docs/releases/0.0.1.md` now says the re-review is APPROVED with no open findings, pointing to `02-code-review-pr28-and-checks.md` (update of 2026-12-23). |
| 3 | Rollback silent on data and tokens | Closed | Verified against code. `apps/server/src/store.ts`: one migration (v1), `SCHEMA_VERSION` = 1, a newer database makes the server refuse to start (matches the note), a `meta` table exists. `apps/server/src/passcode.ts`: the token is `v1.<nonce>.<mac>`, key = HMAC(secret kept in `meta`, passcode); the same passcode and database keep tokens valid after a restart, a changed passcode invalidates all tokens, and tokens never expire. Rollback steps 4 and 6 state exactly this and include a backup before going back. |
| 4 | Audit not run / secret scan | Closed | `06-audit-and-secrets.md`: `pnpm audit` and `--prod` report no known vulnerabilities; the passcode scan matches only digit runs in fixtures and reports. I confirmed `.gitignore` line 12 `.env*` with `!.env.example`, and that `.env` is not in the git status. The low-entropy caveat is correct and is an owner action, not a blocker. `03-node22-checks.md` lint wording is fixed. |
| 5 | (Release notes accuracy items) | Closed | The notes' known issues, "Not checked" list and CHANGELOG agree with the code I read. |

## The eight checks

1. Changes in the notes: pass (see failure 1 above; 28 PRs plus the one non-PR merge, which is not a user change).
2. Reviewed: pass. Code review APPROVED including PR 28 re-review; QA verdicts are listed; the one open QA item (issue 6, tablet overflow) is disclosed and owner-accepted.
3. Checks: pass on the Node 22 results in `03-node22-checks.md` (typecheck, lint 0 errors and 19 warnings, tokens, build, test 1337 + 40, e2e 19/19, passcode e2e 7/7). I did not re-run them in this re-gate; nothing has changed in source since (the diff is versions and docs only).
4. Versions: pass. Four `package.json` files bumped (phone, server, tablet, orders); the design system stays 0.8.0 and matches `docs/design-system/`; 0.0.1 is the first release.
5. No secrets: pass (06).
6. Data safe: pass. First release, no migration to edit; the backup step is in the checklist section 4 and rollback step 4.
7. Shipped and undone: pass. Environment variable names, smoke test and rollback with data and token behaviour are all present.
8. Notes true: pass. The tablet overflow is under Known issues with the four KNOWN FAILING checks.

## Owner-accepted items in the notes

- Tablet overflow at 390 px / 200% text: listed under Known issues in both `docs/releases/0.0.1.md` and `CHANGELOG.md`, accurately. Present.
- NOTICE holder "Ranjit J": not listed under Known issues. It appears only in the Reviews table as "holder name 'Ranjit J' awaiting the owner's confirmation".

## Non-blocking notes (Release may fix before committing, or leave)

1. `docs/releases/0.0.1.md`, Reviews table, License row: "awaiting the owner's confirmation" is now stale. Suggested wording: "holder name 'Ranjit J' confirmed by the owner on 2026-12-23".
2. Optionally add "Accepted by the owner for 0.0.1" to the tablet overflow known issue.
3. Owner action, not release content: replace the `.env` passcode with a non-sequential 6 to 8 digit number before real cafe use (06, section 2). The Fraunces year mismatch in NOTICE is already a listed known issue.

## Files for the release commit(s)

Commit these:

- `CHANGELOG.md`
- `docs/releases/0.0.1.md`
- `docs/reviews/release-0.0.1/` (01 to 07; `07` is this file)
- `apps/phone/package.json`
- `apps/server/package.json`
- `apps/tablet/package.json`
- `packages/orders/package.json`
- `docs/adr/0006-static-apps-on-github-pages.md`
- `docs/adr/README.md`
- `e2e/runs/README.md`
- `e2e/runs/2026-12-23_0711_8824a48/` (report/index.html, results.json, results.xml, summary.md)

Do NOT commit: `tests/qa/docs/`, `.env`. After committing, the owner tags `v0.0.1`.

Note: the e2e run report `index.html` is a minified Playwright bundle; the passcode scan treated it as a non-secret match.

## What I could not check

- I did not re-run the check commands; I relied on `03-node22-checks.md` and on the diff being versions and docs only.
- `pnpm audit` result is taken from `06`, not re-run (it needs the network).
- The role guard blocked some compound shell commands, so I read files rather than run `git ls-files`.
- Real iPad, screen readers, real web push and the other items under "Not checked" in the notes.
