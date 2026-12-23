# Release 0.0.1: release author report

Date: 2026-12-23. Branch `claude/release-0.0.1` (off `main` at 8824a48). Status: **prepared, with open items for the Chief of Staff and the Release Reviewer** (section 6).

## 1. Proposed version and why

**0.0.1.** There are no `v*` tags and no earlier changelog, so this is the first release and the user asked for 0.0.1. Package files were at 0.1.0 (apps, server, orders), so 0.0.1 is lower than what the files said. That is allowed because nothing was ever released at 0.1.0, but note it. No breaking change applies: there is no earlier released app or protocol to be incompatible with.

## 2. Changes covered

All 120 or so commits from the first commit to PR 28, grouped in `CHANGELOG.md` by user-visible effect: phone and tablet apps and server (phases 4 to 6, PRs 10 to 15), barista passcode (16), ideas docs (17), `pnpm dev:lan` and LAN fixes (18, 21), Apache-2.0 (19), work plan (20), LEVEL Brew rebrand and design system 0.8.0 (22), e2e run records (23), agent-team tooling (1 to 9, 11, 24 to 27), GitHub Pages deploy (28). The agent-team, CI, docs and dashboard work is grouped in one line, because users of the apps do not see it.

PR numbers come from merge commits in `git log`. `gh pr list` is blocked for this role, so I did not check titles on GitHub; PR 24 (agents on Sonnet, split docs) and PRs 1 to 11 are listed only as a range.

## 3. Files changed

- `/Users/ranjit/dev/git/cafe-apps/CHANGELOG.md` (new)
- `/Users/ranjit/dev/git/cafe-apps/docs/releases/0.0.1.md` (new: notes and deploy checklist)
- `/Users/ranjit/dev/git/cafe-apps/docs/reviews/release-0.0.1/01-release.md` (this report)
- `version` set to 0.0.1 in `apps/phone/package.json`, `apps/tablet/package.json`, `apps/server/package.json`, `packages/orders/package.json`.
- **Not changed:** root `/Users/ranjit/dev/git/cafe-apps/package.json` has no `version` field, and the role guard blocks me from editing it (it belongs to Backend Build). To make it consistent, add `"version": "0.0.1",` after `"name": "cafe-apps",`. `packages/design-system` stays 0.8.0 (it follows `docs/design-system/`). `tests/qa/package.json` has no version and is not mine.

## 4. Check results

My shell runs **Node 20.20.2**. The role guard blocks prefixing `PATH=...`, `nvm use` and `git -C`, so I could not switch to Node 22. Results on Node 20:

| Command | Result |
| --- | --- |
| `pnpm install --frozen-lockfile` | Pass (engine warning for Node 20) |
| `pnpm typecheck` | Pass, all 5 packages |
| `pnpm lint` | Pass: 0 errors, 19 `react-refresh/only-export-components` warnings, none new; Prettier clean, including the new files |
| `pnpm tokens:check` | Pass (tokens, fonts, phone icons) |
| `pnpm build` | Pass (server bundle, design system, both apps; chunk-size warning over 500 kB only) |
| `pnpm test` | **Not valid on Node 20.** `packages/orders` 591/591 passed; `apps/server` suites failed to start (`Map.groupBy is not a function`, a Node 22 API); the rest did not run |
| `pnpm test:e2e` | **Not run** (needs Node 22) |

The last Node 22 results on record, from the author response for PR 28 on the commits that are now in `main`: orders 591, server 132, design system 248, phone 192, tablet 174, scripts 40; tokens:check, build and e2e (19 passed, `e2e/runs/2026-12-17_1458_0ba4cff/`) passed. I did not confirm these. The release notes say so. **Someone must run `pnpm test` and `pnpm test:e2e` on Node 22 before the tag**; that is also a Release Reviewer check.

## 5. Not ready or not verified

1. **PR 28 (GitHub Pages deploy) has no passing code review.** The review (`docs/reviews/github-pages-deploy/01-code-review.md`) says CHANGES NEEDED (2 majors, 6 minors). The author response (`02-author-response.md`) says all were fixed, in `920dbda`, but no re-review is recorded. It is infrastructure, not something a customer or barista sees. I included it in the changelog, marked in the notes as "no re-review is recorded". Rule: only reviewed work is released. Decision needed (question 1).
2. PRs 25 to 27 (requirements, agent dashboard, SDLC gaps and guard hooks) and PRs 1 to 11 (agent team) have no code review in `docs/reviews/`. They change no app behavior and are grouped in one changelog line. Same decision as above.
3. QA verdicts: phases 4 to 6, passcode and rebrand are Pass with fixes, with the fixes done (see the notes). Passcode (PR 16): QA's closing report `docs/reviews/order-ahead-passcode/06-qa.md` was not re-read by me for the final verdict; I relied on the 2026-12-10 review and the commit list (fixes in `438f764`, `96c7034`, `c308c50`). The Chief of Staff's dashboard or the Release Reviewer should confirm that the re-check passed.
4. The `LICENSE` and `NOTICE` still say "Kirk's Cafe" in the NOTICE text per the license review (it quoted that) and "Ranjit J" as holder, which the owner has not confirmed. I did not open `NOTICE` after the rebrand; the README says "LEVEL Brew". Please check `NOTICE` before the tag.
5. `docs/design-system/README.md` and the e2e docs were not re-read; the design-system version 0.8.0 is taken from `packages/design-system/package.json`. Contract "revision 6" is taken from the UX rename commit message (`e73378c`), not read from the contract file.
6. I did not run the app or the deploy steps; the checklist's start commands come from `docs/build/order-ahead/09.01-run-it.md`. The server database schema and its migration code were not read: I wrote "first release, no migration" and the backup step from that. The reviewer should check it.
7. `git status` at the start showed untracked `tests/qa/docs/`; I did not touch it and it is not in the release.

## 6. Questions for the Chief of Staff

1. **Include PR 28 as is, or have it re-reviewed first?** It changes no app behavior, but its review verdict is CHANGES NEEDED with fixes unreviewed. Recommended: ask the Code Reviewer for a quick re-review before the Release Reviewer runs. The alternative is to leave it out of 0.0.1, which means removing it from `CHANGELOG.md` and the notes and cutting the release from the commit before `f7d311a`.
2. **Version going down from 0.1.0 to 0.0.1** in the package files. Recommended: accept, since 0.1.0 was never released.
3. **Root `package.json` version.** Ask Backend Build to add `"version": "0.0.1"` (the guard blocked me), or leave the root without a version.
4. **Node 22 checks.** Run `pnpm test` and `pnpm test:e2e` under Node 22 (the Chief of Staff or the user), since I could not.

## 7. Commands for the user (or the housekeeping agent)

Run only after the Release Reviewer says GO and the questions above are settled. I ran none of these.

```sh
git switch claude/release-0.0.1
git add CHANGELOG.md docs/releases/0.0.1.md docs/reviews/release-0.0.1/01-release.md apps/phone/package.json apps/tablet/package.json apps/server/package.json packages/orders/package.json
# plus package.json if the root version is added
git commit -m "Release 0.0.1: changelog, release notes and versions"
git push -u origin claude/release-0.0.1
# open a pull request, merge it, then tag the merge commit on main:
git switch main && git pull
git tag -a v0.0.1 -m "LEVEL Brew order-ahead 0.0.1"
git push origin v0.0.1
```

Do not add `tests/qa/docs/` to the commit.

## 8. Fixes after release review (2026-12-23)

Made after the Release Reviewer's NO-GO (`05-release-review.md`), failures 1 to 3. Sections 2, 5 and 6 above describe the state before these fixes; where they differ, this section is current.

1. **PR 24 added to `CHANGELOG.md`.** It is "Split the big spec docs and trim agent token use" (docs split into an index plus one file per section, agents on Sonnet with smaller runs, a housekeeping agent, a deny rule for QA `results.json`). It is tooling and docs, so it joined the grouped line: "PRs 1 to 11, 17, 19, 20, 24, 25, 26, 27", with one sentence about the split and the Sonnet setting.
2. **PR 28 row in `docs/releases/0.0.1.md` reworded.** It now says the re-review (`02-code-review-pr28-and-checks.md`, update of 2026-12-23) is APPROVED with no open findings. This also settles section 5 item 1 and question 1 above.
3. **Merge-commit count restated.** `git log --merges` shows 29 merge commits: 28 "Merge pull request #N" commits, one for every PR from 1 to 28 (none missing in the history; PR 10 merged before PR 11 and PR 9 is listed after them, so the order is not numeric), plus one "Merge main into claude/agents-sonnet" that is not a pull request. The reviewer's "27 merge commits ... less PR 9's number order" in `05-release-review.md` check 1 is therefore wrong, and I did not edit that file. Before this fix the changelog named every PR except 24.
4. **Rollback in `docs/releases/0.0.1.md` now covers data written by 0.0.1.** Checked against `apps/server/src/store.ts` (one migration, schema v1, set through `PRAGMA user_version`; a newer database is refused) and `apps/server/src/passcode.ts`. Written: rolling back code without a restore keeps the data; a restore loses orders placed after the backup; copy `orders.db*` before going back. One claim differed from the request and is written as the true version: device tokens survive a restart with the same `BARISTA_PASSCODE` **and the same database**. The token key is HMAC(secret, passcode), where the secret is 32 random bytes kept in the database `meta` table, not derived from the passcode alone. A new empty database signs every tablet out. A restored backup keeps its own secret, so its tokens still work. Not checked: that the older commit before the release behaves identically (the reviewer found one schema version in the whole history, which supports it).

Not done here: failures 4 (`pnpm audit`, secret scan) and 5 (owner acceptance of the tablet overflow and the license holder name) belong to the Chief of Staff. Nothing was committed, tagged or pushed.

9. **Owner acceptance wording (2026-12-23).** In `docs/releases/0.0.1.md` the License row now says the owner accepted "Ranjit J" as the copyright holder for 0.0.1, and the tablet overflow known issue (also in `CHANGELOG.md`) says the owner accepted shipping it for 0.0.1; the Fraunces copyright year (2020 vs 2018) stays an open owner item.
