/**
 * T6 Mark unavailable from the Menu screen (tablet flow §2.11 step 3; T6-1 to T6-5).
 * Names the open orders it affects (TA6: a preview from the tablet's data) or says none do,
 * then the menu effect. Primary "Mark unavailable", secondary "Keep available". On success the
 * dialog closes, the toast shows the result (message only: the row's own "Make available" is
 * on screen and gets focus back from the dialog).
 */
import { Banner, Button, Dialog, useToast } from '@levelbrew/design-system';
import { affectedByUnavailable, fill, tabletCopy, type UnavailableTarget } from '@levelbrew/orders';
import { useState } from 'react';
import { newId } from '../config.ts';
import { useBlockedReason, useServices, useTabletState } from '../app/services.ts';
import { orderList } from './affected.ts';

export function MarkUnavailableMenuDialog({
  target,
  name,
  onClose,
}: {
  target: UnavailableTarget;
  name: string;
  onClose: () => void;
}) {
  const { actions } = useServices();
  const state = useTabletState();
  const toast = useToast();
  const offlineReason = useBlockedReason();
  const [busy, setBusy] = useState<'confirm' | 'banner' | null>(null);
  const [failed, setFailed] = useState(false);
  const [requestId] = useState(() => newId());
  const isItem = target.kind === 'menu_item';
  const values: Record<string, string> = isItem ? { 'menu item': name } : { option: name };
  const affected = affectedByUnavailable(Object.values(state.orders), target);

  const run = async (via: 'confirm' | 'banner') => {
    if (busy) return;
    setBusy(via);
    const outcome = await actions.markUnavailable(target, undefined, requestId);
    setBusy(null);
    if (outcome.kind === 'failed' || outcome.kind === 'refused') {
      setFailed(true);
      return;
    }
    onClose();
    if (outcome.kind === 'ok')
      toast.show({
        message: fill(tabletCopy[isItem ? 'menu.done.item' : 'menu.done.option'], values),
      });
  };

  return (
    <Dialog
      open
      layout="inline"
      variant="confirm"
      title={fill(tabletCopy[isItem ? 't6.heading.item' : 't6.heading.option'], values)}
      content={
        <div className="flex flex-col gap-2 text-body text-text" data-part="t6-effect">
          <p>
            {affected.length
              ? fill(tabletCopy['t6.orders'], { 'order list': orderList(affected) })
              : tabletCopy['t6.no_orders']}
          </p>
          <p>{tabletCopy['t6.menu_effect']}</p>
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
            <p>{tabletCopy['menu.failed']}</p>
          </Banner>
        ) : null
      }
      confirmLabel={tabletCopy['action.mark_unavailable']}
      dismissLabel={tabletCopy['t6.keep']}
      onConfirm={() => void run('confirm')}
      onDismiss={onClose}
      confirming={busy === 'confirm'}
      busyText={tabletCopy.busy}
      confirmPending={busy === 'banner'}
      confirmBlockedReason={offlineReason}
    />
  );
}
