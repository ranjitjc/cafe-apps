/**
 * Sync protocol between the apps and the order server: JSON messages over one WebSocket per
 * app tab (docs/build/order-ahead.md, "Sync protocol"). The server is the only source of truth
 * (ground rule 1): clients send requests, the server answers each with a `result`, and pushes
 * the server's state to everyone it concerns. Clients never queue order actions while offline
 * (§5.5); on every (re)connect they get a full snapshot, not a replay.
 *
 * Every schema here is used by the server to validate what it receives and by the apps to
 * validate what they receive. Bump PROTOCOL_VERSION on any breaking change.
 */
import { z } from 'zod';
import {
  CANCELLATION_REASONS,
  CHANGE_KINDS,
  FLAGS,
  ITEM_STATES,
  ORDER_STATUSES,
  PAYMENT_STATES,
} from './types.ts';

export const PROTOCOL_VERSION = 1;

/** Default WebSocket path; the server listens on ws://<host>:<port>/ws. */
export const SYNC_PATH = '/ws';

const iso = z.iso.datetime({ offset: true });

/* Barista passcode (docs/ux/order-ahead-tablet/passcode.md): shared limits. */
/** The cafe passcode is 6 to 8 digits (UX passcode.md, decision 2). */
export const PASSCODE_MIN_LENGTH = 6;
export const PASSCODE_MAX_LENGTH = 8;
/** Wrong tries before a lockout, and how long it lasts (per cafe, decision 4). */
export const PASSCODE_MAX_TRIES = 5;
export const PASSCODE_LOCKOUT_MS = 60_000;
/** The longest device token or passcode entry the schemas accept (a longer one is `bad_message`). */
export const PASSCODE_TOKEN_MAX_LENGTH = 200;
const PASSCODE_ENTRY_MAX_LENGTH = 100;

/** The digits of an entry with spaces removed (a paste may carry them), or null when it isn't 6 to 8 digits. */
export function normalizePasscode(entry: string): string | null {
  const digits = entry.replace(/\s+/g, '');
  return new RegExp(`^[0-9]{${PASSCODE_MIN_LENGTH},${PASSCODE_MAX_LENGTH}}$`).test(digits)
    ? digits
    : null;
}

/** True for a time zone `Intl` knows (IANA names such as "America/New_York", or "UTC"). */
export function isTimeZone(value: string): boolean {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: value });
    return true;
  } catch {
    return false;
  }
}
const id = z.string().min(1).max(100);
/** A checkout key must be hard to guess: a repeat returns the order's access token (§5.7). A UUID is 36. */
export const MIN_CHECKOUT_KEY_LENGTH = 16;
const checkoutKey = z.string().min(MIN_CHECKOUT_KEY_LENGTH).max(100);

/**
 * Host-name suffixes of the browsers' push services (Web Push, RFC 8030). A push endpoint host
 * must equal one of these or be a sub-domain of one, whole labels only (`fcm.googleapis.com.evil.example`
 * and `notfcm.googleapis.com` are not). `PUSH_ALLOWED_HOST_SUFFIXES` (server) adds more. Checked
 * 2026-12-09 (docs/build/order-ahead.md section 9.8). Browsers treat endpoints as opaque, so a
 * browser can move to another host: if notifications stop for one browser, look at its endpoint.
 *  - `fcm.googleapis.com`: Chrome, Edge (Chromium builds that use Google's service), Opera, Brave,
 *    Samsung Internet and other Chromium browsers, on Android and desktop (Firebase Cloud
 *    Messaging; stable-channel endpoints look like `https://fcm.googleapis.com/fcm/send/...`).
 *    Sources: Chromium's `push_messaging_constants.cc` (kPushMessagingGcmEndpoint-style constants,
 *    seen in an old branch on chromium.googlesource.com), and Pushpad's "What are the browser push
 *    services?" (https://pushpad.xyz/blog/what-are-the-browser-push-services). No MDN page names a host.
 *  - `jmt17.google.com`: Chromium on every channel except Stable (Beta, Dev, Canary, unbranded
 *    builds). NOT confirmed against Chromium's current source (not reachable from here); taken from
 *    third-party reports that quote `push_messaging_constants.cc`
 *    (https://github.com/WeGotWorkspace/WeGotWorkspace/issues/1891). A Google host, so allowed by name.
 *  - `push.services.mozilla.com`: Firefox, Mozilla autopush. The production endpoint is
 *    `https://updates.push.services.mozilla.com/wpush/...` (a sub-domain of this entry).
 *    Source: Mozilla autopush documentation (https://autopush.readthedocs.io/) and Mozilla's VAPID
 *    blog post (https://blog.mozilla.org/services/2016/08/23/sending-vapid-identified-webpush-notifications-via-mozillas-push-service/).
 *    Mozilla's stage and dev hosts (`mozaws.net`) are not production and are not listed.
 *  - `push.apple.com`: Safari on macOS 13+ and iOS/iPadOS 16.4+ Home Screen web apps. Endpoints
 *    are on `web.push.apple.com`. Apple's own guidance is to allow every sub-domain of push.apple.com:
 *    https://developer.apple.com/documentation/usernotifications/sending-web-push-notifications-in-web-apps-and-browsers
 *    and https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/ ("*.push.apple.com").
 *    The exact `web.push.apple.com` name is from third-party sources, not Apple's pages.
 *  - `notify.windows.com`: Windows Push Notification Services. Microsoft says a WNS channel must
 *    be on this domain and the sub-domain changes
 *    (https://learn.microsoft.com/en-us/windows/apps/develop/notifications/push-notifications/wns-overview).
 *    That Edge uses WNS for web push is from third-party reports (one reported endpoint host:
 *    `wns2-par02p.notify.windows.com`), not a Microsoft page; Edge on Chromium may use
 *    fcm.googleapis.com instead.
 */
export const KNOWN_PUSH_HOST_SUFFIXES: readonly string[] = [
  'fcm.googleapis.com',
  'jmt17.google.com',
  'push.services.mozilla.com',
  'push.apple.com',
  'notify.windows.com',
];

/**
 * True for a web push endpoint that is shaped safely: `https:`, no credentials, and a host that is a
 * name on the public internet (not an IP address, `localhost`, or a `.local`, `.internal` or
 * `.localhost` name). The server sends a request to this URL, so it must not reach internal hosts.
 */
export function isPublicPushEndpoint(value: string): boolean {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return false;
  }
  if (url.protocol !== 'https:' || url.username || url.password) return false;
  const host = url.hostname.toLowerCase().replace(/\.$/, '');
  if (!host || host.includes(':') || host.startsWith('[')) return false; // IPv6
  if (/^[0-9.]+$/.test(host) || /^0x[0-9a-f]+$/.test(host)) return false; // IPv4 in any form
  if (!host.includes('.')) return false; // single-label names such as "localhost" or "intranet"
  return !['localhost', 'local', 'internal'].some((s) => host === s || host.endsWith(`.${s}`));
}
/** The host of an https URL, lower-case without a trailing dot, or null when it isn't a URL. */
function hostOfUrl(value: string): string | null {
  try {
    return new URL(value).hostname.toLowerCase().replace(/\.$/, '');
  } catch {
    return null;
  }
}

/**
 * True when the endpoint is safely shaped (`isPublicPushEndpoint`) and its host is, or is a
 * sub-domain of, a known push service (`KNOWN_PUSH_HOST_SUFFIXES`) or one of `extraSuffixes`
 * (the server's `PUSH_ALLOWED_HOST_SUFFIXES`). A name is checked, not what it resolves to, so
 * only hosts that are trusted by name can be called.
 */
export function isAllowedPushEndpoint(
  value: string,
  extraSuffixes: readonly string[] = [],
): boolean {
  if (!isPublicPushEndpoint(value)) return false;
  const host = hostOfUrl(value);
  if (!host) return false;
  return [...KNOWN_PUSH_HOST_SUFFIXES, ...extraSuffixes].some(
    (suffix) => host === suffix || host.endsWith(`.${suffix}`),
  );
}

/**
 * Checks `PUSH_ALLOWED_HOST_SUFFIXES`: comma-separated host-name suffixes such as
 * `push.example.com`, lower-case letters, digits and hyphens, at least two labels, no scheme, port,
 * path or wildcard, and not an IP address. Throws an error naming the variable.
 */
export function parsePushHostSuffixes(value: string | undefined): string[] {
  if (!value?.trim()) return [];
  return value.split(',').map((raw) => {
    const entry = raw.trim();
    const bad = (why: string) =>
      new Error(
        `PUSH_ALLOWED_HOST_SUFFIXES entries must be host-name suffixes such as push.example.com (${why}), got "${entry}"`,
      );
    if (entry.includes('*')) throw bad('no wildcards');
    if (entry !== entry.toLowerCase()) throw bad('lower case only');
    if (/^[0-9.]+$/.test(entry)) throw bad('not an IP address');
    const label = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/;
    const labels = entry.split('.');
    if (labels.length < 2 || !labels.every((l) => label.test(l)))
      throw bad('at least two labels of letters, digits and hyphens; no scheme, port or path');
    return entry;
  });
}

const pushEndpoint = z
  .url()
  .max(2000)
  .refine(isPublicPushEndpoint, 'Push endpoint must be an https URL on a public host name');
const requestId = z.string().min(1).max(100);

/* ---------------------------------------------------------------------------------------- */
/* Shared shapes                                                                             */
/* ---------------------------------------------------------------------------------------- */

export const orderStatusSchema = z.enum(ORDER_STATUSES);
export const pickupSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('asap') }),
  z.object({ kind: z.literal('scheduled'), time: iso }),
]);

export const chosenOptionSchema = z.object({
  optionId: id,
  groupId: id,
  name: z.string(),
  price: z.number().int(),
});

export const orderItemSchema = z.object({
  id,
  menuItemId: id,
  name: z.string(),
  options: z.array(chosenOptionSchema),
  quantity: z.number().int(),
  unitPricePaid: z.number().int(),
  state: z.enum(ITEM_STATES),
  swappedFrom: z.object({ menuItemId: id, name: z.string() }).nullable(),
  choiceWindowEndsAt: iso.nullable(),
  refundedBy: z.enum(['customer', 'system']).nullable(),
});

export const orderViewSchema = z.object({
  id,
  orderNumber: z.number().int().positive(),
  version: z.number().int().positive(),
  customerFirstName: z.string(),
  items: z.array(orderItemSchema),
  pickup: pickupSchema,
  readyBy: iso,
  readyByMoved: z.boolean(),
  startBy: iso.nullable(),
  status: orderStatusSchema,
  cancellationReason: z.enum(CANCELLATION_REASONS).nullable(),
  cancelledFromStatus: orderStatusSchema.nullable(),
  totalPaid: z.number().int(),
  totalRefunded: z.number().int(),
  refundInProgress: z.boolean(),
  placedAt: iso,
  startedAt: iso.nullable(),
  readyAt: iso.nullable(),
  pickedUpAt: iso.nullable(),
  cancelledAt: iso.nullable(),
  undo: z.object({ action: z.enum(['start_making', 'mark_ready']), expiresAt: iso }).nullable(),
  readyConfirmed: z.boolean(),
  pickupOverdueNotified: z.boolean(),
  startByReached: z.boolean(),
  flags: z.array(z.enum(FLAGS)),
  timeAdded: z.boolean(),
  changesToCheck: z.array(
    z.object({ id, kind: z.enum(CHANGE_KINDS), itemId: id.nullable(), at: iso }),
  ),
  paymentState: z.enum(PAYMENT_STATES),
});

export const menuSchema = z.object({
  items: z.array(
    z.object({
      id,
      name: z.string(),
      section: z.string(),
      basePrice: z.number().int(),
      available: z.boolean(),
      optionGroups: z.array(
        z.object({
          id,
          name: z.string(),
          kind: z.enum(['single', 'multiple']),
          choices: z.array(z.object({ optionId: id, price: z.number().int() })),
          defaultOptionId: id.nullable(),
        }),
      ),
    }),
  ),
  options: z.record(z.string(), z.object({ id, name: z.string(), available: z.boolean() })),
});

export const orderingStateSchema = z.object({
  open: z.boolean(),
  paused: z.boolean(),
  opensAt: iso,
  orderingEndsAt: iso,
  closesAt: iso,
});

export const unavailableTargetSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('menu_item'), menuItemId: id }),
  z.object({ kind: z.literal('option'), optionId: id }),
]);

/** Access to one guest order: the order ID plus its private token (phone U4, contract A12). */
export const orderAccessSchema = z.object({ orderId: id, token: z.string().min(16).max(200) });

export const basketLineSchema = z.object({
  menuItemId: id,
  optionIds: z.array(id).max(20),
  quantity: z.number().int(),
});

export const refusalSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('duplicate') }),
  z.object({
    kind: z.literal('conflict'),
    status: orderStatusSchema,
    /** Mark ready refused because an item became Unavailable first (OC-48): add `blocked.mark_ready`. */
    blocked: z.literal('mark_ready').optional(),
  }),
  z.object({ kind: z.literal('undo_too_late'), status: orderStatusSchema }),
  z.object({ kind: z.literal('cancel_too_late'), status: orderStatusSchema }),
  z.object({ kind: z.literal('order_cancelled'), reason: z.enum(CANCELLATION_REASONS) }),
  z.object({ kind: z.literal('already_refunded'), itemId: id, itemName: z.string() }),
  /**
   * The request no longer fits the order or the menu (for example a swap to something marked
   * unavailable a moment before). Comes with the current `order`. Phone: P6-27
   * `action.not_applied`. Tablet: nothing shown. `detail` is for logs, never for copy.
   */
  z.object({ kind: z.literal('invalid'), detail: z.string() }),
  /**
   * The server hit an error (build notes §9.3 "Server errors"). Comes with NO order: fetch it
   * again before saying anything (the change may have been saved; phone U14). Phone: P6-28
   * (`action.failed` or `action.not_applied`, see `customerActionRefusalKey`). Tablet:
   * `action.failed` / `menu.failed` with "Try again".
   */
  z.object({ kind: z.literal('failed'), detail: z.string() }),
  /**
   * No such order, or (phone) a wrong token: existence is never revealed. Comes with no order.
   * Phone: P6-29 `action.order_not_found`, drop the order from this phone (P7-7).
   */
  z.object({ kind: z.literal('not_found') }),
]);

/**
 * Every refusal a `customer_action` (cancel, choose_swap, refund_item) can get (build notes
 * §9.3). The first four have their own phone rows (`duplicate` quietly shows the current state,
 * `cancel_too_late` P6-C5, `order_cancelled` P6-26, `already_refunded` P6-18); the last three are
 * P6-27 to P6-29 (phone flow 2026-12-07c).
 */
export const CUSTOMER_ACTION_REFUSAL_KINDS = [
  'duplicate',
  'cancel_too_late',
  'order_cancelled',
  'already_refunded',
  'invalid',
  'failed',
  'not_found',
] as const;
export type CustomerActionRefusalKind = (typeof CUSTOMER_ACTION_REFUSAL_KINDS)[number];

/** The refusal kinds phone flow 4.9a covers: "a customer change that didn't go through". */
export const CUSTOMER_CHANGE_NOT_APPLIED_KINDS = ['invalid', 'failed', 'not_found'] as const;

export const checkoutRefusalSchema = z.discriminatedUnion('code', [
  z.object({ code: z.literal('R1'), opensAt: iso }),
  z.object({ code: z.literal('R2') }),
  z.object({
    code: z.literal('R3'),
    first: z.object({ kind: z.enum(['menu_item', 'option']), name: z.string() }),
    lineIndexes: z.array(z.number().int().nonnegative()),
  }),
  z.object({ code: z.literal('R4'), time: iso }),
  z.object({
    code: z.literal('G1'),
    problems: z.array(
      z.union([
        z.object({
          field: z.literal('customer_first_name'),
          problem: z.enum(['missing', 'too_long']),
        }),
        z.object({
          field: z.literal('quantity'),
          lineIndex: z.number().int(),
          problem: z.enum(['too_low', 'too_high']),
        }),
      ]),
    ),
  }),
  /**
   * The cart doesn't match the current menu, or is empty (contract §5.6 Phase 5 clarification).
   * Never charged. `lineIndexes` (every failing line) was added in Phase 5 (2026-12-07) and is
   * optional, so protocol 1 stays compatible; the phone runs `cartLineProblems` itself either way.
   */
  z.object({
    code: z.literal('invalid'),
    detail: z.string(),
    lineIndexes: z.array(z.number().int().nonnegative()).optional(),
  }),
]);

/** Events forwarded with updates so apps announce and alert once (see events.ts). */
export const domainEventSchema = z.object({ type: z.string() }).loose();

/* ---------------------------------------------------------------------------------------- */
/* Client -> server                                                                          */
/* ---------------------------------------------------------------------------------------- */

export const helloSchema = z.object({
  type: z.literal('hello'),
  protocol: z.literal(PROTOCOL_VERSION),
  /** customer = phone, barista = tablet. */
  role: z.enum(['customer', 'barista']),
  /** Stable per browser (localStorage), for logs and ordering-pause tracking. */
  clientId: id,
  /** Phone: the guest orders saved on this phone (today only). */
  orders: z.array(orderAccessSchema).max(50).optional(),
  /**
   * Barista only: the device token the tablet got from `passcode_check` (passcode feature, added
   * 2026-12-10, optional so protocol 1 stays compatible). Needed when the server has a passcode;
   * ignored otherwise. Never logged.
   */
  deviceToken: z.string().min(1).max(PASSCODE_TOKEN_MAX_LENGTH).optional(),
});

export const watchOrderSchema = z.object({
  type: z.literal('watch_order'),
  access: orderAccessSchema,
});

export const checkoutSchema = z.object({
  type: z.literal('checkout'),
  requestId,
  /** One key per checkout attempt (§5.7): repeats reuse it, Try again and post-refusal get a new one. */
  checkoutKey,
  customerFirstName: z.string().max(200),
  pickup: pickupSchema,
  lines: z.array(basketLineSchema).max(50),
});

/** Checking payment (§5.6): ask what happened to an attempt whose result never arrived. */
export const checkoutStatusSchema = z.object({
  type: z.literal('checkout_status'),
  requestId,
  checkoutKey,
});

export const customerActionSchema = z.object({
  type: z.literal('customer_action'),
  requestId,
  access: orderAccessSchema,
  action: z.discriminatedUnion('type', [
    z.object({ type: z.literal('cancel') }),
    z.object({
      type: z.literal('choose_swap'),
      itemId: id,
      menuItemId: id,
      optionIds: z.array(id).max(20),
    }),
    z.object({ type: z.literal('refund_item'), itemId: id }),
  ]),
});

export const pushSubscribeSchema = z.object({
  type: z.literal('push_subscribe'),
  requestId,
  access: z.array(orderAccessSchema).min(1).max(50),
  /** PushSubscription.toJSON() from the phone's service worker registration. */
  subscription: z.object({
    endpoint: pushEndpoint,
    expirationTime: z.number().nullable().optional(),
    keys: z.object({ p256dh: z.string(), auth: z.string() }),
  }),
});

export const pushUnsubscribeSchema = z.object({
  type: z.literal('push_unsubscribe'),
  requestId,
  endpoint: z.url().max(2000),
});

export const baristaActionSchema = z.object({
  type: z.literal('barista_action'),
  requestId,
  orderId: id,
  action: z.enum([
    'start_making',
    'undo_start_making',
    'mark_ready',
    'undo_mark_ready',
    'mark_picked_up',
    'add_time',
  ]),
  /** The status the tablet showed when the barista tapped (§5.7). */
  expectedStatus: orderStatusSchema,
});

export const acknowledgeSchema = z.object({
  type: z.literal('acknowledge'),
  requestId,
  orderId: id,
  /** The changes marked on the card at the moment of the tap (one "Got it" clears them). */
  changeIds: z.array(id).min(1).max(100),
});

export const markUnavailableSchema = z.object({
  type: z.literal('mark_unavailable'),
  requestId,
  target: unavailableTargetSchema,
  /** Set when marked from an order (B6, T3); absent from the Menu screen (B8, T6). */
  fromOrder: z.object({ orderId: id, itemId: id }).optional(),
});

export const makeAvailableSchema = z.object({
  type: z.literal('make_available'),
  requestId,
  target: unavailableTargetSchema,
});

/** Dev panel (?dev): accepted only when the server runs with DEV_TOOLS=1. Never in production. */
export const devSchema = z.object({
  type: z.literal('dev'),
  requestId,
  action: z.discriminatedUnion('type', [
    z.object({ type: z.literal('fail_next_payment') }),
    z.object({
      type: z.literal('advance_clock'),
      ms: z
        .number()
        .int()
        .positive()
        .max(24 * 3600_000),
    }),
    z.object({ type: z.literal('reset_clock') }),
    /**
     * Close sockets from the server side ('self' = the sender's connection, by clientId), and
     * optionally refuse their reconnects for a while (the hello is answered by a close with
     * code 4001). Lets the ?dev panel reach the offline and "Reconnecting…" states.
     */
    z.object({
      type: z.literal('drop_connections'),
      target: z.enum(['self', 'customers', 'baristas', 'all']),
      refuseReconnectMs: z.number().int().nonnegative().max(3600_000).optional(),
    }),
    /** End any reconnect refusal early. */
    z.object({ type: z.literal('restore_connections') }),
  ]),
});

export const pingSchema = z.object({ type: z.literal('ping'), at: z.number() });

/**
 * Before `hello`, from any connection: "does this server need a passcode, and is the cafe locked
 * out?" The answer reveals only those two facts (`passcode_state`).
 */
export const passcodeStatusSchema = z.object({ type: z.literal('passcode_status'), requestId });

/**
 * Before `hello`: the barista passcode as typed (spaces are ignored by the server). The answer is
 * `passcode_result`. Never logged.
 */
export const passcodeCheckSchema = z.object({
  type: z.literal('passcode_check'),
  requestId,
  passcode: z.string().max(PASSCODE_ENTRY_MAX_LENGTH),
});

export const clientMessageSchema = z.discriminatedUnion('type', [
  helloSchema,
  watchOrderSchema,
  checkoutSchema,
  checkoutStatusSchema,
  customerActionSchema,
  pushSubscribeSchema,
  pushUnsubscribeSchema,
  baristaActionSchema,
  acknowledgeSchema,
  markUnavailableSchema,
  makeAvailableSchema,
  devSchema,
  pingSchema,
  passcodeStatusSchema,
  passcodeCheckSchema,
]);

export type ClientMessage = z.infer<typeof clientMessageSchema>;

/* ---------------------------------------------------------------------------------------- */
/* Server -> client                                                                          */
/* ---------------------------------------------------------------------------------------- */

const seq = z.number().int().nonnegative();

/**
 * Full state, sent after every `hello` (and so after every reconnect). Barista: every order of
 * the business day (open and Finished today). Customer: the orders it has access to.
 */
export const snapshotSchema = z.object({
  type: z.literal('snapshot'),
  protocol: z.literal(PROTOCOL_VERSION),
  seq,
  /** Server clock (includes any dev clock offset). Clients keep `serverTime - Date.now()` as offset. */
  serverTime: iso,
  orders: z.array(orderViewSchema),
  menu: menuSchema,
  ordering: orderingStateSchema,
  /** VAPID public key for web push, or null when push isn't configured. */
  pushPublicKey: z.string().nullable(),
  /** True when the server accepts `dev` messages. */
  devTools: z.boolean(),
  /**
   * The cafe's IANA time zone (A8), e.g. "America/New_York": every `{time}` on both apps is shown
   * in it. Added in Phase 5 (2026-12-07) as an optional field, so protocol 1 stays compatible;
   * the server always sends it. Apps use it instead of a build-time setting (`.env`).
   */
  timeZone: z
    .string()
    .min(1)
    .max(100)
    .refine(isTimeZone, { message: 'not an IANA time zone' })
    .optional(),
});

export const orderUpdatedSchema = z.object({
  type: z.literal('order_updated'),
  seq,
  serverTime: iso,
  order: orderViewSchema,
  events: z.array(domainEventSchema),
});

export const menuUpdatedSchema = z.object({
  type: z.literal('menu_updated'),
  seq,
  serverTime: iso,
  menu: menuSchema,
  events: z.array(domainEventSchema),
});

export const orderingUpdatedSchema = z.object({
  type: z.literal('ordering_updated'),
  seq,
  serverTime: iso,
  ordering: orderingStateSchema,
});

/** Answer to every request that carries a requestId (except checkout, see below). */
export const resultSchema = z.discriminatedUnion('ok', [
  z.object({
    type: z.literal('result'),
    requestId,
    ok: z.literal(true),
    order: orderViewSchema.optional(),
  }),
  z.object({
    type: z.literal('result'),
    requestId,
    ok: z.literal(false),
    refusal: refusalSchema,
    order: orderViewSchema.optional(),
  }),
]);

export const checkoutResultSchema = z.object({
  type: z.literal('checkout_result'),
  requestId,
  checkoutKey: id,
  outcome: z.discriminatedUnion('kind', [
    /** Paid; the order exists (Received). Save `access` on the phone (U4). */
    z.object({ kind: z.literal('created'), access: orderAccessSchema, order: orderViewSchema }),
    /** Payment tried and declined: Payment failed (§5.6). */
    z.object({ kind: z.literal('payment_failed') }),
    /** Refused before payment, not charged: R1 to R4 or G1. */
    z.object({ kind: z.literal('refused'), refusal: checkoutRefusalSchema }),
    /** checkout_status only: the server never received this attempt (request never arrived). */
    z.object({ kind: z.literal('unknown') }),
  ]),
});

export const errorSchema = z.object({
  type: z.literal('error'),
  code: z.enum(['bad_message', 'protocol_mismatch', 'not_allowed', 'server_error']),
  message: z.string(),
  /** Set when the refused message carried a requestId, so the client can settle that request. */
  requestId: requestId.optional(),
});

export const pongSchema = z.object({ type: z.literal('pong'), at: z.number(), serverTime: iso });

/** Answer to `passcode_status`: whether a passcode is needed, and how long the lockout has left (ms, 0 = none). */
export const passcodeStateSchema = z.object({
  type: z.literal('passcode_state'),
  requestId,
  required: z.boolean(),
  lockedForMs: z.number().int().nonnegative(),
});

/**
 * Answer to `passcode_check`.
 *  - accepted: `token` is the device token to keep and send in `hello` (long-lived, no expiry).
 *  - wrong: not the passcode; `triesLeft` (0 to 4) of the 5 are left before a lockout.
 *  - locked: the cafe is locked out (this entry was not looked at); `lockedForMs` left.
 *  - invalid: not 6 to 8 digits; not counted as a try.
 *  - not_required: the server has no passcode (loopback only); there is no token.
 */
export const passcodeResultSchema = z.object({
  type: z.literal('passcode_result'),
  requestId,
  outcome: z.discriminatedUnion('kind', [
    z.object({
      kind: z.literal('accepted'),
      token: z.string().min(1).max(PASSCODE_TOKEN_MAX_LENGTH),
    }),
    z.object({
      kind: z.literal('wrong'),
      triesLeft: z.number().int().min(0).max(PASSCODE_MAX_TRIES),
    }),
    z.object({ kind: z.literal('locked'), lockedForMs: z.number().int().nonnegative() }),
    z.object({ kind: z.literal('invalid') }),
    z.object({ kind: z.literal('not_required') }),
  ]),
});

/**
 * Sent instead of a snapshot when a barista `hello` has no valid device token (passcode on), just
 * before the server closes the socket. `token_rejected`: a token was sent and doesn't work any more
 * (the passcode changed). `passcode_required`: none was sent.
 */
export const authRequiredSchema = z.object({
  type: z.literal('auth_required'),
  reason: z.enum(['token_rejected', 'passcode_required']),
});

export const serverMessageSchema = z.discriminatedUnion('type', [
  snapshotSchema,
  orderUpdatedSchema,
  menuUpdatedSchema,
  orderingUpdatedSchema,
  resultSchema,
  checkoutResultSchema,
  errorSchema,
  pongSchema,
  passcodeStateSchema,
  passcodeResultSchema,
  authRequiredSchema,
]);

export type ServerMessage = z.infer<typeof serverMessageSchema>;
export type SnapshotMessage = z.infer<typeof snapshotSchema>;
export type OrderUpdatedMessage = z.infer<typeof orderUpdatedSchema>;
export type ResultMessage = z.infer<typeof resultSchema>;
export type CheckoutResultMessage = z.infer<typeof checkoutResultSchema>;
export type WireRefusal = z.infer<typeof refusalSchema>;
export type CheckoutWireRefusal = z.infer<typeof checkoutRefusalSchema>;
/** A refusal a phone can receive for a `customer_action`. */
export type CustomerActionRefusal = Extract<WireRefusal, { kind: CustomerActionRefusalKind }>;
/** `invalid`, `failed` or `not_found` on a customer action (phone P6-27 to P6-29). */
export type CustomerChangeNotApplied = Extract<
  WireRefusal,
  { kind: (typeof CUSTOMER_CHANGE_NOT_APPLIED_KINDS)[number] }
>;

export function isCustomerActionRefusal(r: WireRefusal): r is CustomerActionRefusal {
  return (CUSTOMER_ACTION_REFUSAL_KINDS as readonly string[]).includes(r.kind);
}

export function isCustomerChangeNotApplied(r: WireRefusal): r is CustomerChangeNotApplied {
  return (CUSTOMER_CHANGE_NOT_APPLIED_KINDS as readonly string[]).includes(r.kind);
}

/** Parse helpers that never throw. */
export function parseClientMessage(
  raw: unknown,
): { ok: true; message: ClientMessage } | { ok: false; error: string } {
  const r = clientMessageSchema.safeParse(raw);
  return r.success ? { ok: true, message: r.data } : { ok: false, error: z.prettifyError(r.error) };
}

export function parseServerMessage(
  raw: unknown,
): { ok: true; message: ServerMessage } | { ok: false; error: string } {
  const r = serverMessageSchema.safeParse(raw);
  return r.success ? { ok: true, message: r.data } : { ok: false, error: z.prettifyError(r.error) };
}

/**
 * Reconnection timing for clients: exponential backoff with full jitter, capped. Attempt 0 is
 * the first retry after a drop.
 */
export function reconnectDelay(attempt: number, random: () => number = Math.random): number {
  const base = 500;
  const cap = 10_000;
  return Math.round(random() * Math.min(cap, base * 2 ** attempt));
}

/** Clients send a ping this often; no pong within PONG_TIMEOUT_MS means the connection is dead. */
export const PING_INTERVAL_MS = 10_000;
export const PONG_TIMEOUT_MS = 5_000;
