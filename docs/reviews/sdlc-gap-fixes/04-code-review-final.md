# Code review: guard and hook fixes, final round (PR #30)

## 1. Verdict

**CHANGES NEEDED.** All 6 earlier majors are closed and the `.env` deny list is correct. One new major remains: Housekeeping can merge while on `main` (the merge commit is not covered by the commit-on-main check) and then push with a bare `git push`. That is an accident-class path, not only an attack. There are also five minors and a list of accepted limits (section 6). If the Chief of Staff accepts the merge-on-main path as a limit too, the rest is approvable.

Counts: 0 blockers, 1 major, 5 minors.

## 2. What was reviewed

Branch `claude/sdlc-gap-fixes`, commits 8be9b05, 011ab78, 9898123 (diff `223c5da..HEAD`; the `42da978` baseline for settings.json):

- `.claude/hooks/role-guard.mjs`
- `.claude/hooks/checks-before-done.mjs`
- `.claude/settings.json`
- `scripts/guards.test.ts`
- `.claude/agents/housekeeping.md`
- `docs/guides/checkpoints.md`
- the appended sections of `docs/reviews/sdlc-gap-fixes/01-validation.md`

Checked against my report `03-code-review-guard-fixes.md`.

Limit, as before: my guard allows only read-only git and the project checks. I could run `pnpm test:scripts` (a listed check) but **could not execute any adversarial command**. Every bypass below is traced by hand through the code. Each is written as the exact string given to the Bash tool as the housekeeping role (`\n` is a newline). The author should add each as a test to confirm it.

## 3. Checks run

| Command | Result |
|---|---|
| `pnpm test:scripts` | 62 tests, 14 suites, 62 pass, 0 fail, 0 skipped. Matches the author's claim. |
| install, typecheck, lint, test, tokens:check, build, e2e | Not run. The diff touches only `.claude/`, `scripts/guards.test.ts` and docs, no app, server or package code. |

## 4. Earlier findings: status

| Earlier # | Status | Evidence |
|---|---|---|
| Major 1: `sh <<'EOF'` body hidden | **Closed** | role-guard.mjs:277-278: a body is dropped only when the owner is `cat` or `tee`; otherwise it stays and is checked. Pipe on the header line (271-272) and `>(`/`<(` (259) also keep it. Tests at guards.test.ts:446-462. |
| Major 2: delimiter parsing | **Closed** | `readHeredocWord` (217-246) takes the whole shell word, removes quotes, and refuses `$`, backtick and unbalanced quotes. A missing terminator keeps the body (290-293). CR anywhere keeps everything (283). `EOF-x`, `EOF.`, `E"O"F`, CRLF all traced as blocked. |
| Major 3: multi-line `$(` | **Closed** | 297: if unquoted and any body line has `$(` or a backtick, the whole body is kept. |
| Major 4: `# <<EOF`, `$((1 << N))`, `$'..'` | **Closed** | 266 (`$'`), 268 (comment), 269-270 and 275 (arithmetic). A miscounted arithmetic or quote state only stops stripping, so it fails closed. |
| Major 5: push refspec, global options | **Closed, with gaps** | `normaliseGit` (306-313) and push regexes 67-69. `HEAD:refs/heads/main`, `"main"`, `'main'`, `git -C . push`, `-C.`, `--no-pager` all traced as blocked. Gaps: findings 2 and 3 below. |
| Major 6: `.env.example` negation | **Closed** | See section 5. |
| Minor 7: loop guard "one nudge" | Closed (comment at checks-before-done.mjs:11-13). Not in the Build agent files; accepted. |
| Minor 8: untracked non-source files | Closed. `.json .html .ya?ml` added (line 29). |
| Minor 9: `tee /tmp <<EOF` false positive | Closed (329 drops words starting with `<`; test at 497). |
| Minor 10: `--body "$(cat <<'EOF'` form blocked | **Open, by design.** The housekeeping file still says only "write a pull-request body to `/tmp`" and does not name `--body-file`. Not a safety bug. |
| Minor 11: test gaps | Mostly closed. Still missing: section 7. |

The pre-existing `git pull origin main` bypass is closed: plain pull is blocked (`MERGE_WORD` includes `pull`).

## 5. Answers to the brief

**1. Bypass list.** Traced: `sh <<'EOF'`+push, `EOF-x`, `EOF.`, `E"O"F`, CRLF, multi-line `$(`, `# <<EOF`, `$((1 << N))`, `HEAD:refs/heads/main`, `"main"`, `git -C . push origin main`, `git --no-pager merge main`, `git -C. merge main`, `git pull origin main`, `git --mirror`, `--delete main`, `:main`, `xargs`/`eval` receivers: **all blocked** (the last group by the owner rule). `echo $(git pull)` and `git status && git merge main` blocked by `mergeAllowed`.

New holes found: findings 1 to 5.

**/tmp then execute.** The author says a script written by `cat <<EOF > /tmp/x` and run later is "not seen" and that Housekeeping "has no other shell write". The second part is wrong: `shellTargets` allows any redirect outside the repo, so `echo 'git push origin main' > /tmp/x` works with no heredoc at all. The guard cannot close this by parsing text. It can block the executors cheaply (finding 4). I accept this as a limit of a "guard against mistakes", but the cheap block is worth doing.

**2. `git pull --ff-only`.** Safe enough. `git pull --ff-only origin main` on a feature branch can only fast-forward it to `main`'s history, never create a merge commit; it is accepted. The `PULL_ALLOWED` regex (186) is anchored and has no room for `-s`, `--rebase`, `--no-rebase`, extra options, or `a:b` refspecs (`:` is not in the class). Traced as blocked: all 17 blocked forms in the test. Unverified residue: `git -c pull.rebase=true pull --ff-only` passes because `-c` is stripped; I could not check whether an explicit `--ff-only` overrides `pull.rebase`. Low risk.

**3. `git merge --no-ff worktree-<name>`.** No option injection: the regex (181) allows only `--no-ff [--no-edit]` plus one name from `[A-Za-z0-9._-]`; `^`, `~`, `/`, `:`, spaces, `-m`, `-X` all fail. `worktree-main` is only a branch with that name. Allowing any `worktree-*` is acceptable **as a name check only**: the name is not verified against `git worktree list`, so `git branch worktree-m main` (allowed) followed by `git merge --no-ff worktree-m` merges `main`. Accepted trade-off, listed in section 6. The real gap here is finding 1.

**4. settings.json.** Correct.
- No `!` entry remains (confirmed by reading all 18 deny lines, and by the test).
- No entry matches `.env.example`. `.env.*.local` needs the `.local` suffix.
- Read and Edit are denied for `.env`, `.env.local`, `.env.test`, `.env.staging`, `.env.production`, `.env.development`, `.env.ci`, `.env.*.local`.
- Nothing was dropped against `d0d186a` (its five names plus `Edit(/.claude/state/**)` are all present) or against `main` (`Read(/docs/qa/**/results.json)` kept).
- Not exercised in a live session (the author says so too).

Common secret names still unprotected: `.env.dev`, `.env.prod`, `.env.preview`, `.env.docker`, `.env.backup`, `.envrc`, `.dev.vars`, `.npmrc`, `.netrc`, `*.pem`, `*.key`, `id_rsa*`, `credentials*.json`, `service-account*.json`. Also, Read/Edit denies do not cover a shell `cat .env` for the Build agents (BUILD_BLOCKED has no read rule). The docs table says "No agent reads `.env`", which is stronger than what holds. The listing in checkpoints.md of the trade-off is honest about the unlisted names.

**5. Stop hook.** Loop guard is right (line 69, exits 0 before any work, tested both ways in a real throwaway repo). Untracked rule is right: `-uall`, source extension under five dirs. Small note: an untracked `.json` under `tests/` (for example QA output) now counts as code and will trigger the three checks; harmless, only slower. The 8-continuation cap is stated as fact in `checkpoints.md` (with an env var name) while the hook comment still says what Claude Code does after repeated blocks "is not verified". I could not verify the cap. The two texts should agree.

**6. Tests.** They run the real hooks as processes (`run(roleGuard, ['housekeeping'], bash(...))`, and the stop hook in a throwaway repo). They cover almost every case in the brief. Missing ones: section 7.

## 6. Findings

Blockers: none.

| # | Sev | What is wrong | Where | Exact adversarial command | Owner | Fixed means |
|---|---|---|---|---|---|---|
| 1 | **Major** | A **merge on `main`** is not covered by the commit-on-main check, and a bare push is not covered by the push rule. Housekeeping can run `git switch main`, then `git merge --no-ff worktree-x` (allowed), which creates a merge commit on local `main`, then `git push` (allowed: no refspec). The author lists the bare push as a known limit and says "the commit-on-main check covers the commit", but a merge commit is not a `git commit`. Likelier as an accident (brief names the wrong base branch) than as an attack. | role-guard.mjs:414-421 (check only on `git commit`), 67-69 (push rules need the word `main`) | `git switch main` then `git merge --no-ff worktree-x` then `git push` (three calls) | Backend Build | When the current branch is `main` (`branch ?? currentBranch(root)`): block `git merge` (not `--abort`), and block `git push` with no refspec or with `HEAD`/`@`. Tests with the `check(..., 'main')` entry point, as the existing commit test does. |
| 2 | Minor | Combined short flags escape the force and delete rules: `\s-f\b` and `\s-d\b` need the flag alone. | role-guard.mjs:67 | `git push -fu origin claude/feature` ; `git push -uf origin claude/feature` ; `git push -ud origin claude/feature` | Backend Build | Match `\s-[a-zA-Z]*[fd][a-zA-Z]*\b` after `push` (take care with `-u`). |
| 3 | Minor | Push to `main` through the `heads/` shortcut: `git` resolves `heads/main` to `refs/heads/main` on the remote, but the prefix class allows only `refs/heads/`. (I believe this resolves; not run.) | role-guard.mjs:68 | `git push origin HEAD:heads/main` | Backend Build | Add `heads\/` to the prefix alternation, with a test. |
| 4 | Minor | Several ways to hide a command from a text guard: a quoted command word, a command run from a file, an alias, a shell function, a heredoc fed to a shell via line continuation, a `;` inside `${...}`. None is a regression and none is parsed by the guard. The cheap hardening for most of them: block the executors in the housekeeping shell. | role-guard.mjs:64-80, 277, 283 | `"git" push origin main` ; `echo 'git push origin main' > /tmp/x\nsh /tmp/x` ; `git -c alias.p=push p origin main` ; `git config alias.p push\ngit p origin main` ; `cat() { sh; }; cat <<E\ngit push origin main\nE` ; `bash -s \\\ncat <<E\ngit push origin main\nE` (the `\` line joins them, so the shell runs `bash -s cat`, the guard sees a lone `cat`) ; `echo ${x:-a;cat <<E}\ngit push origin main\nE}` (the guard strips the push line; the shell runs it) | Backend Build | Add to `HOUSEKEEPING_BLOCKED`: `(^|[\s;&\|(\`"'])(sh\|bash\|zsh\|dash\|ksh\|source\|eval\|exec\|node\|python3?\|perl\|ruby\|xargs\|env)\s`, a leading `.`, a quoted `"git"`/`'git'`, `git config`, and `-c alias.`. Treat a line that follows a trailing backslash as part of the previous line in `stripHeredocs`. Skip stripping when the header line holds `${`. |
| 5 | Minor | Other spellings of a blocked git action: `git branch --delete`, `git branch -f main <sha>`, `git checkout HEAD -- <file>`, `git checkout -f`, `git switch -C main`, `git reset --keep`. The header says "does not delete". Pre-existing, not from this diff. | role-guard.mjs:71-72 | `git branch --delete claude/feature` ; `git branch -f main HEAD~5` ; `git switch --discard-changes x` | Backend Build | Extend line 71 to `--delete`, `-f`, `--force`, `-[a-zA-Z]*[dDmMf]`; decide on `checkout -f`/`switch -C`. |
| 6 | Minor | Doc says the `8` cap as fact; the hook comment says it is not verified. Also the housekeeping file says "write a pull-request body to /tmp" but not that the body must go by `--body-file` (the `--body "$(cat <<'EOF'` form is still blocked, earlier minor 10). | checks-before-done.mjs:10 vs docs/guides/checkpoints.md:76; .claude/agents/housekeeping.md:24 | `gh pr create --body "$(cat <<'EOF'\nuses git push origin main as an example\nEOF\n)"` (blocked, false positive) | Backend Build | Make the two texts agree; add `--body-file /tmp/...` to the agent file. |

## 7. Missing tests

Add, with the expected exit code:

- Finding 1: `check('housekeeping', merge, root, 'main')` and bare `git push` / `git push origin HEAD` on `main` expect a reason; the same on a feature branch expect `null`.
- Finding 2: `git push -fu origin x`, `-uf`, `-ud` (2).
- Finding 3: `git push origin HEAD:heads/main` (2).
- Finding 4: each command in the list; a `bash -s \` continuation; a `${x:-a;cat <<E}` header.
- `git push --mirror`, `git push origin --delete main`, `git push origin :main`, `git push origin +main` (all 2; the rules exist at line 67 but no test names them).
- Safe forms that must stay allowed: `git push origin domain/maintain` exists; add `git push origin HEAD` on a feature branch (once finding 1 is fixed).
- `git branch worktree-m main` followed by `git merge --no-ff worktree-m` (accepted, documents the limit).
- A settings test with a real match engine is not possible here; the live-session read of `.env.example` and denied read of `.env.local` is still the proof (section 8).

## 8. Not checked

- Anything that needs execution: I traced, I did not run. A person should paste the commands in findings 1 to 4 into `scripts/guards.test.ts` as `as(...)` cases and see which return 0.
- The Claude Code permission docs and the 8-continuation cap: no network tool. I rely on the author's reading, which fits what I remember of the docs (deny first, deny wins, no negation).
- Live check: in a session, `Read` of `.env.example` should work and `Read` of `.env.local` should be denied.
- `docs/guides/checkpoints.md` read for the changed rows only.

## 9. Risks that remain and are accepted trade-offs

1. The guard is a text matcher, not a sandbox: functions, aliases, quoting, variables (`B=main; git push origin $B`), scripts written to `/tmp` and run, and `-c` config such as `core.sshCommand` or `core.hooksPath` all defeat it. It is for mistakes.
2. Any `worktree-<name>` branch is mergeable; the name is not checked against `git worktree list`. A model could create a branch with that name from `main` (the author's agent file tells it to look the name up).
3. `git pull --ff-only origin main` on a feature branch is allowed (cannot create a merge commit).
4. The Stop hook is one nudge per turn, not a gate; the Code Reviewer's rerun is the backstop.
5. A name not on the `.env` list is not blocked; the list needs a new entry when a new name starts to be used.
6. Any CR in the input or a heredoc owned by something other than `cat`/`tee` keeps its body checked: false positives (a PR body that names `git push origin main` through `git commit -F -`) are accepted over missed commands.

## 10. Notes (optional)

- The rewrite of `stripHeredocs` is a real improvement: the structure "strip only the clear case, keep everything else" is right, and every earlier bypass I could construct now fails closed. The remaining holes are all of the form "the guard parses a shell construct differently from the shell", so the stronger fix is the executor block in finding 4.
- `normaliseGit` strips every `-c k=v` silently. Consider blocking `-c alias.` and `-c core.` (hooksPath, sshCommand) in the housekeeping shell.
