/**
 * Dialog, confirm (components.md §10): primary confirm or destructive confirm. role="dialog" with
 * aria-modal, labelled by the title, described by the body; the rest of the page is inert while
 * open; focus is trapped; Escape dismisses; a scrim tap does NOT close it. Focus on open: the
 * dismiss button for destructive confirms, the first option when there's a choice, else the
 * confirm. Focus returns to the trigger on close.
 */
import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { useStableId } from '../hooks/useStableId.ts';
import { Button } from './Button.tsx';

export interface DialogProps {
  open: boolean;
  title: string;
  /** Body text stating the consequence. */
  children?: ReactNode;
  /** Option chooser (T3) or affected-orders lists, after the body. */
  content?: ReactNode;
  /** Inline error banner above the actions (T3-5, T6-5). */
  error?: ReactNode;
  variant: 'confirm' | 'destructive';
  confirmLabel: string;
  dismissLabel: string;
  onConfirm: () => void;
  /** Dismiss button and Escape. Not called while confirming. */
  onDismiss: () => void;
  /** Confirm loading: dismiss blocked, dialog stays open until the server answers. */
  confirming?: boolean;
  /** In-progress label for the confirm ("Cancelling…"); else busy text. */
  confirmingLabel?: string;
  busyText?: string;
  /** Confirm can't be used yet (T3) or offline (P6-C7), with the reason text. */
  confirmBlockedReason?: string | null;
  /** Another request (the error banner's "Try again") is running: confirm pending. */
  confirmPending?: boolean;
  /** Where focus goes on open; defaults per variant (see above). */
  initialFocus?: RefObject<HTMLElement | null>;
  /** Phone stacks full-width actions; tablet puts them side by side at the bottom right. */
  layout?: 'stacked' | 'inline';
}

const FOCUSABLE = 'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])';

export function Dialog({
  open,
  title,
  children,
  content,
  error,
  variant,
  confirmLabel,
  dismissLabel,
  onConfirm,
  onDismiss,
  confirming,
  confirmingLabel,
  busyText,
  confirmBlockedReason,
  confirmPending,
  initialFocus,
  layout = 'stacked',
}: DialogProps) {
  const id = useStableId('dialog');
  const panel = useRef<HTMLDivElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  const dismissRef = useRef<HTMLButtonElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const [portalHost] = useState<HTMLDivElement | null>(() => {
    if (typeof document === 'undefined') return null;
    const el = document.createElement('div');
    el.setAttribute('data-part', 'dialog-host');
    return el;
  });
  const busy = useRef(false);
  const dismiss = useRef(onDismiss);
  useEffect(() => {
    busy.current = !!confirming;
    dismiss.current = onDismiss;
  });

  useEffect(() => {
    if (!open || !portalHost) return;
    const host = portalHost;
    document.body.appendChild(host);
    returnTo.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    // Background inert. Live regions stay outside it so announcements still work (P6-C8).
    const siblings = Array.from(document.body.children).filter(
      (el) => el !== host && !el.hasAttribute('inert') && !el.hasAttribute('data-ds-live'),
    ) as HTMLElement[];
    for (const el of siblings) el.setAttribute('inert', '');
    const target =
      initialFocus?.current ??
      (variant === 'destructive' ? dismissRef.current : confirmRef.current);
    target?.focus();
    // Escape dismisses (not while confirming); Tab is trapped inside the panel.
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (!busy.current) dismiss.current();
      }
      if (e.key === 'Tab' && panel.current) {
        const items = Array.from(panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
          (el) => !el.hasAttribute('disabled'),
        );
        if (items.length === 0) return;
        const first = items[0]!;
        const last = items[items.length - 1]!;
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    host.addEventListener('keydown', onKeyDown);
    return () => {
      host.removeEventListener('keydown', onKeyDown);
      for (const el of siblings) el.removeAttribute('inert');
      host.remove();
      const back = returnTo.current;
      if (back?.isConnected) back.focus();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, portalHost]);

  if (!open || !portalHost) return null;

  const blocked = !!confirmBlockedReason;
  const reasonId = `${id}-reason`;
  const confirmButton = (
    <Button
      ref={confirmRef}
      variant={variant === 'destructive' ? 'destructive' : 'primary'}
      fullWidth={layout === 'stacked'}
      loading={confirming}
      loadingLabel={confirmingLabel}
      busyText={busyText}
      blocked={blocked}
      pending={confirmPending}
      describedBy={blocked ? reasonId : undefined}
      onClick={onConfirm}
    >
      {confirmLabel}
    </Button>
  );
  const dismissButton = (
    <Button
      ref={dismissRef}
      variant="secondary"
      fullWidth={layout === 'stacked'}
      pending={confirming || confirmPending}
      onClick={onDismiss}
    >
      {dismissLabel}
    </Button>
  );

  return createPortal(
    <div
      className="fixed inset-0 z-dialog flex items-center justify-center bg-scrim p-page-margin"
      data-part="dialog-scrim"
    >
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-title`}
        aria-describedby={children ? `${id}-body` : undefined}
        className="flex max-h-full w-full max-w-dialog-max-width flex-col gap-4 overflow-y-auto rounded-lg bg-surface p-card-padding shadow-overlay enter-base"
      >
        <h2 id={`${id}-title`} className="text-title font-semibold text-text">
          {title}
        </h2>
        {children ? (
          <div id={`${id}-body`} className="text-body text-text">
            {children}
          </div>
        ) : null}
        {content}
        {error}
        {layout === 'stacked' ? (
          <div className="flex flex-col gap-target-gap">
            {confirmButton}
            {blocked ? (
              <p id={reasonId} className="text-body text-text-muted">
                {confirmBlockedReason}
              </p>
            ) : null}
            {dismissButton}
          </div>
        ) : (
          <div
            className="flex flex-wrap items-center justify-end gap-target-gap"
            data-part="dialog-actions"
          >
            {/* In a dialog the blocked reason takes its own full line above the actions, at the
                inline end (components.md §7 "Actions area layout", 0.6.0; T3 preview). */}
            {blocked ? (
              <p
                id={reasonId}
                className="basis-full text-end text-body text-text-muted"
                data-part="blocked-reason"
              >
                {confirmBlockedReason}
              </p>
            ) : null}
            {dismissButton}
            {confirmButton}
          </div>
        )}
      </div>
    </div>,
    portalHost,
  );
}
