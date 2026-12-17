# cafe-apps

A team of [Claude Code](https://code.claude.com/docs) subagents that work together on product work. A **Chief of Staff** agent takes your request, asks its clarifying questions up front, and hands each piece to the right specialist. More specialists will be added over time.

All agent definitions live in [`.claude/agents/`](.claude/agents/).

## The agents

| Agent | File | Role | Status |
| --- | --- | --- | --- |
| Chief of Staff | [`chief-of-staff.md`](.claude/agents/chief-of-staff.md) | Orchestrator. Clarifies the request in one batch of questions, plans the order of work, briefs and delegates to specialists, answers or escalates their questions, sends issues back to the agent responsible, and closes with a short summary. It coordinates only and never does design or implementation itself. | Available |
| UX | [`ux.md`](.claude/agents/ux.md) | UX specialist. Covers who the users are and what they want, user journeys and flows, screen states (empty, loading, error, success, partial, permission denied), and interface copy. Produces user and flow specs, state inventories, and copy decks. Returns open questions instead of guessing. | Available |
| UI | [`ui.md`](.claude/agents/ui.md) | Visual design specialist. Turns the UX docs (flows, state inventory, copy deck) into visual designs for every state. Follows the design system in `docs/design-system/` and the Design Systems agent's component spec for the feature. It doesn't edit the system: anything new it needs is marked **Proposed addition** for the Design Systems agent to decide on. Delivers each screen as a self-contained HTML file in `docs/ui/<feature>/` that you can open in a browser to preview. Returns open questions instead of guessing. | Available |
| Design Systems | [`design-systems.md`](.claude/agents/design-systems.md) | Design-system expert and owner of `docs/design-system/`: tokens, components, patterns and usage rules. Sets up the system when there isn't one, tells UI which existing components and tokens to use for each screen and state of a feature (and how), reviews HTML designs for correct use of the system, and accepts or rejects proposed additions. Always checks what already exists before proposing anything new, following a reuse ladder (existing part, then a variant, then a combination, and only then something new). Returns open questions instead of guessing. | Available |
| Build | [`build.md`](.claude/agents/build.md) | Engineering implementation expert. Reads the design system and the UI designs and turns them into working, tested code: first the design system's tokens and components as a code library (tokens kept under the same role names as `tokens.css`), then the product screens built from that library, with every state from the UX state inventory and the copy deck word for word. It doesn't redesign anything: gaps go back through the Chief of Staff to Design Systems, UI or UX. It doesn't pick the tech stack on its own; if the brief and the repo don't fix one, it returns a question with a recommendation. Reports real build and test results. Returns open questions instead of guessing. | Available |
| QA | [`qa.md`](.claude/agents/qa.md) | Reviewer. Checks the other agents' work, including Build's code, against the project brief, the "Done means" criteria, the UX docs, the design system, and accessibility (WCAG 2.2 AA checks on the HTML designs and the code). Writes and keeps Playwright checks for each feature in `tests/qa/<feature>/` (axe-core accessibility scan, target size, visible focus, reflow at 320 px, every state and the copy deck text), runs them against the designs or the running app, and saves every run and review in `docs/qa/<feature>/` so they can be rerun and looked up later. Gives one verdict (pass, pass with fixes, or fail) and, for each issue, says what's wrong, where it is (file and location), and which agent owns the fix, so the Chief of Staff can route it. A guard hook lets it write only in `tests/qa/` and `docs/qa/` and run only its checks, so it can't change the work it reviews. | Available |
| Housekeeping | [`housekeeping.md`](.claude/agents/housekeeping.md) | Git and GitHub chores on Haiku: a branch, a commit, a push, or a pull request with the title and description its brief gives. It doesn't read specs, design, write code or review anything. | Available |
| Requirements | [`requirements.md`](.claude/agents/requirements.md) | Define phase. Turns the brief into numbered functional requirements (`FR-…`), non-functional requirements (`NFR-…`, including speed, offline, security, privacy, accessibility and reliability) and user stories (`US-…`) with acceptance criteria, plus a traceability table, in `docs/requirements/<feature>/`. QA checks them before design starts. | Available |
| Architect | [`architect.md`](.claude/agents/architect.md) | Design phase, technical side. Keeps `docs/architecture/overview.md` and writes one ADR per technical decision in `docs/adr/`, naming the requirements each one answers and its security and privacy effects. The Code Reviewer reviews each ADR before Build relies on it. | Available |
| Code Reviewer | [`code-reviewer.md`](.claude/agents/code-reviewer.md) | Reviews Build's and Test Author's code before QA: correctness, fit with the ADRs, tests and security. Reruns every check itself and gives APPROVED or CHANGES NEEDED with an owner for each issue. Also reviews ADRs. A guard hook lets it write only in `docs/reviews/`. | Available |
| Test Author | [`test-author.md`](.claude/agents/test-author.md) | Writes the end-to-end acceptance tests in `e2e/` from the requirements, user stories and the order contract, separately from Build, so the code isn't only checked by tests its author wrote. Never weakens a test to make it pass. | Available |
| Release | [`release.md`](.claude/agents/release.md) | Prepares a release: the root `CHANGELOG.md`, release notes in `docs/releases/<version>.md`, version numbers, and a deploy and rollback checklist. It never commits, tags, pushes, merges or deploys; you do. | Available |
| Release Reviewer | [`release-reviewer.md`](.claude/agents/release-reviewer.md) | Release gate: eight checks (changelog against the commits, reviews passed, checks rerun, versions, no secrets and no known advisories, migrations and backup, ship and rollback steps, true notes) and a GO or NO-GO. | Available |
| Operations | [`operations.md`](.claude/agents/operations.md) | Operate phase. Runs the dependency and advisory scans, reads GitHub issues, keeps the runbook in `docs/operate/`, writes incident reports, and turns what it finds into ideas for the next round. It never changes GitHub. | Available |

The Chief of Staff delegates by role, not by name. It picks whichever available agent's description best fits each task, and tells you when a role is missing instead of inventing one.

## Where the work goes

| Folder | Written by | What's in it |
| --- | --- | --- |
| `docs/ux/<feature>/` | UX | Users and goals, flow, state inventory, copy deck, open questions. `flow.md` is an index; each section is its own file in `flow/`. |
| `docs/design-system/` | Design Systems | The version and foundations (`README.md`, one file per foundation in `foundations/`), the changelog (`CHANGELOG.md`), every value as a CSS variable (`tokens.css`), the component catalogue with variants, states and usage rules (`components.md`, one file per component in `components/`), and recurring patterns such as forms and empty, loading and error states (`patterns.md`, one file per pattern in `patterns/`). Only the Design Systems agent writes here. |
| `docs/design-system/features/<feature>.md` | Design Systems | The component spec for one feature: which components, variants and tokens each screen and state should use, how to use them, and any proposed additions. UI designs from it. |
| `docs/ui/<feature>/` | UI | One HTML preview per screen, showing every state, plus an `index.html` that links them all. Open it in any browser; no build or server needed. |
| `packages/design-system/`, `apps/<app>/` (default; the brief or existing code can set another layout) | Build | The design system in code (tokens generated or copied from `docs/design-system/tokens.css`, and the components), and one folder per product app, built from it, with tests. Created only once the tech stack is confirmed. |
| `docs/build/<feature>.md` | Build | Implementation notes for a feature (an index; one file per section in `docs/build/<feature>/`): what was built and where, how to install, run, test and build it, how each screen and state maps to the code, the design-system version used, and open gaps and placeholders. |
| `tests/qa/<feature>/` | QA | Playwright checks, one spec per screen, built from the UX state inventory, copy deck and design system. The shared checks and runner around them are in `tests/qa/` (see [`tests/qa/README.md`](tests/qa/README.md)). |
| `docs/qa/<feature>/runs/` | QA (the runner) | One folder per run of the checks: `summary.md`, `results.json` and screenshots of failures, plus `index.md` listing every run. |
| `docs/requirements/<feature>/` | Requirements | `functional.md`, `non-functional.md`, `user-stories.md` and `traceability.md` (requirement to design, code and test). |
| `docs/architecture/overview.md`, `docs/adr/` | Architect | The system overview and one decision record per technical choice. ADRs 0001 to 0005 record the decisions already built. |
| `e2e/` (not `e2e/runs/`) | Test Author | The end-to-end acceptance suite. `e2e/runs/` is written by the runner. |
| `docs/reviews/<phase>/` | Reviewers and other agents | One report per agent run, `NN-<role>-<task>.md`. |
| `CHANGELOG.md`, `docs/releases/` | Release | The changelog and one release-notes file per version. |
| `docs/operate/` | Operations | `runbook.md`, scan reports in `reports/` and incident reports in `incidents/`. |
| `.github/workflows/` | Build | CI on every pull request, and a weekly dependency scan. |
| `docs/qa/<feature>/reviews/` | QA | Each review: verdict, the run it relied on, and the issues table with owners. QA replies to the Chief of Staff with a five-line summary and the report's path; the Chief of Staff routes each issue to the owning agent. |

**Why the big docs are split:** each agent run starts fresh and reads what it needs, so one file per section lets a run read only the part it works on. The index at the old path lists every section file.

### Who owns the design system

The Design Systems agent is the only one that writes to `docs/design-system/`, so the system has one owner and grows on purpose. UI reads it and follows it; when UI needs something the system doesn't have, it marks it **Proposed addition** in the design and the Design Systems agent accepts or rejects it. QA names Design Systems as the owner of any issue in the system itself, UI as the owner of a screen that uses the system wrongly, and Build as the owner of any issue in the code.

The Build agent implements the system in code under the same token and component names, so `docs/design-system/` stays the source and the code follows it. Build never edits the system or the designs: when it finds a gap, it returns a question naming the owner, and the Chief of Staff routes it.

### The life cycle

The team covers seven phases. The author of a piece of work never approves it.

| Phase | Agents | Checkpoint before moving on |
| --- | --- | --- |
| Prepare | Chief of Staff, using `CLAUDE.md` | You agree the plan |
| Define | Requirements | QA passes the requirements |
| Design | UX, Design Systems, UI; Architect for technical decisions | QA passes the designs; Code Reviewer approves the ADRs |
| Develop | Build and Test Author, side by side | Code Reviewer approves |
| Verify | QA (reruns the suite, accessibility, the sync check) | QA passes |
| Release | Release | Release Reviewer says GO; you tag and merge |
| Operate | Operations, on a schedule | Findings go back to the Chief of Staff as new work |

For a new feature the design work usually runs: UX (flows, states, copy), then Design Systems (component spec), then UI (HTML designs), then Design Systems (review and decisions on proposed additions), then QA. The Chief of Staff plans the order from the agents' descriptions.

## How to use them

1. Install [Claude Code](https://code.claude.com/docs) and clone this repo.
2. From the repo root, start Claude Code with the Chief of Staff as the main session:

   ```sh
   cd cafe-apps
   claude --agent chief-of-staff
   ```

3. Describe what you want. The Chief of Staff will ask its questions first, show you a short plan, and then run the specialists.

**Why run it as the main session?** Ordinary subagents can't start other agents, and they can't ask you questions directly. The orchestrator needs to do both, so it has to be the session you talk to, not a subagent called from another session.

**Running the QA checks yourself.** From the repo root, with Node.js 20 or later: `npm --prefix tests/qa ci` and `npm --prefix tests/qa run setup` once, then `npm --prefix tests/qa run qa -- <feature>`. Results land in `docs/qa/<feature>/runs/`. See [`tests/qa/README.md`](tests/qa/README.md).

**Guard hooks need a trusted folder.** The QA agent's guard is a hook in its frontmatter, and Claude Code only runs a project agent's hooks after you accept the workspace trust dialog for this repo. Without that, QA still runs but nothing stops it writing outside `tests/qa/` and `docs/qa/`. The Code Reviewer, Test Author, Release, Release Reviewer and Operations agents have the same kind of guard (`.claude/hooks/role-guard.mjs`); `pnpm test:scripts` tests both guards.

You can still call a specialist on its own from a normal `claude` session in this repo, for example "use the ux agent to map the onboarding flow", then "use the design-systems agent to spec the onboarding components", then "use the ui agent to design the onboarding screens", then "use the build agent to implement the onboarding screens", then "use the qa agent to review the onboarding work".

## Running the apps

LEVEL Brew order-ahead: a customer phone app, a counter tablet app and a small sync server, all TypeScript, in one pnpm workspace. Build notes, package APIs and the sync protocol: [`docs/build/order-ahead.md`](docs/build/order-ahead.md).

Needs Node.js 22 (`.nvmrc`; `nvm use`) and pnpm 12 (`corepack enable`). Fonts (Public Sans and Fraunces) and icons are in the repo; the apps request no third-party fonts.

```sh
pnpm install          # once
cp .env.example .env  # once; placeholders only, never commit .env
pnpm dev              # phone http://localhost:5173, tablet http://localhost:5174, server ws://localhost:8787/ws
pnpm dev:lan          # same, for a phone or iPad on your Wi-Fi: needs BARISTA_PASSCODE in .env, prints the addresses to open
pnpm test             # unit tests (Vitest, Testing Library, axe), token drift and Tailwind token checks
pnpm typecheck
pnpm lint             # ESLint + Prettier
pnpm build
pnpm tokens           # regenerate packages/design-system/src/tokens/ from docs/design-system/tokens.css
```

`pnpm dev:lan` is the same as `pnpm dev`, but for phones and iPads on your Wi-Fi (see below). `pnpm dev` and `pnpm dev:lan` can't run at the same time: stop one before starting the other.

### On this machine

Open **`http://localhost:5173`** (phone app) and **`http://localhost:5174`** (tablet app). Use `localhost`, not `127.0.0.1`: the dev server may listen only on the IPv6 form of localhost, so `http://127.0.0.1:5173` can be refused while `http://localhost:5173` works.

### From a phone or iPad on the same Wi-Fi

1. In `.env`, set `BARISTA_PASSCODE` to 6 to 8 digits (8 recommended). The server won't start on the network without it, and `pnpm dev:lan` checks first.
2. Run `pnpm dev:lan`.
3. Open the two addresses it prints on the other device, for example `http://192.168.1.20:5173` (phone app) and `http://192.168.1.20:5174` (tablet app). The tablet asks for the passcode the first time.

`pnpm dev:lan` finds this computer's local address (Wi-Fi first), starts the server on all network addresses (`HOST=0.0.0.0`) with those two app addresses allowed for this run (`ALLOWED_ORIGINS`, added to any you already list in `.env`), and starts both apps in network mode (`vite --host`). It does not change `.env`, never prints the passcode, and stops everything on Ctrl+C. If it picks the wrong address, give it yours: `LAN_IP=192.168.1.20 pnpm dev:lan`. `pnpm dev:lan --dry-run` shows the plan and starts nothing.

**Doing it by hand instead.** Put these in `.env` (use your own address; on a Mac, `ipconfig getifaddr en0` prints it):

```
HOST=0.0.0.0
BARISTA_PASSCODE=<6 to 8 digits>
ALLOWED_ORIGINS=http://192.168.1.20:5173,http://192.168.1.20:5174
```

Then run these three, each in its own terminal:

```sh
pnpm --filter @levelbrew/server dev
pnpm --filter @levelbrew/phone dev:lan
pnpm --filter @levelbrew/tablet dev:lan
```

`ALLOWED_ORIGINS` takes full addresses (with `http://` and the port), separated by commas, no wildcards. Leave `VITE_SYNC_URL` as it is: an address with `localhost` is switched to the address of the page that is open.

### If it doesn't load

| What you see | Likely cause and fix |
| --- | --- |
| Blank page on the phone or iPad | An app error on plain HTTP. Open the page's console (Safari: Develop menu, or Web Inspector on a Mac with the iPad plugged in) and report the message. The apps are built to work without the secure-browser features that plain HTTP lacks. |
| Page loads but says offline or "Getting ready" never ends | The server isn't reachable or refuses the page. Check the server terminal. Check that `/health` opens: `http://<your address>:8787/health`. |
| Server log says "refused a WebSocket from origin ..." | That page's address isn't in `ALLOWED_ORIGINS`. `pnpm dev:lan` adds the two app addresses itself; with the manual setup, add the exact address from the log and restart the server. |
| It worked yesterday, not today | This computer's address changed (new Wi-Fi or router restart). Press Ctrl+C, run `pnpm dev:lan` again and open the new addresses. |
| Nothing loads from the other device | The computer's firewall may block incoming connections (macOS: allow Node when asked). Also check both devices are on the same Wi-Fi, and that the router doesn't isolate devices ("client isolation", often on guest networks). |
| Works on some Wi-Fi, not others | A VPN on either device can hide the local network. Turn it off while testing. |
| "Found another Vite dev process" | `pnpm dev` is still running. Stop it first. |

### Security on a network

Plain HTTP on a local network sends the passcode and the tablet's sign-in token unencrypted, so anyone on that network who can capture traffic could read them. Use a network you trust (not a guest or public Wi-Fi), and use HTTPS if the network isn't yours alone. Web push notifications also need HTTPS (and, on iPhone, adding the site to the Home Screen), so they don't work over plain `http://192.168...`; the in-app status updates still do.

**Barista passcode.** `BARISTA_PASSCODE` is one cafe passcode of 6 to 8 digits. With it set, the server accepts the barista role only from a tablet that has entered it: the tablet shows a passcode step on its start screen the first time, the server then gives that browser a long-lived device token (kept in its localStorage, never expiring), and phones never need it. Five wrong tries lock the whole cafe out of the passcode step for one minute (a line in the server log, never the digits); the count of wrong tries also starts again after 15 minutes with no wrong try, and a server restart clears the count and any lockout. It applies in every mode, `DEV_TOOLS=1` included. With no passcode and `HOST=127.0.0.1`, nothing changes and the passcode step never shows. **To sign every tablet out** (a lost tablet, a former employee), change `BARISTA_PASSCODE` in `.env` and restart the server; restarting with the same passcode signs nobody out, and one tablet cannot be revoked on its own. **Use HTTPS if the network isn't yours alone:** on plain HTTP (`ws://`), the passcode and the device token cross the network unencrypted, so someone on the same network who can capture traffic can read them. The passcode keeps a customer on the cafe Wi-Fi from using the tablet's role; it is not strong protection on an untrusted network. Keep `.env` out of source control and shared folders, as it holds the passcode in plain text.

The server keeps orders in SQLite at `apps/server/data/orders.db` (gitignored; delete the file to start empty). Web push is off until you run `pnpm --filter @levelbrew/server vapid` and paste the printed lines into `.env`. `DEV_TOOLS=1` (off by default; `.env.example` ships `DEV_TOOLS=0`) is needed for the apps' `?dev` panel: with it, the panel can fail the next payment, move the server clock and drop connections; without it, `?dev` shows nothing in a built app. With a barista passcode set, only a signed-in tablet's `?dev` panel works; the phone's `?dev` panel does not. Server details, env vars and the protocol: [`docs/build/order-ahead.md`](docs/build/order-ahead.md) §4 and §9.

| Folder | What it is |
| --- | --- |
| `packages/orders` | The one orders package: types, the order state machine, all wording, the sync protocol |
| `packages/design-system` | Design system 0.3.2 in code: generated tokens, the token-only Tailwind theme, React components and patterns |
| `apps/phone` | Customer phone app (mobile website), Vite + React |
| `apps/tablet` | Counter tablet app (full screen in the browser), Vite + React |
| `apps/server` | Local order server: WebSockets (`ws`), SQLite (`node:sqlite`), scheduler, stubbed payment, web push |

## Running the automated checks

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

**In CI.** `.github/workflows/ci.yml` runs install, typecheck, lint, test, tokens:check, build and both end-to-end suites on every pull request, and keeps each e2e run's records for 14 days. `.github/workflows/dependency-scan.yml` runs `pnpm audit` every Monday and fails on a high or critical advisory.

To run one package, filter by name: `pnpm --filter @levelbrew/phone test` (also `typecheck` and `build`). The names are `@levelbrew/phone`, `@levelbrew/tablet`, `@levelbrew/server`, `@levelbrew/orders` and `@levelbrew/design-system`.

## Running the end-to-end tests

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

**Where results go.** Every `pnpm test:e2e` creates a new folder, `e2e/runs/<date>_<time>_<sha>/` (a `-2`, `-3` suffix if the name is taken), and adds a row at the top of the index, [`e2e/runs/README.md`](e2e/runs/README.md). Runs are never overwritten or deleted. Each folder holds `summary.md`, `results.json`, `results.xml` and an HTML report (`report/index.html`), and these are committed. Traces, videos and screenshots of failed tests stay local and are ignored by git; open a failed run's report with `pnpm exec playwright show-report e2e/runs/<folder>/report`. The command exits non-zero if any test fails, and still records the run. To keep a run, `git add` the new folder and the index, and commit. A run on a clean tree after the code is committed is the most useful, because the commit in its name is then the code that ran.

**What it covers and what it doesn't.** The row-by-row coverage table, the rows left to unit tests, and the known limits (no real push, no real devices) are in [`docs/build/order-ahead.md`](docs/build/order-ahead.md) section 12.

## Running QA

The QA agent ([`qa.md`](.claude/agents/qa.md)) reviews the code against the brief, the order contract, the design system and WCAG 2.2 AA, and gives a verdict. It can write only in `tests/qa/` and `docs/qa/` (see the guard-hook note under "How to use them"), so it can't change the work it reviews.

**Start a review.** Either call it from a normal `claude` session in this repo, or ask the Chief of Staff, which routes each issue to its owner:

```sh
claude                              # then: "use the qa agent to review the order-ahead code and run the phone-tablet sync check"
claude --agent chief-of-staff       # then: "run QA Checkpoint 6 for order-ahead"
```

**What to give it:**

- the brief: [`docs/briefs/order-ahead.md`](docs/briefs/order-ahead.md)
- the contract: [`docs/ux/order-ahead/order-contract.md`](docs/ux/order-ahead/order-contract.md). Its section 4 (mirror table) and section 5 (shared exceptions) are the checklist for the phone-tablet sync check.
- the build notes: [`docs/build/order-ahead.md`](docs/build/order-ahead.md), with the phone and tablet notes beside it
- the e2e history: [`e2e/runs/README.md`](e2e/runs/README.md), and the e2e coverage table (section 12 of the build notes), so it knows which rows are already checked and which are not
- the Phase 5 reports: [`docs/reviews/order-ahead-phase5/README.md`](docs/reviews/order-ahead-phase5/README.md)

For the cross-device sync check, tell it to run the apps (`pnpm dev`, with the phone and tablet open side by side) and to walk the contract's section 4 and 5 rows against them. The e2e suite is evidence for the rows it covers.

**What it returns.** One verdict (pass, pass with fixes, or fail) and an issues table: what is wrong, where (file and location), and which agent owns the fix. The review is saved in `docs/qa/<feature>/reviews/`. The Chief of Staff sends each issue back to its owner.

**Checks only a person can do.** QA can't do these; the full list is in the Phase 5 [manual checks](docs/reviews/order-ahead-phase5/README.md#manual-checks-for-the-user):

- [ ] Phone at 390 x 844 and tablet at 1194 x 834 against the real server (`pnpm dev`)
- [ ] Keyboard use: focus is never hidden under sticky parts
- [ ] Screen readers: VoiceOver (iPhone and iPad Safari), TalkBack (Android Chrome), NVDA (Chrome and Firefox)
- [ ] Voice control ("Refund this item", "Add 5 min")
- [ ] 200% text, 320 px width and reduced motion
- [ ] Real-device push (needs HTTPS; on iPhone, add the site to the Home Screen)
- [ ] Placeholders: set the real opening hours, sample menu and cafe time zone in `.env`

## Adding a new agent

1. Create a Markdown file in `.claude/agents/`, named after the role (for example `backend.md`).
2. Start it with frontmatter:

   ```markdown
   ---
   name: backend
   description: Backend specialist. Use for ... It does not ...
   tools: Read, Glob, Grep, Write, Edit
   model: inherit
   ---
   ```

   - `name` is the agent's id, matching the file name.
   - `description` is what the Chief of Staff reads to decide when to delegate to this agent. Say clearly what it handles, what it produces, and what it does not do.
   - `tools` lists only the tools the role needs.
3. Below the frontmatter, write the agent's instructions: its job, the deliverables it produces and where it saves them, and its hard rules.
4. Follow the team pattern: when something blocks it or is ambiguous, the agent stops and returns numbered questions with a recommended default for each, instead of guessing. The Chief of Staff answers them or brings them to you.
5. Add the agent to the table above.
6. Open a pull request (see below).

No change to the Chief of Staff is needed. It picks up new agents from their descriptions.

## Contributing

Every change goes through a pull request. Never commit or push directly to `main`: create a branch, push it, and open a PR for review.

## License

Licensed under the Apache License, Version 2.0. See [LICENSE](LICENSE) and [NOTICE](NOTICE).

The sample menu, the "LEVEL Brew" name and any logo are not licensed for use as trademarks or branding. The license grants no trademark rights (Apache-2.0 section 6).
