# Architecture decision records

One file per technical decision, `NNNN-<short-title>.md`, numbered in order and never reused. The Architect agent writes them; the Code Reviewer reviews each one before Build depends on it.

A decision that changes is not rewritten: a new ADR supersedes it, and the old one's Status says `Superseded by NNNN`.

ADRs 0001 to 0005 were recorded on 2026-12-17, after the work, from the build notes in `docs/build/order-ahead/` and the decisions in `docs/briefs/order-ahead.md`. They describe what was built, not a fresh choice.

| ADR | Decision | Status |
| --- | --- | --- |
| [0001](0001-typescript-react-pnpm-monorepo.md) | TypeScript and React web apps in one pnpm monorepo | Accepted |
| [0002](0002-websocket-sync-server-as-source-of-truth.md) | One WebSocket sync server is the source of truth for orders | Accepted |
| [0003](0003-sqlite-via-node-sqlite.md) | Store orders in SQLite through `node:sqlite` | Accepted |
| [0004](0004-web-push-with-endpoint-allow-list.md) | Web push with VAPID keys and an allow-list of push hosts | Accepted |
| [0005](0005-barista-passcode-and-device-tokens.md) | Barista passcode, signed device tokens and an origin check | Accepted |
| [0006](0006-static-apps-on-github-pages.md) | Publish the phone and tablet apps to GitHub Pages | Proposed |

## Template

```markdown
# NNNN. <Decision in a few words>

- Status: Proposed | Accepted | Superseded by NNNN
- Date: YYYY-MM-DD
- Requirements: FR-… / NFR-… this answers

## Context
## Decision
## Options considered
## Consequences
## Security and privacy
```
