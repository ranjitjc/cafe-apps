/**
 * Text input (components.md §2): visible label above, optional hint, field, error with the
 * circle-x icon. aria-invalid and aria-describedby (hint, error, blocked reason).
 */
import { forwardRef, type InputHTMLAttributes } from 'react';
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
}

export const TextInput = forwardRef<HTMLInputElement, TextInputProps>(function TextInput(
  { label, hint, error, blocked, blockedReasonId, id, fullWidth = true, className = '', ...rest },
  ref,
) {
  const auto = useStableId('input');
  const inputId = id ?? auto;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedBy =
    [hintId, errorId, blocked ? blockedReasonId : undefined].filter(Boolean).join(' ') || undefined;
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
      <input
        ref={ref}
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        aria-disabled={blocked || undefined}
        readOnly={blocked || rest.readOnly}
        className={[
          'mt-3 min-h-control-height px-4 rounded-md border-control text-body focus-ring',
          blocked
            ? 'bg-surface-disabled text-text-disabled border-border-control'
            : 'bg-surface text-text',
          error ? 'border-error-strong' : 'border-border-control',
        ].join(' ')}
        {...rest}
      />
      {error ? (
        <p id={errorId} className="mt-2 flex items-start gap-2 text-caption text-error-text">
          <Icon name="circle-x" className="size-icon-size text-error-strong" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
});
