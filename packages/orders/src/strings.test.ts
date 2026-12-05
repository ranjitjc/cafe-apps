import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  baristaNextAction,
  customerDescription,
  fill,
  flagLabel,
  itemStateLabel,
  paymentStateLabel,
  phoneCopy,
  reasonLabel,
  statusLabel,
  tabletCopy,
} from './strings.ts';
import { CANCELLATION_REASONS, ORDER_STATUSES } from './types.ts';

const repo = resolve(import.meta.dirname, '../../..');
const phoneFlow = readFileSync(resolve(repo, 'docs/ux/order-ahead-phone/flow.md'), 'utf8');
const tabletFlow = readFileSync(resolve(repo, 'docs/ux/order-ahead-tablet/flow.md'), 'utf8');
const contract = readFileSync(resolve(repo, 'docs/ux/order-ahead/order-contract.md'), 'utf8');

/** Keys built from the deck's examples or notes rather than quoted as one string (documented in strings.ts). */
const derivedPhoneKeys = new Set([
  'a11y.status',
  'a11y.status_with_label',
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
    expect(phoneFlow).toContain('"Order 42, Being made."');
    expect(phoneFlow).toContain('"Order 42, Cancelled, Cancelled by you."');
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
