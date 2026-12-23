# Code review 05: verification of dd80074 (SDLC guard fixes, PR #30)

## 1. Verdict

APPROVED. The major from report 04 is closed, the five minors are closed, no regression was found for Housekeeping's legitimate jobs, and the two docs agree. No blockers, no majors, no minors.

## 2. What was reviewed

Branch `claude/sdlc-gap-fixes`, `git diff 9898123..dd80074` (role-guard.mjs, checks-before-done.mjs, housekeeping.md, checkpoints.md, 01-validation.md, scripts/guards.test.ts), plus 64bf693 (my report only). Checked against report 04 and the accepted residual limits in 01-validation.md (not re-raised).

## 3. Checks run

| Command | Result |
| --- | --- |
| `pnpm test:scripts` | 70 tests, 70 pass, 0 fail, 0 skipped (15 suites, includes the new "final review round" suite of 8 tests) |
| `git status --short` | clean, nothing outside a reported commit |

I could not run ad hoc commands against the guard (my role guard blocks `node -e`), so section 4 is traced from the code and the new tests, which exercise each case below.

## 4. Verification

1. Major closed. `mainHazard` runs when the branch is `main` or `master`, read from `branch ?? currentBranch(root)`, the same source as the commit-on-main check. It blocks any `git merge` except exactly `--abort`. It blocks a push with fewer than two positional words (bare `git push`, `git push origin`) and any push of `HEAD` or `@`. It splits on `&&`, `||`, `;`, `|` and newline, so chained commands are caught, and `git -C .` is normalised first. Switch or checkout to main/master combined with a later merge or push is blocked by two regexes, one for each order, across `;`, `&&` and newline. Tests cover these (tests 1 and 2 of the new suite). A feature branch is unaffected.
2. Minors closed.
   - `-fu`, `-uf` and `-ud` are blocked by `-[a-zA-Z]*[fd][a-zA-Z]*`.
   - `heads/main`, `refs/heads/main`, `x:main`, `+x:main`, `:main`, `--delete main` and `HEAD:master` are blocked.
   - `git branch --delete`, `--move` and `--force`, and `-f`, `-rd`, are blocked.
   - `"git"`, `'git'`, `\git`, `command git` and `env git` are normalised.
   - Interpreters are matched only at command position. The tests confirm a commit message and a PR title that contain "node", "bash" and "sh" are allowed.
   - Aliases (`-c alias.` and `-c core.`, `git config alias.`) are blocked.
3. No regression (each is allowed in the tests or traces as allowed):
   - `git switch -c x`, and `git switch -c x && git push -u origin x`.
   - `git push -u origin <feature>`, `git push origin <feature>` and `git push origin HEAD:<feature>`, on main or a feature branch.
   - `gh pr create --body-file /tmp/..`.
   - `cat <<EOF > /tmp/body.md` followed by `gh pr create`.
   - `git pull --ff-only origin main` while on main (test 1, explicitly asserted).
   - `git merge --abort` on main.
   - `git merge --no-ff worktree-x` on a feature branch.
   - `git status`, `git log`, `git diff`, `git worktree list` and `git fetch origin --tags`: no rule matches them. `--tags` is blocked only for push.
   - `git add <path>` and `git commit -m ".." -- <paths>` on a feature branch: no rule matches them.
4. Docs. `checkpoints.md` and `checks-before-done.mjs` both say the 8-continuation cap is reported, was read and not tested, and that the hook does not rely on it. `housekeeping.md` matches the guard (shells, interpreters, aliases, merge or bare push on main, switch-to-main chain). `git log -p -3 -- docs/guides/checkpoints.md` shows only 42da978, 9898123 and dd80074, all reported commits, and `git status` is clean, so the on-disk change the author saw is one of those commits. Nothing unreported.

## 5. Findings

None.

## 6. Not checked

- I did not run ad hoc commands through the guard. The cases above are traced from the regexes and the 70 passing tests.
- Clauses the guard cannot reach, per the owner's accepted limits, were not re-examined.

## 7. Notes (optional)

- On main, `mainHazard` reads a segment only if it starts with `git`. A merge or push wrapped in `( ... )`, backticks or `{ ...; }` is therefore not seen by it. This is unusual use and in the same class as the accepted limits. If you want it closed, strip a leading `(`, `{` or a backtick in `mainHazard` in `.claude/hooks/role-guard.mjs`.
- `git push -o <value> origin` on main counts the option value as a positional word. This only makes the guard more permissive in an unusual case.
