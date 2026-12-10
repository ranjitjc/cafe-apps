/**
 * Text input (components.md §2): visible label above, optional hint, field, error with the
 * circle-x icon. aria-invalid and aria-describedby (hint, error, blocked reason).
 *
 * Secret entry (0.7.0, the tablet passcode; patterns.md §20) is this input plus options:
 *  - `beside`: a button in a wrapping row with the field (the field grows, the button keeps its
 *    natural width and drops under the field at the inline start when they don't fit);
 *  - `liveMessage`: a fixed `role="alert"` slot under the field, in the page and empty until a
 *    message is set (set after the slot exists; the same text twice is cleared and set again);
 *    the message has the error look but never sets the red edge or aria-invalid by itself: that is
 *    `invalid` (a value the server says is wrong), so "entry not at fault" messages (T0-13, T0-14,
 *    the lockout) leave the edge default;
 *  - `afterMessage`: whatever follows the slot (the wait countdown, a static lockout line).
 */
import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';
import { useLiveSlotText } from '../hooks/useLiveSlotText.ts';
import { useStableId } from '../hooks/useStableId.ts';
import { Icon } from '../icons.tsx';

export interface TextInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  label: string;
  hint?: string;
  /** Error message (copy deck), shown under the field. Also used "at length limit". */
  error?: string | null;
  /** "Can't be used": the field is readOnly + aria-disabled, with this reason id. */
  blocked?: boolean;
  blockedReasonId?: string;
  id?: string;
  fullWidth?: boolean;
  /** Red edge and aria-invalid without a message of its own (the message is in the live slot). */
  invalid?: boolean;
  /** Secret entry: a button beside the field. */
  beside?: ReactNode;
  /** Secret entry: text for the fixed alert slot (null = empty). */
  liveMessage?: string | null;
  /** A new value for each result, so the same text twice is announced twice. */
  liveMessageKey?: number | string;
  /** Called once a live message is in the slot (move focus to the field here). */
  onLiveMessageShown?: () => void;
  /** Rendered right after the slot. */
  afterMessage?: ReactNode;
}

/** The id of the live message element for a field with this id (listed in its description). */
export const liveMessageId = (inputId: string) => `${inputId}-message`;

export const TextInput = forwardRef<HTMLInputElement, TextInputProps>(function TextInput(
  {
    label,
    hint,
    error,
    blocked,
    blockedReasonId,
    id,
    fullWidth = true,
    invalid,
    beside,
    liveMessage,
    liveMessageKey,
    onLiveMessageShown,
    afterMessage,
    className = '',
    ...rest
  },
  ref,
) {
  const auto = useStableId('input');
  const inputId = id ?? auto;
  const hasSlot = liveMessage !== undefined;
  const shownMessage = useLiveSlotText(liveMessage ?? null, liveMessageKey, onLiveMessageShown);
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedBy =
    [
      ...new Set(
        [
          hintId,
          errorId,
          shownMessage !== null ? liveMessageId(inputId) : undefined,
          blocked ? blockedReasonId : undefined,
        ].filter(Boolean),
      ),
    ].join(' ') || undefined;
  const input = (
    <input
      ref={ref}
      id={inputId}
      aria-invalid={error || invalid ? true : undefined}
      aria-describedby={describedBy}
      aria-disabled={blocked || undefined}
      readOnly={blocked || rest.readOnly}
      className={[
        beside ? 'secret-field' : 'mt-3',
        'min-h-control-height px-4 rounded-md border-control text-body focus-ring',
        blocked
          ? 'bg-surface-disabled text-text-disabled border-border-control'
          : 'bg-surface text-text',
        error || invalid ? 'border-error-strong' : 'border-border-control',
        beside ? 'font-numeric' : '',
      ].join(' ')}
      {...rest}
    />
  );
  return (
    <div className={`flex flex-col ${fullWidth ? 'w-full' : ''} ${className}`}>
      <label htmlFor={inputId} className="text-label font-semibold text-text">
        {label}
      </label>
      {hint ? (
        <p id={hintId} className="mt-2 text-caption text-text-muted">
          {hint}
        </p>
      ) : null}
      {beside ? (
        <div className="mt-2 flex flex-wrap gap-target-gap" data-part="field-row">
          {input}
          {beside}
        </div>
      ) : (
        input
      )}
      {error ? (
        <p id={errorId} className="mt-2 flex items-start gap-2 text-caption text-error-text">
          <Icon name="circle-x" className="size-icon-size text-error-strong" />
          <span>{error}</span>
        </p>
      ) : null}
      {hasSlot ? (
        <div role="alert" data-part="message-slot">
          {shownMessage !== null ? (
            <p
              id={liveMessageId(inputId)}
              className="mt-2 flex items-start gap-2 text-caption text-error-text"
            >
              <Icon name="circle-x" className="size-icon-size text-error-strong" />
              <span>{shownMessage}</span>
            </p>
          ) : null}
        </div>
      ) : null}
      {afterMessage}
    </div>
  );
});
