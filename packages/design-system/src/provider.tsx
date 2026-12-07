import { formatMoney, formatTime, type Iso, type Cents } from '@kirks/orders';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { LiveRegionProvider } from './components/LiveRegion.tsx';
import { ToastProvider, type ToastPlacement } from './components/Toast.tsx';

export interface FormatContextValue {
  /** `{time}`: 12-hour `en-US` in the cafe's time zone, U+202F before AM/PM (A8, contract §3). */
  time: (iso: Iso | Date | number) => string;
  /** "{amount}" in the cafe's currency, US dollars: "$4.60" (A9). */
  money: (cents: Cents) => string;
}

const FormatContext = createContext<FormatContextValue | null>(null);

export interface DesignSystemProviderProps {
  /** IANA time zone of the cafe, from the server config. */
  timeZone: string;
  /** @deprecated Leave unset: both apps format in `en-US` (contract A8 and A9, revision 5). */
  locale?: string;
  /** @deprecated Leave unset: times are always 12-hour (contract A8 note, revision 5). */
  hour12?: boolean;
  currency?: string;
  /** The phone has an assertive live region for urgent announcements (components.md §12). */
  assertive?: boolean;
  /** Toasts bottom center on the phone, bottom right ("end") on the tablet. */
  toastPlacement?: ToastPlacement;
  children: ReactNode;
}

/** Wrap each app once: formatting, the app's live regions and the toast region. */
export function DesignSystemProvider({
  timeZone,
  locale,
  hour12,
  currency,
  assertive = false,
  toastPlacement = 'center',
  children,
}: DesignSystemProviderProps) {
  const value = useMemo<FormatContextValue>(
    () => ({
      time: (iso) =>
        formatTime(iso, {
          timeZone,
          ...(locale ? { locale } : {}),
          ...(hour12 === undefined ? {} : { hour12 }),
        }),
      money: (cents) =>
        formatMoney(cents, { ...(currency ? { currency } : {}), ...(locale ? { locale } : {}) }),
    }),
    [timeZone, locale, hour12, currency],
  );
  return (
    <FormatContext.Provider value={value}>
      <LiveRegionProvider assertive={assertive}>
        <ToastProvider placement={toastPlacement}>{children}</ToastProvider>
      </LiveRegionProvider>
    </FormatContext.Provider>
  );
}

export function useFormat(): FormatContextValue {
  const ctx = useContext(FormatContext);
  if (!ctx) throw new Error('useFormat needs <DesignSystemProvider>');
  return ctx;
}
