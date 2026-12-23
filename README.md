# cafe-apps

LEVEL Brew order-ahead (a customer phone app, a counter tablet app and a small sync server) and the team of [Claude Code](https://code.claude.com/docs) agents that builds it. A **Chief of Staff** agent takes your request, asks its questions up front, and hands each piece to the right specialist. The author of a piece of work never approves it.

## Quick start

Needs Node.js 22 (`nvm use`) and pnpm 12 (`corepack enable`).

```sh
pnpm install                    # once
cp .env.example .env            # once; placeholders only, never commit .env
pnpm dev                        # phone http://localhost:5173, tablet http://localhost:5174
claude --agent chief-of-staff   # run the agent team; describe what you want
```

Use `localhost`, not `127.0.0.1`. For a phone or iPad on your Wi-Fi, see [Running the apps](docs/guides/running-the-apps.md).

Every merge to `main` also publishes both apps to GitHub Pages at https://ranjitjc.github.io/cafe-apps/ (phone in `phone/`, tablet in `tablet/`). Pages serves files only, so the order server isn't there: the published apps show their screens and offline states, and can't take orders, payment or push unless they're pointed at a hosted server. See [The apps on GitHub Pages](docs/guides/github-pages.md), including the one-time setting that turns it on.

## The agents

All in [`.claude/agents/`](.claude/agents/). Each one's full role, and the folder it writes to, is in [The agent team](docs/guides/agents.md).

| Agent | Phase | What it does |
| --- | --- | --- |
| [Chief of Staff](.claude/agents/chief-of-staff.md) | All | Clarifies, plans, briefs the others and routes issues; never does the work itself |
| [Requirements](.claude/agents/requirements.md) | Define | Functional and non-functional requirements and user stories |
| [UX](.claude/agents/ux.md) | Design | Users, flows, screen states and copy |
| [Design Systems](.claude/agents/design-systems.md) | Design | Owns `docs/design-system/`: tokens, components, patterns |
| [UI](.claude/agents/ui.md) | Design | HTML designs for every screen and state |
| [Architect](.claude/agents/architect.md) | Design | Architecture overview and decision records (ADRs) |
| [Backend Build](.claude/agents/backend-build.md) | Develop | The server, the shared orders package, the workspace and CI |
| [Frontend Build](.claude/agents/frontend-build.md) | Develop | The design system in code and the phone and tablet apps |
| [Test Author](.claude/agents/test-author.md) | Develop | End-to-end acceptance tests in `e2e/` |
| [Code Reviewer](.claude/agents/code-reviewer.md) | Develop | Reviews code and ADRs; reruns every check |
| [QA](.claude/agents/qa.md) | Verify | Checks the work against the brief, designs and WCAG 2.2 AA |
| [Release](.claude/agents/release.md) | Release | Changelog, release notes, versions and a rollback plan |
| [Release Reviewer](.claude/agents/release-reviewer.md) | Release | Eight-check release gate: GO or NO-GO |
| [Operations](.claude/agents/operations.md) | Operate | Dependency scans, issues, runbook and incident reports |
| [Housekeeping](.claude/agents/housekeeping.md) | Any | Branch, commit, push and pull-request chores on Haiku |

## The life cycle

The team covers seven phases. The author of a piece of work never approves it.

| Phase | Agents | Checkpoint before moving on |
| --- | --- | --- |
| Prepare | Chief of Staff, using `CLAUDE.md` | You approve the plan and its tier (Small, Standard or Risky) |
| Define | Requirements | QA passes the requirements; you approve the acceptance criteria |
| Design | UX, Design Systems, UI; Architect for technical decisions and the milestones | QA passes the designs; Code Reviewer approves the ADRs; you approve the ADRs and milestones before code |
| Develop | One milestone at a time, tests first: Backend Build first when the server or sync changes, then Frontend Build and Test Author side by side | The checks pass; you look at each milestone; Code Reviewer approves |
| Verify | QA (reruns the suite, accessibility, the sync check) | QA passes |
| Release | Release, only when you type `/release` | Release Reviewer says GO; you tag and merge |
| Operate | Operations, on a schedule | Findings go back to the Chief of Staff as new work |

For a new feature the design work usually runs: UX (flows, states, copy), then Design Systems (component spec), then UI (HTML designs), then Design Systems (review and decisions on proposed additions), then QA. The Chief of Staff plans the order from the agents' descriptions.

## Docs

| Read this | For |
| --- | --- |
| [The agent team](docs/guides/agents.md) | How to run the agents, each role in full, where each one's work goes, adding an agent |
| [How the agents work together](docs/guides/how-the-agents-work.md) | Diagrams of one step, the whole life cycle and how decisions are made, and who decides what |
| [Checkpoints, milestones and guards](docs/guides/checkpoints.md) | The three tiers, where you sign off, milestones, what the hooks enforce and what happens when one blocks |
| [Agent dashboard](docs/guides/agent-dashboard.md) | A local page with each agent's status, progress, live log and a timeline of the whole run (`pnpm agents:dashboard`) |
| [Running the apps](docs/guides/running-the-apps.md) | Running on this computer and on your Wi-Fi, fixing a page that won't load, network security |
| [The apps on GitHub Pages](docs/guides/github-pages.md) | The deploy workflow, turning Pages on, what works without the server, pointing it at a hosted server |
| [Testing and QA](docs/guides/testing.md) | The automated checks, CI, the end-to-end suite, running QA, checks only a person can do |
| [`CLAUDE.md`](CLAUDE.md) | The short rules every agent session reads first |
| [Decision records](docs/adr/README.md) | Why the stack, sync, storage, push and passcode work the way they do |
| [Build notes](docs/build/order-ahead.md) | Package APIs, the sync protocol, and how each screen maps to the code |
| [Runbook](docs/operate/runbook.md) | What to do when something goes wrong at the cafe |

## Contributing

Every change goes through a pull request. Never commit or push directly to `main`: create a branch, push it, and open a PR for review.

## License

Licensed under the Apache License, Version 2.0. See [LICENSE](LICENSE) and [NOTICE](NOTICE).

The sample menu, the "LEVEL Brew" name and any logo are not licensed for use as trademarks or branding. The license grants no trademark rights (Apache-2.0 section 6).
