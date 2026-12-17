# 0004. Web push with VAPID keys and an allow-list of push hosts

- Status: Accepted (recorded after the fact, 2026-12-17)
- Date: built in Phase 5, step 2
- Sources: `docs/build/order-ahead/09.08-web-push.md`

## Context

A customer should hear that their order is ready even when the phone app is closed.

## Decision

- Standard Web Push with VAPID keys kept in `.env`, never in the repo.
- The server checks each subscription's endpoint shape and only sends to known push services' hosts; `PUSH_ALLOWED_HOST_SUFFIXES` can add more.
- At most 5 subscriptions per order; a sixth replaces the oldest. A subscription the push service reports gone is deleted.
- Only the events in the push table are sent (Ready, an item unavailable, a system refund or cancellation, Pickup overdue); customer actions never push.

## Options considered

- **A third-party push service:** less code, but another account holding customer data. Rejected.
- **SMS:** needs phone numbers. Rejected.

## Consequences

- Push works where the browser supports it; on iPhone only for an installed web app.
- Changing the VAPID keys makes existing subscriptions stop working; customers turn notifications on again.

## Security and privacy

The endpoint must be `https:` with a public host name, and its host must match a known push service on whole labels, checked when it is stored and again before every send. This stops the server being used to call an address a client chooses (SSRF). Redirects are not followed. Subscriptions are stored per order.
