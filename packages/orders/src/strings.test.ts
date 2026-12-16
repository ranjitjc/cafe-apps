import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  ANNOUNCEMENT_RULES,
  announcementDelivery,
  announcementPriority,
  baristaNextAction,
  customerDescription,
  fill,
  flagLabel,
  itemStateLabel,
  paymentStateLabel,
  phoneAnnouncement,
  phoneAnnouncements,
  phoneCopy,
  phoneText,
  reasonLabel,
  statusChangeAnnouncementKey,
  statusLabel,
  tabletCopy,
  tabletText,
  baristaRefusalLines,
  checkoutInvalidKey,
  customerActionRefusalKey,
} from './strings.ts';
import { CANCELLATION_REASONS, ORDER_STATUSES } from './types.ts';

const repo = resolve(import.meta.dirname, '../../..');
/**
 * A split doc: its index plus every section file the index's "Contents" list links to, in order.
 * The flows and the contract are one file per section so agents read only the part they need.
 */
const readSplitDoc = (path: string) => {
  const index = readFileSync(resolve(repo, path), 'utf8');
  const dir = dirname(resolve(repo, path));
  const sections = [...index.matchAll(/^\s*- \[.*\]\(([^)\s#]+\.md)\)/gm)].map((m) =>
    readFileSync(resolve(dir, m[1]!), 'utf8'),
  );
  if (sections.length < 5)
    throw new Error(`${path}: its Contents list links to too few section files`);
  return [index, ...sections].join('\n');
};
const phoneFlow = readSplitDoc('docs/ux/order-ahead-phone/flow.md');
const tabletFlow = readSplitDoc('docs/ux/order-ahead-tablet/flow.md');
const contract = readSplitDoc('docs/ux/order-ahead/order-contract.md');
const passcodeDoc = readFileSync(resolve(repo, 'docs/ux/order-ahead-tablet/passcode.md'), 'utf8');

/** Passcode step copy: its source of truth is passcode.md section 4.1, not flow.md. */
const isPasscodeKey = (k: string) => k.startsWith('passcode.') || k === 'title.passcode';

/** Keys built from the deck's examples or notes rather than quoted as one string (documented in strings.ts). */
const derivedPhoneKeys = new Set([
  'item.quantity_announce',
  'menu.basket_button.empty',
  'menu.basket_button.a11y_many',
  'blocked.order_offline.swap_refund',
  'blocked.order_offline.cancel',
  'common.back.to_order',
]);
const derivedTabletKeys = new Set(['a11y.back_online', 'a11y.back_online_resumed']);

describe('copy is word for word from the UX copy decks', () => {
  it.each(Object.entries(phoneCopy).filter(([k]) => !derivedPhoneKeys.has(k)))(
    'phone %s',
    (_key, text) => {
      expect(phoneFlow).toContain(text);
    },
  );

  it.each(
    Object.entries(tabletCopy).filter(([k]) => !derivedTabletKeys.has(k) && !isPasscodeKey(k)),
  )('tablet %s', (_key, text) => {
    expect(tabletFlow).toContain(text);
  });

  it.each(Object.entries(tabletCopy).filter(([k]) => isPasscodeKey(k)))(
    'tablet passcode %s is a row of passcode.md section 4.1, word for word',
    (key, text) => {
      expect(passcodeDoc).toContain(`| ${key} | ${text} |`);
    },
  );

  it('every passcode.md 4.1 key is in code (none forgotten): 21 keys, passcode.checking to title.passcode', () => {
    const rows = [...passcodeDoc.matchAll(/^\| (passcode\.[a-z_.]+|title\.passcode) \|/gm)];
    const keys = rows.map((r) => r[1]!);
    expect(keys).toHaveLength(21);
    for (const key of keys) expect(tabletCopy, key).toHaveProperty([key]);
    expect(Object.keys(tabletCopy).filter(isPasscodeKey).sort()).toEqual([...keys].sort());
  });

  it('derived keys are assembled only from deck wording', () => {
    expect(phoneFlow).toContain('"Quantity {quantity}"');
    expect(phoneFlow).toContain('Just "Cart" (visible and accessible name) when empty');
    expect(phoneFlow).toContain('"Cart, {count} items" otherwise');
    expect(phoneFlow).toContain('Accessible name: "Cart, 1 item" when {count} is 1');
    expect(phoneFlow).toContain('P2 edit mode, P4: "Back to cart"');
    expect(phoneFlow).toContain('"You can swap or refund once you\'re back online."');
    expect(phoneFlow).toContain('"You can cancel once you\'re back online."');
    expect(phoneFlow).toContain('P6-S: "Back to Order {n}"');
    expect(tabletFlow).toContain(
      '| a11y.back_online | Back online. / Back online. Customers can order again. |',
    );
  });

  it('flows include rev 2026-12-07c and the contract is revision 6 (the revisions this copy follows)', () => {
    // Later behavior-only revisions (no copy change) may follow; the copy is from 2026-12-07c.
    expect(phoneFlow).toContain('| Phase 5, 2026-12-07c |');
    expect(tabletFlow).toContain('| Phase 5, 2026-12-07c |');
    // Behavior-only revisions this code also follows: phone announcements (P6-14 and P6-16 take
    // focus) and tablet focus rules 2 and 5.
    expect(phoneFlow).toContain('| Phase 5, 2026-12-07e |');
    expect(tabletFlow).toContain('| Phase 5, 2026-12-07e |');
    // Revision 6 (2026-12-12) is the brand name only (LEVEL Brew); the wording follows revision 5.
    expect(contract).toMatch(/^\*\*Status:\*\* Revision 6 /m);
    expect(contract).toContain('Revision 5 (2026-12-07');
  });

  it("every key with its own deck row has that row's Text word for word (strict, not just 'somewhere in the file')", () => {
    const phoneRows = deckTextRows(phoneFlow);
    const tabletRows = deckTextRows(tabletFlow);
    // Rows whose Text cell adds an example or holds two forms (built from the row, see strings.ts).
    const phoneNotExact = new Set(['detail.item_line']);
    const tabletNotExact = new Set(['a11y.back_online']);
    let compared = 0;
    for (const [key, text] of Object.entries(phoneCopy)) {
      const row = phoneRows.get(key);
      if (row === undefined || phoneNotExact.has(key)) continue;
      expect(text, `phone ${key}`).toBe(row);
      compared++;
    }
    for (const [key, text] of Object.entries(tabletCopy)) {
      const row = tabletRows.get(key);
      if (row === undefined || tabletNotExact.has(key)) continue;
      expect(text, `tablet ${key}`).toBe(row);
      compared++;
    }
    expect(compared).toBeGreaterThan(300);
    // Every deck key is in code (none forgotten, e.g. the five 2026-12-07c keys).
    for (const key of phoneRows.keys())
      expect(phoneCopy, `phone deck key ${key}`).toHaveProperty([key]);
    // flow.md has pointer rows (`passcode.*`, `(passcode step)`) to passcode.md (checked by its own tests above).
    for (const key of tabletRows.keys())
      if (key !== 'passcode.*' && key !== '(passcode step)')
        expect(tabletCopy, `tablet deck key ${key}`).toHaveProperty([key]);
  });

  it('US English (contract revision 5): no old spellings in shown text', () => {
    for (const text of [...Object.values(phoneCopy), ...Object.values(tabletCopy)]) {
      expect(text).not.toMatch(/Cancell|cancell|[Bb]asket|any more|£/);
    }
    for (const text of [...Object.values(phoneCopy), ...Object.values(tabletCopy)])
      expect(text).not.toMatch(/carry on/);
  });

  it('tablet page titles are the deck rows word for word (tablet §4.5, rev 2026-12-05c)', () => {
    expect(tabletFlow).toContain(`| app.title | ${tabletCopy['app.title']} |`);
    expect(tabletFlow).toContain(`| title.format | ${tabletCopy['title.format']} |`);
    expect(tabletFlow).toContain(`| title.orders | ${tabletCopy['title.orders']} |`);
    expect(tabletFlow).toContain(`| title.order | ${tabletCopy['title.order']} |`);
    expect(tabletFlow).toContain(`| title.finished | ${tabletCopy['title.finished']} |`);
    expect(tabletFlow).toContain(`| title.menu | ${tabletCopy['title.menu']} |`);
    expect(
      tabletText('title.format', {
        'screen title': tabletText('title.order', { n: 42, 'first name': 'Sam' }),
        'app title': tabletCopy['app.title'],
      }),
    ).toBe('Order 42, Sam · LEVEL Brew counter');
  });

  it('push.title is the deck row word for word (phone §5.2, §4.15)', () => {
    expect(phoneFlow).toContain(
      '| push.title | Push notification title, every kind (PN-1) | Order {n} |',
    );
    expect(phoneText('push.title', { n: 42 })).toBe('Order 42');
  });

  it('phone app name and page titles are the deck rows word for word (phone §5.2, §5.5, rev 2026-12-05d)', () => {
    expect(phoneFlow).toContain('| Phase 5, 2026-12-05d |');
    expect(phoneFlow).toContain(`| app.name | Web app manifest \`name\``);
    expect(phoneFlow).toMatch(/\| app\.name \| [^|]+\| LEVEL Brew \|/);
    expect(phoneFlow).toMatch(/\| app\.short_name \| [^|]+\| LEVEL Brew \|/);
    expect(phoneFlow).toMatch(/\| app\.title \| [^|]+\| LEVEL Brew \|/);
    expect(phoneFlow).toContain(`| title.format | ${phoneCopy['title.format']} |`);
    const rows: [string, string][] = [
      ['title.menu', 'Menu'],
      ['title.item', '{menu item}'],
      ['title.item_swap', 'Swap for {menu item}'],
      ['title.basket', 'Your cart'],
      ['title.pickup', 'Pickup time'],
      ['title.pay', 'Check and pay'],
      ['title.order', 'Order {n}'],
      ['title.order_unknown', 'Your order'],
      ['title.swap', 'Choose a swap for {item}'],
    ];
    for (const [key, text] of rows) {
      expect(phoneCopy[key as keyof typeof phoneCopy]).toBe(text);
      expect(phoneFlow).toMatch(
        new RegExp(`\\| ${key.replace('.', '\\.')} \\| ${text.replace(/[{}]/g, '\\$&')} \\|`),
      );
    }
    expect(
      phoneText('title.format', {
        'screen title': phoneText('title.order', { n: 42 }),
        'app title': phoneCopy['app.title'],
      }),
    ).toBe('Order 42 · LEVEL Brew');
  });

  it('the shared labels match the contract (§6)', () => {
    for (const s of ORDER_STATUSES) expect(contract).toContain(`| ${statusLabel(s)} |`);
    for (const r of CANCELLATION_REASONS) {
      expect(contract).toContain(reasonLabel(r, 'customer'));
      expect(contract).toContain(reasonLabel(r, 'barista'));
    }
  });
});

describe('labels by key', () => {
  it('status labels are the same on both apps', () => {
    for (const s of ORDER_STATUSES) expect(statusLabel(s)).toBe(tabletCopy[`status.${s}`]);
  });

  it('"Canceled by you" only for the customer, "Canceled by customer" only for the barista', () => {
    expect(statusLabel('cancelled')).toBe('Canceled');
    expect(reasonLabel('customer', 'customer')).toBe('Canceled by you');
    expect(reasonLabel('customer', 'barista')).toBe('Canceled by customer');
    expect(reasonLabel('not_picked_up', 'barista')).toBe('Not picked up');
  });

  it('customer descriptions, including the scheduled variant and refunded amounts', () => {
    expect(customerDescription({ status: 'received' })).toBe(
      "We've got your order. We'll start making it soon.",
    );
    expect(customerDescription({ status: 'received', scheduledTime: '11:30' })).toBe(
      "We've got your order for 11:30. We'll have it ready then.",
    );
    expect(customerDescription({ status: 'being_made', scheduledTime: '11:30' })).toBe(
      'Your order is being made now.',
    );
    expect(customerDescription({ status: 'cancelled', reason: 'customer', amount: '$10.80' })).toBe(
      "You canceled this order. We've refunded $10.80.",
    );
    expect(customerDescription({ status: 'cancelled', reason: 'not_picked_up' })).toBe(
      "This order wasn't picked up before closing. If you need help, talk to us at the counter.",
    );
  });

  it('flag, item-state and payment-state labels', () => {
    expect(flagLabel('swap_or_refund_needed')).toBe('Swap or refund needed');
    expect(flagLabel('running_late')).toBe('Running late');
    expect(flagLabel('pickup_overdue')).toBe('Pickup overdue');
    expect(itemStateLabel('normal')).toBeNull();
    expect(itemStateLabel('item_refunded')).toBe('Item refunded');
    expect(paymentStateLabel('refund_in_progress')).toBe('Refund in progress');
    expect(baristaNextAction('ready')).toBe('mark_picked_up');
    expect(baristaNextAction('picked_up')).toBeNull();
  });
});

describe('fill', () => {
  it("fills the decks' placeholder names, including ones with spaces", () => {
    expect(
      fill(tabletCopy['flag.swap_or_refund_needed.barista'], { 'first name': 'Sam', m: 3 }),
    ).toBe('Swap or refund needed. Waiting for Sam (3 min left).');
  });

  it('throws on a missing value so a raw placeholder never reaches the screen', () => {
    expect(() => fill('Order {n}', {})).toThrow(/Missing value/);
  });
});

/** Rows of a markdown table section as [cells...], from the heading to the next heading. */
function tableRows(doc: string, heading: string): string[][] {
  const start = doc.indexOf(heading);
  expect(start).toBeGreaterThan(-1);
  const rest = doc.slice(start + heading.length);
  const end = rest.search(/\n\*\*5\.4\.|\n#{2,3} /);
  return rest
    .slice(0, end === -1 ? undefined : end)
    .split('\n')
    .filter((l) => l.startsWith('| ') && !/^\| (Key|---)/.test(l))
    .map((l) =>
      l
        .split('|')
        .slice(1, -1)
        .map((c) => c.trim()),
    )
    .map(([key, ...rest]) => [key!.replace(/ \(\d{4}-\d{2}-\d{2}\w?\)$/, ''), ...rest]);
}

/**
 * key -> Text cell, from every copy-deck table that has a "Key" and a "Text" column (phone 5.1,
 * 5.2, 5.4.1, 5.5.1; tablet 4.1, 4.2, 4.3, 4.5). The first row for a key wins.
 */
function deckTextRows(doc: string): Map<string, string> {
  const out = new Map<string, string>();
  let textCol = -1;
  for (const line of doc.split('\n')) {
    if (!line.startsWith('|')) {
      textCol = -1;
      continue;
    }
    const cells = line
      .split('|')
      .slice(1, -1)
      .map((c) => c.trim());
    if (cells[0] === 'Key') {
      textCol = cells.indexOf('Text');
      continue;
    }
    if (textCol < 0 || cells[0]!.startsWith('---')) continue;
    if (!out.has(cells[0]!)) out.set(cells[0]!, cells[textCol]!);
  }
  return out;
}

describe('phone screen-reader announcements (phone flow §5.4, rev 2026-12-05a)', () => {
  const newRows = tableRows(phoneFlow, '**5.4.1 New announcement strings**');
  const existingRows = tableRows(phoneFlow, '**5.4.2 Existing copy that is also announced');

  it('5.4.1: every key is in phoneCopy word for word, and nothing else is keyed a11y.*', () => {
    expect(newRows.map((r) => r[0])).toEqual([
      'a11y.status',
      'a11y.cancelled',
      'a11y.unavailable',
      'a11y.running_late',
      'a11y.time_added',
      'a11y.pickup_overdue',
      'a11y.payment',
      'a11y.back_online',
      'a11y.basket_unavailable',
    ]);
    for (const [key, text] of newRows) expect(phoneCopy[key as keyof typeof phoneCopy]).toBe(text);
    const a11yKeys = Object.keys(phoneCopy).filter((k) => k.startsWith('a11y.'));
    expect(a11yKeys.sort()).toEqual(newRows.map((r) => r[0]!).sort());
    expect(phoneCopy).not.toHaveProperty('a11y.status_with_label');
  });

  it('the list is complete and each priority matches the deck', () => {
    const deck = new Map<string, string>();
    for (const r of newRows) deck.set(r[0]!, r[3]!);
    for (const r of existingRows) for (const k of r[0]!.split(', ')) deck.set(k, r[2]!);
    expect(phoneAnnouncements.map((a) => a.key).sort()).toEqual([...deck.keys()].sort());
    for (const a of phoneAnnouncements) {
      const p = deck.get(a.key)!;
      expect(p.startsWith('Urgent') ? 'assertive' : 'polite', a.key).toBe(a.priority);
      if (a.focusWhen) {
        // Mode decided when the message appears (2026-12-07d): polite live, or focus.
        expect(p, a.key).toMatch(/^Polite when .*Urgent \(focus\) when/);
        expect(a.delivery).toBe('live_region');
      } else {
        expect(a.delivery === 'focus', a.key).toBe(p.includes('(focus)'));
      }
      if (a.politeWhen) expect(p, a.key).toMatch(/\*\*polite\*\* after/);
      expect(a.key in phoneCopy).toBe(true);
    }
    // a11y.status: polite, urgent for Ready (ready confirmed only).
    expect(deck.get('a11y.status')).toBe('Polite; **urgent** for Ready');
  });

  it('modes decided per use (2026-12-07d): follow-on a11y.cancelled polite; refund.window_ended focus when it closes a swap', () => {
    expect(announcementPriority('a11y.cancelled')).toBe('assertive');
    expect(announcementPriority('a11y.cancelled', { followOnAfterFocus: true })).toBe('polite');
    expect(announcementDelivery('refund.window_ended')).toBe('live_region');
    expect(announcementDelivery('refund.window_ended', { closesSwap: true })).toBe('focus');
    expect(announcementDelivery('refund.already')).toBe('focus');
    expect(announcementDelivery('checkout.connection_dropped')).toBe('focus');
    expect(() => announcementDelivery('status.ready')).toThrow(/not a phone announcement/);
  });

  it('priority per use: a11y.status is assertive only for Ready; unlisted keys are refused', () => {
    expect(announcementPriority('a11y.status', { status: 'being_made' })).toBe('polite');
    expect(announcementPriority('a11y.status', { status: 'ready' })).toBe('assertive');
    expect(announcementPriority('a11y.unavailable')).toBe('assertive');
    expect(announcementPriority('a11y.back_online')).toBe('polite');
    expect(phoneAnnouncement('status.ready')).toBeUndefined();
    expect(() => announcementPriority('status.ready')).toThrow(/not a phone announcement/);
  });

  it("the five usage rules are the deck's own words (rev 2026-12-07d)", () => {
    const plain = phoneFlow.replaceAll('**', '');
    expect(ANNOUNCEMENT_RULES).toHaveLength(5);
    for (const rule of ANNOUNCEMENT_RULES) expect(plain).toContain(rule);
  });

  it('rule 2: B4 back into Being made with Running late uses only the flag key', () => {
    expect(statusChangeAnnouncementKey({ flags: [] }, { flags: ['running_late'] })).toBe(
      'a11y.running_late',
    );
    expect(statusChangeAnnouncementKey({ flags: [] }, { flags: [] })).toBe('a11y.status');
    expect(
      statusChangeAnnouncementKey({ flags: ['running_late'] }, { flags: ['running_late'] }),
    ).toBe('a11y.status');
  });

  it("fills as the deck's examples read", () => {
    expect(phoneText('a11y.status', { n: 42, status: 'Being made' })).toBe('Order 42, Being made.');
    expect(
      phoneText('a11y.cancelled', {
        n: 42,
        'customer reason label': reasonLabel('customer', 'customer'),
      }),
    ).toBe('Order 42, Canceled, Canceled by you.');
    expect(phoneText('a11y.unavailable', { n: 42, status: 'Being made', item: 'Latte' })).toBe(
      'Order 42, Being made, Swap or refund needed. Unavailable: Latte.',
    );
    expect(phoneText('a11y.running_late', { n: 42, status: 'Received' })).toBe(
      'Order 42, Received, Running late.',
    );
    for (const example of [
      'Order 42, Being made.',
      'Order 42, Canceled, Canceled by you.',
      'Order 42, Being made, Swap or refund needed. Unavailable: Latte.',
      'Order 42, Received, Running late.',
    ])
      expect(phoneFlow).toContain(example);
  });
});

describe('tablet changes summary (T1b-2, rev 2026-12-05a)', () => {
  it('counts orders: "1 order to check" / "{count} orders to check"', () => {
    expect(tabletText('changes.one')).toBe('1 order to check');
    expect(tabletText('changes.many', { count: 3 })).toBe('3 orders to check');
    expect(tabletFlow).toContain('| changes.one | 1 order to check |');
    expect(tabletFlow).toContain('| changes.many | {count} orders to check |');
  });
});

describe('tablet message strip for a refused action (tablet §2.15, OC-48)', () => {
  const order = { orderNumber: 42, customerFirstName: 'Sam' };

  it('Mark ready crossed with Mark unavailable: refusal.barista, then blocked.mark_ready', () => {
    expect(
      baristaRefusalLines({ kind: 'conflict', status: 'being_made', blocked: 'mark_ready' }, order),
    ).toEqual([
      "Order 42 changed before your tap went through. It's now Being made.",
      "Can't mark ready until Sam chooses a swap or refund.",
    ]);
  });

  it('a plain conflict is one line; undo too late and failure use their own keys', () => {
    expect(baristaRefusalLines({ kind: 'conflict', status: 'ready' }, order)).toEqual([
      "Order 42 changed before your tap went through. It's now Ready.",
    ]);
    expect(baristaRefusalLines({ kind: 'undo_too_late', status: 'picked_up' }, order)).toEqual([
      'Too late to undo. Order 42 is Picked up.',
    ]);
    expect(baristaRefusalLines({ kind: 'failed' }, order)).toEqual([
      "Couldn't update Order 42. Try again.",
    ]);
  });

  it('a duplicate tap shows nothing (§5.7)', () => {
    expect(baristaRefusalLines({ kind: 'duplicate' }, order)).toBeNull();
  });
});

describe('phone refusals with copy since 2026-12-07c (phone flow 4.9a, P3-11, P3-11a)', () => {
  it('the five new keys are the deck rows, and each is urgent and focused', () => {
    const keys = [
      'refusal.invalid',
      'refusal.invalid_unknown',
      'action.not_applied',
      'action.failed',
      'action.order_not_found',
    ] as const;
    for (const key of keys) {
      expect(phoneFlow).toMatch(
        new RegExp(
          `\\| ${key.replace('.', '\\.')} \\| [^|]+ \\| ${phoneCopy[key].replace(/[.?]/g, '\\$&')} \\|`,
        ),
      );
      expect(phoneAnnouncement(key)).toMatchObject({ priority: 'assertive', delivery: 'focus' });
    }
  });

  it('customer action: invalid, failed (after the fetch) and not_found pick P6-27 to P6-29', () => {
    expect(customerActionRefusalKey({ kind: 'invalid' })).toBe('action.not_applied');
    expect(customerActionRefusalKey({ kind: 'failed' }, { stillOffered: true })).toBe(
      'action.failed',
    );
    expect(customerActionRefusalKey({ kind: 'failed' }, { stillOffered: false })).toBe(
      'action.not_applied',
    );
    expect(() => customerActionRefusalKey({ kind: 'failed' })).toThrow(/fetch the order first/);
    expect(customerActionRefusalKey({ kind: 'not_found' })).toBe('action.order_not_found');
    for (const kind of ['duplicate', 'cancel_too_late', 'order_cancelled', 'already_refunded'])
      expect(customerActionRefusalKey({ kind })).toBeNull();
  });

  it('checkout invalid: refusal.invalid when the menu check marks a line, else refusal.invalid_unknown', () => {
    expect(checkoutInvalidKey(2)).toBe('refusal.invalid');
    expect(checkoutInvalidKey(0)).toBe('refusal.invalid_unknown');
  });
});
