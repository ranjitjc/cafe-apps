# Testing and QA

> Part of the [README](../../README.md). The automated checks, CI, the end-to-end suite, how to run QA, and the checks only a person can do.

## Contents

- [The automated checks](#the-automated-checks)
- [The end-to-end tests](#the-end-to-end-tests)
- [Running QA](#running-qa)

## The automated checks

From the repo root, after `nvm use` and `pnpm install`:

| Command | What it covers |
| --- | --- |
| `pnpm typecheck` | TypeScript in every package and app |
| `pnpm lint` | ESLint, then Prettier (`--check`). It reports 19 known `react-refresh/only-export-components` warnings in `apps/phone/src` and no errors. |
| `pnpm test` | Unit and component tests in every package (Vitest, Testing Library, axe), one package at a time |
| `pnpm build` | Builds every package and app |
| `pnpm tokens:check` | Fails if the generated tokens differ from `docs/design-system/tokens.css` (`pnpm tokens` regenerates them); also runs `fonts:check` and the phone's `icons:check` (below) |
| `pnpm fonts:check` | Fails if a font copy in `apps/*/public/fonts/` differs from `packages/design-system/src/fonts/` (`pnpm fonts` copies them; `pnpm dev` and `pnpm build` do it first) |
| `pnpm --filter @levelbrew/phone icons:check` | The icon drift check: fails if the icon SVG sources, manifest, `<meta name="theme-color">`, favicon files or exported PNG pixels no longer match the role colors in `docs/design-system/tokens.css` or the copy deck. `pnpm --filter @levelbrew/phone icons` re-exports them from `docs/brand/level-brew/icon/` (needs Chromium once: `pnpm test:e2e:install`) |

**In CI.** `.github/workflows/ci.yml` runs install, typecheck, lint, test, tokens:check, build and both end-to-end suites on every pull request, and keeps each e2e run's records for 14 days. `.github/workflows/dependency-scan.yml` runs `pnpm audit` every Monday and fails on a high or critical advisory. `.github/workflows/pages.yml` publishes the apps to GitHub Pages after each merge to `main` and runs no checks of its own ([The apps on GitHub Pages](github-pages.md)).

To run one package, filter by name: `pnpm --filter @levelbrew/phone test` (also `typecheck` and `build`). The names are `@levelbrew/phone`, `@levelbrew/tablet`, `@levelbrew/server`, `@levelbrew/orders` and `@levelbrew/design-system`.

## The end-to-end tests

A Playwright suite (19 tests) drives a phone and a tablet together through the real server and checks that they agree. Each run starts its own server, builds and serves both apps on free ports, and uses a temporary SQLite database, so you don't start `pnpm dev` first and your `.env` and local data are not touched.

```sh
nvm use                       # Node 22
pnpm install
pnpm test:e2e:install         # once: downloads Chromium
pnpm test:e2e                 # whole suite, about 35 s
pnpm test:e2e -g "C4"         # only tests whose name matches; the run is marked "partial"
pnpm test:e2e:latest          # print the summary of the newest recorded run
pnpm test:e2e:passcode        # 4 more tests, run on their own: a server with BARISTA_PASSCODE set (not recorded in e2e/runs)
```

**Where results go.** Every `pnpm test:e2e` creates a new folder, `e2e/runs/<date>_<time>_<sha>/` (a `-2`, `-3` suffix if the name is taken), and adds a row at the top of the index, [`e2e/runs/README.md`](../../e2e/runs/README.md). Runs are never overwritten or deleted. Each folder holds `summary.md`, `results.json`, `results.xml` and an HTML report (`report/index.html`), and these are committed. Traces, videos and screenshots of failed tests stay local and are ignored by git; open a failed run's report with `pnpm exec playwright show-report e2e/runs/<folder>/report`. The command exits non-zero if any test fails, and still records the run. To keep a run, `git add` the new folder and the index, and commit. A run on a clean tree after the code is committed is the most useful, because the commit in its name is then the code that ran.

**What it covers and what it doesn't.** The row-by-row coverage table, the rows left to unit tests, and the known limits (no real push, no real devices) are in [`docs/build/order-ahead.md`](../build/order-ahead.md) section 12.

## Running QA

The QA agent ([`qa.md`](../../.claude/agents/qa.md)) reviews the code against the brief, the order contract, the design system and WCAG 2.2 AA, and gives a verdict. It can write only in `tests/qa/` and `docs/qa/` (see the guard-hook note in [The agent team](agents.md#how-to-use-them)), so it can't change the work it reviews.

**Start a review.** Either call it from a normal `claude` session in this repo, or ask the Chief of Staff, which routes each issue to its owner:

```sh
claude                              # then: "use the qa agent to review the order-ahead code and run the phone-tablet sync check"
claude --agent chief-of-staff       # then: "run QA Checkpoint 6 for order-ahead"
```

**What to give it:**

- the brief: [`docs/briefs/order-ahead.md`](../briefs/order-ahead.md)
- the contract: [`docs/ux/order-ahead/order-contract.md`](../ux/order-ahead/order-contract.md). Its section 4 (mirror table) and section 5 (shared exceptions) are the checklist for the phone-tablet sync check.
- the build notes: [`docs/build/order-ahead.md`](../build/order-ahead.md), with the phone and tablet notes beside it
- the e2e history: [`e2e/runs/README.md`](../../e2e/runs/README.md), and the e2e coverage table (section 12 of the build notes), so it knows which rows are already checked and which are not
- the Phase 5 reports: [`docs/reviews/order-ahead-phase5/README.md`](../reviews/order-ahead-phase5/README.md)

For the cross-device sync check, tell it to run the apps (`pnpm dev`, with the phone and tablet open side by side) and to walk the contract's section 4 and 5 rows against them. The e2e suite is evidence for the rows it covers.

**What it returns.** One verdict (pass, pass with fixes, or fail) and an issues table: what is wrong, where (file and location), and which agent owns the fix. The review is saved in `docs/qa/<feature>/reviews/`. The Chief of Staff sends each issue back to its owner.

**Checks only a person can do.** QA can't do these; the full list is in the Phase 5 [manual checks](../reviews/order-ahead-phase5/README.md#manual-checks-for-the-user):

- [ ] Phone at 390 x 844 and tablet at 1194 x 834 against the real server (`pnpm dev`)
- [ ] Keyboard use: focus is never hidden under sticky parts
- [ ] Screen readers: VoiceOver (iPhone and iPad Safari), TalkBack (Android Chrome), NVDA (Chrome and Firefox)
- [ ] Voice control ("Refund this item", "Add 5 min")
- [ ] 200% text, 320 px width and reduced motion
- [ ] Real-device push (needs HTTPS; on iPhone, add the site to the Home Screen)
- [ ] Placeholders: set the real opening hours, sample menu and cafe time zone in `.env`

**Running the QA checks yourself.** From the repo root, with Node.js 20 or later: `npm --prefix tests/qa ci` and `npm --prefix tests/qa run setup` once, then `npm --prefix tests/qa run qa -- <feature>`. Results land in `docs/qa/<feature>/runs/`. See [`tests/qa/README.md`](../../tests/qa/README.md).
