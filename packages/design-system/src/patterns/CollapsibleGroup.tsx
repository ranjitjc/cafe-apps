/**
 * Collapsible group (patterns.md §16; tablet Later today, T1c). An <h2> holding one quiet
 * button with a leading chevron and the label with count (heading type size), aria-expanded and
 * aria-controls; the summary line and optional cue tag always visible; the list `hidden` when
 * collapsed. Collapsed on first load, then kept by the caller for the session. Toggling never
 * moves focus.
 */
import type { ReactNode, Ref } from 'react';
import { useStableId } from '../hooks/useStableId.ts';
import { Icon } from '../icons.tsx';

export interface CollapsibleGroupProps {
  label: string;
  expanded: boolean;
  onToggle: () => void;
  /**
   * Always-visible summary line ("Next start by {time}"): a <p> after the <h2>, beside it.
   * Build it with `fillTime` so only the time stays on one line.
   */
  summary?: ReactNode;
  /** Ref to the show and hide button (tablet focus rule 5 step 3 for Later today). */
  toggleRef?: Ref<HTMLButtonElement>;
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
  toggleRef,
  children,
}: CollapsibleGroupProps) {
  const id = useStableId('group');
  return (
    <section
      aria-labelledby={`${id}-heading`}
      className="flex flex-col gap-3"
      data-part="collapsible-group"
    >
      {/* One wrapping row (0.6.0): the <h2>, then the summary <p> and the cue tag beside it,
          dropping under it only when the row is full. Row gap --space-2, column gap
          --space-target-gap. The summary is outside the <h2>, so the heading's name stays
          "Later today ({count})". */}
      <div className="flex flex-wrap items-center gap-x-target-gap gap-y-2" data-part="group-head">
        <h2 id={`${id}-heading`} className="text-title font-semibold text-text">
          <button
            ref={toggleRef}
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
        {summary ? (
          <p className="text-body text-text font-numeric" data-part="group-summary">
            {summary}
          </p>
        ) : null}
        {cue}
      </div>
      <div id={`${id}-list`} hidden={!expanded}>
        {children}
      </div>
    </section>
  );
}
