import { useId } from 'react';

/** A DOM-safe id (React's useId contains colons, which are awkward in CSS selectors). */
export function useStableId(prefix = 'ds'): string {
  return `${prefix}-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
}
