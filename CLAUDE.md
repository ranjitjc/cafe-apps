# CLAUDE.md

LEVEL Brew order-ahead: a customer phone app, a counter tablet app, a sync server and shared packages, built by a team of Claude Code agents in `.claude/agents/`. `README.md` has the full detail; this file is what every session and agent needs first.

## Commands (repo root, Node 22 from `.nvmrc`, pnpm from `packageManager`)

| Command | What it does |
| --- | --- |
| `pnpm install --frozen-lockfile` | Install everything |
| `pnpm dev` | Phone http://localhost:5173, tablet http://localhost:5174, server ws://localhost:8787/ws |
| `pnpm typecheck` / `pnpm lint` / `pnpm test` | TypeScript, ESLint and Prettier, unit and component tests |
| `pnpm tokens:check` | Code tokens, fonts and icons still match `docs/design-system/` |
| `pnpm build` | Build every package and app |
| `pnpm agents:dashboard` | Agent dashboard at http://localhost:4317: each agent's status, live log and a timeline (`docs/guides/agent-dashboard.md`) |
| `pnpm test:e2e:install`, then `pnpm test:e2e` and `pnpm test:e2e:passcode` | End-to-end suite: a phone and a tablet against the real server |

CI (`.github/workflows/ci.yml`) runs all of these on every pull request. Each push to `main` publishes both apps to GitHub Pages (`.github/workflows/pages.yml`, ADR 0006, `docs/guides/github-pages.md`); the order server is not deployed there.

## Layout

- `apps/phone`, `apps/tablet` (React, Vite), `apps/server` (Node, WebSockets, SQLite)
- `packages/orders` (statuses, rules, wording and the sync protocol, shared by all three), `packages/design-system` (tokens and components in code)
- `docs/`: `briefs/`, `requirements/`, `ux/`, `design-system/`, `ui/`, `architecture/` and `adr/`, `build/`, `qa/`, `reviews/`, `releases/`, `operate/`, `ideas/`
- `e2e/` acceptance tests, `tests/qa/` QA's own checks, `scripts/` dev tooling

## Rules

- **The user signs off at checkpoints.** The plan (with its tier: Small, Standard or Risky), the requirements, the ADRs and milestones before code, and each milestone. Showing the user is not their yes. See `docs/guides/checkpoints.md`.
- **Build one milestone at a time, tests first.** Each milestone leaves the repo building and tested.
- **Only the user starts a release,** by typing `/release`.
- **Never commit or push to `main`.** Work on a branch; every change reaches `main` through a pull request that the user merges.
- **One owner per folder.** Each agent writes only where its file says (`docs/guides/agents.md`, "The agents" and "Where the work goes"). Report a problem in someone else's work and name its owner; don't fix it yourself. `docs/design-system/` has one writer: the Design Systems agent.
- **Build is two agents.** `frontend-build` owns `packages/design-system/`, `apps/phone/` and `apps/tablet/`; `backend-build` owns `apps/server/`, `packages/orders/`, the root workspace setup, `scripts/` and CI. Where a doc says "Build", it means whichever of the two owns that code.
- **The author never approves their own work.** Code is reviewed by the Code Reviewer, then QA; ADRs by the Code Reviewer; requirements by QA; releases by the Release Reviewer.
- **The order contract is the source of truth** for statuses, transitions and wording (`docs/ux/order-ahead/order-contract.md`). Code uses `@levelbrew/orders`, never a local copy.
- **Technical decisions get an ADR** in `docs/adr/` before code depends on them.
- **Values come from tokens.** `docs/design-system/tokens.css` is the only place raw design values live; `pnpm tokens` regenerates the code copy.
- **Copy is word for word** from the UX copy decks.
- **No secrets in the repo.** `.env` is gitignored; `.env.example` holds placeholders only.
- **Never skip, loosen or delete a test** to get a green run.
- **Ask before deleting anything.**

## Reading the big docs

The UX flows, the order contract, the build notes, `docs/design-system/components.md`, `patterns.md` and the design-system README are an index plus one file per section. Read the index's Contents list, then only the sections you need, and edit the section file, not the index. Never open QA's or e2e's `results.json` files; read the run's `summary.md`.
