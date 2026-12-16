/**
 * Passcode step (patterns.md §20, 0.7.0; tablet T0-4 to T0-14 and T0-17) and its two waiting faces
 * (T0-2 "Getting ready…", T0-3 "Can't load orders"). Built from the text input (secret entry),
 * the secondary and primary buttons, the banners and the wait countdown; no part of its own.
 * Spec: docs/design-system/features/order-ahead-tablet-passcode.md; words: @levelbrew/orders
 * `tabletCopy['passcode.*']` (docs/ux/order-ahead-tablet/passcode.md section 4.1).
 *
 * This is the view. It holds only what the view needs (show or hide, focus); what happened (a
 * wrong passcode, a lockout, a lost connection) comes in as props from the app, which talks to the
 * server. Order of parts in the page (reading, focus and DOM order): page-level message (T0-5 or
 * T0-11 only), `<h1>`, body, label, hint, field + "Show passcode", message slot (`role="alert"`,
 * in the page and empty until used), countdown line, status slot (`role="status"`), "Show orders".
 */
import { tabletCopy } from '@levelbrew/orders';
import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react';
import { Banner } from '../components/Banner.tsx';
import { Button } from '../components/Button.tsx';
import { WaitCountdown } from '../components/Countdown.tsx';
import { Icon } from '../icons.tsx';
import { Spinner } from '../components/LoadingIndicator.tsx';
import { TextInput, liveMessageId } from '../components/TextInput.tsx';
import { useLoadingDelay } from '../hooks/useLoadingDelay.ts';
import { useStableId } from '../hooks/useStableId.ts';

/**
 * How a lockout is shown (UX passcode.md 3.3):
 *  - `banner`: T0-11, the step opened (or reloaded) during a lockout: an Error banner above the
 *    heading, focused. When it ends the banner is removed and focus moves to the field.
 *  - `inline`: T0-10, the fifth wrong try on screen: the message goes into the alert slot once and
 *    the countdown sits under it; focus stays in the field.
 *  - `static`: T0-17 opened already locked, under the signed-out banner: the same words as static
 *    page content (not in the alert slot), so the focused banner reads first and nothing is
 *    announced twice.
 */
export type LockoutPresentation = 'banner' | 'inline' | 'static';

export interface PasscodeLockout {
  /** When it ends, on the same clock as `now`. */
  endsAt: number;
  now: number;
  presentation: LockoutPresentation;
}

export interface PasscodeStepProps {
  value: string;
  onValueChange: (value: string) => void;
  /** The form was submitted (the button, or Enter in the field). Never called while blocked. */
  onSubmit: () => void;
  /** T0-8: the entry is being checked. */
  checking?: boolean;
  /** T0-5: a stored token was rejected. Page-level message above the heading, focused. */
  signedOut?: boolean;
  /** T0-7, T0-9: the field's edge and `aria-invalid` (a value that is wrong). */
  invalid?: boolean;
  /** The alert slot's text: T0-7, T0-9, T0-13, T0-14 (the lockout in `inline` form is set here by the step). */
  message?: string | null;
  /** A new number for each result, so the same words twice are announced twice. */
  messageKey?: number;
  lockout?: PasscodeLockout | null;
  /** T0-12: the polite "You can try again now." line. */
  unlocked?: boolean;
}

const copy = tabletCopy;

/** Focus the field if it isn't focused already (Enter leaves it where it is, patterns.md §20 rule 6). */
function ensureFocus(el: HTMLElement | null) {
  if (el && document.activeElement !== el) el.focus();
}

export function PasscodeStep({
  value,
  onValueChange,
  onSubmit,
  checking = false,
  signedOut = false,
  invalid = false,
  message = null,
  messageKey = 0,
  lockout = null,
  unlocked = false,
}: PasscodeStepProps) {
  const id = useStableId('passcode');
  const fieldId = `${id}-field`;
  const headingId = `${id}-heading`;
  const lockedId = `${id}-locked`;
  const field = useRef<HTMLInputElement>(null);
  const banner = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false); // masked every time the step appears
  const greyWhileChecking = useLoadingDelay(checking);

  const locked = lockout !== null;
  const bannerLockout = lockout?.presentation === 'banner';
  // The page-level message that takes focus on arrival: T0-5 first, else the T0-11 banner.
  const pageMessage = signedOut ? 'signed_out' : bannerLockout ? 'locked' : null;
  const lockedReasonId = lockout?.presentation === 'inline' ? liveMessageId(fieldId) : lockedId;
  const slotMessage = lockout?.presentation === 'inline' ? copy['passcode.locked'] : message;

  // Arrival (patterns.md §20 rule 6): the banner reads once, else the field is ready to type in.
  useEffect(() => {
    if (pageMessage) banner.current?.focus();
    else field.current?.focus();
    // On arrival only: later changes never pull focus (the slot handles messages, below).
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // The T0-11 banner goes when the lockout ends: focus must not be left on nothing (UX rule 7).
  const hadBannerLockout = useRef(bannerLockout);
  useLayoutEffect(() => {
    if (hadBannerLockout.current && !bannerLockout) {
      const active = document.activeElement;
      if (!active || active === document.body) field.current?.focus();
    }
    hadBannerLockout.current = bannerLockout;
  }, [bannerLockout]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (checking || locked) return;
    onSubmit();
  };

  const lockedText = <span>{copy['passcode.locked']}</span>;
  const countdown = lockout ? <WaitCountdown endsAt={lockout.endsAt} now={lockout.now} /> : null;

  return (
    <main className="grid min-h-viewport grid-single-column content-center px-page-margin pt-5 pb-6">
      <div
        data-part="start-grid"
        className="grid grid-single-column tablet-min:grid-cols-layout-tablet-columns tablet-min:gap-x-layout-grid-gap"
      >
        <form
          noValidate
          aria-labelledby={headingId}
          onSubmit={submit}
          data-part="passcode-step"
          className="col-span-full tablet-min:col-span-4 tablet-min:col-start-5 grid grid-single-column content-start"
        >
          {signedOut ? (
            <Banner
              ref={banner}
              tone="warning"
              announce="focus"
              title={copy['passcode.signed_out.title']}
              lines={[
                <p key="check">{copy['passcode.signed_out.check']}</p>,
                <p key="paused">{copy['passcode.signed_out.paused']}</p>,
              ]}
              className="mb-3"
            >
              <p>{copy['passcode.signed_out.body']}</p>
            </Banner>
          ) : bannerLockout ? (
            <Banner ref={banner} tone="error" announce="focus" lines={[countdown]} className="mb-3">
              <p id={lockedId}>{copy['passcode.locked']}</p>
            </Banner>
          ) : null}

          <div className="mb-5 grid gap-2">
            <h1 id={headingId} className="text-heading font-bold text-text">
              {copy['passcode.heading']}
            </h1>
            <p className="text-body text-text">{copy['passcode.body']}</p>
          </div>

          <div className="mb-5">
            <TextInput
              id={fieldId}
              ref={field}
              name="passcode"
              label={copy['passcode.label']}
              hint={copy['passcode.hint']}
              type={shown ? 'text' : 'password'}
              inputMode="numeric"
              pattern="[0-9]*"
              enterKeyHint="go"
              autoCapitalize="off"
              spellCheck={false}
              autoComplete="current-password"
              value={value}
              onChange={(e) => onValueChange(e.target.value)}
              {...(checking && !locked ? { readOnly: true, 'aria-disabled': true } : {})}
              blocked={locked || (checking && greyWhileChecking)}
              blockedReasonId={locked ? lockedReasonId : undefined}
              invalid={invalid}
              liveMessage={slotMessage}
              liveMessageKey={messageKey}
              onLiveMessageShown={() => ensureFocus(field.current)}
              beside={
                <Button type="button" variant="secondary" onClick={() => setShown((s) => !s)}>
                  {shown ? copy['passcode.hide'] : copy['passcode.show']}
                </Button>
              }
              afterMessage={
                lockout?.presentation === 'static' ? (
                  <>
                    <p
                      id={lockedId}
                      className="mt-2 flex items-start gap-2 text-caption text-error-text"
                      data-part="static-lockout"
                    >
                      <Icon name="circle-x" className="size-icon-size text-error-strong" />
                      {lockedText}
                    </p>
                    {countdown}
                  </>
                ) : lockout?.presentation === 'inline' ? (
                  countdown
                ) : null
              }
            />
            <div role="status" data-part="status-slot" className={unlocked ? 'mt-3' : ''}>
              {unlocked ? (
                <Banner tone="info" announce="off">
                  <p>{copy['passcode.unlocked']}</p>
                </Banner>
              ) : null}
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            fullWidth
            loading={checking}
            blocked={locked}
            busyText={copy['passcode.checking_busy']}
            describedBy={locked ? lockedReasonId : undefined}
          >
            {copy['start.button']}
          </Button>
        </form>
      </div>
    </main>
  );
}

/** T0-2 "Getting ready…" (shown after `--loading-show-delay`; empty before) and T0-3 (offline). */
export function PasscodeWaiting({ offline = false }: { offline?: boolean }) {
  const delayed = useLoadingDelay(true);
  return (
    <main className="grid min-h-viewport grid-single-column content-center px-page-margin pt-5 pb-6">
      <div className="grid grid-single-column tablet-min:grid-cols-layout-tablet-columns tablet-min:gap-x-layout-grid-gap">
        <div className="col-span-full tablet-min:col-span-4 tablet-min:col-start-5 grid content-start gap-4">
          {delayed || offline ? (
            <>
              <h1 className="text-heading font-bold text-text">{copy['start.heading']}</h1>
              {offline ? (
                <Banner tone="offline" onPage title={copy['conn.first_load_offline']}>
                  <p className="flex items-center gap-2">
                    <Spinner className="text-neutral-strong" />
                    <span>{copy['list.first_load_offline.body']}</span>
                  </p>
                </Banner>
              ) : (
                <div
                  className="flex flex-col items-start gap-3 text-body text-text-muted"
                  data-part="loading-block"
                >
                  <Spinner className="text-action-primary" />
                  <p>{copy['passcode.checking']}</p>
                </div>
              )}
            </>
          ) : null}
        </div>
      </div>
    </main>
  );
}
