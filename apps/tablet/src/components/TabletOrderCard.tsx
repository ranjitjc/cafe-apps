/**
 * One order on the tablet: the design system's order card (full, barista) with its barista
 * actions, attention cue and inline order message (components.md §7, patterns.md §7, §12, §18).
 * Used on the board (T1a, money hidden, open link to T2) and in order detail (T2: the detail
 * layout, labeled by the page's <h1> through `headingId`, money shown, per-item "Mark
 * unavailable" on each item's row, the actions area in its `detail` layout). The order's one
 * inline message shows in both places (shared state, flow §2.15 rule 1).
 */
import { BaristaActions, OrderCard, type BaristaActionName } from '@kirks/design-system';
import { defaultConfig, type OrderItem, type OrderView } from '@kirks/orders';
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
