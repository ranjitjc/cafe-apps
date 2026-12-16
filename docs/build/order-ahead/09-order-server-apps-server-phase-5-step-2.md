> Part of [Build notes: order-ahead](../order-ahead.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

## 9. Order server (`apps/server`, Phase 5 step 2)

The server is the only place orders live (contract ground rule 1). It speaks the protocol in §4 over one WebSocket per app tab, keeps every order in SQLite, runs every time-driven rule on its own clock, takes stubbed payments and sends web push. Step 3 agents should need only this section and §4.
