/**
 * Toast (components.md §11): short confirmations on --color-surface-inverse, optionally with one
 * action (only when that action isn't already on screen). One at a time; a new one replaces the
 * old. Stays at least --toast-duration; the timer pauses while it has focus or hover. Rendered in
 * a persistent role="status" container; never steals focus. While shown, its height is added to
 * the page's scroll-padding-bottom (--toast-offset, patterns.md §1).
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { timing } from '../tokens/tokens.ts';
import { Button } from './Button.tsx';

export interface ToastAction {
  label: string;
  /** Accessible name when the copy deck gives one ("Make available, {menu item}"). */
  ariaLabel?: string;
  onClick: () => void;
}

export interface ToastOptions {
  message: string;
  action?: ToastAction;
}

interface ToastContextValue {
  show: (toast: ToastOptions) => void;
  dismiss: () => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export type ToastPlacement = 'center' | 'end';

export function ToastProvider({
  children,
  placement = 'center',
  durationMs = timing.toastDuration,
}: {
  children: ReactNode;
  placement?: ToastPlacement;
  durationMs?: number;
}) {
  const [toast, setToast] = useState<(ToastOptions & { key: number }) | null>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const box = useRef<HTMLDivElement | null>(null);
  const paused = useRef(false);
  const remaining = useRef(durationMs);
  const started = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clear = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };

  const dismiss = useCallback(() => {
    clear();
    const hadFocus = box.current?.contains(document.activeElement);
    setToast(null);
    if (hadFocus && trigger.current?.isConnected) trigger.current.focus();
  }, []);

  const schedule = useCallback(() => {
    clear();
    started.current = Date.now();
    timer.current = setTimeout(dismiss, remaining.current);
  }, [dismiss]);

  const show = useCallback(
    (t: ToastOptions) => {
      trigger.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
      remaining.current = durationMs;
      paused.current = false;
      setToast({ ...t, key: Date.now() });
    },
    [durationMs],
  );

  useEffect(() => {
    if (toast && !paused.current) schedule();
    return clear;
  }, [toast, schedule]);

  // Reserve scroll padding for the toast while it shows (WCAG 2.4.11).
  useEffect(() => {
    const root = document.documentElement;
    if (!toast || !box.current) {
      root.style.removeProperty('--toast-offset');
      return;
    }
    root.style.setProperty('--toast-offset', `${box.current.getBoundingClientRect().height}px`);
    return () => {
      root.style.removeProperty('--toast-offset');
    };
  }, [toast]);

  const pause = () => {
    if (paused.current || !toast) return;
    paused.current = true;
    remaining.current = Math.max(0, remaining.current - (Date.now() - started.current));
    clear();
  };
  const resume = () => {
    if (!paused.current || !toast) return;
    paused.current = false;
    schedule();
  };

  const value = useMemo(() => ({ show, dismiss }), [show, dismiss]);
  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        role="status"
        aria-live="polite"
        data-part="toast-region"
        className={`pointer-events-none fixed inset-x-0 bottom-sticky-offset z-toast flex p-page-margin ${placement === 'end' ? 'justify-end' : 'justify-center'}`}
      >
        {toast ? (
          <div
            key={toast.key}
            ref={box}
            data-part="toast"
            onMouseEnter={pause}
            onMouseLeave={resume}
            onFocus={pause}
            onBlur={resume}
            className="pointer-events-auto flex max-w-toast-max-width flex-wrap items-center gap-3 rounded-lg bg-surface-inverse px-4 py-3 text-body text-text-inverse shadow-overlay enter-base"
          >
            <span>{toast.message}</span>
            {toast.action ? (
              <Button
                variant="quiet"
                inverse
                aria-label={toast.action.ariaLabel}
                onClick={() => {
                  toast.action?.onClick();
                  dismiss();
                }}
              >
                {toast.action.label}
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast needs <DesignSystemProvider>');
  return ctx;
}
