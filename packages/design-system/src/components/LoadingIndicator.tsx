/**
 * Loading indicator (components.md §14). Spinner: ring of --spinner-size, --border-width-control
 * thick, currentColor with a lighter quarter, --spinner-duration per turn. Reduced motion: a
 * static ring (animate-spinner stops). Always paired with words.
 */
import { useLoadingDelay } from '../hooks/useLoadingDelay.ts';

export function Spinner({ className = '' }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      data-part="spinner"
      className={`inline-block size-spinner-size shrink-0 rounded-pill border-control border-current border-t-transparent animate-spinner ${className}`}
    />
  );
}

export interface LoadingBlockProps {
  /** UX words, e.g. "Loading orders…" (copy deck). */
  label: string;
  /** Show only after --loading-show-delay (patterns.md §4). Default true. */
  delayed?: boolean;
}

/** Block variant: centered spinner with visible text, for first loads and Checking payment. */
export function LoadingBlock({ label, delayed = true }: LoadingBlockProps) {
  const shown = useLoadingDelay(true);
  const visible = !delayed || shown;
  return (
    <div
      role="status"
      className="flex flex-col items-center gap-3 pt-7 text-center text-body text-text-muted"
      data-part="loading-block"
    >
      {visible ? (
        <>
          <Spinner className="text-action-primary" />
          <span>{label}</span>
        </>
      ) : (
        <span className="sr-only">{label}</span>
      )}
    </div>
  );
}
