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
