'use client';

import * as React from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { ChevronDown } from 'lucide-react';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { calculateSeverance } from '@/lib/calculators/otpremnina';
import { BUNDLED_STATUTORY } from '@/lib/calculators/statutory';
import { formatMoney, groupThousands } from '@/lib/i18n/format';
import type { Locale } from '@/lib/i18n/locales';
import { CalculatorShell } from './calculator-shell';
import { MoneyInput } from './money-input';
import { QuickAmounts } from './quick-amounts';
import { Segmented } from './segmented';
import type { CalculatorProps } from './types';
import { parseSerbianNumber, useUrlState } from './use-url-state';

/**
 * The legal minimum, and never "Your severance": the employer's own act may
 * set more, and whether the base is gross or net is the reader's choice,
 * because practice differs and this page does not settle it.
 */
export function SeveranceCalculator({
  statutory,
  sendResult,
  questionnaireHref,
  quickAmounts = [],
  severanceViews: views,
}: CalculatorProps) {
  const c = useTranslations('calc.severance');
  const shell = useTranslations('calculators');
  const locale = useLocale() as Locale;
  const figures = statutory?.figures ?? BUNDLED_STATUTORY;

  const [values, update, shareHref] = useUrlState({
    reason: 'redundancy',
    base: 'gross',
    salary: groupThousands('120000'),
    years: '5',
    paidYears: '0',
  });
  const base = values.base === 'net' ? 'net' : 'gross';
  const retiring = values.reason === 'retirement';

  const result = React.useMemo(
    () =>
      calculateSeverance(
        retiring
          ? { reason: 'retirement', base }
          : {
              reason: 'redundancy',
              averageSalary: parseSerbianNumber(values.salary),
              fullYears: Number(values.years),
              yearsAlreadyPaid: Number(values.paidYears),
            },
        figures,
      ),
    [retiring, base, values.salary, values.years, values.paidYears, figures],
  );

  const money = (value: number) => formatMoney(value, locale);
  const baseWord = c(base).toLowerCase();
  const month = result.wage
    ? `${result.wage.month.split('-').reverse().join('.')}${locale === 'en' ? '' : '.'}`
    : '';

  return (
    <CalculatorShell
      questionnaireHref={questionnaireHref}
      basis={retiring ? c('basisRetirement', { month }) : c('basisRedundancy')}
      confirmed={figures.severanceConfirmed}
      shareHref={shareHref}
      inputs={
        <>
          <Segmented
            name="reason"
            legend={c('reason')}
            value={retiring ? 'retirement' : 'redundancy'}
            options={[
              { value: 'redundancy', label: c('redundancy') },
              { value: 'retirement', label: c('retirement') },
            ]}
            onChange={(reason) => update({ reason })}
          />
          <Segmented
            name="base"
            legend={c('base')}
            value={base}
            options={[
              { value: 'gross', label: c('gross') },
              { value: 'net', label: c('net') },
            ]}
            onChange={(next) => update({ base: next })}
          />
          <p className="text-ink-body text-sm">{c('practice')}</p>

          {retiring ? null : (
            <>
              <QuickAmounts
                amounts={quickAmounts}
                current={values.salary}
                onPick={(amount) => update({ salary: groupThousands(String(amount)) })}
                label={shell('quickAmounts')}
              />
              <MoneyInput
                id="severance-salary"
                label={c('salary', { base: baseWord })}
                hint={c('salaryHint')}
                value={values.salary}
                onValueChange={(salary) => update({ salary })}
                clearLabel={shell('clearAmount')}
                required
              />
              {(['years', 'paidYears'] as const).map((name) => (
                <Field
                  key={name}
                  id={`severance-${name}`}
                  label={c(name)}
                  hint={c(`${name}Hint`)}
                  required
                >
                  {(props) => (
                    <Input
                      {...props}
                      type="number"
                      min={0}
                      max={60}
                      step={1}
                      inputMode="numeric"
                      value={values[name]}
                      onChange={(event) => update({ [name]: event.target.value })}
                      className="tabular min-h-13"
                    />
                  )}
                </Field>
              ))}
            </>
          )}
        </>
      }
      rows={[
        { label: c('minimum'), value: money(result.minimum), strong: true },
        ...(result.wage
          ? [
              {
                label: c('wage', { month, base: baseWord }),
                value: money(result.wage[base]),
                note: c('source', { source: result.wage.publishedIn }),
              },
              { label: c('times'), value: String(figures.retirementWages) },
            ]
          : [
              { label: c('countedYears'), value: String(result.years ?? 0) },
              {
                label: c('perYear'),
                value: money(parseSerbianNumber(values.salary) / figures.redundancyDivisor),
              },
            ]),
      ]}
      resultExtra={
        <div className="text-ink-body mt-4 flex flex-col gap-3 text-sm">
          {result.years === 0 ? <p>{c('noYears')}</p> : null}
          <p>
            {c.rich('tax', {
              upitnik: (chunks) => (
                <a
                  href={questionnaireHref}
                  className="text-accent-text underline underline-offset-4"
                >
                  {chunks}
                </a>
              ),
            })}
          </p>
          {views ? (
            <details className="border-border group rounded-[var(--radius-md)] border">
              <summary className="text-ink flex min-h-11 cursor-pointer items-center justify-between gap-3 px-4 py-2 font-medium">
                {views.heading}
                <ChevronDown
                  className="size-4 shrink-0 transition-transform group-open:rotate-180"
                  aria-hidden
                />
              </summary>
              <div className="flex flex-col gap-4 px-4 pb-4">
                {(['gross', 'net'] as const).map((side) => (
                  <div key={side}>
                    <h3 className="text-ink font-semibold">{c(side)}</h3>
                    <ul className="mt-2 flex list-disc flex-col gap-2 pl-5">
                      {views[side].map((one) => (
                        <li key={one.title}>
                          {one.url ? (
                            <a
                              href={one.url}
                              rel="noopener"
                              className="text-accent-text underline underline-offset-4"
                            >
                              {one.title}
                            </a>
                          ) : (
                            <span className="text-ink">{one.title}</span>
                          )}
                          {one.text ? <span className="block">{one.text}</span> : null}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
                {views.closing ? <p>{views.closing}</p> : null}
              </div>
            </details>
          ) : null}
        </div>
      }
      sendResult={sendResult}
    />
  );
}
