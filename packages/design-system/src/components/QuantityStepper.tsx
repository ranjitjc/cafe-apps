/**
 * Quantity stepper (components.md §4): two buttons (aria names "Decrease quantity" and
 * "Increase quantity") and an <output>, grouped and labelled "Quantity". At a limit the button
 * stays focusable (aria-disabled) with its blocked reason. Announces "Quantity {quantity}".
 */
import { fill, phoneCopy } from '@levelbrew/orders';
import { useStableId } from '../hooks/useStableId.ts';
import { Icon } from '../icons.tsx';
import { useAnnounce } from './LiveRegion.tsx';

export interface QuantityStepperProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  /** Edit mode (P2-6) uses the longer minimum reason. */
  mode?: 'add' | 'edit';
  /** Whole stepper can't be used (with the screen's reason id). */
  blocked?: boolean;
  blockedReasonId?: string;
}

const btn =
  'flex size-target-min shrink-0 items-center justify-center rounded-md border-control border-border-control focus-ring transition-colors-fast';

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 10,
  mode = 'add',
  blocked,
  blockedReasonId,
}: QuantityStepperProps) {
  const id = useStableId('qty');
  const announce = useAnnounce();
  const atMin = value <= min;
  const atMax = value >= max;
  const decBlocked = !!blocked || atMin;
  const incBlocked = !!blocked || atMax;
  const minReason =
    mode === 'edit' ? phoneCopy['blocked.qty_min_edit'] : phoneCopy['blocked.qty_min'];
  const change = (next: number) => {
    onChange(next);
    announce(fill(phoneCopy['item.quantity_announce'], { quantity: next }));
  };
  const look = (b: boolean) =>
    b
      ? 'bg-surface-disabled text-text-disabled cursor-not-allowed'
      : 'bg-surface text-action-primary hover:bg-action-primary-subtle active:bg-action-primary-subtle';
  return (
    <div className="flex flex-col gap-2">
      <span id={`${id}-label`} className="text-label font-semibold text-text">
        {phoneCopy['item.quantity_label']}
      </span>
      <div
        role="group"
        aria-labelledby={`${id}-label`}
        className="flex items-center gap-target-gap"
      >
        <button
          type="button"
          aria-label={phoneCopy['item.decrease']}
          aria-disabled={decBlocked || undefined}
          aria-describedby={blocked ? blockedReasonId : atMin ? `${id}-min` : undefined}
          className={`${btn} ${look(decBlocked)}`}
          onClick={() => !decBlocked && change(value - 1)}
        >
          <Icon name="minus" />
        </button>
        <output
          aria-labelledby={`${id}-label`}
          className="min-w-target-min text-center text-title font-numeric text-text"
        >
          {value}
        </output>
        <button
          type="button"
          aria-label={phoneCopy['item.increase']}
          aria-disabled={incBlocked || undefined}
          aria-describedby={blocked ? blockedReasonId : atMax ? `${id}-max` : undefined}
          className={`${btn} ${look(incBlocked)}`}
          onClick={() => !incBlocked && change(value + 1)}
        >
          <Icon name="plus" />
        </button>
      </div>
      {!blocked && atMin ? (
        <p id={`${id}-min`} className="text-body text-text-muted">
          {minReason}
        </p>
      ) : null}
      {!blocked && atMax ? (
        <p id={`${id}-max`} className="text-body text-text-muted">
          {phoneCopy['blocked.qty_max']}
        </p>
      ) : null}
    </div>
  );
}
