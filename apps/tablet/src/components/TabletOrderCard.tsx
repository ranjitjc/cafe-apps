/**
 * One order on the tablet: the design system's order card (full, barista) with its barista
 * actions, attention cue and inline order message (components.md §7, patterns.md §7, §12, §18).
 * Used on the board (T1a, money hidden, open link to T2) and in order detail (T2: the detail
 * layout, labeled by the page's <h1> through `headingId`, money shown, per-item "Mark
 * unavailable" on each item's row, the actions area in its `detail` layout). The order's one
 * inline message shows in both places (shared state, flow §2.15 rule 1).
 *
 * State IDs (tablet flow §3.3 "Order card"). Status, flags, item states and payment come from the
 * server's order through the design system's OrderCard; this file adds the actions, the cue and
 * the inline message. Tests: states.test.tsx, actions.test.tsx, alerts.test.tsx (build notes §6).
 *  - OC-1, OC-2, OC-3, OC-4  arrival and start-by: the "Just in" / "Time to start" cue (alerts.ts)
 *  - OC-7, OC-11, OC-17, OC-22, OC-26  "Updating…" while Start making, Mark ready, Mark picked up,
 *    Got it or Add 5 min runs (the `loading` button, one request at a time)
 *  - OC-8, OC-12  Being made / Ready with "Undo" and its countdown; OC-9, OC-13 after Undo
 *  - OC-10, OC-14  the countdown is over (Being made / ready confirmed): no Undo
 *  - OC-16, OC-20, OC-24, OC-34, OC-48  the inline order message (actions.ts)
 *  - OC-18, OC-29, OC-30  the card leaves the board (picked up, swept)
 *  - OC-19, OC-23, OC-40 to OC-46  changes to check and "Got it" (`changesToCheck`)
 *  - OC-25, OC-27, OC-28  Running late with "Add 5 min", the time-added line, Pickup overdue
 *  - OC-32  payment label and totals (T2, money shown)
 *  - OC-33, OC-38  offline: actions blocked with the reason; the time's-up note
 *  - OC-36, OC-37, OC-39  Swap or refund needed with the minutes left; OC-47 nothing changes on
 *    B9 (the card reads only the order, never the menu)
 *  - OC-5, OC-6, OC-21, OC-35  no tablet code by design: the server sends the tablet nothing
 *    (tests: apps/server/src/sync.test.ts)
 */
import { BaristaActions, OrderCard, type BaristaActionName } from '@levelbrew/design-system';
import { defaultConfig, type OrderItem, type OrderView } from '@levelbrew/orders';
import type { MouseEventHandler, ReactNode } from 'react';
import { useActionsState, useConnectionMode, useCues, useServices } from '../app/services.ts';
import { InlineOrderMessage } from './Banners.tsx';

export interface TabletOrderCardProps {
  order: OrderView;
  now: number;
  mode: 'board' | 'detail';
  href?: string;
  onOpen?: MouseEventHandler<HTMLAnchorElement>;
  headingId?: string;
  itemActions?: (item: OrderItem) => ReactNode;
}

export function TabletOrderCard({
  order,
  now,
  mode,
  href,
  onOpen,
  headingId,
  itemActions,
}: TabletOrderCardProps) {
  const { actions } = useServices();
  const alerts = useCues();
  const state = useActionsState();
  const connection = useConnectionMode();
  const hasMessage = !!state.inline[order.id];
  const pendingAction: BaristaActionName | null =
    state.pending[order.id] ?? state.rechecking[order.id] ?? null;
  // "Check this order" (server) wins over the tablet-local "Just in" / "Time to start".
  const cue = order.changesToCheck.length > 0 ? 'change' : alerts.localCue(order.id);
  const changedItemIds = order.changesToCheck
    .map((c) => c.itemId)
    .filter((id): id is string => id !== null);

  return (
    <OrderCard
      order={order}
      audience="barista"
      variant="full"
      header={mode}
      now={now}
      connection={connection === 'online' ? 'online' : 'offline'}
      showMoney={mode === 'detail'}
      {...(href ? { href } : {})}
      {...(onOpen ? { onOpen } : {})}
      {...(headingId ? { headingId } : {})}
      cue={cue}
      changedItemIds={changedItemIds}
      refusal={hasMessage ? <InlineOrderMessage order={order} /> : null}
      {...(itemActions ? { itemActions } : {})}
      actions={
        <BaristaActions
          order={order}
          now={now}
          connection={connection}
          pendingAction={pendingAction}
          undoWindowSeconds={defaultConfig.undoWindowMs / 1000}
          layout={mode === 'detail' ? 'detail' : 'card'}
          onAction={(name) => actions.run(order, name)}
        />
      }
    />
  );
}
