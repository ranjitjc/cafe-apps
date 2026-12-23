# Validation: claude/sdlc-gap-fixes

Validated commit da537e5 ("Add sign-offs, milestones and the remaining guards to the agent team"), Node v22.23.5, in a detached worktree (the branch is already checked out in the main checkout, so git refuses a second worktree on it).

## What the branch contains
- 1 commit ahead of origin/main (c715bc0, the v0.0.1 merge). Local branch equals origin/claude/sdlc-gap-fixes. Merge-base equals origin/main, so it is not behind. `git merge-tree` merges cleanly.
- 29 files, +621/-36. No app, package or e2e code changed. It touches only .claude/ (agents, hooks, settings, release skill), docs, README, CLAUDE.md, .gitignore, .worktreeinclude, and scripts/guards.test.ts.

## What it does
- Chief of Staff: three tiers (Small, Standard, Risky) and four user checkpoints (plan, requirements, ADRs + milestones before code, each milestone), plus a fixed response when a guard or review fails.
- Architect plans milestones (docs/architecture/<feature>/milestones.md); Build works one milestone at a time, test first, and logs each one in docs/build/<feature>/milestones.md.
- New Stop hook (checks-before-done.mjs) on both Build agents: if code changed, runs pnpm typecheck, lint, test and blocks finishing (exit 2) on failure.
- New role guards in role-guard.mjs for ux, ui, design-systems, architect and housekeeping (housekeeping: git and PR chores, blocks delete, force-push, push to main, history rewrite, tag, PR merge, GitHub changes, and any shell write in the repo).
- Release starts only from /release: new release skill (disable-model-invocation), release-gate.mjs (UserPromptSubmit writes a marker, PreToolUse on Agent|Task blocks the release agent without a marker in the last 6 h).
- settings.json: deny Read/Edit of .env, .env.local, .env.*.local, .env.development, .env.production; deny Edit of .claude/state/**. maxTurns on every agent; Test Author gets isolation: worktree; .worktreeinclude copies .env into it.
- New guide docs/guides/checkpoints.md; agents.md, how-the-agents-work.md, README, CLAUDE.md, runbook updated.

## Results
| Check | Result |
|---|---|
| pnpm install --frozen-lockfile | ok |
| typecheck | pass |
| lint (eslint + prettier) | pass, 0 errors, 19 warnings (react-refresh, pre-existing style) |
| tokens:check | pass |
| build | pass |
| pnpm test (all workspaces + scripts) | pass, 47 pass / 0 fail |
| pnpm test:scripts | pass, 47 / 0 |
| test:e2e | not run: no app, package or e2e code changed |
| node --check on all 5 hooks | ok |
| settings.json valid JSON | ok |
| 15 agent files: frontmatter name, tools, model, maxTurns; hooks reference existing scripts | ok |

Manual hook probes (run in the worktree):
- housekeeping guard: blocks push to main (also HEAD:main), force, +refspec, branch -D, restore, gh pr merge, in-repo file writes. Allows push of a feature branch, gh pr create, switch -c, commit (off main), merge --no-ff.
- release gate: blocks the release agent with no marker; allows after "/release 0.0.2" is marked; "please /release" does not mark; other agents unaffected.
- checks-before-done: exits 0 on a clean tree.

## Guards and standing rules: nothing weakened
- No commits to main, never delete, never push/tag/merge by agents: all still in force; Housekeeping got a new enforced guard (it had none).
- One deliberate relaxation: Housekeeping used to be told never to merge; it may now `git merge --no-ff` one worktree branch the brief names (Test Author's). The guard does not restrict which branch, so this is enforced by prose only. Low risk.

## Findings (none blocking)
1. .claude/hooks/checks-before-done.mjs (changedCode): treats any non-docs/ path as code, including untracked files. The current untracked tests/qa/docs/ in the main checkout would make the Stop hook run the full checks on every Build finish until it is committed or removed. Cosmetic, but expect slower or surprising stops.
2. .claude/settings.json deny list: covers .env, .env.local, .env.*.local, .env.development, .env.production only. Other variants (.env.test, .env.staging) are not denied. Consider `**/.env.*` (and Read plus Edit).
3. role-guard.mjs HOUSEKEEPING_BLOCKED blocks every `git restore`, including harmless `git restore --staged`. Over-strict, safe side.
4. checks-before-done.mjs comment says Claude Code ends the turn anyway after several consecutive blocks; the hook itself has no stop_hook_active loop guard. Unverified claim; worth confirming against Claude Code behaviour.
5. Process note: the branch's commit trailer says Co-Authored-By Claude Opus 5.5; unrelated to the code.
6. The report location: this file is in the main checkout (which is on the branch), uncommitted, because the worktree is detached.

## Fixes (2026-12-23)
Findings 1, 2, 4, 5 and 6 (from 02-guard-block-on-pr-body.md) are fixed on this branch, test first in `scripts/guards.test.ts`. Finding 3 (`git restore` blocked, including `--staged`) is left as is, by the owner's decision. Finding 5 in the findings list above (commit trailer) is not changed.
- Finding 1: the stray `tests/qa/docs/` folder was already deleted by the owner (confirmed absent). `changedCode()` now counts an untracked path only if it is a source file (ts, tsx, js, jsx, mjs, cjs, css) under `apps/`, `packages/`, `scripts/`, `e2e/` or `tests/`; tracked changes outside `docs/` still count. The hook now runs `git status --porcelain -uall` so untracked folders are listed file by file.
- Finding 2: `.claude/settings.json` denies `Read` and `Edit` of `**/.env` and `**/.env.*`, followed by the gitignore negations `Read(!**/.env.example)` and `Edit(!**/.env.example)`. The permissions docs say a `!` deny entry carves paths out of the earlier rules in the same file. Not exercised in a live Claude Code session.
- Finding 4: `checks-before-done.mjs` exits 0 when the hook input has `stop_hook_active: true` (documented for Stop and SubagentStop), so a turn is blocked once, not indefinitely. The comment now states only what is verified.
- Finding 5 (merge): in `role-guard.mjs` Housekeeping may run only `git merge --no-ff [--no-edit] worktree-agent-<id>` and `git merge --abort`. Every other merge (`git merge main`, `--squash`, `--ff-only`, other branches, `git -C . merge`, a merge inside `$( )`) is blocked. The branch name pattern comes from the existing test and Claude Code's worktree naming; it is not stated in the agent files, which say only "the branch the brief names".
- Finding 6 (PR-body heredoc): `stripHeredocs()` removes only the lines between a `<<WORD` line and its exact terminator (`<<-` allows leading tabs) before the blocked-command and write-target checks. The `cat <<EOF > path` line stays checked, so in-repo writes are still blocked and writes outside the repo stay allowed; lines after the terminator stay checked; a `<<` inside quotes is not a heredoc; in an unquoted heredoc lines with `$(` or backticks stay checked. The `git push ... main` pattern also now matches `main` followed by `)` or a backtick.

## Fixes after code review (2026-12-23)
From 03-code-review-guard-fixes.md, test first in `scripts/guards.test.ts` (7 tests red, then green; 61 pass in `pnpm test:scripts`).
- Findings 1-4 (`stripHeredocs`, role-guard.mjs) rewritten to fail closed. A body is dropped only if the owning command is `cat` or `tee`, nothing pipes it on (`| sh`) or into `>(`, the delimiter is read as the shell reads it (whole word, quotes removed; `$`, backticks or unbalanced quotes are not understood), the terminator line exists, and the input has no CR. Otherwise the body is checked as part of the command. A body with `$(` or a backtick in an unquoted heredoc is kept whole. `#` comments, `$((...))` arithmetic and `$'...'` are not heredocs. Text after the terminator is always checked.
- Finding 5 (and `git pull`): new `normaliseGit()` removes global options (`-C x`, `-C.`, `-c k=v`, `--no-pager`, `--git-dir`, `--work-tree` and similar) before the blocked-command checks, for Housekeeping and the Build roles, and for the commit-on-main check. `git push` to `main` now also matches `HEAD:refs/heads/main`, `"main"` and `'main'`; `--all`, `--tags`, `--follow-tags` and `--prune` are blocked. `feature/main`, `main-fix` and `claude/maintenance` stay allowed. `git pull` counts as a merge and is blocked in every form; the merge allow-list is matched on the raw text, so `git -C <dir> merge --no-ff worktree-agent-x` is blocked.
- Finding 7: trade-off ("one nudge, not a gate") added as a comment in checks-before-done.mjs; loop-guard logic untouched.
- Finding 8: untracked `.json`, `.html`, `.yaml` and `.yml` files under the code folders now count.
- Finding 9: `shellTargets` ignores words starting with `<`, so `tee /tmp/x <<EOF` is allowed.
- Skipped: finding 6 (settings.json `!` negation, being checked against the docs separately); finding 10 (the in-quote `$(cat <<'EOF'` form stays blocked; use `--body-file /tmp/...`; the agent files are not in this change); the note in checkpoints.md and the Build agent files for finding 7; the pre-existing `shellTargets` gaps (`2>`, `&>`, `dd of=`, `curl -o`); extra `changedCode` tests (rename, quoted path).
- Known limits: a heredoc written to /tmp by `cat` and run in a later command is not seen; `git push` with no refspec while on main is not caught by the push rule (the commit-on-main check covers the commit).

## Follow-up fixes (2026-12-23)
After the Code Reviewer round and a check against the Claude Code docs (permissions, hooks). Test first in `scripts/guards.test.ts` (3 tests red, then green: 62 pass in `pnpm test:scripts`).
- `.env` rules (corrects the "Fixes (2026-12-23)" entry for finding 2 above). The permissions docs have no negation or exception syntax: deny is checked first and always wins, an allow rule cannot carve an exception out of a deny, and a `Read` deny also blocks Edit and Write of the same path. So `Read(!**/.env.example)` and `Edit(!**/.env.example)` did nothing, and `**/.env.*` would have locked `.env.example`, which Backend Build edits. `settings.json` now has explicit `Read` and `Edit` denies, in the `**/` form, for `.env`, `.env.local`, `.env.test`, `.env.staging`, `.env.production`, `.env.development`, `.env.ci` and `.env.*.local`, and no `!` entries. The test asserts each listed name is denied for Read and Edit, no entry's glob matches `.env.example`, and no `!` entry exists. Trade-off: a name that is not listed (for example `.env.foo`) is not blocked; add it to the list when it is used. Not exercised in a live Claude Code session.
- Housekeeping `git pull`. The earlier change blocked every pull. Housekeeping needs `git pull --ff-only origin <branch>` to bring a branch up to date before cutting a release branch, and a fast-forward-only pull cannot create a merge commit. `role-guard.mjs` now allows only `git pull --ff-only`, optionally followed by `origin <branch>`, also after global git options such as `-C .` or `--no-pager` are removed. Plain `git pull`, `--rebase`, `--no-ff`, `--squash`, `--ff`, extra options or arguments, and a pull chained after an allowed one stay blocked.
- Worktree merge pattern. The docs say `claude --worktree` branches are named `worktree-<name>`; the branch name of a subagent worktree is not documented (an implementation detail), so the `worktree-agent-<id>` pattern was an assumption. The rule is now `git merge --no-ff [--no-edit] worktree-<name>` with `<name>` made of `A-Za-z0-9._-` and not starting with `-`; `git merge --abort` stays; `main`, `--squash`, `--ff-only`, other prefixes and option injection (`worktree-x --strategy-option ...`, `-Xtheirs`, an extra branch) stay blocked. The Housekeeping agent file now says to run `git worktree list` to find the name instead of "the branch the brief names"; `checkpoints.md` and the guard's block message match.
- Stop hook cap. Claude Code itself caps consecutive Stop-hook continuations at 8 (the "8-consecutive-continuation cap", env `CLAUDE_CODE_STOP_HOOK_BLOCK_CAP`); our hook blocks once per turn, and lets the agent report when `stop_hook_active` is true. Noted in `docs/guides/checkpoints.md`.

## Final fixes (2026-12-23)
From 04-code-review-final.md. Test first in `scripts/guards.test.ts` (8 new tests red, then green: 70 pass in `pnpm test:scripts`).
- Major 1 (merge on main, then bare push): `role-guard.mjs` now reads the current branch for Housekeeping (as the commit check does). On `main` or `master` it blocks every `git merge` except `--abort`, and every `git push` that names no branch, names only the remote, or uses `HEAD` or `@`. `git switch main` or `git checkout main` chained in one command with a merge or a push is blocked in either order. A `git switch main` on its own stays allowed (the next call is then caught by the branch check).
- Minor 2: combined short flags (`-fu`, `-uf`, `-ud`) count as force or delete. A destination that resolves to main is blocked in the spellings `heads/main`, `refs/heads/main`, `x:main`, `+x:main`, `:main`, `--delete main`, and the same for `master`.
- Minor 5: `git branch --delete`, `--move`, `--force`, `-f` and combined flags (`-rd`) are blocked for Housekeeping (Build: delete and move forms).
- Minor 4 (cheap part): `normaliseGit` now reads `"git"`, `'git'`, `\git`, `command git` and `env git` as `git`. Housekeeping blocks, where a command starts (after `;`, `&`, `|`, `(`, `{`, a backtick, `$(` or a newline, with optional `VAR=x`, `command` or a quote), `sh bash zsh dash ksh eval source exec xargs env python python3 node perl ruby` and a leading `.`; `git -c alias.*`, `git -c core.*` and `git config alias.*`. A header containing `${` stops heredoc stripping, so the body is checked.
- Minor 6: the 8-continuation cap is now worded the same in `checks-before-done.mjs` and `docs/guides/checkpoints.md`: reported by Claude Code's docs, read and not tested here, not relied on. `housekeeping.md` now names `--body-file` and the blocked tools.

Closed from the reviewer's text-matcher bypass list: `"git" push origin main`; `echo 'git push origin main' > /tmp/x` then `sh /tmp/x` (the `sh` is blocked, so is `bash`, `source`, `.`, `node`, `python` and the rest); `git -c alias.p=push p origin main`; `git config alias.p push`; `cat() { sh; }; cat <<E ...`; `bash -s \` followed by `cat <<E` (the `bash` is blocked); `echo ${x:-a;cat <<E}` (the `${` stops stripping); `git push -fu`; `HEAD:heads/main`; `git branch --delete`; merge on main then bare push.

Still open, accepted: the housekeeping guard is a text matcher and a safety net on top of its brief and GitHub branch protection, not a sandbox. Not covered: a script written to /tmp and run later by something that is not a blocked word (for example `git` hooks, `make`, `./x` with a shebang, `gh` extensions); shell aliases and functions that rename an allowed command; variables and obfuscation (`B=main; git push origin $B`, `$'\x6d'ain`, `${x:-a;cat <<E}`-style constructs other than the `${` header); `git -c` keys other than `alias.` and `core.`; `git branch worktree-m main` followed by `git merge --no-ff worktree-m` merges `main`'s content on a feature branch (the name is not checked against `git worktree list`); `git switch -C main`, `git checkout -f` and `git reset --keep` (the last two discard local changes) are not blocked; a false positive on a command-position word such as a commit message line starting with `node` after a newline is accepted. GitHub branch protection on `main` is the real backstop for pushes.
