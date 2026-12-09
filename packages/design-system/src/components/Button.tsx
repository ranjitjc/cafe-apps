/**
 * Button (components.md §1): primary, secondary, quiet, destructive; "as link" option.
 * "Can't be used" = aria-disabled (still focusable and announced) plus a visible blocked reason
 * linked with aria-describedby; activating it does nothing. Loading = spinner before the label,
 * aria-disabled, repeat taps ignored, with the copy deck's in-progress label or busy text.
 */
import {
  forwardRef,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { useLoadingDelay } from '../hooks/useLoadingDelay.ts';
import { Icon, type IconName } from '../icons.tsx';
import { Spinner } from './LoadingIndicator.tsx';

export type ButtonVariant = 'primary' | 'secondary' | 'quiet' | 'destructive';

const base =
  'inline-flex items-center justify-center button-box px-4 rounded-md text-label font-semibold text-center focus-ring transition-colors-fast';

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-action-primary text-text-on-fill hover:bg-action-primary-hover active:bg-action-primary-active',
  secondary:
    'bg-surface text-action-primary border-control border-action-primary hover:bg-action-primary-subtle active:bg-action-primary-subtle active:border-action-primary-active',
  quiet:
    'bg-transparent text-action-primary hover:bg-action-primary-subtle active:bg-action-primary-subtle',
  destructive:
    'bg-action-destructive text-text-on-fill hover:bg-action-destructive-hover active:bg-action-destructive-active',
};

/** Quiet button inside a toast (components.md §11): inverse text, underlined. */
const inverseQuiet = 'bg-transparent text-text-inverse underline-token focus-ring-inverse';

const blockedClasses = 'bg-surface-disabled text-text-disabled border-0 cursor-not-allowed';

export interface ButtonCommonProps {
  variant?: ButtonVariant;
  /** Leading Lucide icon (never replaces the label). */
  icon?: IconName;
  /** Full width (phone main actions and phone dialog actions). */
  fullWidth?: boolean;
  /**
   * "Can't be used": aria-disabled, the grey look, activation ignored. Pass the blocked reason's
   * id in `describedBy` (use <BlockedReason>), unless another action in the same area is loading
   * (patterns.md §15 exception: no written reason, grey only after --loading-show-delay).
   */
  blocked?: boolean;
  /** Blocked because another action in the same area is in progress (no grey until the delay). */
  pending?: boolean;
  /** In progress: spinner, aria-disabled, taps ignored. */
  loading?: boolean;
  /** In-progress label from the copy deck ("Paying…"); else the label stays. */
  loadingLabel?: string;
  /** Screen-reader busy text when there's no in-progress label (tablet "Updating…"). */
  busyText?: string;
  /** ids of blocked reasons or other descriptions. */
  describedBy?: string | undefined;
  /** Inside a toast: inverse quiet look. */
  inverse?: boolean;
  children: ReactNode;
}

function classesFor({
  variant = 'secondary',
  fullWidth,
  inverse,
  greyed,
}: {
  variant?: ButtonVariant;
  fullWidth?: boolean;
  inverse?: boolean;
  greyed: boolean;
}) {
  return [
    base,
    greyed ? blockedClasses : inverse ? inverseQuiet : variantClasses[variant],
    fullWidth ? 'w-full' : '',
  ].join(' ');
}

function Content({
  icon,
  loading,
  loadingLabel,
  busyText,
  children,
}: Pick<ButtonCommonProps, 'icon' | 'loading' | 'loadingLabel' | 'busyText' | 'children'>) {
  return (
    <>
      <span
        className="inline-flex min-w-0 max-w-full items-start justify-center gap-2"
        data-part="button-content"
      >
        {loading ? (
          <Spinner className="icon-first-line" />
        ) : icon ? (
          <Icon name={icon} className="size-icon-size icon-first-line" />
        ) : null}
        <span className="button-label" data-part="button-label">
          {loading && loadingLabel ? loadingLabel : children}
        </span>
      </span>
      {loading && !loadingLabel && busyText ? <span className="sr-only">{busyText}</span> : null}
    </>
  );
}

export type ButtonProps = ButtonCommonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'disabled' | 'children'>;

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'secondary',
    icon,
    fullWidth,
    blocked,
    pending,
    loading,
    loadingLabel,
    busyText,
    describedBy,
    inverse,
    children,
    onClick,
    type = 'button',
    className = '',
    ...rest
  },
  ref,
) {
  const pendingGrey = useLoadingDelay(!!pending);
  const inert = !!(blocked || loading || pending);
  const greyed = !!blocked || pendingGrey;
  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    if (inert) {
      e.preventDefault();
      return;
    }
    onClick?.(e);
  };
  return (
    <button
      ref={ref}
      type={type}
      aria-disabled={inert || undefined}
      aria-describedby={describedBy || undefined}
      aria-busy={loading || undefined}
      data-variant={variant}
      data-state={loading ? 'loading' : blocked ? 'blocked' : pending ? 'pending' : undefined}
      className={`${classesFor({ variant, fullWidth: !!fullWidth, inverse: !!inverse, greyed })} ${className}`}
      onClick={handleClick}
      {...rest}
    >
      <Content icon={icon} loading={loading} loadingLabel={loadingLabel} busyText={busyText}>
        {children}
      </Content>
    </button>
  );
});

export type ButtonLinkProps = Omit<ButtonCommonProps, 'loading' | 'loadingLabel' | 'busyText'> & {
  variant?: 'secondary' | 'quiet';
  href: string;
} & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children' | 'href'>;

/**
 * "As link" option: an <a href> with the secondary or quiet look, only for navigation. Blocked:
 * no href, role="link", aria-disabled, tabIndex 0 (components.md §1 "A blocked link").
 * Router apps can pass their own onClick (e.g. to navigate without reload) via rest props.
 */
export const ButtonLink = forwardRef<HTMLAnchorElement, ButtonLinkProps>(function ButtonLink(
  {
    variant = 'secondary',
    icon,
    fullWidth,
    blocked,
    pending,
    describedBy,
    inverse,
    href,
    children,
    onClick,
    className = '',
    ...rest
  },
  ref,
) {
  const pendingGrey = useLoadingDelay(!!pending);
  const inert = !!(blocked || pending);
  const greyed = !!blocked || pendingGrey;
  if (inert) {
    return (
      // A blocked link has no href, so activating it does nothing (components.md §1).
      <a
        ref={ref}
        role="link"
        tabIndex={0}
        aria-disabled="true"
        aria-describedby={describedBy || undefined}
        data-variant={variant}
        data-state={blocked ? 'blocked' : 'pending'}
        className={`${classesFor({ variant, fullWidth: !!fullWidth, inverse: !!inverse, greyed })} ${className}`}
        {...rest}
      >
        <Content icon={icon}>{children}</Content>
      </a>
    );
  }
  return (
    <a
      ref={ref}
      href={href}
      aria-describedby={describedBy || undefined}
      data-variant={variant}
      className={`${classesFor({ variant, fullWidth: !!fullWidth, inverse: !!inverse, greyed: false })} ${className}`}
      onClick={onClick}
      {...rest}
    >
      <Content icon={icon}>{children}</Content>
    </a>
  );
});

/**
 * Blocked reason (components.md §1, patterns.md §15): visible text next to the control(s) it
 * explains, linked from each with aria-describedby. Keep the same id when the reason text
 * changes (offline -> refreshing) so the link keeps working.
 */
export function BlockedReason({
  id,
  children,
  className = '',
}: {
  id: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <p id={id} className={`text-body text-text-muted ${className}`} data-part="blocked-reason">
      {children}
    </p>
  );
}
