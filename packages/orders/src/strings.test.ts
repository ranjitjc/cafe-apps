import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  ANNOUNCEMENT_RULES,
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
} from './strings.ts';
import { CANCELLATION_REASONS, ORDER_STATUSES } from './types.ts';

const repo = resolve(import.meta.dirname, '../../..');
const phoneFlow = readFileSync(resolve(repo, 'docs/ux/order-ahead-phone/flow.md'), 'utf8');
const tabletFlow = readFileSync(resolve(repo, 'docs/ux/order-ahead-tablet/flow.md'), 'utf8');
const contract = readFileSync(resolve(repo, 'docs/ux/order-ahead/order-contract.md'), 'utf8');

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

  it.each(Object.entries(tabletCopy).filter(([k]) => !derivedTabletKeys.has(k)))(
    'tablet %s',
    (_key, text) => {
      expect(tabletFlow).toContain(text);
    },
  );

  it('derived keys are assembled only from deck wording', () => {
    expect(phoneFlow).toContain('"Quantity {quantity}"');
    expect(phoneFlow).toContain('Just "Basket" (visible and accessible name) when empty');
    expect(phoneFlow).toContain('"Basket, {count} items" otherwise');
    expect(phoneFlow).toContain('"You can swap or refund once you\'re back online."');
    expect(phoneFlow).toContain('"You can cancel once you\'re back online."');
    expect(phoneFlow).toContain('P6-S: "Back to Order {n}"');
    expect(tabletFlow).toContain(
      '| a11y.back_online | Back online. / Back online. Customers can order again. |',
    );
  });

  it('flows include rev 2026-12-05b (the revision this copy follows)', () => {
    expect(phoneFlow).toContain('| Phase 5, 2026-12-05b |');
    expect(tabletFlow).toContain('| Phase 5, 2026-12-05b |');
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
    ).toBe("Order 42, Sam · Kirk's Cafe counter");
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
    expect(phoneFlow).toMatch(/\| app\.name \| [^|]+\| Kirk's Cafe \|/);
    expect(phoneFlow).toMatch(/\| app\.short_name \| [^|]+\| Kirk's Cafe \|/);
    expect(phoneFlow).toMatch(/\| app\.title \| [^|]+\| Kirk's Cafe \|/);
    expect(phoneFlow).toContain(`| title.format | ${phoneCopy['title.format']} |`);
    const rows: [string, string][] = [
      ['title.menu', 'Menu'],
      ['title.item', '{menu item}'],
      ['title.item_swap', 'Swap for {menu item}'],
      ['title.basket', 'Your basket'],
      ['title.pickup', 'Pickup time'],
      ['title.pay', 'Check and pay'],
      ['title.order', 'Order {n}'],
      ['title.order_unknown', 'Your order'],
      ['title.swap', 'Choose a swap for {item}'],
    ];
    for (const [key, text] of rows) {
      expect(phoneCopy[key as keyof typeof phoneCopy]).toBe(text);
      expect(phoneFlow).toMatch(new RegExp(`\\| ${key.replace('.', '\\.')} \\| ${text.replace(/[{}]/g, '\\$&')} \\|`));
    }
    expect(
      phoneText('title.format', {
        'screen title': phoneText('title.order', { n: 42 }),
        'app title': phoneCopy['app.title'],
      }),
    ).toBe("Order 42 · Kirk's Cafe");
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

  it('"Cancelled by you" only for the customer, "Cancelled by customer" only for the barista', () => {
    expect(reasonLabel('customer', 'customer')).toBe('Cancelled by you');
    expect(reasonLabel('customer', 'barista')).toBe('Cancelled by customer');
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
    expect(customerDescription({ status: 'cancelled', reason: 'customer', amount: '£10.80' })).toBe(
      "You cancelled this order. We've refunded £10.80.",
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
    );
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
      expect(a.delivery === 'focus', a.key).toBe(p.includes('(focus)'));
      expect(a.key in phoneCopy).toBe(true);
    }
    // a11y.status: polite, urgent for Ready (ready confirmed only).
    expect(deck.get('a11y.status')).toBe('Polite; **urgent** for Ready');
  });

  it('priority per use: a11y.status is assertive only for Ready; unlisted keys are refused', () => {
    expect(announcementPriority('a11y.status', { status: 'being_made' })).toBe('polite');
    expect(announcementPriority('a11y.status', { status: 'ready' })).toBe('assertive');
    expect(announcementPriority('a11y.unavailable')).toBe('assertive');
    expect(announcementPriority('a11y.back_online')).toBe('polite');
    expect(phoneAnnouncement('status.ready')).toBeUndefined();
    expect(() => announcementPriority('status.ready')).toThrow(/not a phone announcement/);
  });

  it("the four usage rules are the deck's own words", () => {
    const plain = phoneFlow.replaceAll('**', '');
    expect(ANNOUNCEMENT_RULES).toHaveLength(4);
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
    ).toBe('Order 42, Cancelled, Cancelled by you.');
    expect(phoneText('a11y.unavailable', { n: 42, status: 'Being made', item: 'Latte' })).toBe(
      'Order 42, Being made, Swap or refund needed. Unavailable: Latte.',
    );
    expect(phoneText('a11y.running_late', { n: 42, status: 'Received' })).toBe(
      'Order 42, Received, Running late.',
    );
    for (const example of [
      'Order 42, Being made.',
      'Order 42, Cancelled, Cancelled by you.',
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
