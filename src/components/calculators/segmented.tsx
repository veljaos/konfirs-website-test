'use client';

import * as React from 'react';
import { cn } from '@/lib/cn';

/**
 * A choice between two or three things, on one row.
 *
 * It was a column of radio buttons, which is right for a list of options a
 * reader has to read, and wrong for "bruto or neto": that is one question
 * with two answers, and a reader decides it by looking, not by reading. It
 * is still a radio group underneath, so the keyboard and a screen reader
 * behave as they always did.
 */
export function Segmented<T extends string>({
  name,
  legend,
  value,
  options,
  onChange,
  className,
}: {
  name: string;
  legend: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (next: T) => void;
  className?: string;
}) {
  return (
    <fieldset className={cn('flex flex-col gap-2', className)}>
      <legend className="text-small text-ink mb-2 font-medium">{legend}</legend>
      {/* One row at every width, phones included: it was a column below
          `sm`, and a two-answer question stacked into two full-width bars
          reads as two separate controls rather than as one choice. Two or
          three short labels fit across 390 px with room to spare. */}
      <div className="border-border-control bg-surface-sunken grid auto-cols-fr grid-flow-col gap-1 rounded-[var(--radius)] border p-1">
        {options.map((option) => (
          <label
            key={option.value}
            className={cn(
              'flex min-h-12 cursor-pointer items-center justify-center rounded-[var(--radius-sm)] px-2 text-center text-sm font-medium transition-colors sm:px-3',
              'focus-within:ring-accent/30 focus-within:ring-2',
              value === option.value
                ? 'bg-surface text-ink border-border-control border shadow-[var(--shadow-card)]'
                : 'text-ink-body hover:text-ink',
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => {
                onChange(option.value);
              }}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
