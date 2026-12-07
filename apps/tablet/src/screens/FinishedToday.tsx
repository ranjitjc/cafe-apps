/**
 * T4 Finished today (state inventory T4-1, T4-2): today's Picked up orders, acknowledged
 * cancellations and closing-sweep cancellations, most recent first, view only. Each card is one
 * link to a read-only T2. Design: docs/ui/order-ahead-tablet/finished-today.html.
 */
import { ButtonLink, EmptyState, OrderCard } from '@kirks/design-system';
import { groupBoard, tabletCopy, type OrderView } from '@kirks/orders';
import { useLayoutEffect, useRef } from 'react';
import { focusElement } from '../app/focus.ts';
import { paths, useLinkProps } from '../app/navigation.ts';
import { useConnectionMode, usePageTitle, useServerNow, useTabletState } from '../app/services.ts';
import { ConnectionBanner, PageMessage } from '../components/Banners.tsx';
import { usePageBannersShown } from '../components/useBanners.ts';
import { SubPage } from '../components/SubPage.tsx';

export function FinishedTodayScreen() {
  usePageTitle(tabletCopy['title.finished']);
  const state = useTabletState();
  const now = useServerNow(60_000);
  const link = useLinkProps();
  const connection = useConnectionMode();
  const heading = useRef<HTMLHeadingElement>(null);
  const bannersShown = usePageBannersShown();
  useLayoutEffect(() => {
    focusElement(heading.current);
  }, []);

  const finished = groupBoard(Object.values(state.orders), now).finished_today as OrderView[];

  return (
    <SubPage
      leading={
        <ButtonLink variant="secondary" {...link(paths.orders)}>
          {tabletCopy['nav.back']}
        </ButtonLink>
      }
      heading={tabletCopy['screen.finished_today']}
      headingRef={heading}
      banners={
        bannersShown ? (
          <>
            <ConnectionBanner />
            <PageMessage />
          </>
        ) : null
      }
    >
      {finished.length === 0 ? (
        <EmptyState title={tabletCopy['finished.empty']} headingLevel={2} />
      ) : (
        <ul className="grid grid-cols-3 items-start gap-layout-grid-gap">
          {finished.map((o) => (
            <li key={o.id}>
              <OrderCard
                order={o}
                audience="barista"
                variant="summary"
                header="board"
                now={now}
                connection={connection === 'online' ? 'online' : 'offline'}
                href={link(paths.order(o.id)).href}
                onOpen={link(paths.order(o.id)).onClick}
              />
            </li>
          ))}
        </ul>
      )}
    </SubPage>
  );
}
