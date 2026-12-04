# Brief: Kirk's Cafe order-ahead

Approved by Ranjit J on 2026-12-03 (all defaults in the work plan accepted).
Work plan: https://claude.ai/artifact/96SiwVCoNbvFNjwMD6s887

## Goal

Customers order ahead on their phone and pick up at Kirk's Cafe. Baristas see and work the orders on a counter tablet. The two apps are designed and built in parallel and must always agree about every order.

## Decisions (answers to the upfront questions)

1. Scope: design both apps, then build them so they run locally end to end, with a local sync server and a stubbed payment step. No deployment.
2. Payment: the customer pays in the app when ordering (stubbed for now).
3. Pickup: ASAP, or a time later the same day.
4. Statuses the customer sees: Received, Being made, Ready, Picked up, plus Cancelled.
5. The barista cannot reject an order. The barista can mark an item unavailable; the customer then picks a swap or a refund for that item.
6. The customer can cancel until the barista starts making the order.
7. The customer hears the order is ready by in-app status plus a push notification.
8. Guest ordering with a first name; an account is optional.
9. One cafe, one tablet in landscape at the counter.
10. No brand yet: neutral, accessible starting point, restyled later.
11. Stack: TypeScript and React web apps in this repo. The phone app is a mobile website; the tablet app runs full screen in the tablet's browser.
12. Sync: a small Node server pushing updates over WebSockets, run locally. Hosting chosen later.
13. Payments: stubbed (a pretend "paid" step), swapped for a real provider later.

## Feature names and locations

- Shared contract and glossary: `docs/ux/order-ahead/`
- Customer phone: feature `order-ahead-phone`
- Counter tablet: feature `order-ahead-tablet`
- Code: `packages/design-system/`, `packages/orders/`, `apps/server/`, `apps/phone/`, `apps/tablet/`, notes in `docs/build/`

## Rules that keep the apps in sync

- The order contract (`docs/ux/order-ahead/order-contract.md`) is the single source for statuses, transitions, exceptions and wording. Neither stream changes it alone; changes go through the Chief of Staff to UX.
- One shared order-status component in the design system, used by both apps.
- One orders package in code, imported by both apps.
- QA runs a cross-device sync check at checkpoints 2, 4 and 6.
- All changes reach `main` through pull requests.
