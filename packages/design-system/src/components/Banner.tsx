/**
 * Banner (components.md §9). Tones: info, closed, success, warning, sound_off, error, offline,
 * paused. Leading accent edge, icon and text (never color alone). Optional title, extra lines,
 * actions and a "Close" dismiss button (accessible name "Close message").
 */
import { phoneCopy } from '@levelbrew/orders';
import { forwardRef, type ReactNode } from 'react';
import { Icon, type IconName } from '../icons.tsx';
import { Button } from './Button.tsx';
import { Spinner } from './LoadingIndicator.tsx';

export type BannerTone =
  'info' | 'closed' | 'success' | 'warning' | 'sound_off' | 'error' | 'offline' | 'paused';

const toneClasses: Record<BannerTone, { box: string; icon: string; name: IconName }> = {
  info: { box: 'bg-info-subtle border-s-info-strong', icon: 'text-info-strong', name: 'info' },
  closed: {
    box: 'bg-info-subtle border-s-info-strong',
    icon: 'text-info-strong',
    name: 'door-closed',
  },
  success: {
    box: 'bg-success-subtle border-s-success-strong',
    icon: 'text-success-strong',
    name: 'circle-check',
  },
  warning: {
    box: 'bg-warning-subtle border-s-warning-strong',
    icon: 'text-warning-strong',
    name: 'triangle-exclamation-point',
  },
  sound_off: {
    box: 'bg-warning-subtle border-s-warning-strong',
    icon: 'text-warning-strong',
    name: 'volume-x',
  },
  error: {
    box: 'bg-error-subtle border-s-error-strong',
    icon: 'text-error-strong',
    name: 'circle-x',
  },
  offline: {
    box: 'bg-neutral-subtle border-s-neutral-strong',
    icon: 'text-neutral-strong',
    name: 'cloud-off',
  },
  paused: {
    box: 'bg-warning-subtle border-s-warning-strong',
    icon: 'text-warning-strong',
    name: 'pause',
  },
};

export interface BannerProps {
  tone: BannerTone;
  title?: string;
  /** The message: one or more lines. */
  children: ReactNode;
  /** Extra lines, e.g. the tablet's paused line inside the offline banner. */
  lines?: ReactNode[];
  /** Secondary buttons, e.g. "Try again", "Turn on sounds", notice actions. */
  actions?: ReactNode;
  /** Only where UX gives "Close": shows a quiet "Close" button named "Close message". */
  onDismiss?: () => void;
  /**
   * How the banner is announced (components.md §9 "How a banner is announced", 0.6.2): exactly
   * one mode, chosen when the banner appears, never switched on the same element.
   *  - `focus`: the app moves focus to it (insert, then focus in the next frame). `tabindex="-1"`
   *    and a focus ring; no `role`, no `aria-live`, no accessible name. Focus reads its text.
   *  - `alert`: `role="alert"`, never focused. An error or refusal after the person's own
   *    action just now that doesn't take focus (tablet inline order messages, dialog errors,
   *    menu failure).
   *  - `status`: `role="status"`, never focused. Info, closed, success, offline, paused, sound
   *    off, can't-load.
   *  - `off` (silent): no role. Per-item notices, or the app's live region says it instead.
   * Default: `alert` for the error and warning tones, `status` for the rest.
   */
  announce?: BannerAnnounce;
  /** Inline loading indicator (offline banner while "Reconnecting…"). */
  loading?: boolean;
  /** Offline banner placed on --color-bg-page: decorative subtle edges on the other sides. */
  onPage?: boolean;
  id?: string;
  className?: string;
}

export type BannerAnnounce = 'focus' | 'alert' | 'status' | 'off';

const defaultAnnounce = (tone: BannerTone): BannerAnnounce =>
  tone === 'error' || tone === 'warning' ? 'alert' : 'status';

/** The one mode a banner is announced in (focused and live are mutually exclusive). */
export function bannerAnnounceMode(
  tone: BannerTone,
  props: Pick<BannerProps, 'announce'>,
): BannerAnnounce {
  return props.announce ?? defaultAnnounce(tone);
}

export const Banner = forwardRef<HTMLDivElement, BannerProps>(function Banner(
  {
    tone,
    title,
    children,
    lines = [],
    actions,
    onDismiss,
    announce,
    loading,
    onPage,
    id,
    className = '',
  },
  ref,
) {
  const t = toneClasses[tone];
  const mode = bannerAnnounceMode(tone, { announce });
  const role = mode === 'alert' || mode === 'status' ? mode : undefined;
  const focused = mode === 'focus';
  return (
    <div
      ref={ref}
      id={id}
      role={role}
      tabIndex={focused ? -1 : undefined}
      data-part="banner"
      data-tone={tone}
      data-announce={mode}
      className={[
        'flex flex-wrap items-start gap-3 rounded-md border-s-accent p-4 text-body text-text enter-base',
        t.box,
        onPage && tone === 'offline'
          ? 'border-y-base border-e-base border-y-border-subtle border-e-border-subtle'
          : '',
        focused ? 'focus-ring-programmatic' : '',
        className,
      ].join(' ')}
    >
      {/* The message group takes the whole row when "Close" doesn't fit beside it, so the button
          wraps under the message at the inline start (components.md §9, text at 200%). */}
      <div className="row-leading flex items-start gap-3">
        <Icon name={t.name} className={`size-icon-size icon-body-first-line ${t.icon}`} />
        <div className="flex min-w-0 flex-1 flex-col gap-2 wrap-anywhere">
          {title ? <p className="text-label font-bold">{title}</p> : null}
          <div className="flex flex-col gap-1">{children}</div>
          {lines.map((line, i) => (
            <div key={i}>{line}</div>
          ))}
          {loading ? <Spinner className="text-neutral-strong" /> : null}
          {actions ? (
            <div
              className="banner-actions flex flex-wrap gap-target-gap"
              data-part="banner-actions"
            >
              {actions}
            </div>
          ) : null}
        </div>
      </div>
      {onDismiss ? (
        <Button
          variant="quiet"
          icon="x"
          aria-label={phoneCopy['common.close_message.a11y']}
          onClick={onDismiss}
        >
          {phoneCopy['common.close_message']}
        </Button>
      ) : null}
    </div>
  );
});
