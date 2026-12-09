import { useActionsState, useSoundState, useTabletState } from '../app/services.ts';

/**
 * Whether any page-level banner shows, so the banner strip (and its padding) is only there when
 * needed. `withSound` for T1, the only screen with the sound off banner.
 */
export function usePageBannersShown(withSound = false): boolean {
  const state = useTabletState();
  const sound = useSoundState();
  const { page } = useActionsState();
  const connection =
    state.phase === 'offline' ||
    state.phase === 'refreshing' ||
    (state.phase === 'online' && !!state.backOnline);
  return connection || !!page || (withSound && sound === 'off');
}
