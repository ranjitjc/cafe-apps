/**
 * Empty state (patterns.md §3): centered block, --space-7 from the top, a short title, one line
 * of explanation and at most one action. Not for "can't load" (error state) and not for an
 * empty tablet status group (heading only, T1-9).
 */
import type { ReactNode } from 'react';

export interface EmptyStateProps {
  title: string;
  body?: string;
  action?: ReactNode;
  /** Heading level of the title (defaults to a paragraph styled as a title). */
  headingLevel?: 2 | 3;
}

export function EmptyState({ title, body, action, headingLevel }: EmptyStateProps) {
  const Title = headingLevel === 2 ? 'h2' : headingLevel === 3 ? 'h3' : 'p';
  return (
    <div className="flex flex-col items-center gap-3 pt-7 text-center" data-part="empty-state">
      <Title className="text-title font-semibold text-text">{title}</Title>
      {body ? <p className="text-body text-text-muted">{body}</p> : null}
      {action ? <div className="pt-2">{action}</div> : null}
    </div>
  );
}
