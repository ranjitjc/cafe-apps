/**
 * Page-level banners: the connection banner (T1d-1 to T1d-5, T1-6), sound off (T1-8), and
 * refusals whose card has left the board (OC-31, patterns.md §18). Each banner announces itself
 * through its own role; the app live region doesn't repeat them (components.md §12).
 */
import { Banner, Button, Spinner, useFormat } from '@kirks/design-system';
import { fill, tabletCopy } from '@kirks/orders';
import type { CardMessage } from '../actions/actions.ts';
import { useEffect, useRef, type Ref } from 'react';
import { useActionsState, useServices, useSoundState, useTabletState } from '../app/services.ts';

function ReconnectingLine() {
  return (
    <p className="flex items-center gap-2">
      <Spinner className="text-neutral-strong" />
      <span>{tabletCopy['conn.reconnecting']}</span>
    </p>
  );
}

export function ConnectionBanner() {
  const state = useTabletState();
  const f = useFormat();
  if (state.phase === 'offline') {
    const lines = [];
    if (state.attempting) lines.push(<ReconnectingLine key="r" />);
    if (state.pausedLine) lines.push(<p key="p">{tabletCopy['conn.paused']}</p>);
    return (
      <Banner tone="offline" lines={lines}>
        <p>
          {fill(tabletCopy['conn.offline'], {
            time: state.lastUpdatedAt ? f.time(state.lastUpdatedAt) : '',
          })}
        </p>
      </Banner>
    );
  }
  if (state.phase === 'refreshing') {
    // T1-6: connected, fetching: the "Tablet offline…" line goes; the paused line stays.
    return (
      <Banner
        tone="offline"
        lines={state.pausedLine ? [<p key="p">{tabletCopy['conn.paused']}</p>] : []}
      >
        <ReconnectingLine />
      </Banner>
    );
  }
  if (state.phase === 'online' && state.backOnline) {
    return (
      <Banner tone="info">
        <p>
          {state.backOnline === 'resumed'
            ? tabletCopy['conn.back_online_resumed']
            : tabletCopy['conn.back_online']}
        </p>
      </Banner>
    );
  }
  return null;
}

/** T1-8: shown on T1 while the browser won't play sound; "Turn on sounds" retries from the tap. */
export function SoundOffBanner() {
  const { sound } = useServices();
  const state = useSoundState();
  if (state !== 'off') return null;
  return (
    <Banner
      tone="sound_off"
      actions={
        <Button variant="secondary" onClick={() => sound.unlock()}>
          {tabletCopy['sound.turn_on']}
        </Button>
      }
    >
      <p>{tabletCopy['sound.off']}</p>
    </Banner>
  );
}

/** An error banner with the message's lines and, for failures, "Try again". */
export function MessageBanner({
  message,
  focusable,
  bannerRef,
}: {
  message: CardMessage;
  focusable?: boolean;
  bannerRef?: Ref<HTMLDivElement>;
}) {
  const [first, ...rest] = message.lines;
  return (
    <Banner
      ref={bannerRef}
      tone="error"
      focusable={focusable}
      lines={rest.map((l) => (
        <p key={l}>{l}</p>
      ))}
      actions={
        message.retry ? (
          <Button
            variant="secondary"
            loading={message.retrying}
            busyText={tabletCopy.busy}
            onClick={message.retry}
          >
            {tabletCopy['action.try_again']}
          </Button>
        ) : undefined
      }
    >
      <p>{first}</p>
    </Banner>
  );
}

/** OC-31 and other page-level refusals: under the header on every screen. */
export function PageMessage() {
  const { page } = useActionsState();
  const ref = useRef<HTMLDivElement>(null);
  const focusId = page?.focus ? page.id : undefined;
  useEffect(() => {
    if (focusId !== undefined) ref.current?.focus();
  }, [focusId]);
  return page ? <MessageBanner message={page} focusable={page.focus} bannerRef={ref} /> : null;
}
