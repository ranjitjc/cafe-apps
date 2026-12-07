/**
 * P3 Your basket (phone flow §4.4): P3-1 items, P3-2 removed (polite; focus to the next row's
 * "Change" or the heading), P3-3 empty, P3-4 / P3-5 availability live (polite once per line),
 * P3-6 back after payment failed, P3-7 to P3-10 messages after a checkout outcome (focus on the
 * message; R3 marks every affected line).
 */
import {
  Banner,
  BlockedReason,
  Button,
  ButtonLink,
  EmptyState,
  ItemRow,
  List,
  PhonePage,
  useAnnounce,
  useFormat,
} from '@kirks/design-system';
import { phoneCopy, phoneText } from '@kirks/orders';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import type { CheckoutNotice } from '../app/checkout.ts';
import { useBasket, useSyncState } from '../app/PhoneProvider.tsx';
import { basketTotal, lineView, type LineView } from '../state/menuModel.ts';
import { BackLink, ScreenHeading, useOrderingBanner } from '../ui/parts.tsx';
import { useLink, useScreen } from '../ui/screen.tsx';
import { LIST_BOX } from './MenuScreen.tsx';

const signature = (v: LineView) =>
  `${v.line.menuItemId}|${[...v.line.optionIds].sort().join(',')}|${v.line.quantity}`;

export function noticeText(n: CheckoutNotice, time: (iso: string) => string): string {
  switch (n.kind) {
    case 'dropped':
      return phoneCopy['checkout.connection_dropped'];
    case 'r1':
      return phoneText('refusal.r1_closed', { time: time(n.opensAt) });
    case 'r2':
      return phoneCopy['refusal.r2_paused'];
    case 'r3':
      return n.first.kind === 'menu_item'
        ? phoneText('refusal.r3_item', { 'menu item': n.first.name })
        : phoneText('refusal.r3_option', { option: n.first.name });
    case 'r4':
      return phoneText('refusal.r4_pickup', { time: time(n.time) });
  }
}

export function BasketScreen() {
  const s = useSyncState();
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

  useScreen({
    title: phoneCopy['title.basket'],
    focus: () => (notice ? noticeRef.current : heading.current),
  });

  const views = useMemo(
    () => (s.menu ? lines.map((l) => lineView(s.menu!, l)) : []),
    [lines, s.menu],
  );
  const marked = (v: LineView) => !!v.unavailable || r3.get(v.line.id) === signature(v);
  const anyUnavailable = views.some(marked);

  // P3-4: announce each line that becomes unavailable while the screen is open (once).
  const seen = useRef<Set<string> | null>(null);
  useEffect(() => {
    if (!s.menu) return;
    const now = new Set(views.filter((v) => v.unavailable).map((v) => v.line.id));
    if (seen.current) {
      for (const v of views)
        if (v.unavailable && !seen.current.has(v.line.id))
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
    // Focus: the next row's "Change", or the heading when it was the last row (P3-2).
    requestAnimationFrame(() => {
      const rows = listRef.current?.querySelectorAll<HTMLElement>('[data-part="item-row"]');
      const el = next[i] ? (rows?.[i]?.querySelector<HTMLElement>('a') ?? null) : null;
      (el ?? heading.current)?.focus();
    });
  };

  const back = <BackLink to="/" label={phoneCopy['common.back.to_menu']} />;
  const reasonId = 'basket-blocked-reason';
  const noticeBanner = notice ? (
    <Banner tone="warning" live="off" focusable ref={noticeRef}>
      {noticeText(notice, f.time)}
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
                      <ButtonLink
                        variant="quiet"
                        aria-label={phoneText('basket.change.a11y', { 'menu item': v.name })}
                        {...link(`/basket/${encodeURIComponent(v.line.id)}/edit`)}
                      >
                        {phoneCopy['basket.change']}
                      </ButtonLink>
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
