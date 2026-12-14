/**
 * Developer panel: only rendered when the page was loaded with `?dev` and the server has dev tools on
 * (or this is a dev build; see DevPanelGate), never for customers. It sends the server's dev messages (build notes §9.7), which work only when the
 * server runs with DEV_TOOLS=1, and can also take this phone offline on its own side.
 * Its wording is developer-only text, not product copy.
 */
import { Button, Card, TextInput } from '@levelbrew/design-system';
import { useState } from 'react';
import { usePhone, useSyncState } from '../app/PhoneProvider.tsx';
import { newId } from '../lib/storage.ts';

type DevAction =
  | { type: 'fail_next_payment' }
  | { type: 'advance_clock'; ms: number }
  | { type: 'reset_clock' }
  | {
      type: 'drop_connections';
      target: 'self' | 'customers' | 'baristas' | 'all';
      refuseReconnectMs?: number;
    }
  | { type: 'restore_connections' };

const MIN = 60_000;

/**
 * The panel renders only with `?dev` in the URL (`requested`) AND either the server saying
 * `devTools: true` in its snapshot or a Vite dev build. Otherwise nothing is rendered, so a
 * production build with `?dev` looks like any other page (QA code review issue 4).
 */
export function DevPanelGate({ requested }: { requested: boolean }) {
  const s = useSyncState();
  if (!requested || !(s.devTools || import.meta.env.DEV)) return null;
  return <DevPanel />;
}

export function DevPanel() {
  const { client } = usePhone();
  const s = useSyncState();
  const [last, setLast] = useState('');
  const [minutes, setMinutes] = useState('30');
  const [localOffline, setLocalOffline] = useState(client.isSimulatedOffline());

  const send = async (action: DevAction, label: string) => {
    try {
      const r = await client.request({ type: 'dev', requestId: newId(), action });
      if (r.type === 'result' && r.ok) setLast(`${label}: done`);
      else if (r.type === 'error') setLast(`${label}: refused (${r.code}). ${r.message}`);
      else setLast(`${label}: ${JSON.stringify(r)}`);
    } catch (err) {
      setLast(`${label}: ${(err as Error).message}`);
    }
  };

  const toOpening =
    s.ordering && !s.ordering.open
      ? Math.max(0, Date.parse(s.ordering.opensAt) - client.now()) + 60_000
      : null;
  const clock = (ms: number, label: string) => (
    <Button
      key={label}
      variant="secondary"
      onClick={() => send({ type: 'advance_clock', ms }, label)}
    >
      {label}
    </Button>
  );

  return (
    <aside
      aria-label="Developer tools"
      className="mx-auto w-full max-w-layout-content-max-width px-page-margin py-6"
    >
      <Card title="Developer tools (?dev)" headingLevel={2} variant="flat">
        <p className="text-body text-text">
          {s.loaded
            ? s.devTools
              ? 'Server dev tools are on (DEV_TOOLS=1).'
              : 'Server dev tools are OFF. Restart the server with DEV_TOOLS=1 to use the server actions below; they will be refused.'
            : 'Not connected yet.'}{' '}
          Connection: {s.status}. Server clock: {new Date(client.now()).toISOString()}.
        </p>
        <div className="flex flex-col gap-3">
          <h3 className="text-label font-semibold text-text">Payment</h3>
          <div className="flex flex-wrap gap-target-gap">
            <Button
              variant="secondary"
              onClick={() => send({ type: 'fail_next_payment' }, 'Fail next payment')}
            >
              Fail the next payment
            </Button>
          </div>
          <h3 className="text-label font-semibold text-text">Connection</h3>
          <div className="flex flex-wrap gap-target-gap">
            <Button
              variant="secondary"
              onClick={() => {
                client.setSimulatedOffline(!localOffline);
                setLocalOffline(!localOffline);
                setLast(localOffline ? 'This phone: back online' : 'This phone: offline (local)');
              }}
            >
              {localOffline ? 'Go back online (this phone)' : 'Go offline (this phone only)'}
            </Button>
            <Button
              variant="secondary"
              onClick={() => send({ type: 'drop_connections', target: 'self' }, 'Drop me')}
            >
              Drop my connection
            </Button>
            <Button
              variant="secondary"
              onClick={() =>
                send(
                  { type: 'drop_connections', target: 'self', refuseReconnectMs: 30_000 },
                  'Drop me, refuse 30 s',
                )
              }
            >
              Drop me and refuse reconnects for 30 s
            </Button>
            <Button
              variant="secondary"
              onClick={() =>
                send(
                  { type: 'drop_connections', target: 'baristas', refuseReconnectMs: 150_000 },
                  'Drop tablets',
                )
              }
            >
              Drop tablets for 2.5 min (ordering pauses)
            </Button>
            <Button
              variant="secondary"
              onClick={() => send({ type: 'restore_connections' }, 'Restore')}
            >
              Restore connections
            </Button>
          </div>
          <h3 className="text-label font-semibold text-text">Server clock</h3>
          <div className="flex flex-wrap gap-target-gap">
            {clock(10_000, '+10 s')}
            {clock(MIN, '+1 min')}
            {clock(4 * MIN, '+4 min')}
            {clock(5 * MIN, '+5 min')}
            {clock(15 * MIN, '+15 min')}
            {clock(60 * MIN, '+1 h')}
            {toOpening !== null && toOpening <= 24 * 60 * MIN
              ? clock(Math.max(1, toOpening), 'To opening')
              : null}
            <Button
              variant="secondary"
              onClick={() => send({ type: 'reset_clock' }, 'Reset clock')}
            >
              Reset clock
            </Button>
          </div>
          <div className="flex flex-wrap items-end gap-target-gap">
            <TextInput
              label="Minutes to move forward"
              inputMode="numeric"
              value={minutes}
              fullWidth={false}
              onChange={(e) => setMinutes(e.target.value)}
            />
            <Button
              variant="secondary"
              onClick={() => {
                const m = Number(minutes);
                if (Number.isFinite(m) && m > 0 && m <= 24 * 60)
                  void send({ type: 'advance_clock', ms: Math.round(m * MIN) }, `+${m} min`);
              }}
            >
              Move clock
            </Button>
          </div>
          <p role="status" className="text-body text-text-muted">
            {last}
          </p>
        </div>
      </Card>
    </aside>
  );
}
