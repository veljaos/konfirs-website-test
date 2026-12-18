'use client';

import * as React from 'react';
import { X } from 'lucide-react';
import { Field } from '@/components/ui/field';
import { groupThousands } from '@/lib/i18n/format';

/**
 * An amount in dinars.
 *
 * Three things a plain number field does not do. It groups while somebody
 * types, so 1250000 reads as 1.250.000 and nobody counts zeros; it carries
 * the currency inside the field, so the figure beside it is not a bare
 * number; and it clears with a × of our own, because the browser's is drawn
 * in the browser's colour and is a quarter of the target a thumb needs.
 *
 * It accepts what people paste: dots, spaces, a comma as the decimal. The
 * value handed back is the text, grouped; the calculators parse it with
 * `parseSerbianNumber`, the one place a typed number becomes a figure.
 */
export function MoneyInput({
  id,
  label,
  hint,
  value,
  onValueChange,
  currency = 'RSD',
  clearLabel,
  required,
  optionalLabel,
}: {
  id: string;
  label: string;
  hint?: string;
  value: string;
  onValueChange: (next: string) => void;
  /** Written inside the field, on the right. */
  currency?: string;
  /** The × button's name, for a screen reader. */
  clearLabel: string;
  required?: boolean;
  /** "neobavezno", beside the label, for a field that may stay empty. */
  optionalLabel?: string;
}) {
  return (
    <Field id={id} label={label} hint={hint} required={required} optionalLabel={optionalLabel}>
      {(props) => (
        <div className="border-border-control bg-surface focus-within:border-accent focus-within:ring-accent/20 flex items-center rounded-[var(--radius)] border transition-colors focus-within:ring-4">
          <input
            {...props}
            value={value}
            inputMode="numeric"
            autoComplete="off"
            // A number field would strip the group marks while typing and
            // put a spinner on a figure nobody steps through one dinar at
            // a time. It is text, grouped as it is typed.
            type="text"
            onChange={(event) => {
              onValueChange(groupThousands(event.target.value));
            }}
            className="tabular text-ink placeholder:text-ink-muted min-h-13 w-full bg-transparent px-4 text-base outline-none"
            data-numeric
          />
          {value ? (
            <button
              type="button"
              aria-label={clearLabel}
              onClick={() => {
                onValueChange('');
                document.getElementById(id)?.focus();
              }}
              className="text-ink-muted hover:text-ink flex size-11 shrink-0 items-center justify-center rounded-full transition-colors"
            >
              <X aria-hidden strokeWidth={1.75} className="size-5" />
            </button>
          ) : null}
          <span
            className="text-ink-muted border-border-control me-1 border-s px-3 text-sm"
            aria-hidden
          >
            {currency}
          </span>
        </div>
      )}
    </Field>
  );
}
