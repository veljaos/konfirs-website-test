import * as React from 'react';
import { cn } from '@/lib/cn';

/**
 * Pill-shaped choices, in place of a dropdown, in every public form: a
 * choice takes one tap and every option is visible at once.
 *
 * Built on a real radio or checkbox inside a label, so the keyboard, the
 * arrow keys and a screen reader all behave without a line of JavaScript.
 * Group them in a fieldset whose legend asks the question. More than about
 * six options is a searchable list, not a row of chips.
 */

export function ChoiceGroup({
  legend,
  hint,
  children,
  className,
  invalid,
  error,
  hideLegend = false,
}: {
  legend: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
  invalid?: boolean;
  error?: string;
  /** The heading above already asks the question; keep it for screen readers. */
  hideLegend?: boolean;
}) {
  return (
    <fieldset className={cn('min-w-0 border-0 p-0', className)}>
      <legend className={cn('text-small text-ink mb-2 font-medium', hideLegend && 'sr-only')}>
        {legend}
      </legend>
      {hint ? <p className="text-small text-ink-muted mt-0 mb-2">{hint}</p> : null}
      <div className="flex flex-wrap gap-2">{children}</div>
      {invalid && error ? (
        <p role="alert" className="text-small text-danger mt-2">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}

export function ChoiceChip({
  name,
  value,
  label,
  description,
  type = 'radio',
  defaultChecked,
  checked,
  onChange,
  required,
  className,
}: {
  name: string;
  value: string;
  label: string;
  /** A second line inside the chip, for choices that need one. */
  description?: string;
  type?: 'radio' | 'checkbox';
  defaultChecked?: boolean;
  checked?: boolean;
  onChange?: React.ChangeEventHandler<HTMLInputElement>;
  required?: boolean;
  className?: string;
}) {
  return (
    <label
      className={cn(
        'group lift relative flex cursor-pointer items-start gap-2',
        'rounded-pill border px-4 py-2.5 text-start',
        'border-border-control bg-surface text-ink',
        'has-[:checked]:border-accent has-[:checked]:bg-accent-soft has-[:checked]:border-2',
        'has-[:checked]:px-[15px] has-[:checked]:py-[9px] has-[:checked]:font-medium',
        'has-[:focus-visible]:outline-focus has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2',
        description && 'rounded-xl items-start',
        className,
      )}
    >
      <input
        type={type}
        name={name}
        value={value}
        defaultChecked={defaultChecked}
        checked={checked}
        onChange={onChange}
        required={required}
        className={cn(
          'accent-accent mt-0.5 size-4 shrink-0 outline-none',
          type === 'radio' ? 'rounded-full' : 'rounded-[3px]',
        )}
      />
      <span className="min-w-0">
        <span className="text-small block leading-snug">{label}</span>
        {description ? (
          <span className="text-caption text-ink-muted mt-0.5 block leading-snug font-normal">
            {description}
          </span>
        ) : null}
      </span>
    </label>
  );
}
