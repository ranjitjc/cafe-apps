/**
 * T1 Order list (tablet flow §2.3, §2.4, §2.14; state inventory T1-1 to T1-9, T1b, T1c, T1d).
 * Design: docs/ui/order-ahead-tablet/order-list.html (Later today full width at the top, then
 * Received, Being made and Ready side by side; sticky header with the clock, the changes summary,
 * "Finished today" and "Menu").
 */
import {
  Banner,
  Button,
  ButtonLink,
  Clock,
  CollapsibleGroup,
  CueTag,
  EmptyState,
  Icon,
  LoadingBlock,
  Spinner,
  TabletPage,
  useFormat,
  type IconName,
} from '@kirks/design-system';
import {
  fill,
  groupBoard,
  ms,
  secondsLeft,
  tabletCopy,
  unavailableCount,
  type BoardGroup,
  type OrderView,
} from '@kirks/orders';
import { useLayoutEffect, useRef, useState, type FocusEvent } from 'react';
import { useLocation } from 'react-router';
import { focusElement, focusPageHeading } from '../app/focus.ts';
import { paths, useGo, useLinkProps, type NavState } from '../app/navigation.ts';
import {
  useActionsState,
  useHolds,
  usePageTitle,
  useServerNow,
  useServices,
  useTabletState,
} from '../app/services.ts';
import { useSession } from '../app/session.ts';
import { ConnectionBanner, PageMessage, SoundOffBanner } from '../components/Banners.tsx';
import { usePageBannersShown } from '../components/useBanners.ts';
import { TabletOrderCard } from '../components/TabletOrderCard.tsx';
import { BoardMemory } from '../board/stable.ts';

type ShownGroup = Exclude<BoardGroup, 'finished_today'>;
const STATUS_GROUPS: { group: Exclude<ShownGroup, 'later_today'>; icon: IconName }[] = [
  { group: 'received', icon: 'inbox' },
  { group: 'being_made', icon: 'coffee' },
  { group: 'ready', icon: 'bell-ring' },
];
const DISPLAY_ORDER: ShownGroup[] = ['received', 'being_made', 'ready', 'later_today'];

export function OrderListScreen() {
  usePageTitle(tabletCopy['title.orders']);
  const state = useTabletState();
  const actionsState = useActionsState();
  const { alerts } = useServices();
  const holds = useHolds();
  const now = useServerNow();
  const f = useFormat();
  const go = useGo();
  const link = useLinkProps();
  const location = useLocation();
  const { laterExpanded, setLaterExpanded } = useSession();
  const bannersShown = usePageBannersShown(true);

  /* ---- layout: groups, sorted, with held orders kept in place -------------------------- */
  const groups = groupBoard(Object.values(state.orders), now) as Record<BoardGroup, OrderView[]>;
  const held = new Set<string>();
  for (const o of Object.values(state.orders)) {
    if (
      holds.has(o.id) ||
      actionsState.pending[o.id] ||
      actionsState.rechecking[o.id] ||
      (o.undo && secondsLeft(o.undo.expiresAt, now) > 0)
    )
      held.add(o.id);
  }
  const [memory] = useState(() => new BoardMemory());
  const layout = {} as Record<ShownGroup, OrderView[]>;
  for (const g of DISPLAY_ORDER) {
    const byId = new Map(groups[g].map((o) => [o.id, o]));
    layout[g] = memory.arrange(g, [...byId.keys()], held).map((id) => byId.get(id)!);
  }

  /* ---- focus: on open, and kept on an order that moves between groups (patterns.md §14) --- */
  const focusedOrder = useRef<{
    id: string;
    group: ShownGroup;
    index: number;
    el: Element;
  } | null>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const fromOrder = (location.state as NavState | null)?.fromOrder;
  useLayoutEffect(() => {
    if (fromOrder && focusOpenLink(fromOrder)) return;
    focusPageHeading();
    // Only when the screen opens (or the loaded board first appears).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.loaded]);
  useLayoutEffect(() => {
    const f = focusedOrder.current;
    // Only when the focused control itself went away (its card re-rendered elsewhere or left).
    if (!f || f.el.isConnected) return;
    const active = document.activeElement;
    if (active && active !== document.body && active.isConnected) {
      focusedOrder.current = null;
      return;
    }
    if (focusOpenLink(f.id)) {
      focusedOrder.current = null;
      return;
    }
    // The order left the board: the next order in its group, else the group heading.
    const next = layout[f.group][Math.min(f.index, layout[f.group].length - 1)];
    focusedOrder.current = null;
    if (next && focusOpenLink(next.id)) return;
    focusElement(document.getElementById(`group-${f.group}`));
  });
  const trackFocus = (o: OrderView, group: ShownGroup, index: number) => (e: FocusEvent) => {
    focusedOrder.current = { id: o.id, group, index, el: e.target };
  };
  const untrack = (e: FocusEvent<HTMLElement>) => {
    const to = e.relatedTarget as Node | null;
    if (to && !boardRef.current?.contains(to)) focusedOrder.current = null;
  };

  const open = (o: OrderView) => link(paths.order(o.id), undefined, () => alerts.touch(o.id));

  const card = (o: OrderView, group: ShownGroup, index: number) => (
    <li
      key={o.id}
      data-order-id={o.id}
      onPointerDown={() => holds.hold(o.id)}
      onPointerUp={() => holds.release(o.id)}
      onPointerCancel={() => holds.release(o.id)}
      onPointerLeave={() => holds.release(o.id)}
      onFocus={trackFocus(o, group, index)}
      onBlur={untrack}
    >
      <TabletOrderCard
        order={o}
        now={now}
        mode="board"
        href={open(o).href}
        onOpen={open(o).onClick}
      />
    </li>
  );

  /* ---- header -------------------------------------------------------------------------- */
  const withChanges = DISPLAY_ORDER.flatMap((g) => layout[g]).filter(
    (o) => o.changesToCheck.length > 0,
  );
  const unavailable = state.menu ? unavailableCount(state.menu) : 0;
  const headerItems = (
    <>
      <Clock time={f.time(now)} />
      {state.loaded ? (
        <>
          {withChanges.length > 0 ? (
            <Button
              variant="secondary"
              icon="eye"
              onClick={() => {
                const next = withChanges[0]!;
                alerts.touch(next.id);
                go(paths.order(next.id));
              }}
            >
              {withChanges.length === 1
                ? tabletCopy['changes.one']
                : fill(tabletCopy['changes.many'], { count: withChanges.length })}
            </Button>
          ) : null}
          <ButtonLink variant="secondary" {...link(paths.finished)}>
            {tabletCopy['screen.finished_today']}
          </ButtonLink>
          <ButtonLink variant="secondary" {...link(paths.menu)}>
            {unavailable > 0
              ? fill(tabletCopy['menu.link.count'], { count: unavailable })
              : tabletCopy['menu.link']}
          </ButtonLink>
        </>
      ) : null}
    </>
  );

  /* ---- content ------------------------------------------------------------------------- */
  let content;
  if (!state.loaded) {
    content =
      state.phase === 'first_load_offline' ? (
        <div className="grid grid-cols-layout-tablet-columns gap-x-layout-grid-gap pt-7">
          <Banner
            tone="offline"
            onPage
            title={tabletCopy['conn.first_load_offline']}
            className="col-span-8 col-start-3"
          >
            <p className="flex items-center gap-2">
              <Spinner className="text-neutral-strong" />
              <span>{tabletCopy['list.first_load_offline.body']}</span>
            </p>
          </Banner>
        </div>
      ) : (
        <LoadingBlock label={tabletCopy['list.loading']} />
      );
  } else {
    const later = layout.later_today;
    const making = layout.received.length + layout.being_made.length + layout.ready.length;
    const nextStart = later
      .map((o) => o.startBy)
      .filter((t): t is string => !!t)
      .sort((a, b) => ms(a) - ms(b))[0];
    const nextLater = later.find((o) => o.startBy === nextStart) ?? later[0];
    content = (
      <div ref={boardRef} className="flex flex-col gap-5">
        {later.length > 0 ? (
          <div className="border-b-base border-border-subtle pb-5">
            <CollapsibleGroup
              label={fill(tabletCopy['list.later_today.count'], { count: later.length })}
              expanded={laterExpanded}
              onToggle={() => setLaterExpanded(!laterExpanded)}
              summary={
                nextStart
                  ? fill(tabletCopy['list.later_today.next'], { time: f.time(nextStart) })
                  : null
              }
              cue={later.some((o) => o.changesToCheck.length > 0) ? <CueTag cue="change" /> : null}
            >
              <ul className="grid grid-cols-3 items-start gap-layout-grid-gap pt-4">
                {later.map((o, i) => card(o, 'later_today', i))}
              </ul>
            </CollapsibleGroup>
          </div>
        ) : null}
        {making === 0 && later.length === 0 ? (
          <EmptyState
            headingLevel={2}
            title={tabletCopy['list.empty.title']}
            body={tabletCopy['list.empty.body']}
          />
        ) : making === 0 && nextLater ? (
          <EmptyState
            headingLevel={2}
            title={tabletCopy['list.empty_later.title']}
            body={fill(tabletCopy['list.empty_later.body'], {
              n: nextLater.orderNumber,
              'first name': nextLater.customerFirstName,
              time: nextLater.startBy ? f.time(nextLater.startBy) : '',
            })}
          />
        ) : (
          // Three equal columns, never narrower than the order card's minimum width. At large
          // text sizes (200%, where 18rem doubles) the columns wrap onto new rows instead of
          // overlapping or scrolling sideways (patterns.md §1 "Large text").
          <div className="flex flex-wrap items-start gap-layout-grid-gap">
            {STATUS_GROUPS.map(({ group, icon }) => (
              <section
                key={group}
                aria-labelledby={`group-${group}`}
                className="min-w-layout-order-card-min-width flex-1"
              >
                <h2
                  id={`group-${group}`}
                  className="mb-3 flex items-center gap-2 text-title font-semibold text-text"
                >
                  <Icon name={icon} />
                  {tabletCopy[`status.${group}`]}
                </h2>
                <ul className="flex flex-col gap-layout-grid-gap">
                  {layout[group].map((o, i) => card(o, group, i))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <TabletPage
      heading={tabletCopy['start.heading']}
      headerItems={headerItems}
      banners={
        bannersShown ? (
          <>
            <ConnectionBanner />
            <SoundOffBanner />
            <PageMessage />
          </>
        ) : undefined
      }
    >
      {content}
    </TabletPage>
  );
}

function focusOpenLink(orderId: string): boolean {
  const el = document.querySelector<HTMLElement>(
    `[data-order-id="${CSS.escape(orderId)}"] h3 a[href]`,
  );
  return el ? focusElement(el) : false;
}
