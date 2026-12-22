import * as React from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { cn } from '@/lib/cn';
import { CountUp } from '@/components/motion/count-up';
import { InView } from '@/components/motion/in-view';

/**
 * BROJ-I01: one month of a company, the way its owner gets it.
 *
 * An invented company, the same one and the same month as on EKRAN-L10, so
 * the two agree to the dinar: 5,684.2 thousand of revenue less 4,247.5 of
 * costs is the result, and the last bar of the chart is the first figure.
 * Change one and the test beside this file says which other no longer holds.
 */
export const REPORT = {
  company: 'Dunavik Solutions d.o.o.',
  revenue: 5_684_200,
  costs: 4_247_500,
  result: 1_436_700,
  cash: 3_012_775,
  /** Thousands of RSD without VAT, October 2025 to September 2026. */
  months: [
    { month: 10, value: 4120.6 },
    { month: 11, value: 4388.2 },
    { month: 12, value: 5012.4 },
    { month: 1, value: 3574.9 },
    { month: 2, value: 3861.0 },
    { month: 3, value: 4402.7 },
    { month: 4, value: 4812.4 },
    { month: 5, value: 5230.9 },
    { month: 6, value: 4977.1 },
    { month: 7, value: 3906.5 },
    { month: 8, value: 4421.8 },
    { month: 9, value: 5684.2 },
  ],
} as const;

/** The top of the axis, a round number above every bar. */
const TOP = 6000;
const LINES = [0, 2000, 4000, 6000];

export function MonthlyReport() {
  const t = useTranslations('monthlyReport');
  const locale = useLocale();
  const tag = locale === 'en' ? 'en-GB' : 'sr-Latn-RS';
  const months = t('months').split(',');
  const thousands = (value: number, digits = 1) =>
    value.toLocaleString(tag, { minimumFractionDigits: digits, maximumFractionDigits: digits });

  const figures = [
    { key: 'revenue', value: REPORT.revenue, label: t('revenue'), note: t('revenueNote') },
    { key: 'result', value: REPORT.result, label: t('result'), note: t('resultNote') },
    { key: 'cash', value: REPORT.cash, label: t('cash'), note: t('cashNote') },
  ];

  return (
    <figure
      aria-label={t('alt')}
      className="shadow-float bg-surface border-border m-0 w-full max-w-[46rem] rounded-xl border p-5 text-left sm:p-8"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p className="text-h3 text-ink m-0 font-semibold">{t('title')}</p>
        <p className="text-small text-ink-muted m-0">{t('period')}</p>
        <p className="text-small text-ink-muted m-0 w-full">{REPORT.company}</p>
      </div>

      <dl className="mt-6 grid gap-5 sm:grid-cols-3">
        {figures.map((figure) => (
          <div key={figure.key} className="min-w-0">
            <dt className="text-small text-ink-muted">{figure.label}</dt>
            <dd className="m-0">
              <span className="tabular text-ink block text-2xl font-semibold whitespace-nowrap sm:text-xl lg:text-2xl">
                <CountUp value={figure.value} locale={tag} />
                <span className="text-small text-ink-muted ms-1 font-normal">RSD</span>
              </span>
              <span className="text-caption text-ink-body tabular block">{figure.note}</span>
            </dd>
          </div>
        ))}
      </dl>

      <p className="text-small text-ink mt-8 mb-0 font-semibold">{t('chart')}</p>
      <p className="text-caption text-ink-muted m-0">{t('axis')}</p>

      {/*
        One series, so no legend: the month the report is about is in the
        accent colour and carries its number, the rest are its background
        and show theirs under the pointer. The same twelve numbers stand in
        the table below for whoever cannot see the bars.
      */}
      <InView className="report-bars relative mt-4 flex h-44 gap-1 ps-10 sm:gap-2" aria-hidden>
        <div className="absolute inset-x-0 top-0 bottom-6">
          {LINES.map((line) => (
            <div
              key={line}
              className="border-border absolute inset-x-0 flex items-center border-t"
              style={{ bottom: `${String((line / TOP) * 100)}%` }}
            >
              <span className="text-caption text-ink-muted tabular bg-surface absolute -translate-y-px pe-2 leading-none">
                {thousands(line, 0)}
              </span>
            </div>
          ))}
        </div>
        {REPORT.months.map(({ month, value }, index) => {
          const last = index === REPORT.months.length - 1;
          return (
            <div key={month} className="group relative flex h-full min-w-0 flex-1 flex-col">
              <div className="relative flex-1">
                <div
                  className={cn(
                    'report-bar absolute inset-x-0 bottom-0 mx-auto max-w-9 rounded-t',
                    last ? 'bg-accent' : 'bg-border-control group-hover:bg-ink-muted',
                  )}
                  style={{ height: `${String((value / TOP) * 100)}%` }}
                />
                <span
                  className={cn(
                    'text-caption text-ink tabular absolute z-10 px-1 font-semibold whitespace-nowrap',
                    // The last number ends where its bar does, or it would
                    // stand outside the card on a narrow screen.
                    last
                      ? 'right-0 pe-0'
                      : 'bg-surface left-1/2 -translate-x-1/2 border-border rounded border opacity-0 shadow-sm group-hover:opacity-100',
                  )}
                  style={{ bottom: `calc(${String((value / TOP) * 100)}% + 0.125rem)` }}
                >
                  {thousands(value)}
                </span>
              </div>
              <span
                className={cn(
                  'text-caption flex h-6 justify-center pt-1.5 leading-none',
                  last ? 'text-ink font-semibold' : 'text-ink-muted',
                  // Twelve names do not fit a narrow screen; every other does.
                  index % 2 === 0 && 'max-sm:invisible',
                )}
              >
                {months[month - 1]}
              </span>
            </div>
          );
        })}
      </InView>

      {/* On a div: a table does not shrink to the one pixel it is given. */}
      <div className="sr-only">
        <table>
          <caption>{`${t('chart')}. ${t('axis')}`}</caption>
          <tbody>
            {REPORT.months.map(({ month, value }) => (
              <tr key={month}>
                <th scope="row">{`${months[month - 1] ?? ''} ${month >= 10 ? '2025' : '2026'}.`}</th>
                <td>{thousands(value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="bg-success-soft mt-6 rounded-lg px-4 py-3">
        <p className="text-caption text-success m-0 font-semibold">{t('conclusionLabel')}</p>
        <p className="text-small text-ink m-0">{t('conclusion')}</p>
      </div>
    </figure>
  );
}
