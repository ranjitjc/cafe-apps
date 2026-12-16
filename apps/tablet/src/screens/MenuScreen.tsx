/**
 * T5 Menu screen (tablet flow §2.11; state inventory T5-1 to T5-8) and its T6 dialog, on the DS
 * tablet page with "Back to orders" in the leading slot.
 * Every menu item in menu order, each with its options nested; a shared option (one entry,
 * e.g. "Oat milk") appears under every item that offers it and shows the same state and
 * progress everywhere. "Mark unavailable" opens T6; "Make available" is one tap, no dialog.
 * Design: docs/ui/order-ahead-tablet/menu.html (intro on columns 1 to 8, two-column grid of
 * menu item cards).
 */
import {
  Banner,
  BlockedReason,
  ButtonLink,
  LoadingBlock,
  MenuEntryRow,
  TabletPage,
  useStableId,
} from '@levelbrew/design-system';
import {
  isTargetAvailable,
  tabletCopy,
  unavailableCount,
  type UnavailableTarget,
} from '@levelbrew/orders';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { targetKey } from '../actions/actions.ts';
import { focusElement } from '../app/focus.ts';
import { paths, useLinkProps } from '../app/navigation.ts';
import {
  useActionsState,
  useBlockedReason,
  usePageTitle,
  useServices,
  useTabletState,
} from '../app/services.ts';
import { ConnectionBanner, MessageBanner, PageMessage } from '../components/Banners.tsx';
import { usePageBannersShown } from '../components/useBanners.ts';
import { MarkUnavailableMenuDialog } from './MarkUnavailableMenuDialog.tsx';

export function MenuScreen() {
  usePageTitle(tabletCopy['title.menu']);
  const state = useTabletState();
  const actionsState = useActionsState();
  const { actions, conn } = useServices();
  const link = useLinkProps();
  const reason = useBlockedReason();
  const reasonId = useStableId('t5-blocked');
  const heading = useRef<HTMLHeadingElement>(null);
  const bannersShown = usePageBannersShown();
  const [dialog, setDialog] = useState<{ target: UnavailableTarget; name: string } | null>(null);

  useLayoutEffect(() => {
    focusElement(heading.current);
  }, []);
  // Leaving T5 clears its failure message (patterns.md §18).
  useEffect(() => () => actions.clearMenuError(), [actions]);

  const menu = state.menu;
  const anyPending = Object.keys(actionsState.menuPending).length > 0;

  const entry = (target: UnavailableTarget, name: string, kind: 'menu_item' | 'option') => {
    const available = menu ? isTargetAvailable(menu, target) : true;
    const loading = !!actionsState.menuPending[targetKey(target)];
    return {
      name,
      kind,
      available,
      loading,
      blocked: !!reason || (anyPending && !loading),
      ...(reason ? { blockedReasonId: reasonId } : {}),
      onToggle: () => {
        if (available) setDialog({ target, name });
        else void actions.makeAvailable(target, name);
      },
    };
  };

  let content;
  if (!menu) {
    content =
      state.phase === 'first_load_offline' ? (
        // T5-2: the menu couldn't be fetched (it arrives with the snapshot). A screen that
        // can't load is not an action result: role="status", polite (components.md §9).
        <MessageBanner
          lines={[tabletCopy['menu.load_failed']]}
          announce="status"
          retry={{ run: () => conn.retryNow() }}
        />
      ) : (
        <LoadingBlock label={tabletCopy['menu.loading']} />
      );
  } else {
    content = (
      <>
        <div className="grid grid-cols-layout-tablet-columns gap-x-layout-grid-gap gap-y-3">
          <p className="col-span-8 text-body text-text">{tabletCopy['menu.body']}</p>
          {actionsState.menuError ? (
            <div className="col-span-8">
              <MessageBanner
                lines={actionsState.menuError.lines}
                announce="alert"
                retry={{ run: actionsState.menuError.retry }}
              />
            </div>
          ) : null}
          {unavailableCount(menu) > 0 ? (
            <div className="col-span-8">
              <Banner tone="info">
                <p>{tabletCopy['menu.note']}</p>
              </Banner>
            </div>
          ) : null}
          {reason ? (
            <BlockedReason id={reasonId} className="col-span-8">
              {reason}
            </BlockedReason>
          ) : null}
        </div>
        <ul className="grid grid-cols-2 items-start gap-layout-grid-gap">
          {menu.items.map((item) => {
            const optionIds = item.optionGroups.flatMap((g) => g.choices.map((c) => c.optionId));
            return (
              <li
                key={item.id}
                className="rounded-lg border-base border-border-subtle bg-surface px-card-padding shadow-raised"
              >
                <ul>
                  <MenuEntryRow
                    {...entry({ kind: 'menu_item', menuItemId: item.id }, item.name, 'menu_item')}
                  >
                    {optionIds.length
                      ? optionIds.map((id) => (
                          <MenuEntryRow
                            key={id}
                            {...entry(
                              { kind: 'option', optionId: id },
                              menu.options[id]?.name ?? id,
                              'option',
                            )}
                          />
                        ))
                      : null}
                  </MenuEntryRow>
                </ul>
              </li>
            );
          })}
        </ul>
      </>
    );
  }

  return (
    <TabletPage
      leading={
        <ButtonLink variant="secondary" {...link(paths.orders)}>
          {tabletCopy['nav.back']}
        </ButtonLink>
      }
      heading={tabletCopy['screen.menu']}
      headingRef={heading}
      headingFocusable
      banners={
        bannersShown ? (
          <>
            <ConnectionBanner />
            <PageMessage />
          </>
        ) : undefined
      }
    >
      {content}
      {dialog ? (
        <MarkUnavailableMenuDialog
          target={dialog.target}
          name={dialog.name}
          onClose={() => setDialog(null)}
        />
      ) : null}
    </TabletPage>
  );
}
