/**
 * P3 Your cart (phone flow §4.4): P3-1 items, P3-2 removed (polite; focus to the next row's
 * first action or the heading), P3-3 empty, P3-4 / P3-5 availability live (polite once per line;
 * since 2026-12-07c also a line the shared menu check fails), P3-6 back after payment failed,
 * P3-7 to P3-11a messages after a checkout outcome (a focused banner, DS components.md §9; R3
 * marks every affected line; `invalid` marks what the menu check fails, P3-11, or shows the
 * general message when it finds nothing, P3-11a). A line whose menu item is gone offers only
 * "Remove". P3-12 / P3-12a / P3-12b (2026-12-09a, QA N1): saved lines but no menu yet: a loading
 * message, or the first-load offline / server message with "Try again" (as P1-7 / P1-8), and
 * "Choose pickup time" blocked with its reason. No lines, prices or total without the menu.
 */
import {
  Banner,
  BlockedReason,
  Button,
  ButtonLink,
  EmptyState,
  fillTime,
  ItemRow,
  List,
  LoadingBlock,
  PhonePage,
  useAnnounce,
  useFormat,
} from '@levelbrew/design-system';
import {
  cartLineProblems,
  checkoutInvalidKey,
  phoneCopy,
  phoneText,
  type PhoneCopyKey,
} from '@levelbrew/orders';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router';
import type { CheckoutNotice } from '../app/checkout.ts';
import { useBasket, usePhone, useSyncState } from '../app/PhoneProvider.tsx';
import { basketTotal, lineMarked, lineView, type LineView } from '../state/menuModel.ts';
import { BackLink, ScreenHeading, useOrderingBanner } from '../ui/parts.tsx';
import { useLink, useScreen } from '../ui/screen.tsx';
import { LIST_BOX } from './MenuScreen.tsx';

const signature = (v: LineView) =>
  `${v.line.menuItemId}|${[...v.line.optionIds].sort().join(',')}|${v.line.quantity}`;

/**
 * The message for a checkout outcome (P3-7 to P3-11a, P4-6). Times stay on one line
 * (components.md §8). `invalidKey` is the basket's own choice for `invalid` (checkoutInvalidKey).
 */
export function noticeText(
  n: CheckoutNotice,
  time: (iso: string) => string,
  invalidKey: PhoneCopyKey = 'refusal.invalid_unknown',
): ReactNode {
  switch (n.kind) {
    case 'dropped':
      return phoneCopy['checkout.connection_dropped'];
    case 'r1':
      return fillTime(phoneCopy['refusal.r1_closed'], { time: time(n.opensAt) });
    case 'r2':
      return phoneCopy['refusal.r2_paused'];
    case 'r3':
      return n.first.kind === 'menu_item'
        ? phoneText('refusal.r3_item', { 'menu item': n.first.name })
        : phoneText('refusal.r3_option', { option: n.first.name });
    case 'r4':
      return fillTime(phoneCopy['refusal.r4_pickup'], { time: time(n.time) });
    case 'invalid':
      return phoneCopy[invalidKey];
  }
}

export function BasketScreen() {
  const s = useSyncState();
  const { client } = usePhone();
  const f = useFormat();
  const announce = useAnnounce();
  const navigate = useNavigate();
  const link = useLink();
  const location = useLocation();
  const [lines, setLines] = useBasket();
  const banner = useOrderingBanner();
  const heading = useRef<HTMLHeadingElement>(null);
  const noticeRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [notice] = useState<CheckoutNotice | null>(
    () => (location.state as { notice?: CheckoutNotice } | null)?.notice ?? null,
  );

  // R3 marks the affected lines as they were when refused, until they are changed or removed.
  const [r3] = useState<Map<string, string>>(() => {
    const m = new Map<string, string>();
    if (notice?.kind === 'r3' && s.menu)
      for (const i of notice.lineIndexes) {
        const l = lines[i];
        if (l) m.set(l.id, signature(lineView(s.menu, l)));
      }
    return m;
  });

  // P3-11 / P3-11a: decided once, when the refusal lands, by the phone's own menu check.
  const [invalidKey] = useState(() =>
    checkoutInvalidKey(s.menu ? cartLineProblems(s.menu, lines).length : 0),
  );

  useScreen({
    title: phoneCopy['title.basket'],
    focus: () => (notice ? noticeRef.current : heading.current),
  });

  const views = useMemo(
    () => (s.menu ? lines.map((l) => lineView(s.menu!, l)) : []),
    [lines, s.menu],
  );
  const marked = (v: LineView) => lineMarked(v) || r3.get(v.line.id) === signature(v);
  const anyUnavailable = views.some(marked);

  // P3-4: announce each line that becomes unavailable while the screen is open (once).
  const seen = useRef<Set<string> | null>(null);
  useEffect(() => {
    if (!s.menu) return;
    const now = new Set(views.filter(lineMarked).map((v) => v.line.id));
    if (seen.current) {
      for (const v of views)
        if (lineMarked(v) && !seen.current.has(v.line.id))
          announce(phoneText('a11y.basket_unavailable', { 'menu item': v.name }), 'polite');
    }
    seen.current = now;
  }, [views, s.menu, announce]);

  const remove = (id: string) => {
    const i = lines.findIndex((l) => l.id === id);
    const v = views.find((x) => x.line.id === id);
    const next = lines.filter((l) => l.id !== id);
    setLines(next);
    if (v) announce(phoneText('basket.removed', { 'menu item': v.name }), 'polite');
    // Focus: the next row's first action ("Change", or "Remove" when the menu item is gone), or
    // the heading when it was the last row (P3-2).
    requestAnimationFrame(() => {
      const rows = listRef.current?.querySelectorAll<HTMLElement>('[data-part="item-row"]');
      const el = next[i] ? (rows?.[i]?.querySelector<HTMLElement>('a, button') ?? null) : null;
      (el ?? heading.current)?.focus();
    });
  };

  const back = <BackLink to="/" label={phoneCopy['common.back.to_menu']} />;
  const reasonId = 'basket-blocked-reason';
  const noticeBanner = notice ? (
    <Banner tone="warning" announce="focus" ref={noticeRef}>
      {noticeText(notice, f.time, invalidKey)}
    </Banner>
  ) : null;

  if (!lines.length) {
    return (
      <PhonePage header={back} banners={banner}>
        {noticeBanner}
        <ScreenHeading ref={heading}>{phoneCopy['basket.heading']}</ScreenHeading>
        <EmptyState
          title={phoneCopy['basket.empty_title']}
          body={phoneCopy['basket.empty_body']}
          action={
            <ButtonLink variant="secondary" {...link('/')}>
              {phoneCopy['common.back_to_menu']}
            </ButtonLink>
          }
        />
      </PhonePage>
    );
  }

  // P3-12 to P3-12b: saved lines, no snapshot (menu) yet. The cart is "empty" only with no lines.
  if (!s.menu) {
    const failed = !s.loaded ? s.firstLoadError : null;
    return (
      <PhonePage
        header={back}
        banners={banner}
        bottomBar={
          <>
            <Button variant="primary" fullWidth blocked describedBy={reasonId}>
              {phoneCopy['basket.continue']}
            </Button>
            <BlockedReason id={reasonId}>{phoneCopy['blocked.basket_loading']}</BlockedReason>
          </>
        }
      >
        {noticeBanner}
        <ScreenHeading ref={heading}>{phoneCopy['basket.heading']}</ScreenHeading>
        {failed ? (
          <Banner
            tone="offline"
            onPage
            announce="status"
            actions={
              <Button onClick={() => client.retryNow()}>{phoneCopy['common.try_again']}</Button>
            }
          >
            {failed === 'offline'
              ? phoneCopy['basket.first_load_offline']
              : phoneCopy['basket.first_load_server']}
          </Banner>
        ) : (
          <LoadingBlock label={phoneCopy['basket.loading']} />
        )}
      </PhonePage>
    );
  }

  const bottomBar = (
    <>
      <Button
        variant="primary"
        fullWidth
        blocked={anyUnavailable}
        describedBy={anyUnavailable ? reasonId : undefined}
        onClick={() => navigate('/pickup')}
      >
        {phoneCopy['basket.continue']}
      </Button>
      {anyUnavailable ? (
        <BlockedReason id={reasonId}>{phoneCopy['blocked.basket_unavailable']}</BlockedReason>
      ) : null}
    </>
  );

  return (
    <PhonePage header={back} banners={banner} bottomBar={bottomBar}>
      {noticeBanner}
      <ScreenHeading ref={heading}>{phoneCopy['basket.heading']}</ScreenHeading>
      {s.menu ? (
        <>
          <div ref={listRef}>
            <List className={`${LIST_BOX} px-card-padding`}>
              {views.map((v) => (
                <ItemRow
                  key={v.line.id}
                  quantity={v.line.quantity}
                  name={v.name}
                  options={v.options}
                  price={f.money(v.total)}
                  state={marked(v) ? 'unavailable' : 'normal'}
                  unavailableOption={v.unavailable?.kind === 'option' ? v.unavailable.name : null}
                  actions={
                    <>
                      {/* P3-11: a line whose menu item is gone offers only "Remove" (not blocked). */}
                      {v.mismatch === 'unknown_menu_item' ? null : (
                        <ButtonLink
                          variant="quiet"
                          aria-label={phoneText('basket.change.a11y', { 'menu item': v.name })}
                          {...link(`/basket/${encodeURIComponent(v.line.id)}/edit`)}
                        >
                          {phoneCopy['basket.change']}
                        </ButtonLink>
                      )}
                      <Button
                        variant="quiet"
                        aria-label={phoneText('basket.remove.a11y', { 'menu item': v.name })}
                        onClick={() => remove(v.line.id)}
                      >
                        {phoneCopy['basket.remove']}
                      </Button>
                    </>
                  }
                />
              ))}
            </List>
          </div>
          <p className="text-title font-bold text-text font-numeric">
            {phoneText('detail.total', { amount: f.money(basketTotal(views)) })}
          </p>
        </>
      ) : null}
    </PhonePage>
  );
}
