# 0005. Barista passcode, signed device tokens and an origin check

- Status: Accepted (recorded after the fact, 2026-12-17)
- Date: 2026-12-10 (design system 0.7.0)
- Sources: `docs/build/order-ahead/12.11-barista-passcode-design-system-0-7-0-2026-12-10.md`, `09.03a-who-may-connect-origin-check-and-roles-qa-code.md`, `04-sync-protocol-protocol-ts.md`

## Context

Anyone on the shop's network could open the tablet app and act as the barista. The shop needs a simple lock that staff can use without accounts.

## Decision

- When `BARISTA_PASSCODE` (6 to 8 digits) is set, a barista connection must enter it once per device.
- On success the server gives the device a token, `v1.<nonce>.<hmac>`. The signing key is `HMAC-SHA256(secret, passcode)`, where the secret is 32 random bytes stored in the database; the passcode itself is never stored. The tablet keeps the token and sends it on later connections. Tokens never expire.
- After 5 wrong tries the whole cafe is locked out for 1 minute (counted in memory, cleared by a restart).
- The server decides the role of each connection; a client cannot claim one.
- The server only accepts WebSocket connections from origins in `ALLOWED_ORIGINS`.
- The passcode messages are additive, so `PROTOCOL_VERSION` stays 1.

## Options considered

- **Staff accounts with passwords:** stronger, but more to manage than one shop needs today. Revisit when hosted.
- **Network-only trust:** no lock at all. Rejected.

## Consequences

- Changing the passcode and restarting the server signs every tablet out at once, so a lost tablet is handled by a passcode change (see the runbook). Restarting with the same passcode keeps every tablet signed in.
- A tablet without a valid token counts as no tablet, so ordering pauses after 2 minutes until it signs in again.
- A non-loopback `HOST` without a passcode refuses to start.
- Over plain HTTP on the shop network the passcode can be read in transit; hosting must use HTTPS.

## Security and privacy

Entries and tokens are compared with `timingSafeEqual`. The log never holds digits or tokens, and client text that reaches it goes through `logSafe`. A socket that has not said `hello` is closed after 30 s and limited to 20 messages per 10 s. `.env` holds the passcode in plain text, so it stays out of git.
