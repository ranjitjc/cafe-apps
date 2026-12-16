/**
 * Dev panel: only with `?dev` in the URL and when the server runs with DEV_TOOLS=1 (or this is
 * a Vite dev build, where it says so when the server has them off; see DevPanelGate). Sends the server's dev messages (build notes §9.7) so the
 * late, overdue, "Time's up", Undo-expiry, offline, pause and closing-sweep states can be
 * reached. The words here are developer text, not product copy, and never show at the counter
 * without `?dev`.
 */
import { Button } from '@levelbrew/design-system';
import { useState } from 'react';
import { useServerNow, useServices, useTabletState } from '../app/services.ts';
import { sendDevAction, type DevAction, type DevOutcome } from './devChannel.ts';

const MIN = 60_000;

const OUTCOME_TEXT: Record<DevOutcome, string> = {
  ok: 'Done.',
  not_allowed: 'Dev tools are off on the server. Start it with DEV_TOOLS=1.',
  unreachable: "Couldn't reach the server.",
  error: 'The server refused that.',
};

/**
 * Renders the panel only with `?dev` (`services.devMode`) AND either the server's snapshot saying
 * `devTools: true` or a Vite dev build; otherwise nothing at all (QA code review issue 4).
 */
export function DevPanelGate() {
  const { deps } = useServices();
  const state = useTabletState();
  if (!deps.devMode || !(state.devTools || import.meta.env.DEV)) return null;
  return <DevPanel />;
}

export function DevPanel() {
  const { conn, deps, tokens } = useServices();
  const state = useTabletState();
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const serverNow = useServerNow();

  const send = async (label: string, action: DevAction) => {
    if (busy) return;
    setBusy(true);
    setNote(`${label}…`);
    const outcome = await sendDevAction(
      deps.syncUrl,
      deps.clientId,
      action,
      deps.createSocket,
      undefined,
      tokens.get(),
    );
    setBusy(false);
    setNote(`${label}: ${OUTCOME_TEXT[outcome]}`);
  };

  const dropSelf = async (refuseReconnectMs?: number) => {
    setNote('Drop this tablet…');
    const reply = await conn.request({
      type: 'dev',
      action: {
        type: 'drop_connections',
        target: 'self',
        ...(refuseReconnectMs ? { refuseReconnectMs } : {}),
      },
    });
    setNote(
      reply.kind === 'error' && reply.code === 'not_allowed'
        ? OUTCOME_TEXT.not_allowed
        : reply.kind === 'offline'
          ? 'This tablet is already offline.'
          : 'Drop this tablet: done.',
    );
  };

  const until = (iso: string | undefined) => {
    if (!iso) return null;
    const ms = Date.parse(iso) - serverNow + 1000;
    return ms > 0 && ms <= 24 * 60 * MIN ? ms : null;
  };
  const toEnd = until(state.ordering?.orderingEndsAt);
  const toClose = until(state.ordering?.closesAt);
  const advance = (label: string, ms: number) => () =>
    void send(label, { type: 'advance_clock', ms });

  return (
    <aside aria-label="Dev tools" className="px-page-margin pb-page-margin" data-part="dev-panel">
      <details className="max-w-dialog-max-width rounded-lg border-base border-border-subtle bg-surface p-4">
        <summary className="min-h-target-min cursor-pointer text-label font-semibold text-text focus-ring">
          Dev tools
        </summary>
        <div className="flex flex-col gap-3 pt-3 text-body text-text">
          {state.loaded && !state.devTools ? (
            <p className="text-text-muted">{OUTCOME_TEXT.not_allowed}</p>
          ) : null}
          <p className="text-label font-semibold">Server clock</p>
          <div className="flex flex-wrap gap-2">
            <Button pending={busy} onClick={advance('+10 s (Undo ends)', 10_000)}>
              +10 s
            </Button>
            <Button pending={busy} onClick={advance('+1 min', MIN)}>
              +1 min
            </Button>
            <Button pending={busy} onClick={advance("+5 min (Time's up)", 5 * MIN)}>
              +5 min
            </Button>
            <Button pending={busy} onClick={advance('+15 min (Pickup overdue)', 15 * MIN)}>
              +15 min
            </Button>
            <Button
              pending={busy}
              blocked={toEnd === null}
              onClick={toEnd ? advance('To ordering end', toEnd) : undefined}
            >
              To ordering end
            </Button>
            <Button
              pending={busy}
              blocked={toClose === null}
              onClick={toClose ? advance('To closing (sweep)', toClose) : undefined}
            >
              To closing
            </Button>
            <Button
              pending={busy}
              onClick={() => void send('Reset clock', { type: 'reset_clock' })}
            >
              Reset clock
            </Button>
          </div>
          <p className="text-label font-semibold">Connections</p>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => void dropSelf()}>Drop this tablet</Button>
            <Button onClick={() => void dropSelf(150_000)}>Drop this tablet for 2.5 min</Button>
            <Button
              pending={busy}
              onClick={() =>
                void send('Drop customers', { type: 'drop_connections', target: 'customers' })
              }
            >
              Drop customers
            </Button>
            <Button
              pending={busy}
              onClick={() =>
                void send('Drop tablets for 30 s', {
                  type: 'drop_connections',
                  target: 'baristas',
                  refuseReconnectMs: 30_000,
                })
              }
            >
              Drop tablets for 30 s
            </Button>
            <Button
              pending={busy}
              onClick={() =>
                void send('Drop everyone for 30 s', {
                  type: 'drop_connections',
                  target: 'all',
                  refuseReconnectMs: 30_000,
                })
              }
            >
              Drop everyone for 30 s
            </Button>
            <Button
              pending={busy}
              onClick={() => void send('Restore connections', { type: 'restore_connections' })}
            >
              Restore connections
            </Button>
          </div>
          <p className="text-label font-semibold">Payments</p>
          <div className="flex flex-wrap gap-2">
            <Button
              pending={busy}
              onClick={() => void send('Fail the next payment', { type: 'fail_next_payment' })}
            >
              Fail the next payment
            </Button>
          </div>
          <p role="status" className="text-text-muted">
            {note}
          </p>
        </div>
      </details>
    </aside>
  );
}
