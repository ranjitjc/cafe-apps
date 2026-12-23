# Diagnosis: housekeeping guard blocked a PR-body heredoc

Scope: read-only reading of `.claude/hooks/role-guard.mjs` (310 lines). Nothing was run and the guard was not edited. The exact command that was blocked was not available, so the cause below is derived from the code and is the only path that produces the reported message.

## Which code path produces the message

The message "Housekeeping doesn't delete, force-push, push to main, ..." is built at `role-guard.mjs` lines 273-276. It is returned only inside `if (tool === 'Bash' && rules.shell === 'housekeeping')` (line 270), when `HOUSEKEEPING_BLOCKED.some((re) => re.test(command))` is true (line 272).

The earlier hypothesis (lines 286-296, the "chained command" check using `/[;&|`<>]|\$\(|\n/`) does not apply. Housekeeping has `shell: 'housekeeping'` and no `bash` list (line 168-171), and the branch at line 270 returns before line 286 is reached. That generic branch has a different message ("can run only read-only git commands and the project's checks") and is never used for housekeeping.

## The cause

`HOUSEKEEPING_BLOCKED` (lines 64-79) is tested against the whole command string, including the body of a heredoc. A command shaped like

    cat <<EOF > /abs/scratchpad/file && gh pr create ... --body-file /abs/scratchpad/file

contains the full PR body text. Any phrase in that text that matches one of the regexes blocks the whole command. Candidates that the SDLC PR body naturally contains:

| Line | Regex | Triggered by body text such as |
| --- | --- | --- |
| 69 | `\bgit\s+(reset\s+--hard\|clean\|rebase\|tag\|cherry-pick\|filter-branch\|update-ref\|restore\|reflog\s+expire)\b` | "git restore", "git tag", "git rebase" |
| 76 | `\bgh\s+(repo\|release\|secret\|variable\|api\|auth\|ruleset\|workflow\|run\|label\|issue)\b` | "gh issue", "gh release", "gh run" |
| 67 / 68 | `\bgit\s+push\b[^;&\|]*(...)` / `...[\s:](main\|master)(\s\|$)` | "git push ... main" |
| 74 | `--no-verify\b` | the flag mentioned in prose |
| 65 | `(^\|[\s;&\|(])(rm\|rmdir\|unlink\|shred)(\s\|$)` | a standalone word "rm" |

This PR's own findings text mentions "git restore" (finding 3), so a heredoc carrying that body would be blocked by line 69. This is the most likely match, but I could not confirm which phrase the failed command held.

## What each command shape does

- Lone `gh pr create --base main --head X --title "..." --body-file /abs/path`: not matched by any `HOUSEKEEPING_BLOCKED` entry. Line 75 only blocks `gh pr merge` and `gh pr close`; line 76 does not list `pr`. `shellTargets` finds no write target, so line 281 passes. Allowed. (This is how this PR was opened.)
- `cat <<EOF > /abs/path/file && gh pr create ...`: allowed only if the heredoc body contains no phrase from the table above. The redirect to an absolute path outside the repo passes line 281 (`insideRepo` is false). `HOUSEKEEPING_BLOCKED` does not match `gh pr create` itself.
- Second risk in the same shape: `shellTargets` (lines 178-194) splits the command on newlines and scans every heredoc body line for `>`. A body line such as `a -> b` or a quoted `>` followed by a relative word is read as a redirect target inside the repo, and line 282 then blocks with "Housekeeping doesn't write files (...)". That is a different message from the one reported.

## Suggested fix

Preferred: in the housekeeping branch, strip heredoc bodies before matching, for example remove everything from the first `<<'?WORD'?` line to the line equal to WORD, and run both `HOUSEKEEPING_BLOCKED` and `shellTargets` on the remainder. Keep the `cat <<EOF > <path>` redirect itself in the checked text so the write-target rule still applies.

Alternative, no guard change: tell the brief to write the body outside the repo with a single-quoted heredoc and to avoid the trigger phrases, or pass a short `--body` string. Note that housekeeping has only Bash and Read, so it cannot use the Write tool, and the Chief of Staff has no write tool either; the heredoc route is the only way for these agents to create the file, which is why the guard should handle it.

## Suggested tests for scripts/guards.test.ts

Use the same `check('housekeeping', { tool_name: 'Bash', tool_input: { command } }, root, 'feature')` style the file already uses.

1. Allowed: `gh pr create --base main --head feature --title "T" --body-file /tmp/body.md` returns null.
2. Allowed (after the heredoc-stripping fix): a heredoc to an absolute path outside the repo whose body contains the text "git restore and gh issue are blocked" followed by `&& gh pr create --body-file /tmp/body.md` returns null.
3. Still blocked: `git restore .` and `gh issue close 1` as real commands.
4. Still blocked: `cat <<EOF > docs/x.md` (write inside the repo).
5. Currently documents the bug (before the fix): the heredoc in test 2 returns a string starting "Housekeeping doesn't delete".
