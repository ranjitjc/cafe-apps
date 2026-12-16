/**
 * P6-N5 to P6-N8 (phone flow §4.12, C7): the notifications card under the order card.
 * Shown only when the server has push turned on (a VAPID key); otherwise nothing shows.
 * N5 offer (undecided), N6 on, N7 off ("Not now" or turned off), N8 blocked or unsupported
 * (including iPhone Safari outside the Home Screen app: no install prompt, PN-10).
 */
import { Button, Card } from '@levelbrew/design-system';
import { phoneCopy } from '@levelbrew/orders';
import { useRef, useState, useSyncExternalStore } from 'react';
import { usePhone, useSavedOrders, useSyncState } from '../app/PhoneProvider.tsx';
import { KEYS, subscribeKey } from '../lib/storage.ts';
import { pushSupport, turnOffNotifications, turnOnNotifications } from '../push/push.ts';
import { readNotificationChoice, writeNotificationChoice } from '../state/saved.ts';
import { focusSoon } from '../ui/screen.tsx';

export function NotificationsCard() {
  const { client } = usePhone();
  const { pushPublicKey } = useSyncState();
  const saved = useSavedOrders();
  const choice = useSyncExternalStore(
    (l) => subscribeKey(KEYS.notifications, l),
    readNotificationChoice,
    readNotificationChoice,
  );
  const [blocked, setBlocked] = useState(false);
  const [working, setWorking] = useState(false);
  const offRef = useRef<HTMLButtonElement>(null);
  const onRef = useRef<HTMLButtonElement>(null);
  const support = pushSupport(pushPublicKey);
  if (support === 'off') return null;
  if (support !== 'supported' || blocked) {
    return (
      <Card variant="flat">
        <p className="text-body text-text">{phoneCopy['notify.unsupported']}</p>
      </Card>
    );
  }
  const turnOn = async () => {
    setWorking(true);
    const r = await turnOnNotifications(client, pushPublicKey!, saved);
    setWorking(false);
    if (r === 'on') {
      writeNotificationChoice('on');
      focusSoon(() => offRef.current);
    } else setBlocked(true);
  };
  const turnOff = async () => {
    setWorking(true);
    await turnOffNotifications(client);
    setWorking(false);
    writeNotificationChoice('off');
    focusSoon(() => onRef.current);
  };
  if (choice === 'on')
    return (
      <Card variant="flat">
        <p className="text-body text-text">{phoneCopy['notify.on']}</p>
        <div>
          <Button ref={offRef} variant="secondary" pending={working} onClick={turnOff}>
            {phoneCopy['notify.turn_off']}
          </Button>
        </div>
      </Card>
    );
  if (choice === 'off')
    return (
      <Card variant="flat">
        <p className="text-body text-text">{phoneCopy['notify.off']}</p>
        <div>
          <Button ref={onRef} variant="secondary" pending={working} onClick={turnOn}>
            {phoneCopy['notify.turn_on']}
          </Button>
        </div>
      </Card>
    );
  return (
    <Card variant="flat">
      <p className="text-body text-text">{phoneCopy['notify.offer']}</p>
      <div className="flex flex-wrap gap-target-gap">
        <Button variant="secondary" pending={working} onClick={turnOn}>
          {phoneCopy['notify.turn_on']}
        </Button>
        <Button
          variant="quiet"
          pending={working}
          onClick={() => {
            writeNotificationChoice('off');
            focusSoon(() => onRef.current);
          }}
        >
          {phoneCopy['notify.not_now']}
        </Button>
      </div>
    </Card>
  );
}
