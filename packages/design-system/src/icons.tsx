/**
 * Lucide icons used by the system (README "Icons"), pinned with lucide-react 1.88.0.
 * Inline SVG, 24-unit viewBox, currentColor, stroke width from --icon-stroke-width, sized by the
 * caller with a token class, aria-hidden and not focusable. An icon never replaces a text label.
 *
 * Canonical Lucide names only, never aliases (README "Icons", design system 0.3.2): in lucide 1.88
 * `triangle-alert` was renamed `triangle-exclamation-point` (`TriangleExclamationPoint`); the old
 * name survives only as an alias that a later release may drop.
 */
import {
  AlarmClock,
  ArrowLeftRight,
  Ban,
  BellRing,
  Check,
  ChevronDown,
  ChevronRight,
  CircleCheck,
  CircleX,
  Clock,
  CloudOff,
  Coffee,
  DoorClosed,
  Eye,
  Hourglass,
  Inbox,
  Info,
  Minus,
  Pause,
  Plus,
  Sparkles,
  Timer,
  TriangleExclamationPoint,
  Undo2,
  VolumeX,
  X,
  type LucideIcon,
} from 'lucide-react';

/** Icon names exactly as the design-system README writes them. */
export const icons = {
  inbox: Inbox,
  coffee: Coffee,
  'bell-ring': BellRing,
  'circle-check': CircleCheck,
  'circle-x': CircleX,
  'triangle-exclamation-point': TriangleExclamationPoint,
  clock: Clock,
  hourglass: Hourglass,
  ban: Ban,
  'arrow-left-right': ArrowLeftRight,
  'undo-2': Undo2,
  info: Info,
  'door-closed': DoorClosed,
  'cloud-off': CloudOff,
  pause: Pause,
  'volume-x': VolumeX,
  sparkles: Sparkles,
  'alarm-clock': AlarmClock,
  eye: Eye,
  timer: Timer,
  minus: Minus,
  plus: Plus,
  x: X,
  'chevron-right': ChevronRight,
  'chevron-down': ChevronDown,
  check: Check,
} satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof icons;

export interface IconProps {
  name: IconName;
  /** Token size class; defaults to --icon-size. */
  className?: string;
}

export function Icon({ name, className = 'size-icon-size' }: IconProps) {
  const Component = icons[name];
  return (
    <Component
      aria-hidden="true"
      focusable="false"
      className={`icon-stroke shrink-0 ${className}`}
      data-icon={name}
    />
  );
}
