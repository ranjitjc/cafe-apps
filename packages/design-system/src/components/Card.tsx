/**
 * Card (components.md §5): default (raised) or flat. A title is a real heading.
 */
import type { ReactNode } from 'react';

export interface CardProps {
  title?: string;
  /** Heading level for the title (h2 or h3). */
  headingLevel?: 2 | 3;
  titleId?: string;
  variant?: 'default' | 'flat';
  footer?: ReactNode;
  children?: ReactNode;
  className?: string;
  as?: 'section' | 'div';
}

export function Card({
  title,
  headingLevel = 2,
  titleId,
  variant = 'default',
  footer,
  children,
  className = '',
  as = 'section',
}: CardProps) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  const Tag = as;
  return (
    <Tag
      aria-labelledby={title && titleId ? titleId : undefined}
      data-variant={variant}
      className={`flex flex-col gap-4 rounded-lg bg-surface p-card-padding ${variant === 'default' ? 'border-base border-border-subtle shadow-raised' : ''} ${className}`}
    >
      {title ? (
        <Heading id={titleId} className="text-title font-semibold text-text">
          {title}
        </Heading>
      ) : null}
      {children}
      {footer ? <div className="flex flex-wrap gap-target-gap">{footer}</div> : null}
    </Tag>
  );
}
