/**
 * T1 Order list (tablet flow §2.3, §2.4, §2.14; state inventory T1-1 to T1-9, T1b, T1c, T1d).
 * T1b-1 and T1b-2 (changes summary: hidden, or the count of orders with a change waiting); T1c-1
 * and T1c-2 (Later today collapsed or expanded; collapsed on every load); T1-7 (ordering hours
 * end or start): nothing extra, by design.
 * Design: docs/ui/order-ahead-tablet/order-list.html (Later today full width at the top, then
 * Received, Being made and Ready side by side; the DS tablet page header with the clock right
 * after "Orders", then the changes summary, "Finished today" and "Menu" at the inline end).
 *
 * Focus (flow §2.15 rules 1 to 5): on open, the heading, or the order's open link when coming
 * back from T2 (or, if that card has gone, where rule 5 puts it from the card's old place).
 * When the control focus was on disappears: rule 2 (the order's main action) if the order has an
 * inline message or the control was in it; the order's open link if the card only moved group
 * (patterns.md §14); rule 5 if the card left the board. Nothing moves while the barista's own
 * request on that order is still running (its result decides), or when the page-level message
 * takes focus (rule 3).
 */
import {
  Banner,
  Button,
  ButtonLink,
  Clock,
  CollapsibleGroup,
  CueTag,
  EmptyState,
  fillTime,
  Icon,
  LoadingBlock,
  Spinner,
  TabletPage,
  useFormat,
  type IconName,
} from '@levelbrew/design-system';
import {
  fill,
  focusAfterCardLeaves,
  groupBoard,
  ms,
  secondsLeft,
  tabletCopy,
  unavailableCount,
  type BoardGroup,
  type OrderView,
} from '@levelbrew/orders';
import { useLayoutEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router';
import { focusElement, focusMainAction, openLink } from '../app/focus.ts';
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
  const { alerts, focus, positions } = useServices();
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

  /* ---- what is drawn: needed by the focus rules --------------------------------------- */
  const later = layout.later_today;
  const making = layout.received.length + layout.being_made.length + layout.ready.length;
  // The status groups (and their headings) are drawn only when something is in them (else T1-3
  // or T1-4 shows); Later today only when it has orders (T1c-3).
  const groupRendered = (g: ShownGroup) =>
    state.loaded && (g === 'later_today' ? later.length > 0 : making > 0);
  const onBoard = new Set(DISPLAY_ORDER.flatMap((g) => layout[g].map((o) => o.id)));

  /* ---- focus ---------------------------------------------------------------------------- */
  const headingRef = useRef<HTMLHeadingElement>(null);
  const laterToggle = useRef<HTMLButtonElement>(null);
  /** Rule 5: the card has left T1; focus goes on from the place it had. */
  const focusAfterLeaving = (orderId: string): boolean => {
    const was = positions.get(orderId);
    if (!was) return focusElement(headingRef.current);
    const g = was.group as ShownGroup;
    const target = focusAfterCardLeaves({
      removedIndex: was.index,
      groupAfter: (layout[g] ?? []).map((o) => o.id),
      groupRendered: groupRendered(g),
    });
    switch (target.kind) {
      case 'card':
        return focusElement(openLink(target.orderId));
      case 'group_heading':
        return focusElement(
          g === 'later_today' ? laterToggle.current : document.getElementById(`group-${g}`),
        );
      case 'list_heading':
        return focusElement(headingRef.current);
    }
  };

  const fromOrder = (location.state as NavState | null)?.fromOrder;
  useLayoutEffect(() => {
    // Back from T2: the order's open link, or where rule 5 sends focus if the card has gone.
    if (state.loaded && fromOrder) {
      if (focusElement(openLink(fromOrder))) return;
      if (positions.get(fromOrder) && focusAfterLeaving(fromOrder)) return;
    }
    focusElement(headingRef.current);
    // Only when the screen opens (or the loaded board first appears).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.loaded]);

  useLayoutEffect(() => {
    const lost = focus.lost();
    if (lost) {
      const id = lost.orderId;
      const page = actionsState.page;
      if (actionsState.pending[id] || actionsState.rechecking[id]) {
        // The barista's own request on this order is still running: its result decides.
      } else if (page?.orderId === id && page.mode === 'focus') {
        focus.settle(); // rule 3: the page-level message takes focus (Banners.tsx)
      } else if (onBoard.has(id)) {
        if (lost.inMessage || actionsState.inline[id]) focusMainAction(id, openLink(id));
        else focusElement(openLink(id));
      } else {
        focusAfterLeaving(id);
      }
    }
    if (state.loaded) positions.remember(layout);
  });

  const open = (o: OrderView) => link(paths.order(o.id), undefined, () => alerts.touch(o.id));

  const card = (o: OrderView) => (
    <li
      key={o.id}
      data-order-id={o.id}
      onPointerDown={() => holds.hold(o.id)}
      onPointerUp={() => holds.release(o.id)}
      onPointerCancel={() => holds.release(o.id)}
      onPointerLeave={() => holds.release(o.id)}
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
  const headerItems = state.loaded ? (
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
  ) : null;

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
    const nextStart = later
      .map((o) => o.startBy)
      .filter((t): t is string => !!t)
      .sort((a, b) => ms(a) - ms(b))[0];
    const nextLater = later.find((o) => o.startBy === nextStart) ?? later[0];
    content = (
      <div className="flex flex-col gap-5">
        {later.length > 0 ? (
          <div className="border-b-base border-border-subtle pb-5">
            <CollapsibleGroup
              label={fill(tabletCopy['list.later_today.count'], { count: later.length })}
              expanded={laterExpanded}
              onToggle={() => setLaterExpanded(!laterExpanded)}
              toggleRef={laterToggle}
              summary={
                nextStart
                  ? fillTime(tabletCopy['list.later_today.next'], { time: f.time(nextStart) })
                  : null
              }
              cue={later.some((o) => o.changesToCheck.length > 0) ? <CueTag cue="change" /> : null}
            >
              <ul className="grid grid-cols-3 items-start gap-layout-grid-gap pt-4">
                {later.map((o) => card(o))}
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
                  {layout[group].map((o) => card(o))}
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
      headingRef={headingRef}
      headingFocusable
      clock={<Clock time={f.time(now)} />}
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
