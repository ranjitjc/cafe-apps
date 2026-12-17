> Part of [Build notes: order-ahead](../order-ahead.md). Edit this file, not the index; when you add, rename or remove a section, update the index too.

## 4. Sync protocol (`protocol.ts`)

One WebSocket per app tab to `ws://<server>:8787/ws` (`SYNC_PATH`; `VITE_SYNC_URL` in `.env`). JSON messages, validated with Zod on both sides (`parseClientMessage`, `parseServerMessage`; schemas exported). `PROTOCOL_VERSION = 1`.

**Principles (contract §1, §5.5, §5.7):** the server is the only source of truth; clients send requests and render what the server sends back. Clients never change an order locally and never queue order actions while offline (controls are blocked instead). Every reconnect gets a full snapshot, not a replay. Every request carries a `requestId`; the server answers each with exactly one `result` (or `checkout_result`) and should cache answers by `requestId` so a repeated request gets the same answer. First request wins: the server applies requests to one order one at a time, in arrival order.

**Client → server**

| `type` | Who | Fields | Server does |
| --- | --- | --- | --- |
| `hello` | both | `protocol`, `role` (`customer` / `barista`), `clientId`, `orders?` (phone: `[{orderId, token}]` saved today), `deviceToken?` (tablet, added with the passcode; ignored when the server has no passcode) | Replies `snapshot`. A barista connection counts as "tablet online" for the ordering pause (S5/S6). **With a barista passcode** (§9.3a) a `role: "barista"` hello without a valid `deviceToken` gets `auth_required` and the socket is closed (code 4003); it is never a barista and never counts as a tablet. |
| `passcode_status` | any, before `hello` | `requestId` | Replies `passcode_state` (`required`, `lockedForMs`): the only two facts it tells. Used by the tablet's "Getting ready…" (T0-2). |
| `passcode_check` | any, before `hello` | `requestId`, `passcode` (as typed; spaces are ignored; at most 100 characters on the wire) | Replies `passcode_result`. Never logged. |
| `watch_order` | phone | `access` | Adds the order to this connection; sends `order_updated`. |
| `checkout` | phone | `requestId`, `checkoutKey`, `customerFirstName`, `pickup`, `lines` | `checkCheckout`, then the payment stub, then `createOrder`. Idempotent per `checkoutKey`. Replies `checkout_result`. |
| `checkout_status` | phone | `requestId`, `checkoutKey` | Checking payment (§5.6): replies the stored outcome for that key, or `unknown` if the server never received it. |
| `customer_action` | phone | `requestId`, `access`, `action` (`cancel` / `choose_swap` / `refund_item`) | `applyCustomer`; replies `result`. |
| `push_subscribe` / `push_unsubscribe` | phone | `requestId`, `access[]`, `subscription` / `endpoint` | Stores the PushSubscription per order (C7). |
| `barista_action` | tablet | `requestId`, `orderId`, `action`, `expectedStatus` | `applyBarista`; replies `result`. |
| `acknowledge` | tablet | `requestId`, `orderId`, `changeIds` | `acknowledge`; replies `result`. |
| `mark_unavailable` | tablet | `requestId`, `target`, `fromOrder?` | `markUnavailable`; replies `result`; broadcasts `menu_updated` and each changed order. |
| `make_available` | tablet | `requestId`, `target` | `makeAvailable`; same. |
| `dev` | either, `?dev` panel (with a passcode: a signed-in tablet only) | `requestId`, `action`: `fail_next_payment`; `advance_clock {ms}` (1 ms to 24 h); `reset_clock`; `drop_connections {target: self/customers/baristas/all, refuseReconnectMs?}`; `restore_connections` | Only when `DEV_TOOLS=1`; else `error not_allowed` (with `requestId`). Replies `result ok`. Details in §9.7. The apps can still simulate offline on their own by closing the socket. |
| `ping` | both | `at` | `pong`. |

**Server → client**

| `type` | Fields | Notes |
| --- | --- | --- |
| `snapshot` | `protocol`, `seq`, `serverTime`, `orders` (`OrderView[]`: barista = the whole business day, customer = its orders), `menu`, `ordering` (`OrderingState`), `pushPublicKey`, `devTools` | After every `hello`. Replace all local state with it. |
| `order_updated` | `seq`, `serverTime`, `order`, `events` | To the tablet and to every phone watching that order. Customer copies via `toCustomerView`. |
| `menu_updated` | `seq`, `serverTime`, `menu`, `events` | To everyone (phone menu, basket labels; tablet Menu screen). |
| `ordering_updated` | `seq`, `serverTime`, `ordering` | Closed/open (S9), paused/resumed (S5, S6). |
| `result` | `requestId`, `ok`, `order?`, `refusal?` | Refusal kinds in §3.2 plus `failed`, `not_found`. On a refusal, `order` is the current state. |
| `checkout_result` | `requestId`, `checkoutKey`, `outcome`: `created {access, order}` / `payment_failed` / `refused {refusal}` / `unknown` | `refusal` = R1 to R4, G1 or `invalid` (§3.3). |
| `error` | `code` (`bad_message`, `protocol_mismatch`, `not_allowed`, `server_error`), `message`, `requestId?` | Malformed or wrong-version messages, a message before `hello`, a message the role may not send, `dev` with dev tools off, `watch_order` with a wrong token. `requestId` is set when the refused message had one, so the client can settle that request. |
| `pong` | `at`, `serverTime` | Keepalive and clock offset. |
| `passcode_state` | `requestId`, `required`, `lockedForMs` | Answer to `passcode_status`. `lockedForMs` is the lockout time left (0 = none). |
| `passcode_result` | `requestId`, `outcome`: `accepted {token}` / `wrong {triesLeft}` / `locked {lockedForMs}` / `invalid` / `not_required` | Answer to `passcode_check`. `invalid` = not 6 to 8 digits (not a try). `locked` is also the answer to the fifth wrong try, and to any entry during a lockout (it is not looked at). `not_required`: no passcode on this server. |
| `auth_required` | `reason`: `token_rejected` / `passcode_required` | Instead of a snapshot, then the server closes the socket (4003). The tablet stops retrying and shows the passcode step (T0-5). |

**Barista passcode messages (2026-12-10):** all additive; `PROTOCOL_VERSION` stays 1 (an old client never sends them, and the server only changes behavior for a barista `hello` when `BARISTA_PASSCODE` is set). The shared limits (`PASSCODE_MIN_LENGTH`, `PASSCODE_MAX_LENGTH`, `PASSCODE_MAX_TRIES`, `PASSCODE_LOCKOUT_MS`, `normalizePasscode`) are in `protocol.ts`.

**Versioning and ordering:** `seq` increases by one for every server message that changes state, per server process; a client ignores an `order_updated` whose `order.version` is not higher than the one it holds. A new server process restarts `seq` but sends a snapshot first, so clients reset.

**Reconnection:** clients ping every `PING_INTERVAL_MS` (10 s); no `pong` within `PONG_TIMEOUT_MS` (5 s), or a socket close, means offline. Retry with `reconnectDelay(attempt)` (exponential, full jitter, 0.5 s base, 10 s cap). On reconnect: `hello` → `snapshot` → compare with what was on screen to raise offline-time alerts (tablet) and to resolve actions whose result never arrived (phone P6-N4, tablet OC-34). The tablet shows "Reconnecting…" while socket-connected but before the snapshot (T1-6, `blocked.refreshing`). Ordering pause: the server pauses ordering when no barista connection has been open for 2 minutes and resumes when the tablet reconnects and has its snapshot; the tablet's own 2-minute count drives only its paused line (S5).

**Clock:** every message carries `serverTime`. Clients keep `offset = serverTime − Date.now()` and pass it to `useNow(interval, offset)`, so countdowns follow the server clock, including the dev panel's "move the clock forward".

---
