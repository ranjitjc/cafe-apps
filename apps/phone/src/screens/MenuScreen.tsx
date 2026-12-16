/**
 * P1 Menu (phone flow §4.2) with the P7 "Your orders" panel at the top (§4.13) and the P0 banners.
 * States: P1-1 loading, P1-2 loaded, P1-3 item added (polite, focus back on the row), P1-4 / P1-5
 * availability live, P1-6 nothing available, P1-7 / P1-8 first load offline / server (retrying,
 * "Try again"), P1-9 refresh in place (back online or the tab shown again: the current menu stays and
 * availability updates quietly), P1-10 closed (P0-1 above, still browsable; P0-1a when ordering hours
 * start the banner just goes, with no message).
 */
import {
  Banner,
  Button,
  ButtonLink,
  EmptyState,
  List,
  LoadingBlock,
  NavigationRow,
  PhonePage,
  useAnnounce,
  useFormat,
} from '@levelbrew/design-system';
import { fromPrice, hasPriceOptions, phoneCopy, phoneText, type MenuItem } from '@levelbrew/orders';
import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { usePhone, useBasket, useSyncState } from '../app/PhoneProvider.tsx';
import { ScreenHeading, useOrderingBanner } from '../ui/parts.tsx';
import { useLink, useScreen } from '../ui/screen.tsx';
import { YourOrders } from './YourOrders.tsx';

interface MenuState {
  added?: { quantity: number; name: string };
  focusRow?: string;
}

export const LIST_BOX = 'overflow-hidden rounded-lg border-base border-border-subtle bg-surface';

function sections(items: MenuItem[]): [string, MenuItem[]][] {
  const out: [string, MenuItem[]][] = [];
  for (const item of items) {
    const last = out[out.length - 1];
    if (last && last[0] === item.section) last[1].push(item);
    else out.push([item.section, [item]]);
  }
  return out;
}

export function BasketButton() {
  const [lines] = useBasket();
  const link = useLink();
  const count = lines.length;
  return (
    <ButtonLink
      variant="secondary"
      fullWidth
      aria-label={
        count === 0
          ? undefined
          : count === 1
            ? phoneCopy['menu.basket_button.a11y_one']
            : phoneText('menu.basket_button.a11y_many', { count })
      }
      {...link('/basket')}
    >
      {count === 0
        ? phoneCopy['menu.basket_button.empty']
        : phoneText('menu.basket_button', { count })}
    </ButtonLink>
  );
}

export function MenuScreen() {
  const s = useSyncState();
  const { client } = usePhone();
  const f = useFormat();
  const announce = useAnnounce();
  const link = useLink();
  const navigate = useNavigate();
  const location = useLocation();
  const state = (location.state ?? {}) as MenuState;
  const heading = useRef<HTMLHeadingElement>(null);
  const banner = useOrderingBanner();

  useScreen({
    title: phoneCopy['title.menu'],
    focus: () => {
      const row = state.focusRow
        ? [...document.querySelectorAll<HTMLElement>('[data-key]')]
            .find((el) => el.dataset.key === state.focusRow)
            ?.querySelector<HTMLElement>('a')
        : undefined;
      return row ?? heading.current;
    },
  });

  // P1-3: the confirmation is announced once, then the navigation state is cleared.
  const addedSaid = useRef(false);
  useEffect(() => {
    if (!state.added || addedSaid.current) return;
    addedSaid.current = true; // once, also under React StrictMode's double effects
    announce(
      phoneText('menu.item_added', {
        quantity: state.added.quantity,
        'menu item': state.added.name,
      }),
      'polite',
    );
    navigate('.', { replace: true, state: { focusRow: state.focusRow } });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  let content;
  if (!s.loaded || !s.menu) {
    if (s.firstLoadError) {
      content = (
        <Banner
          tone="offline"
          onPage
          announce="status"
          actions={
            <Button onClick={() => client.retryNow()}>{phoneCopy['common.try_again']}</Button>
          }
        >
          {s.firstLoadError === 'offline'
            ? phoneCopy['menu.first_load_offline']
            : phoneCopy['conn.server_unreachable']}
        </Banner>
      );
    } else content = <LoadingBlock label={phoneCopy['menu.loading']} />;
  } else {
    const menu = s.menu;
    const noneAvailable = menu.items.length > 0 && menu.items.every((i) => !i.available);
    content = (
      <>
        <YourOrders />
        {noneAvailable ? (
          <div className="-mt-7">
            <EmptyState title={phoneCopy['menu.none_available']} />
          </div>
        ) : null}
        {sections(menu.items).map(([section, items]) => {
          const id = `section-${section.replace(/\W+/g, '-').toLowerCase()}`;
          return (
            <section key={section} aria-labelledby={id} className="flex flex-col gap-3">
              <h2 id={id} className="text-title font-semibold text-text">
                {section}
              </h2>
              <List className={LIST_BOX}>
                {items.map((item) => {
                  const priced = hasPriceOptions(item);
                  return (
                    <NavigationRow
                      key={item.id}
                      itemKey={item.id}
                      title={item.name}
                      state={item.available ? 'default' : 'unavailable'}
                      {...(priced
                        ? {
                            secondary: phoneText('menu.from_price', {
                              amount: f.money(fromPrice(item)),
                            }),
                          }
                        : { trailing: f.money(item.basePrice) })}
                      {...link(`/item/${encodeURIComponent(item.id)}`)}
                    />
                  );
                })}
              </List>
            </section>
          );
        })}
      </>
    );
  }

  return (
    <PhonePage banners={s.loaded ? banner : undefined} bottomBar={<BasketButton />}>
      <ScreenHeading ref={heading}>{phoneCopy['menu.heading']}</ScreenHeading>
      {content}
    </PhonePage>
  );
}
