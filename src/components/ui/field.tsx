import * as React from 'react';
import { cn } from '@/lib/cn';

/**
 * One field: its label, its hint, its error. The error is tied to the control
 * through aria-describedby, which is what makes a form usable without sight,
 * and it carries a word, not only a colour.
 */
export interface FieldProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  /** Something to look at again. It stops nothing, so it is not an error. */
  warning?: string;
  required?: boolean;
  optionalLabel?: string;
  /** A link opposite the label, such as "forgotten your password?". */
  action?: React.ReactNode;
  children: (props: {
    id: string;
    'aria-describedby': string | undefined;
    'aria-invalid': boolean | undefined;
    required: boolean | undefined;
  }) => React.ReactNode;
  className?: string;
}

export function Field({
  id,
  label,
  hint,
  error,
  warning,
  required,
  optionalLabel,
  action,
  children,
  className,
}: FieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const warningId = warning ? `${id}-warning` : undefined;
  const describedBy = [hintId, errorId, warningId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-small text-ink font-medium">
          {label}
          {!required && optionalLabel ? (
            <span className="text-ink-muted ms-2 font-normal">{optionalLabel}</span>
          ) : null}
        </label>
        {action ? <span className="text-small">{action}</span> : null}
      </div>
      {hint ? (
        <p id={hintId} className="text-small text-ink-muted m-0">
          {hint}
        </p>
      ) : null}
      {children({
        id,
        'aria-describedby': describedBy,
        'aria-invalid': error ? true : undefined,
        required: required || undefined,
      })}
      {error ? (
        <p id={errorId} className="text-small text-danger m-0 font-medium" role="alert">
          {error}
        </p>
      ) : null}
      {warning ? (
        <p id={warningId} className="text-small text-warning m-0 font-medium" role="status">
          {warning}
        </p>
      ) : null}
    </div>
  );
}
