# cafe-apps

A team of [Claude Code](https://code.claude.com/docs) subagents that work together on product work. A **Chief of Staff** agent takes your request, asks its clarifying questions up front, and hands each piece to the right specialist. More specialists will be added over time.

All agent definitions live in [`.claude/agents/`](.claude/agents/).

## The agents

| Agent | File | Role | Status |
| --- | --- | --- | --- |
| Chief of Staff | [`chief-of-staff.md`](.claude/agents/chief-of-staff.md) | Orchestrator. Clarifies the request in one batch of questions, plans the order of work, briefs and delegates to specialists, answers or escalates their questions, sends issues back to the agent responsible, and closes with a short summary. It coordinates only and never does design or implementation itself. | Available |
| UX | [`ux.md`](.claude/agents/ux.md) | UX specialist. Covers who the users are and what they want, user journeys and flows, screen states (empty, loading, error, success, partial, permission denied), and interface copy. Produces user and flow specs, state inventories, and copy decks. Returns open questions instead of guessing. | Available |
| UI | [`ui.md`](.claude/agents/ui.md) | Visual design specialist. Turns the UX docs (flows, state inventory, copy deck) into visual designs for every state. Follows the design system in `docs/design-system/` when it exists; when it doesn't, defines layout, typography, colour and spacing and saves them there for later agents to reuse. Delivers each screen as a self-contained HTML file in `docs/ui/<feature>/` that you can open in a browser to preview. Returns open questions instead of guessing. | Available |
| QA | [`qa.md`](.claude/agents/qa.md) | Read-only reviewer. Checks the other agents' work against the project brief, the "Done means" criteria, the UX docs and design system, and accessibility (WCAG 2.2 AA checks on the HTML designs). Gives one verdict (pass, pass with fixes, or fail) and, for each issue, says what's wrong, where it is (file and location), and which agent owns the fix, so the Chief of Staff can route it. It has only Read, Glob and Grep, so it can't change the work it reviews. | Available |

The Chief of Staff delegates by role, not by name. It picks whichever available agent's description best fits each task, and tells you when a role is missing instead of inventing one.

## Where the work goes

| Folder | Written by | What's in it |
| --- | --- | --- |
| `docs/ux/<feature>/` | UX | Users and goals, flow, state inventory, copy deck, open questions |
| `docs/design-system/` | UI | Layout, typography, colour and spacing rules (`README.md`) and the same values as CSS variables (`tokens.css`) |
| `docs/ui/<feature>/` | UI | One HTML preview per screen, showing every state, plus an `index.html` that links them all. Open it in any browser; no build or server needed. |
| _(no files)_ | QA | QA writes nothing. Its report (verdict, issues table, owners) goes back to the Chief of Staff in its reply, which routes each issue to the owning agent. |

## How to use them

1. Install [Claude Code](https://code.claude.com/docs) and clone this repo.
2. From the repo root, start Claude Code with the Chief of Staff as the main session:

   ```sh
   cd cafe-apps
   claude --agent chief-of-staff
   ```

3. Describe what you want. The Chief of Staff will ask its questions first, show you a short plan, and then run the specialists.

**Why run it as the main session?** Ordinary subagents can't start other agents, and they can't ask you questions directly. The orchestrator needs to do both, so it has to be the session you talk to, not a subagent called from another session.

You can still call a specialist on its own from a normal `claude` session in this repo, for example "use the ux agent to map the onboarding flow", then "use the ui agent to design the onboarding screens", then "use the qa agent to review the onboarding work".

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
