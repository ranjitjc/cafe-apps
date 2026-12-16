/**
 * P4 Pickup time (phone flow §4.5): P4-1 ASAP by default, P4-2 Later today with 15-minute times,
 * P4-3 no time chosen, P4-4 no later times left, P4-5 chosen time no longer valid (checked on
 * Continue and on returning here), P4-6 back after R4 (message with focus), P4-7 closed (the P0-1
 * banner is the reason for "Later today"). The heading is the radio group's legend (QA #11).
 */
import {
  Banner,
  Button,
  PhonePage,
  RadioGroup,
  SelectField,
  useFormat,
} from '@levelbrew/design-system';
import { isValidPickupTime, phoneCopy, phoneText, pickupSlots } from '@levelbrew/orders';
import { useRef, useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router';
import type { CheckoutNotice } from '../app/checkout.ts';
import { useOrdersConfig, useServerNow, useSyncState, useToday } from '../app/PhoneProvider.tsx';
import { readPickup, writePickup, type PickupChoice } from '../state/saved.ts';
import { BackLink, CLOSED_BANNER_ID, useOrderingBanner } from '../ui/parts.tsx';
import { focusSoon, useScreen } from '../ui/screen.tsx';
import { noticeText } from './BasketScreen.tsx';

export function PickupScreen() {
  const s = useSyncState();
  const f = useFormat();
  const day = useToday();
  const config = useOrdersConfig();
  const now = useServerNow(15_000);
  const navigate = useNavigate();
  const location = useLocation();
  const banner = useOrderingBanner();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const noticeRef = useRef<HTMLDivElement>(null);
  const selectRef = useRef<HTMLSelectElement>(null);
  const [notice] = useState<CheckoutNotice | null>(
    () => (location.state as { notice?: CheckoutNotice } | null)?.notice ?? null,
  );

  // Returning to P4 re-checks a chosen time (P4-5).
  const [initial] = useState(() => {
    const saved = readPickup(day);
    if (
      saved.kind === 'later' &&
      saved.time &&
      !isValidPickupTime(saved.time, new Date(now), config)
    ) {
      writePickup(day, { kind: 'later', time: null });
      return { choice: { kind: 'later', time: null } as PickupChoice, invalid: saved.time };
    }
    return { choice: saved, invalid: null as string | null };
  });
  const [choice, setChoiceState] = useState<PickupChoice>(initial.choice);
  const [error, setError] = useState<string | null>(
    initial.invalid ? phoneText('pickup.no_longer_valid', { time: f.time(initial.invalid) }) : null,
  );

  useScreen({
    title: phoneCopy['title.pickup'],
    focus: () =>
      notice ? noticeRef.current : initial.invalid ? selectRef.current : headingRef.current,
  });

  const closed = !!s.ordering && !s.ordering.open;
  const slots = closed ? [] : pickupSlots(new Date(now), config);
  const noneLeft = !closed && slots.length === 0;
  const effective: PickupChoice = closed || noneLeft ? { kind: 'asap' } : choice;

  const setChoice = (c: PickupChoice) => {
    setChoiceState(c);
    writePickup(day, c);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (effective.kind === 'later') {
      if (!effective.time) {
        setError(phoneCopy['pickup.choose']);
        focusSoon(() => selectRef.current);
        return;
      }
      if (!isValidPickupTime(effective.time, new Date(now), config)) {
        setError(phoneText('pickup.no_longer_valid', { time: f.time(effective.time) }));
        setChoice({ kind: 'later', time: null });
        focusSoon(() => selectRef.current);
        return;
      }
    }
    writePickup(day, effective);
    navigate('/pay');
  };

  const timeOptions = slots.map((t) => ({ value: t, label: f.time(t) }));
  const chosenTime = effective.kind === 'later' ? effective.time : null;

  return (
    <form onSubmit={submit} noValidate className="contents">
      <PhonePage
        header={<BackLink to="/basket" label={phoneCopy['common.back.to_basket']} />}
        banners={banner}
        bottomBar={
          <Button type="submit" variant="primary" fullWidth>
            {phoneCopy['pickup.continue']}
          </Button>
        }
      >
        {notice ? (
          <Banner tone="warning" announce="focus" ref={noticeRef}>
            {noticeText(notice, f.time)}
          </Banner>
        ) : null}
        <RadioGroup
          name="pickup"
          legend={phoneCopy['pickup.heading']}
          legendContent={
            <h1
              ref={headingRef}
              tabIndex={-1}
              className="text-heading font-bold text-text focus-ring-programmatic"
            >
              {phoneCopy['pickup.heading']}
            </h1>
          }
          value={effective.kind === 'asap' ? 'asap' : 'later'}
          onChange={(v) => {
            setError(null);
            setChoice(v === 'asap' ? { kind: 'asap' } : { kind: 'later', time: chosenTime });
          }}
          options={[
            { value: 'asap', label: phoneCopy['detail.asap'] },
            {
              value: 'later',
              label: phoneCopy['detail.later_today'],
              ...(closed
                ? { describedById: CLOSED_BANNER_ID }
                : noneLeft
                  ? { blockedReason: phoneCopy['blocked.pickup_none_left'] }
                  : {}),
            },
          ]}
        />
        {effective.kind === 'later' ? (
          <SelectField
            label={phoneCopy['pickup.time_label']}
            options={timeOptions}
            {...(chosenTime && slots.includes(chosenTime) ? {} : { placeholder: '' })}
            value={chosenTime && slots.includes(chosenTime) ? chosenTime : ''}
            error={error}
            selectRef={selectRef}
            onChange={(e) => {
              setError(null);
              setChoice({ kind: 'later', time: e.target.value || null });
            }}
          />
        ) : null}
      </PhonePage>
    </form>
  );
}
