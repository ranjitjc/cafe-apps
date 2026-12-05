/**
 * Collapsible group (patterns.md §16; tablet Later today, T1c). An <h2> holding one quiet
 * button with a leading chevron and the label with count (heading type size), aria-expanded and
 * aria-controls; the summary line and optional cue tag always visible; the list `hidden` when
 * collapsed. Collapsed on first load, then kept by the caller for the session. Toggling never
 * moves focus.
 */
import type { ReactNode } from 'react';
import { useStableId } from '../hooks/useStableId.ts';
import { Icon } from '../icons.tsx';

export interface CollapsibleGroupProps {
  label: string;
  expanded: boolean;
  onToggle: () => void;
  /** Always-visible summary line ("Next start by {time}"). */
  summary?: ReactNode;
  /** "Check this order" cue tag when an order inside has a change waiting for "Got it". */
  cue?: ReactNode;
  children: ReactNode;
}

export function CollapsibleGroup({
  label,
  expanded,
  onToggle,
  summary,
  cue,
  children,
}: CollapsibleGroupProps) {
  const id = useStableId('group');
  return (
    <section
      aria-labelledby={`${id}-heading`}
      className="flex flex-col gap-3"
      data-part="collapsible-group"
    >
      <h2 id={`${id}-heading`} className="text-title font-semibold text-text">
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={`${id}-list`}
          onClick={onToggle}
          className="inline-flex min-h-control-height min-w-target-min items-center gap-2 rounded-md px-4 text-title font-semibold text-action-primary hover:bg-action-primary-subtle focus-ring transition-colors-fast"
        >
          <Icon name={expanded ? 'chevron-down' : 'chevron-right'} />
          <span>{label}</span>
        </button>
      </h2>
      {summary || cue ? (
        <div className="flex flex-wrap items-center gap-3 text-body text-text">
          {summary ? <span className="font-numeric">{summary}</span> : null}
          {cue}
        </div>
      ) : null}
      <div id={`${id}-list`} hidden={!expanded}>
        {children}
      </div>
    </section>
  );
}
