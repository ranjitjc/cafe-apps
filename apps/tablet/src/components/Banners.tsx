/**
 * Banners (components.md §9 "How a banner is announced": one mode each, chosen when the banner
 * appears, never switched): the connection banner (T1d-1 to T1d-5, T1-6; polite status), sound
 * off (T1-8; status), inline order messages (patterns.md §18; `role="alert"`, never focused),
 * and the page-level refusal when the order has left the board (OC-31 focused, no role; OC-34
 * focused or alert, decided when it appears). The app live region doesn't repeat them.
 */
import {
  Banner,
  Button,
  fillTime,
  Spinner,
  useFormat,
  type BannerAnnounce,
} from '@levelbrew/design-system';
import { fill, inlineMessageLines, tabletCopy, type OrderView } from '@levelbrew/orders';
import { useEffect, useRef, type ReactNode, type Ref } from 'react';
import type { RetryInfo } from '../actions/actions.ts';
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
        {/* Phase 'offline' is only set after a snapshot (state.loaded), which also sets
            lastUpdatedAt, so the time is always there. The second branch is defensive only; a test
            in states.test.tsx pins the rule. A first load that fails is 'first_load_offline'. */}
        <p>
          {state.lastUpdatedAt
            ? fillTime(tabletCopy['conn.offline'], { time: f.time(state.lastUpdatedAt) })
            : fill(tabletCopy['conn.offline'], { time: '' })}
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
  lines,
  announce,
  retry,
  bannerRef,
}: {
  lines: readonly ReactNode[];
  announce: BannerAnnounce;
  retry?: { run: () => void; retrying?: boolean } | undefined;
  bannerRef?: Ref<HTMLDivElement>;
}) {
  const [first, ...rest] = lines;
  return (
    <Banner
      ref={bannerRef}
      tone="error"
      announce={announce}
      lines={rest.map((l, i) => (
        <p key={i}>{l}</p>
      ))}
      actions={
        retry ? (
          <Button
            variant="secondary"
            loading={retry.retrying}
            busyText={tabletCopy.busy}
            onClick={retry.run}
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

/**
 * The order's inline message (patterns.md §18), on its card and in T2 above the actions:
 * `role="alert"`, never focused (focus rule 1). OC-48's two lines are one banner.
 */
export function InlineOrderMessage({ order }: { order: OrderView }) {
  const { inline, retry } = useActionsState();
  const message = inline[order.id];
  if (!message) return null;
  const r: RetryInfo | undefined = retry[order.id];
  return (
    <div data-part="inline-message">
      <MessageBanner
        lines={inlineMessageLines(message, order)}
        announce="alert"
        retry={message.kind === 'failed' ? r : undefined}
      />
    </div>
  );
}

/**
 * The page-level refusal (OC-31; OC-34 once the order has left the board), under the header on
 * every screen. Focus mode: inserted, then focused (rule 3); alert mode: never focused. A new
 * message is a new element in its own mode (keyed by id).
 */
export function PageMessage() {
  const { page } = useActionsState();
  const ref = useRef<HTMLDivElement>(null);
  const focusId = page?.mode === 'focus' ? page.id : undefined;
  useEffect(() => {
    if (focusId !== undefined) ref.current?.focus();
  }, [focusId]);
  if (!page) return null;
  return (
    <MessageBanner
      key={page.id}
      lines={page.lines}
      announce={page.mode}
      retry={page.retry}
      bannerRef={ref}
    />
  );
}
