/**
 * Option chooser (components.md §3): single choice (radio group), multiple choice (checkbox
 * group), dropdown (native select). Native inputs, visually styled; the label wraps the row so a
 * tap anywhere selects. "Can't be chosen": input disabled AND the reason in its name or
 * description ("{option}, unavailable"; "Costs more than your original item").
 */
import { phoneCopy, fill } from '@levelbrew/orders';
import type { ReactNode, Ref, SelectHTMLAttributes } from 'react';
import { useStableId } from '../hooks/useStableId.ts';
import { Icon } from '../icons.tsx';
import { ItemStateTag } from './Tags.tsx';

export interface ChoiceOption {
  value: string;
  label: string;
  /** Secondary text, e.g. a price difference "+$0.40". */
  secondary?: string;
  /** Unavailable option (P2-2): shown with the `unavailable` tag, can't be chosen. */
  unavailable?: boolean;
  /** Other reason it can't be chosen, shown as secondary text ("Costs more than your original item"). */
  blockedReason?: string;
  /**
   * Id of a reason shown elsewhere (P4-7: the Closed banner is the reason for "Later today"),
   * linked with aria-describedby; the option can't be chosen.
   */
  describedById?: string;
}

interface GroupProps {
  /** Group label. Use `legendContent` to put a heading inside the legend (P4). */
  legend: string;
  legendContent?: ReactNode;
  name: string;
  options: ChoiceOption[];
  hint?: string;
  /** Group error (copy deck), under the legend. */
  error?: string | null;
  /** Inline message next to the group, e.g. an info Banner (P2-3). */
  message?: ReactNode;
  /** Ref to the first enabled input, to move focus there on submit with errors. */
  firstInputRef?: Ref<HTMLInputElement>;
  className?: string;
}

const rowBase =
  'group relative scroll-margin-ring flex min-h-control-height w-full max-w-full min-w-0 flex-wrap items-center gap-x-3 rounded-md border-control px-4 focus-ring-within transition-colors-fast';

function rowClasses(disabled: boolean) {
  return disabled
    ? `${rowBase} bg-surface-disabled border-border-control text-text`
    : `${rowBase} bg-surface border-border-control text-text has-checked:border-selected-border has-checked:bg-selected-bg cursor-pointer`;
}

function GroupFrame({
  legend,
  legendContent,
  hint,
  error,
  message,
  children,
  className = '',
  errorId,
  hintId,
}: Omit<GroupProps, 'name' | 'options' | 'firstInputRef'> & {
  children: ReactNode;
  errorId: string;
  hintId: string;
}) {
  return (
    <fieldset
      className={`flex min-w-0 flex-col gap-target-gap ${className}`}
      aria-describedby={
        [hint ? hintId : '', error ? errorId : ''].filter(Boolean).join(' ') || undefined
      }
    >
      <legend className="mb-3 text-label font-semibold text-text">{legendContent ?? legend}</legend>
      {hint ? (
        <p id={hintId} className="text-caption text-text-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="flex items-start gap-2 text-caption text-error-text">
          <Icon name="circle-x" className="size-icon-size text-error-strong" />
          <span>{error}</span>
        </p>
      ) : null}
      {message}
      {children}
    </fieldset>
  );
}

function OptionRow({
  type,
  name,
  option,
  checked,
  onChange,
  inputRef,
  groupId,
}: {
  type: 'radio' | 'checkbox';
  name: string;
  option: ChoiceOption;
  checked: boolean;
  onChange: (checked: boolean) => void;
  inputRef?: Ref<HTMLInputElement> | undefined;
  groupId: string;
}) {
  const disabled = !!(option.unavailable || option.blockedReason || option.describedById);
  const inputId = `${groupId}-${option.value}`;
  const secondaryId = `${inputId}-secondary`;
  const reasonId = `${inputId}-reason`;
  const describedBy =
    [
      option.secondary ? secondaryId : '',
      option.blockedReason ? reasonId : '',
      option.describedById ?? '',
    ]
      .filter(Boolean)
      .join(' ') || undefined;
  const indicator =
    type === 'radio' ? (
      <span
        aria-hidden="true"
        className="flex size-icon-size shrink-0 items-center justify-center rounded-pill border-control border-border-control group-has-checked:border-selected-border"
      >
        <span
          data-part="radio-dot"
          className="hidden size-radio-dot rounded-pill bg-selected-border group-has-checked:block"
        />
      </span>
    ) : (
      <span
        aria-hidden="true"
        className="flex size-icon-size shrink-0 items-center justify-center rounded-sm border-control border-border-control group-has-checked:border-selected-border group-has-checked:bg-selected-border"
      >
        <Icon
          name="check"
          className="hidden size-icon-size text-text-on-fill group-has-checked:block"
        />
      </span>
    );
  return (
    <label
      htmlFor={inputId}
      className={rowClasses(disabled)}
      data-part="option-row"
      data-state={disabled ? 'cant-be-chosen' : checked ? 'selected' : undefined}
    >
      <input
        ref={inputRef}
        id={inputId}
        type={type}
        name={name}
        value={option.value}
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        // The browser scrolls to the hidden 1x1 px input, at the row's vertical middle; scroll the
        // whole row instead so its top edge and ring clear the sticky parts (components.md §3,
        // "Focus scrolls the whole row into view", 0.6.8). The input also sits at the row's top.
        onFocus={(e) => {
          // Keyboard and script focus only: a tap already has the row where the finger is.
          if (e.currentTarget.matches(':focus-visible'))
            e.currentTarget
              .closest('[data-part="option-row"]')
              ?.scrollIntoView({ block: 'nearest' });
        }}
        aria-label={
          option.unavailable
            ? fill(phoneCopy['item.option_unavailable_name'], { option: option.label })
            : undefined
        }
        aria-labelledby={option.unavailable ? undefined : `${inputId}-label`}
        aria-describedby={describedBy}
        // start-4: clear of the rounded corner (radius-md is 12px since 0.8.0), so a scripted
        // click on the hidden input lands on the row and not on the page behind its corner.
        className="sr-only top-0 start-4"
      />
      {indicator}
      <span className="flex option-text flex-wrap items-center gap-2 py-2">
        <span id={`${inputId}-label`} className="min-w-0 text-body wrap-anywhere">
          {option.label}
        </span>
        {option.unavailable ? (
          // The tag's longest word plus its padding can be wider than the row's text area at 320 px /
          // 200% text (QA 2026-12-14 issue 8), and `badge-text` (break-word) keeps that word whole in
          // the row's minimum width. So here the word may break as a last resort (components.md §3:
          // a word longer than the row), and the tag may shrink to the row instead of widening it.
          <span data-part="option-tag" className="option-tag">
            <ItemStateTag state="unavailable" />
          </span>
        ) : null}
        {option.blockedReason ? (
          <span id={reasonId} className="w-full text-caption text-text-muted">
            {option.blockedReason}
          </span>
        ) : null}
      </span>
      {option.secondary ? (
        <span
          id={secondaryId}
          className={`flex-none ms-auto py-2 text-body font-numeric ${disabled ? 'text-text-disabled' : 'text-text-muted'}`}
        >
          {option.secondary}
        </span>
      ) : null}
    </label>
  );
}

export interface RadioGroupProps extends GroupProps {
  value: string | null;
  onChange: (value: string) => void;
}

/** Single choice: one of a few options, all shown. Arrow keys move within the group (native). */
export function RadioGroup({
  name,
  options,
  value,
  onChange,
  firstInputRef,
  ...frame
}: RadioGroupProps) {
  const groupId = useStableId(name);
  const firstEnabled = options.findIndex(
    (o) => !(o.unavailable || o.blockedReason || o.describedById),
  );
  return (
    <GroupFrame {...frame} errorId={`${groupId}-error`} hintId={`${groupId}-hint`}>
      {options.map((o, i) => (
        <OptionRow
          key={o.value}
          type="radio"
          name={name}
          option={o}
          groupId={groupId}
          checked={value === o.value}
          onChange={(c) => c && onChange(o.value)}
          inputRef={i === firstEnabled ? firstInputRef : undefined}
        />
      ))}
    </GroupFrame>
  );
}

export interface CheckboxGroupProps extends GroupProps {
  values: string[];
  onChange: (values: string[]) => void;
}

/** Multiple choice: any number of options. Space toggles (native). */
export function CheckboxGroup({
  name,
  options,
  values,
  onChange,
  firstInputRef,
  ...frame
}: CheckboxGroupProps) {
  const groupId = useStableId(name);
  const firstEnabled = options.findIndex(
    (o) => !(o.unavailable || o.blockedReason || o.describedById),
  );
  return (
    <GroupFrame {...frame} errorId={`${groupId}-error`} hintId={`${groupId}-hint`}>
      {options.map((o, i) => (
        <OptionRow
          key={o.value}
          type="checkbox"
          name={name}
          option={o}
          groupId={groupId}
          checked={values.includes(o.value)}
          onChange={(c) => onChange(c ? [...values, o.value] : values.filter((v) => v !== o.value))}
          inputRef={i === firstEnabled ? firstInputRef : undefined}
        />
      ))}
    </GroupFrame>
  );
}

export interface SelectFieldProps extends Omit<
  SelectHTMLAttributes<HTMLSelectElement>,
  'id' | 'children'
> {
  label: string;
  options: { value: string; label: string }[];
  /** Optional first, empty choice text (only where UX gives one). */
  placeholder?: string;
  error?: string | null;
  id?: string;
  selectRef?: Ref<HTMLSelectElement>;
}

/** Dropdown: native <select> so the phone's own picker is used (scheduled pickup time). */
export function SelectField({
  label,
  options,
  placeholder,
  error,
  id,
  selectRef,
  className = '',
  ...rest
}: SelectFieldProps) {
  const auto = useStableId('select');
  const selectId = id ?? auto;
  const errorId = `${selectId}-error`;
  return (
    <div className={`flex flex-col ${className}`}>
      <label htmlFor={selectId} className="text-label font-semibold text-text">
        {label}
      </label>
      <div className="relative mt-3">
        <select
          ref={selectRef}
          id={selectId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={`min-h-control-height w-full appearance-none rounded-md border-control bg-surface ps-4 pe-7 text-body text-text font-numeric focus-ring ${error ? 'border-error-strong' : 'border-border-control'}`}
          {...rest}
        >
          {placeholder !== undefined ? <option value="">{placeholder}</option> : null}
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <span className="pointer-events-none absolute inset-y-0 end-4 flex items-center text-text-muted">
          <Icon name="chevron-down" />
        </span>
      </div>
      {error ? (
        <p id={errorId} className="mt-2 flex items-start gap-2 text-caption text-error-text">
          <Icon name="circle-x" className="size-icon-size text-error-strong" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}
