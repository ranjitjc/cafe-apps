/**
 * T0 when the tablet has no valid token (passcode.md, patterns.md §20): "Getting ready…" (T0-2),
 * "Can't load orders" (T0-3) and the passcode step (T0-4 to T0-14, T0-17), driven by the
 * `PasscodeController`. T0-15 and T0-16 are T1's own states (the connection starts and the list
 * loads or reconnects).
 */
import { PasscodeStep, PasscodeWaiting } from '@levelbrew/design-system';
import { tabletCopy } from '@levelbrew/orders';
import { usePageTitle, usePasscodeState, useServices } from '../app/services.ts';

/** T0-2 and T0-3: the title stays "Orders" (the T0 title). */
export function PasscodeChecking() {
  usePageTitle(tabletCopy['title.orders']);
  const s = usePasscodeState();
  return <PasscodeWaiting offline={s.face === 'unreachable'} />;
}

export function PasscodeScreen() {
  // One title for every state of the step, set in the same step as focus (layout effect).
  usePageTitle(tabletCopy['title.passcode']);
  const { passcode } = useServices();
  const s = usePasscodeState();
  return (
    <PasscodeStep
      value={s.value}
      onValueChange={passcode.setValue}
      onSubmit={() => void passcode.submit()}
      checking={s.checking}
      signedOut={s.signedOut}
      invalid={s.invalid}
      message={s.message}
      messageKey={s.messageKey}
      lockout={s.lockout ? { ...s.lockout, now: s.now } : null}
      unlocked={s.unlocked}
    />
  );
}
