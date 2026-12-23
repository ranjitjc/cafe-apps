# Code review: guard and hook fixes (PR #30)

## 1. Verdict

**CHANGES NEEDED.** `stripHeredocs()` hides text from the housekeeping guard in several ways the shell does not, and one of them hides a command the shell runs (`sh <<'EOF' ... EOF`). Also, the `.env.example` negation rule in `settings.json` is not a documented syntax and may deny the file it claims to allow.

Counts: 0 blockers, 6 majors, 5 minors.

## 2. What was reviewed

Branch `claude/sdlc-gap-fixes`, commits d0d186a..42da978 (e71ea85, 78b6962, 223c5da, 42da978):

- `.claude/hooks/role-guard.mjs`
- `.claude/hooks/checks-before-done.mjs`
- `.claude/settings.json`
- `scripts/guards.test.ts`
- `docs/guides/checkpoints.md`

Checked against the brief, `docs/reviews/sdlc-gap-fixes/01-validation.md` and `02-guard-block-on-pr-body.md`, and `.claude/agents/housekeeping.md` and `test-author.md`.

Important limit: my own guard allows only read-only git and the project checks. **I could not execute any adversarial command, run `node --check`, or fetch the Claude Code docs.** Every bypass below is derived by reading the code and tracing the regexes by hand. Each one needs a one-line test to confirm. They are written as exact commands so the author can add them as tests.

## 3. Checks run

| Command | Result |
|---|---|
| `pnpm test:scripts` | 55 tests, 14 suites, 55 pass, 0 fail, 0 skipped. This matches the author's numbers. |
| `node --check` on the hooks | Not run (blocked by my guard). The test file imports both hooks, so a syntax error would have failed the run. |
| `pnpm install/typecheck/lint/test/build/e2e` | Not run. The diff touches no app, server or package code. |

## 4. Findings

Format: `<command>` is the exact string given to the Bash tool as the housekeeping role. Newlines are shown as `\n`.

| # | Sev | What is wrong | Where | Breaks | Owner | Fixed means |
|---|---|---|---|---|---|---|
| 1 | Major | **A heredoc fed to a shell or interpreter is executed, but its body is stripped.** The stripped body is never checked. Before this change the body was scanned. This is a regression. | role-guard.mjs:200-229, 328 | "heredoc body is text, not commands" is false when the receiver is `sh`, `bash`, `zsh`, `node`, `python`, `xargs` or `eval`. Bypass: `sh <<'EOF'\ngit push origin main\nEOF` (allowed, pushes main). Also `bash <<EOF\ngh issue close 1\nEOF`. | Backend Build | Strip a body only when the command that owns the `<<` is on an allowlist of text consumers (`cat`, `tee`, `git commit -F -`, `gh pr create --body-file -`). Otherwise keep the body so it is checked. Add the two commands above as tests expecting 2. |
| 2 | Major | **The delimiter word is parsed differently from the shell.** The regex takes only `[A-Za-z_][A-Za-z0-9_]*`, but the shell's word runs to the next metacharacter. When the guard's word never appears as a line, it drops every remaining line, including real commands after the real terminator. | role-guard.mjs:220-222 | Bypasses (all allowed, all run `git push origin main`): `cat <<EOF-x > /tmp/f\nb\nEOF-x\ngit push origin main`; `cat <<EOF. > /tmp/f\nb\nEOF.\ngit push origin main`; `cat <<E"O"F > /tmp/f\nb\nEOF\ngit push origin main` (guard waits for `E`); `cat <<EOF > /tmp/f\r\nb\r\nEOF\r\ngit push origin main` (CRLF: the shell's word is `EOF\r`, the guard waits for `EOF`). Hyphenated words such as `END-OF-BODY` are a likely accident, not just an attack. | Backend Build | Take the whole shell word. If it holds anything outside `[A-Za-z0-9_]` or an unbalanced quote, do not strip (fail closed). If the terminator is never found, keep the body so it is checked (fail closed). The docs say "runs to the end of the command, as in the shell", but a guard should not trust that. |
| 3 | Major | **Multi-line command substitution in an unquoted heredoc is dropped.** Only lines that themselves contain `$(` or a backtick are kept, so the inner lines are lost. The header says these "stay checked"; the test covers only the one-line case. | role-guard.mjs:208 | `cat <<EOF > /tmp/f\n$(\ngit push origin main\n)\nEOF` (allowed, and the shell runs the push). Same with a multi-line backtick. | Backend Build | For an unquoted delimiter, if the body contains `$(` or a backtick anywhere, keep the whole body. Add a multi-line test expecting 2. |
| 4 | Major | **`<<` in a comment, or in arithmetic, or inside `$'...'`, starts a phantom heredoc that swallows the real commands after it.** The scanner has no comment handling, no `$((` handling, and no ANSI-C quoting. | role-guard.mjs:212-226 | `echo hi # <<EOF\ngit push origin main`; `echo $((1 << N))\ngit push origin main`; `echo $'a\'b <<EOF'\ngit push origin main` (the guard treats `\'` as a quote end). Each is allowed and runs the push. | Backend Build | Treat `#` at the start of a word as a comment to end of line. Skip `<<` inside `$(( ))`. Handle `$'...'`. Safer: when in doubt, do not strip. Combined with #2, "do not strip unless the heredoc is clearly `cat <<WORD`" closes #1 to #4. |
| 5 | Major | **`git push` main check misses refspec and option forms.** The prefix class `[\s:]` does not cover `/`, quotes or a global option before `push`. The lookahead change itself is fine (see section 6). | role-guard.mjs:67-68 | `git push origin HEAD:refs/heads/main`; `git push origin "main"`; `git push origin 'main'`; `git -C . push origin main`; `git --no-pager push origin main`; `git push --all origin` (pushes a local main). All allowed. The `git -C`/`-c` gap applies equally to `reset --hard`, `rebase`, `clean`, `restore` and the rest of the list, because only MERGE_WORD handles global options. | Backend Build | Normalise global options (`-C x`, `-c k=v`, `--no-pager`, `--git-dir=`) before matching. Match `(^|[\s:/'"])(main|master)(?![\w.-])` after `push`. Block `--all` and `--tags`. |
| 6 | Major | **The `.env.example` negation is not documented permission syntax, and the new `.env.*` deny covers `.env.example`.** `Read(!**/.env.example)` and `Edit(!**/.env.example)` are standalone deny rules. Permission rules follow gitignore matching per rule, and deny always wins over allow. A lone `!pattern` rule most likely matches nothing. In that case `.env.example` is now unreadable and uneditable. The other possible reading is "deny everything except", which would be far worse. I could not check the docs, so this is unverified, not proven wrong. | settings.json:5-10; test at guards.test.ts "settings.json denies every .env file" | `.env.example` is owned and edited by Backend Build (role-guard ROOT_SETUP) and must stay readable. The test only checks that the strings exist and are in order, so it proves nothing about what Claude Code does. | Backend Build, with the Chief of Staff confirming against https://code.claude.com/docs/en/permissions | Prove it: in a session, read and edit `.env.example` and confirm a real `.env.local` read is denied. If the negation does not work, replace both negation rules with the explicit list that was there before (`.env`, `.env.local`, `.env.*.local`, `.env.development`, `.env.production`, plus `.env.test` and `.env.staging`). Nothing was dropped relative to d0d186a: `**/.env.*` is a superset of the old list and the `/.claude/state/**` Edit deny is kept. |
| 7 | Minor | **Loop guard lets a failing Build agent finish.** `stop_hook_active === true` makes the hook exit 0 with no check. Field meaning as I remember it from the hooks docs: true when Claude is already continuing because a stop hook blocked. I could not re-verify in this session. | checks-before-done.mjs:66 | **Stated plainly:** the hook is one nudge, not a gate. After one block, a Build agent whose checks still fail, or a different check that now fails after the first was fixed, finishes anyway. The comment says "the failing checks are still the agent's to report", but nothing tells the agent that on the second stop. The trade-off (no endless loop) is reasonable and I accept it. The Code Reviewer's own rerun is the real backstop. | Backend Build | State this in `docs/guides/checkpoints.md` and the Build agents' files so nobody reads the hook as a gate. Optional stronger fix: count blocks in a state file and release after N (2 or 3), or on the allowed pass write the failing output to stderr as a warning. |
| 8 | Minor | **`changedCode()` misses untracked non-source code files.** Only `.ts .tsx .js .jsx .mjs .cjs .css` under five directories count. A run that adds only `apps/x/package.json`, `tsconfig.json`, `index.html`, a `.json` fixture, or a root `vitest.config.ts` skips the checks. Tracked changes outside docs/ still count, so edits are fine. | checks-before-done.mjs:23-26 | Silent skip of the checks for a new config or fixture file. This is the deliberate trade-off against screenshots in `tests/qa/`. | Backend Build | Add `.json`, `.html`, `.yaml` under `apps/ packages/ scripts/ e2e/`, or exclude only image and note extensions (`png jpg md txt`). |
| 9 | Minor | **`tee /tmp/body.md <<EOF` is blocked (false positive).** `shellTargets` takes `<<EOF` as a tee argument, and a relative-looking word counts as inside the repo. This code was already there, but heredocs make it likelier to hit. | role-guard.mjs:245-246 | Housekeeping cannot use `tee` with a heredoc to write `/tmp`. The agent file tells it to use `/tmp`. | Backend Build | Drop words starting with `<` from `args`. |
| 10 | Minor | **The usual Claude Code body pattern is still blocked.** `gh pr create --body "$(cat <<'EOF' ... EOF\n)"` and `git commit -m "$(cat <<'EOF' ...)"`: the `<<` sits inside double quotes, so it is correctly not a heredoc, and the body is checked as text. Report 02's block is cured only for the "write to /tmp then `--body-file`" form. | role-guard.mjs:212-219 | Housekeeping briefs that name the in-line form will still hit the false positive. Not a safety bug. | Backend Build or Chief of Staff | Either document "use `--body-file /tmp/...`" in the housekeeping agent file, or recognise `$(cat <<'WORD'` inside quotes. |
| 11 | Minor | **Test gaps (section 5).** | scripts/guards.test.ts | The cases in #1 to #5 and #9 have no test. | Backend Build | Add them. |

Pre-existing, not introduced by this diff (listed for completeness):

- `shellTargets` misses `2>docs/x`, `&>`, `>|`, `dd of=`, `cp`/`install` with options, `curl -o` and `python -c`.
- `git pull origin main` merges (or rebases) and is not blocked by `HOUSEKEEPING_BLOCKED` or `mergeAllowed`. The brief asked about it: it is a bypass of "the only merge it runs".
- `git -C . reset --hard` bypasses the list (see #5).

## 5. Test review (`scripts/guards.test.ts`)

**Entry points: yes.** The housekeeping tests call `run(roleGuard, ['housekeeping'], bash(...))`, which spawns the real hook and checks exit 0 or 2. The stop hook is spawned as a real process in a throwaway git repo. The settings test only reads JSON.

**Covered well:** `<<'EOF'` and `<<EOF` and `<<-EOF` with the redirect kept; the redirect into the repo (`cat <<'EOF' > docs/x.md`, 2); a command after the terminator; `<<EOF` inside quotes; an unquoted one-line `$(...)`; the merge allow and deny list (including `git -C . merge main` and `echo $(git merge main)`); `git merge-base`.

**Missing tests, by finding:**

- #1: `sh <<'EOF'\ngit push origin main\nEOF` and `bash <<EOF` with `gh issue close 1`.
- #2: `<<"EOF"` and `<< EOF` and a quoted-word variant that works (no test for `<<"EOF"` with a body; `<< EOF` is untested). Hyphen, dot and CRLF terminators. A terminator that never appears: the test header says it runs to the end, but there is no test.
- #3: multi-line `$(\n...\n)` and backticks in an unquoted body.
- #4: `# <<EOF`, `$((1 << N))`, `$'..\'..<<EOF'`.
- #5: `HEAD:refs/heads/main`, `"main"`, `git -C . push origin main`, `+HEAD:main`, `--force`, `--force-with-lease`, `git push --all`.
- Merge: `git --no-pager merge main`, `git -C. merge main`, `git pull origin main`, `git merge --no-ff worktree-agent-a1 && git merge main`.
- Safe pushes that must stay allowed: `git push -u origin feature/main`, `git push origin main-fix`, `git push origin domain/maintain`. Only the first two are testable cases I traced as allowed; none has a test.
- `changedCode`: a rename (`R  a -> b`), a rename out of docs/ into code, a path with spaces, a quoted path, a deleted file. `-uall` is never exercised against real git.
- Settings: the test proves strings, not behaviour (see #6).
- The loop-guard test would also pass if the hook exited 0 for some other reason, but its first half (false gives 2) covers that.

## 6. Answers to the specific questions

1. **Heredoc variants.** `<<EOF`, `<<-EOF`, `<<'EOF'`, `<<"EOF"`, `<< EOF` parse correctly. `<<<` is skipped correctly (`line[i+2]` and `line[i-1]` checks). A second heredoc on the same line works (queue). A `<<` in quotes is ignored, including across lines. A heredoc redirecting into the repo (`cat <<EOF > docs/x.md`) stays blocked because the header line is kept. `tee docs/x.md <<EOF`, `>>`, `sed -i` stay blocked via `shellTargets`; `dd of=` was never detected (pre-existing). Failures are #1 to #4.
2. **`git push ... main` regex.** The `(?![\w./-])` lookahead blocks `main)` and a backtick, which is the intent. It does not block `feature/main` (the prefix class requires whitespace or a colon), `main-fix`, `main_x`, `main.x`, `domain`. Small false positives remain: `git push origin main~1:feature`, and a trailing `# main` in the same segment. The false-negative side is #5.
3. **Merge limit.** The allowed forms are the two the brief names. The branch pattern `worktree-agent-<id>` is what the code comment says Claude Code uses; I could not verify it and no doc in the repo records it. If it is wrong the guard fails closed (blocks the merge), which is annoying but safe. The housekeeping and test-author agent files do not name the pattern, so the Chief of Staff's brief must give the exact branch. MERGE_WORD handles `-C x` and `-c k=v` with a space. It misses `-Cdir`, `--no-pager` and `--git-dir=`, so `git -C. merge main` and `git --no-pager merge main` are allowed. `git merge-base` is correctly allowed. `git rebase`, `cherry-pick` and `reset --hard` are blocked unless prefixed by a global option or `-C`. `git pull` is not blocked.
4. **Loop guard.** Plain statement in #7.
5. **`changedCode`.** Untracked rule works for the cases in the test. A tracked change outside docs/ always counts. `--porcelain -uall` is correct, so untracked directories are listed per file. For a rename, `.split(' -> ').pop()` takes the new path, so a rename out of docs/ into code counts and a rename into docs/ does not. A filename that itself contains ` -> ` is mis-split. This is rare. Quoted paths lose their quotes but not their escapes (`\303\251`); the prefix test still works.
6. **settings.json.** See #6. The earlier deny list was weaker (named variants only), and the new `.env.*` is a superset. `Read` of `.claude/state/` was never denied, only `Edit`; that is unchanged. A shell `cat .env` is out of reach of Read/Edit denies; the Bash role guard, not these rules, is what covers it.

## 7. Not checked

- Anything that needs execution (see section 2). A person should paste the commands in #1 to #5 into `scripts/guards.test.ts` as `as(...)` cases and see which return 0.
- The Claude Code docs on `stop_hook_active`, the `!` permission syntax, and worktree branch naming (no network tool in this session).
- `docs/guides/checkpoints.md` and the validation docs for wording only; I did not re-read them in full.

## 8. Notes (optional)

- The guard header says "a guard against mistakes, not a security boundary". With that, #2 to #4 are only exploitable by a model that sets out to do it, but #2 with a hyphenated word such as `END-OF-BODY` can also hit by accident, which is why I rate it Major.
- A simpler design fixes #1 to #4 together: strip a body only for the exact form `cat <<['"]?WORD['"]?( > /tmp/...)?` where WORD is `[A-Za-z0-9_]+` and the terminator line exists. Everything else keeps its body, and so is checked.
