/**
 * T3 Mark unavailable from an order (tablet flow §2.7; state inventory T3-1 to T3-6).
 * Dialog, confirm (primary, not destructive) with a single-choice option chooser: the whole menu
 * item, or one option on this item. Shows what it affects before anything happens (OQ 3, TA6:
 * a preview from the tablet's current data); the server applies it exactly as B8.
 */
import { Banner, Button, Dialog, RadioGroup } from '@levelbrew/design-system';
import {
  fill,
  tabletCopy,
  type OrderItem,
  type OrderView,
  type UnavailableTarget,
} from '@levelbrew/orders';
import { effectLines } from './affected.ts';
import { useMemo, useRef, useState } from 'react';
import type { MenuOutcome } from '../actions/actions.ts';
import { newId } from '../config.ts';
import { useBlockedReason, useServices, useTabletState } from '../app/services.ts';

export interface T3Result {
  outcome: MenuOutcome;
  target: UnavailableTarget;
  name: string;
  /** The item whose "Mark unavailable" opened T3 (T3-6 focus returns to it). */
  itemId: string;
}

export function MarkUnavailableOrderDialog({
  order,
  item,
  onClose,
}: {
  order: OrderView;
  item: OrderItem;
  onClose: (result: T3Result | null) => void;
}) {
  const { actions } = useServices();
  const state = useTabletState();
  const offlineReason = useBlockedReason();
  const hasOptions = item.options.length > 0;
  // T3-2: an item with no options has the whole item selected for the barista.
  const [choice, setChoice] = useState<string | null>(hasOptions ? null : 'item');
  const [busy, setBusy] = useState<'confirm' | 'banner' | null>(null);
  const [failed, setFailed] = useState(false);
  const firstInput = useRef<HTMLInputElement>(null);

  const target: UnavailableTarget | null =
    choice === null
      ? null
      : choice === 'item'
        ? { kind: 'menu_item', menuItemId: item.menuItemId }
        : { kind: 'option', optionId: choice };
  const name =
    choice === 'item' ? item.name : (item.options.find((o) => o.optionId === choice)?.name ?? '');
  // One requestId per choice, so "Try again" repeats the same request (never applied twice).
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const requestId = useMemo(() => newId(), [choice]);

  const effect = target ? effectLines(order, target, Object.values(state.orders)) : null;

  const run = async (via: 'confirm' | 'banner') => {
    if (!target || busy) return;
    setBusy(via);
    const outcome = await actions.markUnavailable(
      target,
      { orderId: order.id, itemId: item.id },
      requestId,
    );
    setBusy(null);
    if (outcome.kind === 'failed') {
      setFailed(true);
      return;
    }
    onClose({ outcome, target, name, itemId: item.id });
  };

  const options = [
    { value: 'item', label: fill(tabletCopy['t3.choice.item'], { 'menu item': item.name }) },
    ...item.options.map((o) => ({
      value: o.optionId,
      label: fill(tabletCopy['t3.choice.option'], { option: o.name }),
    })),
  ];

  return (
    <Dialog
      open
      layout="inline"
      variant="confirm"
      title={tabletCopy['t3.heading']}
      {...(hasOptions ? { initialFocus: firstInput } : {})}
      content={
        <div className="flex flex-col gap-4">
          {hasOptions ? (
            <RadioGroup
              name={`t3-${item.id}`}
              legend={tabletCopy['t3.heading']}
              legendContent={<span className="sr-only">{tabletCopy['t3.heading']}</span>}
              options={options}
              value={choice}
              onChange={(v) => {
                setChoice(v);
                setFailed(false);
              }}
              firstInputRef={firstInput}
            />
          ) : null}
          {effect ? (
            <div className="flex flex-col gap-2 text-body text-text" data-part="t3-effect">
              <p>{effect.thisOrder}</p>
              <p>{effect.others}</p>
              <p>{tabletCopy['t3.menu_effect']}</p>
            </div>
          ) : null}
        </div>
      }
      error={
        failed ? (
          <Banner
            tone="error"
            announce="alert"
            actions={
              <Button
                variant="secondary"
                loading={busy === 'banner'}
                pending={busy === 'confirm'}
                busyText={tabletCopy.busy}
                onClick={() => void run('banner')}
              >
                {tabletCopy['action.try_again']}
              </Button>
            }
          >
            <p>{fill(tabletCopy['action.failed'], { n: order.orderNumber })}</p>
          </Banner>
        ) : null
      }
      confirmLabel={tabletCopy['action.mark_unavailable']}
      dismissLabel={tabletCopy['t3.keep']}
      onConfirm={() => void run('confirm')}
      onDismiss={() => onClose(null)}
      confirming={busy === 'confirm'}
      busyText={tabletCopy.busy}
      confirmPending={busy === 'banner'}
      confirmBlockedReason={offlineReason ?? (target ? null : tabletCopy['blocked.choose_first'])}
    />
  );
}
