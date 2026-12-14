/**
 * P5 Check and pay (phone flow §4.6, patterns.md §10): P5-1 ready, P5-2 name missing / at the
 * limit, P5-3 pickup no longer valid, P5-4 Paying, P5-6 / P5-7 Checking payment (also on reopen,
 * E2), P5-8 to P5-11 blocked (closed, paused, offline, server), P5-11a unavailable item,
 * P5-12 Payment failed, P5-13a G1 field errors. Outcomes route through the checkout controller.
 */
import {
  Banner,
  BlockedReason,
  Button,
  ButtonLink,
  Card,
  fillTime,
  ItemRow,
  List,
  LoadingBlock,
  PhonePage,
  TextInput,
  useAnnounce,
  useFormat,
} from '@levelbrew/design-system';
import { isValidPickupTime, phoneCopy, phoneText } from '@levelbrew/orders';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { createStore, useStore } from '../lib/store.ts';
import {
  useBasket,
  useOrdersConfig,
  usePhone,
  useServerNow,
  useSyncState,
  useToday,
} from '../app/PhoneProvider.tsx';
import { readFirstName, readPickup, toPickup } from '../state/saved.ts';
import { basketTotal, lineMarked, lineView } from '../state/menuModel.ts';
import {
  BackLink,
  ConnectionBannerView,
  ScreenHeading,
  connectionBanner,
  payBlock,
  useOrderingBanner,
} from '../ui/parts.tsx';
import { focusSoon, useLink, useScreen } from '../ui/screen.tsx';

/** The name typed on P5, kept while the customer goes back and forth (F1: "first name kept"). */
const nameDraft = createStore<string | null>(null);

const FIRST_NAME_MAX = 20;

export function PayScreen() {
  const s = useSyncState();
  const f = useFormat();
  const { checkout } = usePhone();
  const phase = useStore(checkout.phase);
  const navigate = useNavigate();
  const link = useLink();
  const announce = useAnnounce();
  const day = useToday();
  const config = useOrdersConfig();
  const now = useServerNow(15_000);
  const [lines] = useBasket();
  const orderingBanner = useOrderingBanner();
  const draft = useStore(nameDraft);
  const name = draft ?? readFirstName();
  const heading = useRef<HTMLHeadingElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const failedRef = useRef<HTMLDivElement>(null);
  const pickupErrorRef = useRef<HTMLParagraphElement>(null);
  const [nameError, setNameError] = useState<string | null>(null);
  const [pickupError, setPickupError] = useState<string | null>(null);
  const pickupChoice = readPickup(day);
  const pickup = toPickup(pickupChoice);

  useScreen({ title: phoneCopy['title.pay'], focus: () => heading.current });

  // Leaving P5 ends Payment failed / G1 (P3-6: back to the basket as it was).
  useEffect(() => () => checkout.reset(), [checkout]);

  // P5-12: focus moves to the message (a focused banner: no role; focus reads it, §5.4 rule 3).
  useLayoutEffect(() => {
    if (phase.kind === 'failed') focusSoon(() => failedRef.current);
  }, [phase.kind]);

  // P5-13a: the field at fault shows its message and gets focus.
  const g1 = phase.kind === 'g1' ? phase.problems : [];
  const g1Name = g1.find((p) => p.field === 'customer_first_name');
  const g1NameError = g1Name
    ? g1Name.problem === 'missing'
      ? phoneCopy['pay.name_missing']
      : phoneCopy['pay.name_too_long']
    : null;
  useLayoutEffect(() => {
    if (phase.kind !== 'g1') return;
    if (phase.problems.some((p) => p.field === 'customer_first_name'))
      focusSoon(() => nameRef.current);
    else focusSoon(() => document.querySelector<HTMLElement>('[data-g1-line]'));
  }, [phase]);

  const views = useMemo(
    () => (s.menu ? lines.map((l) => lineView(s.menu!, l)) : []),
    [lines, s.menu],
  );
  const anyUnavailable = views.some(lineMarked);

  // P5-11a: a line becoming unavailable while P5 is open is announced once.
  const seen = useRef<Set<string> | null>(null);
  useEffect(() => {
    if (!s.menu) return;
    const nowSet = new Set(views.filter(lineMarked).map((v) => v.line.id));
    if (seen.current)
      for (const v of views)
        if (lineMarked(v) && !seen.current.has(v.line.id))
          announce(phoneText('a11y.basket_unavailable', { 'menu item': v.name }), 'polite');
    seen.current = nowSet;
  }, [views, s.menu, announce]);

  const busy = phase.kind === 'paying' || phase.kind === 'checking';
  const empty = lines.length === 0;
  // Opened with nothing to pay for (an old link): the basket explains. Checked on arrival only:
  // a successful payment empties the basket on its way to the order page.
  useEffect(() => {
    if (empty && !busy && phase.kind !== 'failed') navigate('/basket', { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const conn = connectionBanner(s);

  if (phase.kind === 'checking') {
    return (
      <PhonePage
        banners={conn ? <ConnectionBannerView kind={conn} unreachableAsOffline /> : undefined}
      >
        <ScreenHeading ref={heading}>{phoneCopy['pay.heading']}</ScreenHeading>
        <LoadingBlock label={phoneCopy['checkout.checking']} />
      </PhonePage>
    );
  }

  const block = payBlock(s);
  const reasonId = 'pay-blocked-reason';
  const reason =
    block === 'closed'
      ? phoneText('blocked.pay_closed', { time: f.time(s.ordering!.opensAt) })
      : block === 'paused'
        ? phoneCopy['blocked.pay_paused']
        : block === 'offline'
          ? phoneCopy['blocked.pay_offline']
          : block === 'unreachable'
            ? phoneCopy['blocked.pay_server']
            : anyUnavailable
              ? phoneCopy['blocked.basket_unavailable']
              : null;

  const pay = () => {
    const trimmed = name.trim();
    setPickupError(null);
    if (!trimmed) {
      setNameError(phoneCopy['pay.name_missing']);
      focusSoon(() => nameRef.current);
      return;
    }
    if ([...trimmed].length > FIRST_NAME_MAX) {
      setNameError(phoneCopy['pay.name_too_long']);
      focusSoon(() => nameRef.current);
      return;
    }
    if (
      !pickup ||
      (pickup.kind === 'scheduled' && !isValidPickupTime(pickup.time, new Date(now), config))
    ) {
      const t = pickup?.kind === 'scheduled' ? pickup.time : null;
      setPickupError(
        t ? phoneText('pickup.no_longer_valid', { time: f.time(t) }) : phoneCopy['pickup.choose'],
      );
      focusSoon(() => pickupErrorRef.current);
      return;
    }
    setNameError(null);
    void checkout.pay({
      customerFirstName: trimmed,
      pickup,
      lines: lines.map((l) => ({
        menuItemId: l.menuItemId,
        optionIds: l.optionIds,
        quantity: l.quantity,
      })),
    });
  };

  const failed = phase.kind === 'failed';
  const bottomBar = failed ? (
    <>
      <Button
        variant="primary"
        fullWidth
        blocked={!!reason}
        describedBy={reason ? reasonId : undefined}
        onClick={pay}
      >
        {phoneCopy['checkout.try_again']}
      </Button>
      {reason ? <BlockedReason id={reasonId}>{reason}</BlockedReason> : null}
      <ButtonLink variant="secondary" fullWidth {...link('/basket')}>
        {phoneCopy['checkout.back_to_basket']}
      </ButtonLink>
    </>
  ) : (
    <>
      <Button
        variant="primary"
        fullWidth
        loading={phase.kind === 'paying'}
        loadingLabel={phoneCopy['pay.paying']}
        blocked={!!reason && phase.kind !== 'paying'}
        describedBy={reason && phase.kind !== 'paying' ? reasonId : undefined}
        onClick={pay}
      >
        {phoneCopy['checkout.pay_button']}
      </Button>
      {reason && phase.kind !== 'paying' ? (
        <BlockedReason id={reasonId}>{reason}</BlockedReason>
      ) : null}
    </>
  );

  const paying = phase.kind === 'paying';
  const total = basketTotal(views);
  const pickupText =
    pickup?.kind === 'scheduled'
      ? fillTime(phoneCopy['detail.pickup_at'], { time: f.time(pickup.time) })
      : phoneCopy['detail.asap'];

  return (
    <PhonePage
      header={
        paying ? undefined : (
          <BackLink to="/pickup" label={phoneCopy['common.back.to_pickup_time']} />
        )
      }
      banners={orderingBanner}
      bottomBar={bottomBar}
    >
      {failed ? (
        <Banner tone="error" announce="focus" ref={failedRef}>
          {phoneCopy['checkout.failed']}
        </Banner>
      ) : null}
      <ScreenHeading ref={heading}>{phoneCopy['pay.heading']}</ScreenHeading>
      <TextInput
        ref={nameRef}
        label={phoneCopy['pay.name_label']}
        hint={phoneCopy['pay.name_hint']}
        value={name}
        maxLength={FIRST_NAME_MAX}
        autoComplete="given-name"
        autoCapitalize="words"
        readOnly={paying}
        error={
          nameError ??
          g1NameError ??
          ([...name].length >= FIRST_NAME_MAX ? phoneCopy['pay.name_too_long'] : null)
        }
        onChange={(e) => {
          nameDraft.set(e.target.value);
          setNameError(null);
          if (g1NameError) checkout.reset();
        }}
      />
      <Card variant="flat">
        <List>
          {views.map((v, i) => {
            const qty = g1.find((p) => p.field === 'quantity' && p.lineIndex === i);
            return (
              <ItemRow
                key={v.line.id}
                quantity={v.line.quantity}
                name={v.name}
                options={v.options}
                price={f.money(v.total)}
                state={lineMarked(v) ? 'unavailable' : 'normal'}
                unavailableOption={v.unavailable?.kind === 'option' ? v.unavailable.name : null}
              >
                {qty && qty.field === 'quantity' ? (
                  <p
                    data-g1-line
                    tabIndex={-1}
                    className="text-caption text-error-text focus-ring-programmatic"
                  >
                    {qty.problem === 'too_high'
                      ? phoneCopy['blocked.qty_max']
                      : phoneCopy['blocked.qty_min']}
                  </p>
                ) : null}
              </ItemRow>
            );
          })}
        </List>
        <div>
          <ButtonLink
            variant="quiet"
            aria-label={phoneCopy['pay.change.items.a11y']}
            pending={paying}
            {...link('/basket')}
          >
            {phoneCopy['pay.change']}
          </ButtonLink>
        </div>
      </Card>
      <Card variant="flat">
        <p className="text-body text-text font-numeric">{pickupText}</p>
        {pickupError ? (
          <p
            ref={pickupErrorRef}
            tabIndex={-1}
            className="text-body text-error-text focus-ring-programmatic"
          >
            {pickupError}
          </p>
        ) : null}
        <div>
          <ButtonLink
            variant="quiet"
            aria-label={pickupError ? undefined : phoneCopy['pay.change.pickup.a11y']}
            pending={paying}
            {...link('/pickup')}
          >
            {pickupError ? phoneCopy['pay.change_pickup'] : phoneCopy['pay.change']}
          </ButtonLink>
        </div>
      </Card>
      <Card variant="flat">
        <p className="text-body text-text">{phoneCopy['pay.test_payment']}</p>
        <p className="text-title font-bold text-text font-numeric">
          {phoneText('detail.total', { amount: f.money(total) })}
        </p>
      </Card>
    </PhonePage>
  );
}
