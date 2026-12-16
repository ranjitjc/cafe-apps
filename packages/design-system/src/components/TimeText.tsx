/**
 * Times on one line (components.md §8, 0.5.0). Every `{time}` is one unit whose "AM"/"PM" never
 * wraps away from it: the formatter's U+202F does that, and as a second guard the time VALUE
 * (only the value) may be `white-space: nowrap`. The line around it always wraps between words
 * (WCAG 1.4.4, 1.4.10). Never use this inside badges, tags or flags (they contain no time, and
 * their own rule is "wrap inside the box").
 */
import { fill, type CopyValues } from '@levelbrew/orders';
import { Fragment, type ReactNode } from 'react';

/** One formatted time ("12:45 PM"), kept on one line. Text content is the time, unchanged. */
export function TimeText({ children }: { children: string }) {
  return (
    <span className="whitespace-nowrap" data-part="time">
      {children}
    </span>
  );
}

/**
 * `fill(template, values)` with the `{time}` value (or `timeKey`'s) wrapped in `TimeText`, so
 * the sentence still wraps and only the time stays whole: "Start by <time>12:45 PM</time>".
 * Text content equals `fill(template, values)`. Punctuation after the time stays outside the
 * span; there is no break opportunity before it anyway.
 */
export function fillTime(template: string, values: CopyValues, timeKey = 'time'): ReactNode {
  const placeholder = `{${timeKey}}`;
  if (!template.includes(placeholder)) return fill(template, values);
  const time = values[timeKey];
  if (time === undefined) throw new Error(`Missing value for ${placeholder} in "${template}"`);
  const parts = template.split(placeholder);
  return (
    <>
      {parts.map((part, i) => (
        <Fragment key={i}>
          {part ? fill(part, values) : null}
          {i < parts.length - 1 ? <TimeText>{String(time)}</TimeText> : null}
        </Fragment>
      ))}
    </>
  );
}
