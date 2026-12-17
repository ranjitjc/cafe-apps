# 0002. One WebSocket sync server is the source of truth for orders

- Status: Accepted (recorded after the fact, 2026-12-17)
- Date: built in Phase 5, step 2
- Sources: `docs/briefs/order-ahead.md` (decision 12), `docs/build/order-ahead/04-sync-protocol-protocol-ts.md`, `09-order-server-apps-server-phase-5-step-2.md`

## Context

The phone and the tablet must show the same order at the same moment, and two people can act on one order at once (a customer cancels while the barista starts it). Someone has to decide who wins.

## Decision

- A Node server (`apps/server`) holds every order. The apps never change an order locally; they send a request and show what the server sends back.
- Each app tab keeps one WebSocket to `/ws`. Messages are JSON, validated with Zod on both sides, under `PROTOCOL_VERSION = 1`.
- Every state change carries a `seq`, and each order a `version`; a client ignores an update that is not newer than what it holds.
- On (re)connect the server sends a full snapshot first, so a client that was offline catches up in one step.
- Each request carries a `requestId`, so a retried or doubled request is applied once.
- When two requests conflict, the first one the server receives wins, and the loser gets a refusal it can show.
- Payments are stubbed (brief decision 13).
- The server runs locally for now; hosting comes later.

## Options considered

- **Peer-to-peer or local-first sync between apps:** no server to run, but conflict rules get hard and the customer's phone is off the shop's network. Rejected.
- **Polling over HTTP:** simpler, but slower updates and more load. Rejected.

## Consequences

- The tablet and phone stay simple: they render server state.
- When the server is down nobody can order; the apps say they are offline.
- Protocol changes must stay additive or bump `PROTOCOL_VERSION`.

## Security and privacy

Who may connect, and as which role, is decided on the server (see 0005). Messages are validated before use.
