**Agent role:** build  
**Task:** README: how to run e2e and QA (carried over from the Phase 5 close-out)  
**Final status:** Final report saved  
**Date:** 2026-12-09

---

I added the e2e, automated-check and QA sections to `/Users/ranjit/dev/git/cafe-apps/README.md` and committed it locally as `b9b85f6` on `claude/order-ahead-phase5`. I did not push. The commit changes only `README.md` (64 lines added, none removed) and carries the `Co-Authored-By` trailer. The tree is clean afterwards, and I didn't stage `.env` or `.DS_Store`.

**What I added**
The three new sections sit between "Running the apps" and "Adding a new agent", and nothing existing was edited.
1. **Running the automated checks:**
   - A table of `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build` and `pnpm tokens:check`, with what each covers.
   - It notes that `pnpm lint` shows 19 known react-refresh warnings in `apps/phone/src` and no errors.
   - It shows how to run one package (`pnpm --filter @kirks/phone test`) and lists the five package names.
2. **Running the end-to-end tests:**
   - Prerequisites and commands: `nvm use`, `pnpm install`, `pnpm test:e2e:install`, `pnpm test:e2e`, `pnpm test:e2e -g "C4"` (marked "partial" in the index) and `pnpm test:e2e:latest`.
   - What a run does: it starts its own server, apps and temporary database, so `pnpm dev` isn't needed.
   - Where results go: `e2e/runs/<date>_<time>_<sha>/`, which files are committed, what stays local, the index in `e2e/runs/README.md`, and that runs are never overwritten.
   - A link to `docs/build/order-ahead.md` §12 for the coverage table and the limits.
3. **Running QA:**
   - How to start the review, either from a normal `claude` session or with `claude --agent chief-of-staff`.
   - What to give the QA agent: the brief, the contract (§4 and §5 as the sync-check checklist), the build notes, the e2e history and the Phase 5 reports.
   - What it returns: a verdict and an issues table, each issue with an owner.
   - A manual-checks checklist linking to `docs/reviews/order-ahead-phase5/README.md#manual-checks-for-the-user`.

**How I checked the commands**
- I read `package.json`, `e2e/run.ts`, `e2e/latest.ts`, the e2e config and the per-package scripts.
- I ran `pnpm test:e2e:latest`, `pnpm tokens:check`, `pnpm --filter @kirks/phone typecheck` and `pnpm prettier --check README.md`. All passed.
- I did not run `pnpm test:e2e`, as you asked. `pnpm lint`, `pnpm test` and `pnpm build` were not re-run; they are documented from the root scripts.
- Node 22 is needed for these. The shell defaults to Node 20.20.2, so run `nvm use` first.

**Things to check**
- I wrote that QA "can write only in `tests/qa/` and `docs/qa/`" rather than "read-only", because that is what the agent's guard hook allows. Say so if you want the wording changed.
- Saved QA reviews go to `docs/qa/<feature>/reviews/`, as the existing README table says. No `docs/qa/` folder exists yet in the repo.
- The QA example prompts ("run the phone-tablet sync check", "run QA Checkpoint 6 for order-ahead") are my own wording, not from the agent file.

No open questions.
