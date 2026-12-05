import { formatMoney, formatTime, type Iso, type Pence } from '@kirks/orders';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { LiveRegionProvider } from './components/LiveRegion.tsx';
import { ToastProvider, type ToastPlacement } from './components/Toast.tsx';

export interface FormatContextValue {
  /** Clock time in the cafe's time zone and the device's 12/24-hour preference (A8). */
  time: (iso: Iso | Date | number) => string;
  /** "{amount}" in the cafe's currency (A9). */
  money: (pence: Pence) => string;
}

const FormatContext = createContext<FormatContextValue | null>(null);

export interface DesignSystemProviderProps {
  /** IANA time zone of the cafe, from the server config. */
  timeZone: string;
  /** Defaults to the device locale. */
  locale?: string;
  /** Force 12- or 24-hour clock (tests); defaults to the device preference. */
  hour12?: boolean;
  currency?: string;
  /** The phone has an assertive live region for urgent announcements (components.md §12). */
  assertive?: boolean;
  /** Toasts bottom centre on the phone, bottom right ("end") on the tablet. */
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
      money: (pence) =>
        formatMoney(pence, { ...(currency ? { currency } : {}), ...(locale ? { locale } : {}) }),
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
