/**
 * Small shared parts built from the design system: the back action (F1, `common.back`), the
 * screen heading, and the ordering banners P0-1 to P0-6 (one at a time: offline / reconnecting /
 * server unreachable, then closed, then paused; P0-3 replaces P0-2 for customers who saw it).
 */
import { Banner, ButtonLink, fillTime, useFormat } from '@levelbrew/design-system';
import { phoneCopy } from '@levelbrew/orders';
import { forwardRef, useEffect, type ReactNode } from 'react';
import { usePhone, useSyncState, useUi } from '../app/PhoneProvider.tsx';
import type { SyncState } from '../sync/SyncClient.ts';
import { useLink } from './screen.tsx';

export function BackLink({ to, label }: { to: string; label: string }) {
  const link = useLink();
  return (
    <ButtonLink variant="quiet" aria-label={label} {...link(to)}>
      {phoneCopy['common.back']}
    </ButtonLink>
  );
}

export const ScreenHeading = forwardRef<HTMLHeadingElement, { children: ReactNode; id?: string }>(
  function ScreenHeading({ children, id }, ref) {
    return (
      <h1
        ref={ref}
        id={id}
        tabIndex={-1}
        className="text-heading font-bold text-text focus-ring-programmatic"
      >
        {children}
      </h1>
    );
  },
);

/** Which connection banner applies (P0-4 to P0-6; P6-N1, P6-N2 on the order page). */
export type ConnectionBanner = null | 'offline' | 'reconnecting' | 'unreachable';

export function connectionBanner(s: Pick<SyncState, 'status' | 'loaded'>): ConnectionBanner {
  if (!s.loaded) return null; // first load has its own states (P1-7, P1-8, P6-0a, P6-0b)
  if (s.status === 'offline') return 'offline';
  if (s.status === 'reconnecting') return 'reconnecting';
  if (s.status === 'unreachable') return 'unreachable';
  return null;
}

export function ConnectionBannerView({
  kind,
  unreachableAsOffline = false,
}: {
  kind: Exclude<ConnectionBanner, null>;
  /** The order page has no "can't take orders" wording: it keeps "You're offline" (P6-N1). */
  unreachableAsOffline?: boolean;
}) {
  const f = useFormat();
  const { lastUpdated } = useSyncState();
  const { client } = usePhone();
  // One role="status" element whose text changes in place (offline → "Reconnecting…" → …), so
  // each change is announced once, politely (DS components.md §9 "States: updated").
  const text =
    kind === 'reconnecting'
      ? phoneCopy['conn.reconnecting']
      : kind === 'unreachable' && !unreachableAsOffline
        ? phoneCopy['conn.server_unreachable']
        : fillTime(phoneCopy['conn.offline'], { time: f.time(lastUpdated ?? client.now()) });
  return (
    <Banner tone="offline" onPage loading={kind === 'reconnecting'} announce="status">
      {text}
    </Banner>
  );
}

export const CLOSED_BANNER_ID = 'ordering-closed-banner';

export type PayBlock = null | 'offline' | 'unreachable' | 'closed' | 'paused';

/** Why paying can't happen right now, in banner priority order (P5-8 to P5-11). */
export function payBlock(s: SyncState): PayBlock {
  const c = connectionBanner(s);
  if (c === 'unreachable') return 'unreachable';
  if (c || s.status !== 'online') return 'offline';
  if (s.ordering && !s.ordering.open) return 'closed';
  if (s.ordering?.paused) return 'paused';
  return null;
}

/** The one ordering banner for P1 to P5 (P0), or null (PhonePage then draws no banner strip). */
export function useOrderingBanner(): ReactNode {
  const s = useSyncState();
  const f = useFormat();
  const [ui, uiStore] = useUi();
  const conn = connectionBanner(s);
  const closed = !conn && !!s.ordering && !s.ordering.open;
  const paused = !conn && !closed && !!s.ordering?.paused;
  useEffect(() => {
    if (paused && !ui.sawPaused)
      uiStore.set((u) => ({ ...u, sawPaused: true, resumedBanner: false }));
  }, [paused, ui.sawPaused, uiStore]);
  if (conn) return <ConnectionBannerView kind={conn} />;
  if (closed)
    return (
      <Banner tone="closed" announce="status" id={CLOSED_BANNER_ID}>
        {fillTime(phoneCopy['ordering.closed'], { time: f.time(s.ordering!.opensAt) })}
      </Banner>
    );
  if (paused)
    return (
      <Banner tone="paused" announce="status">
        {phoneCopy['ordering.paused']}
      </Banner>
    );
  if (ui.resumedBanner)
    return (
      <Banner
        tone="info"
        announce="status"
        onDismiss={() => {
          uiStore.set((u) => ({ ...u, resumedBanner: false }));
          document.querySelector<HTMLElement>('main h1')?.focus();
        }}
      >
        {phoneCopy['ordering.resumed']}
      </Banner>
    );
  return null;
}
