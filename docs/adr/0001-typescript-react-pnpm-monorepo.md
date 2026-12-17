# 0001. TypeScript and React web apps in one pnpm monorepo

- Status: Accepted (recorded after the fact, 2026-12-17)
- Date: decided in the order-ahead brief, built in Phase 5
- Sources: `docs/briefs/order-ahead.md` (decisions 11 and 12), `docs/build/order-ahead/01-workspace-and-commands.md`

## Context

Order-ahead needs a customer phone app, a counter tablet app and a server, and all three must agree on the same order statuses, rules and wording. One person builds it with agents, so one language and one set of commands matter more than native polish.

## Decision

- The phone and tablet apps are web apps in TypeScript and React, built with Vite.
- Everything lives in one pnpm workspace: `apps/phone`, `apps/tablet`, `apps/server`, `packages/orders` and `packages/design-system`.
- The order rules, wording and sync protocol live once, in `@levelbrew/orders`, and all three apps import them.
- Node 22 (`.nvmrc`) and the pnpm version in `packageManager`; one set of root commands (`pnpm dev`, `test`, `typecheck`, `lint`, `build`).

## Options considered

- **Native iOS and Android apps:** better device features, but three code bases and no shared order package. Rejected for now.
- **Separate repositories per app:** clearer ownership, but the shared rules would drift. Rejected.

## Consequences

- A change to an order rule is one change in `@levelbrew/orders`, checked by every app's tests.
- The apps run in a browser, so push notifications and install depend on browser support (see 0004).
- Moving to native later means a new ADR that supersedes this one.

## Security and privacy

No effect on its own; see 0002 to 0005.
