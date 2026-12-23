'use client';

import * as React from 'react';
import { Printer, Link2, Check } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { currentYear } from '@/lib/calculators/parameters';
import { cn } from '@/lib/cn';
import { Figure } from './figure';
import { SendResultForm } from './send-result-form';
import type { SiteKey } from '@/lib/site';

/** One row of a result: the label a reader sees and the figure beside it. */
export interface ResultRow {
  label: string;
  value: string;
  /**
   * The figure the text was written from. The headline counts up to it; the
   * e-mail and the print still carry `value`, so the two can never say
   * different things.
   */
  numeric?: number;
  note?: string;
  /** The figure the whole calculator exists to produce. */
  strong?: boolean;
  /** A sub-heading inside the result, for a calculator that compares two things. */
  group?: string;
}

/**
 * What the "send me this result" form needs besides the rows. Plain data, not
 * a render function: the page that knows these values runs on the server, and
 * a function cannot cross that boundary.
 */
export interface SendResultTarget {
  calculator: string;
  calculatorName: string;
  site: SiteKey;
  privacyHref: string;
}

/**
 * The frame around every calculator: the inputs on one side, the result on
 * the other, the year the parameters belong to above them, and under them
 * what the result takes for granted.
 *
 * A result is never presented as a ruling. The disclaimer is part of the
 * frame, not something each calculator remembers to add.
 */
export function CalculatorShell({
  year,
  basis,
  confirmed,
  asked,
  inputs,
  rows,
  detail,
  resultExtra,
  assumptions,
  shareHref,
  sendResult,
  questionnaireHref,
  children,
}: {
  /** Left out by a calculator whose answer does not depend on the tax year. */
  year?: number;
  /** What the figures are, where they belong to a day and not to a year. */
  basis?: string;
  confirmed?: boolean;
  /**
   * The year that was asked for, when it is not the year being calculated
   * with. The page used to say this in an alert of its own above the
   * calculator, which meant two notices about one year, one of them the
   * width of the page. It is one line here.
   */
  asked?: number;
  inputs: React.ReactNode;
  /**
   * The result as data rather than as markup, so that the figures on the
   * screen and the figures in the e-mail can never say different things.
   */
  rows: ResultRow[];
  /** Rows the screen shows as a table of its own, and the e-mail as rows. */
  detail?: ResultRow[];
  /** Anything that is not a row: a limit bar, a warning, a verdict. */
  resultExtra?: React.ReactNode;
  /** Message keys under `calc.assumptions`, as the pure functions return them. */
  assumptions?: string[];
  /** Reads the current address when the copy button is pressed. */
  shareHref?: () => string;
  /** Offer the result by e-mail. Left out, no form is shown. */
  sendResult?: SendResultTarget;
  /** Where "pošaljite upitnik" in the caveat goes, in the reader's language. */
  questionnaireHref: string;
  children?: React.ReactNode;
}) {
  const t = useTranslations('calculators');
  const assume = useTranslations('calc.assumptions');
  const [copied, setCopied] = React.useState(false);

  /**
   * Which rows are the headline figure: the first strong row of the result,
   * and the first of every later group, because a calculator that compares
   * two things has one answer per thing. Any other strong row stays a row.
   */
  const headlines = React.useMemo(() => {
    const seen = new Set<string>();
    const found = new Set<number>();
    rows.forEach((row, position) => {
      const group = row.group ?? '';
      if (!row.strong || seen.has(group)) return;
      seen.add(group);
      found.add(position);
    });
    return found;
  }, [rows]);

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
      {/*
       * One notice about the year, not two. It says which year the figures
       * are the figures of, whether they are confirmed, and, when somebody
       * asked for a year whose figures are not in yet, which year is being
       * calculated with instead.
       */}
      {year === undefined && !basis ? null : (
        <p className="text-ink-body flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
          <span>{basis ?? t('parametersValidFor', { year: year ?? currentYear() })}</span>
          {!confirmed ? (
            <span className="border-warning bg-warning-soft text-ink rounded-full border px-2 py-0.5 text-xs font-medium">
              {t('notConfirmed')}
            </span>
          ) : null}
          {asked !== undefined && asked !== year ? <span>{t('standingIn', { asked })}</span> : null}
        </p>
      )}

      <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-12">
        <form
          className="flex flex-col gap-5"
          onSubmit={(event) => event.preventDefault()}
          noValidate
        >
          {/*
           * No "Ispraznite polja" button.
           *
           * Every field carries its own × and that is where somebody who
           * wants to change one number looks. A button that empties all of
           * them is a button for a case that does not happen: a reader who
           * is done with the calculator leaves the page.
           */}
          {inputs}

          {/*
           * What the figures take for granted sits under the fields that
           * produced them, in the same column, rather than across the page
           * under both of them: it is about the input, and on a wide screen
           * it was a long way from it.
           */}
          {assumptions?.length ? (
            <section className="mt-2">
              <h2 className="text-ink-body text-xs font-semibold tracking-wide uppercase">
                {t('assumptions')}
              </h2>
              <ul className="text-ink-body mt-2 flex flex-col gap-1 text-sm">
                {assumptions.map((key) => (
                  <li key={key}>{assume(key)}</li>
                ))}
              </ul>
            </section>
          ) : null}
        </form>

        <div className="flex flex-col gap-4">
          <div
            className="rounded-[var(--radius-lg)] border border-border bg-surface p-5"
            aria-live="polite"
          >
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink-body">
              {t('result')}
            </h2>
            {rows.map((row, position) => (
              <React.Fragment key={`${row.group ?? ''}-${row.label}`}>
                {row.group && row.group !== rows[position - 1]?.group ? (
                  <p
                    className={cn(
                      'text-xs font-semibold uppercase tracking-wide text-ink-body',
                      position > 0 && 'mt-5',
                    )}
                  >
                    {row.group}
                  </p>
                ) : null}
                <ResultLine
                  label={row.label}
                  value={row.value}
                  note={row.note}
                  strong={row.strong}
                  headline={headlines.has(position)}
                  numeric={row.numeric}
                />
              </React.Fragment>
            ))}
            {resultExtra}

            {/*
             * Printing and copying belong to the result: before there is
             * one there is nothing to print, and under the fields they sat
             * where a reader is still typing.
             */}
            <div className="no-print border-border mt-4 flex flex-wrap items-center gap-2 border-t pt-3">
              <Button type="button" variant="ghost" size="sm" onClick={() => window.print()}>
                <Printer aria-hidden />
                {t('print')}
              </Button>
              {shareHref ? (
                <Button type="button" variant="ghost" size="sm" onClick={copy}>
                  {copied ? <Check aria-hidden /> : <Link2 aria-hidden />}
                  {copied ? t('shareLinkCopied') : t('shareLink')}
                </Button>
              ) : null}
            </div>
          </div>
          {sendResult && rows.length ? (
            <SendResultForm
              rows={detail ? [...rows, ...detail] : rows}
              // A calculator with no tax year of its own still records the
              // year the result was produced in, so an e-mail read next
              // spring says when it was worked out.
              year={year ?? currentYear()}
              shareHref={shareHref}
              {...sendResult}
            />
          ) : null}
          {children}
        </div>
      </div>

      {/*
       * The one place the caveat is written. It used to stand here and in
       * the page's own alert above the calculator; and "pošaljite upitnik"
       * is the thing to do about it, so it is a link.
       */}
      <Alert tone="info" className="measure no-print">
        <p>
          {t.rich('disclaimer', {
            upitnik: (chunks) => (
              <a href={questionnaireHref} className="text-accent-text underline underline-offset-4">
                {chunks}
              </a>
            ),
          })}
        </p>
      </Alert>
    </div>
  );
}

/**
 * One line of a result: a label, a figure, and optionally a note.
 *
 * The figure the calculator exists to produce (`strong`) is not a row at all.
 * It stands above the rest at display size, because a reader who opens a
 * calculator wants one number, and a 16 px number in a list of nine is not
 * found.
 */
export function ResultLine({
  label,
  value,
  note,
  strong,
  headline,
  numeric,
}: {
  label: string;
  value: string;
  note?: string;
  strong?: boolean;
  /** The one figure of this result, or of this group of it. */
  headline?: boolean;
  /** The figure behind the text, when there is one, so it can be counted. */
  numeric?: number;
}) {
  if (headline) {
    return (
      <div className="border-border @container mb-4 border-b pb-4">
        <span className="text-ink-body text-sm">
          {label}
          {note ? <span className="text-ink-muted block text-xs">{note}</span> : null}
        </span>
        <span
          className="font-heading text-ink tabular mt-1 block text-4xl leading-tight font-semibold md:text-5xl"
          // An amount never breaks and never leaves its card: a long one is
          // set as large as its own number of characters allows.
          style={
            /^\d/.test(value) && value.length > 11
              ? {
                  fontSize: `min(3rem, ${(165 / value.length).toFixed(1)}cqi)`,
                  whiteSpace: 'nowrap',
                }
              : undefined
          }
          data-numeric
        >
          {/*
           * The one figure the calculator exists to produce counts from the
           * old value to the new one, which reads as an answer rather than
           * as a glitch. Only a figure that is a number can be counted: a
           * verdict ("Prolazite test") is text, and is printed as it is.
           */}
          {typeof numeric === 'number' ? <Figure value={numeric} format={() => value} /> : value}
        </span>
      </div>
    );
  }

  return (
    <div className="border-border flex items-baseline justify-between gap-4 border-b py-2 last:border-0">
      <span className={cn('text-sm', strong ? 'text-ink font-medium' : 'text-ink-body')}>
        {label}
        {note ? <span className="text-ink-muted block text-xs">{note}</span> : null}
      </span>
      <span
        className={cn('tabular text-base', strong && 'font-heading text-lg font-semibold')}
        data-numeric
      >
        {value}
      </span>
    </div>
  );
}
