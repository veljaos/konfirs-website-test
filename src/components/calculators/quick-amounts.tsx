'use client';

import { cn } from '@/lib/cn';
import { formatMoneyWhole } from '@/lib/i18n/format';

/**
 * The two or three amounts most people type.
 *
 * A calculator whose first screen is an empty field asks a visitor to think
 * of a number before it shows them anything. These are the numbers an editor
 * knows people enter, as buttons, so the first result costs one tap. They
 * are not defaults: the field keeps whatever was typed, and a chip only
 * fills it.
 */
export function QuickAmounts({
  amounts,
  current,
  onPick,
  label,
}: {
  amounts: number[];
  /** The field's text, so the chip that matches it can say it is the one. */
  current: string;
  onPick: (amount: number) => void;
  /** "Brzi izbor", for a screen reader. */
  label: string;
}) {
  if (!amounts.length) return null;
  const typed = current.replace(/\D+/g, '');

  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label={label}>
      {amounts.map((amount) => {
        const chosen = typed === String(amount);
        return (
          <button
            key={amount}
            type="button"
            aria-pressed={chosen}
            onClick={() => {
              onPick(amount);
            }}
            className={cn(
              'tabular min-h-11 rounded-full border px-4 text-sm font-medium transition-colors',
              chosen
                ? 'border-accent bg-accent-soft text-accent-text'
                : 'border-border-control text-ink-body hover:text-ink hover:border-accent',
            )}
            data-numeric
          >
            {formatMoneyWhole(amount)}
          </button>
        );
      })}
    </div>
  );
}
