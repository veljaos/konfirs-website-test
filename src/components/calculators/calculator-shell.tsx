'use client';

import * as React from 'react';
import { Printer, Link2, Check } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/cn';

/**
 * The frame around every calculator: the inputs on one side, the result on
 * the other, the year the parameters belong to above them, and under them
 * what the result takes for granted.
 *
 * A result is never presented as a ruling. The disclaimer and the link to the
 * questionnaire are part of the frame, not something each calculator
 * remembers to add.
 */
export function CalculatorShell({
  year,
  confirmed,
  inputs,
  result,
  assumptions,
  shareHref,
  onReset,
  children,
}: {
  year: number;
  confirmed: boolean;
  inputs: React.ReactNode;
  result: React.ReactNode;
  assumptions?: string[];
  /** Reads the current address when the copy button is pressed. */
  shareHref?: () => string;
  onReset?: () => void;
  children?: React.ReactNode;
}) {
  const t = useTranslations('calculators');
  const [copied, setCopied] = React.useState(false);

  const copy = async () => {
    if (!shareHref) return;
    const href = shareHref();
    if (!href) return;
    try {
      await navigator.clipboard.writeText(href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <p className="text-sm text-muted">
        {t('parametersValidFor', { year })}
        {!confirmed ? (
          <span className="ms-2 rounded-full border border-warning bg-warning-soft px-2 py-0.5 text-xs">
            Parametri još nisu potvrđeni
          </span>
        ) : null}
      </p>

      <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-12">
        <form
          className="flex flex-col gap-5"
          onSubmit={(event) => event.preventDefault()}
          noValidate
        >
          {inputs}
          <div className="flex flex-wrap items-center gap-2 no-print">
            {onReset ? (
              <Button type="button" variant="ghost" size="sm" onClick={onReset}>
                {t('reset')}
              </Button>
            ) : null}
            <Button type="button" variant="ghost" size="sm" onClick={() => window.print()}>
              <Printer aria-hidden />
              {t('print')}
            </Button>
            {shareHref ? (
              <Button type="button" variant="ghost" size="sm" onClick={copy}>
                {copied ? <Check aria-hidden /> : <Link2 aria-hidden />}
                {t('shareLink')}
              </Button>
            ) : null}
          </div>
        </form>

        <div className="flex flex-col gap-4">
          <div
            className="rounded-[var(--radius-lg)] border border-border bg-bg-raised p-5"
            aria-live="polite"
          >
            {result}
          </div>
          {children}
        </div>
      </div>

      {assumptions?.length ? (
        <section className="measure">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-muted">
            {t('assumptions')}
          </h3>
          <ul className="mt-2 flex flex-col gap-1 text-sm text-muted">
            {assumptions.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      ) : null}

      <Alert tone="info" className="measure no-print">
        <p>{t('disclaimer')}</p>
      </Alert>
    </div>
  );
}

/** One line of a result: a label, a figure, and optionally a note. */
export function ResultLine({
  label,
  value,
  note,
  strong,
}: {
  label: string;
  value: string;
  note?: string;
  strong?: boolean;
}) {
  return (
    <div
      className={cn(
        'flex items-baseline justify-between gap-4 border-b border-border py-2 last:border-0',
        strong && 'border-b-0 pt-4',
      )}
    >
      <span className={cn('text-sm', strong ? 'font-medium text-fg' : 'text-muted')}>
        {label}
        {note ? <span className="block text-xs text-muted-fg">{note}</span> : null}
      </span>
      <span className={cn('tabular', strong ? 'font-heading text-2xl' : 'text-base')} data-numeric>
        {value}
      </span>
    </div>
  );
}
