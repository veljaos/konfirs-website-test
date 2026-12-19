'use client';

import * as React from 'react';
import { Check, Copy } from 'lucide-react';
import { cn } from '@/lib/cn';

/**
 * A number with a button that copies it.
 *
 * A PIB or an account number on a screen is a number somebody is about to
 * retype into a bank, and a digit retyped wrong is a payment that does not
 * arrive. The button is small and sits beside the value rather than under
 * it, because the value is what is being read.
 */
export function CopyValue({
  value,
  label,
  copiedLabel,
  className,
}: {
  value: string;
  /** "Kopirajte PIB": the button's accessible name, never shown. */
  label: string;
  copiedLabel: string;
  className?: string;
}) {
  const [copied, setCopied] = React.useState(false);

  const copy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <span className="tabular" data-numeric>
        {value}
      </span>
      <button
        type="button"
        onClick={() => void copy()}
        aria-label={copied ? copiedLabel : label}
        className="border-border-control text-ink-muted hover:border-accent hover:text-ink inline-flex size-8 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border transition-colors"
      >
        {copied ? (
          <Check aria-hidden strokeWidth={2} className="text-accent-text size-4" />
        ) : (
          <Copy aria-hidden strokeWidth={1.5} className="size-4" />
        )}
      </button>
    </span>
  );
}
