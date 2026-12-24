'use client';

import * as React from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Alert } from '@/components/ui/alert';
import { Field } from '@/components/ui/field';
import { DateInput } from '@/components/ui/date-input';
import { BUNDLED_STATUTORY } from '@/lib/calculators/statutory';
import {
  calculateLateInterest,
  type DebtKind,
  type InterestPeriod,
} from '@/lib/calculators/zatezna-kamata';
import {
  formatDay,
  formatMoney,
  formatNumber,
  formatPercent,
  groupThousands,
} from '@/lib/i18n/format';
import type { Locale } from '@/lib/i18n/locales';
import { addDays, isDay, today as todayInSerbia } from '@/lib/time/day';
import { CalculatorShell } from './calculator-shell';
import { MoneyInput } from './money-input';
import { QuickAmounts } from './quick-amounts';
import { Segmented } from './segmented';
import type { CalculatorProps } from './types';
import { parseSerbianNumber, useUrlState } from './use-url-state';

const ASSUMPTIONS = ['interestSimple', 'interestPartial', 'interestContract', 'interestDinars'];

export function LateInterestCalculator({
  statutory,
  sendResult,
  questionnaireHref,
  quickAmounts = [],
}: CalculatorProps) {
  const c = useTranslations('calc.lateInterest');
  const shell = useTranslations('calculators');
  const date = useTranslations('dateField');
  // Said once the reader has left the field, not on the third figure of ten.
  const [left, setLeft] = React.useState({ due: false, paid: false });
  const locale = useLocale() as Locale;
  const figures = statutory?.figures ?? BUNDLED_STATUTORY;
  const now = statutory?.today ?? todayInSerbia();

  const [values, update, shareHref] = useUrlState({
    amount: groupThousands('100000'),
    due: addDays(now, -30),
    paid: now,
    kind: 'debt',
  });
  const kind: DebtKind = values.kind === 'public' ? 'public' : 'debt';

  const result = React.useMemo(
    () =>
      calculateLateInterest(
        { principal: parseSerbianNumber(values.amount), due: values.due, paid: values.paid, kind },
        figures,
      ),
    [values.amount, values.due, values.paid, kind, figures],
  );

  const day = (value: string) => formatDay(value, locale);
  const money = (value: number) => formatMoney(value, locale);
  const percent = (value: number) => formatPercent(value, locale);
  const last = figures.referenceRates.at(-1);
  const periods = result.state === 'done' ? result.periods : [];

  return (
    <CalculatorShell
      questionnaireHref={questionnaireHref}
      basis={last ? c('basis', { rate: percent(last.rate), day: day(last.from) }) : undefined}
      confirmed={figures.interestConfirmed}
      shareHref={shareHref}
      assumptions={ASSUMPTIONS}
      inputs={
        <>
          <Segmented
            name="kind"
            legend={c('kind')}
            value={kind}
            options={[
              { value: 'debt', label: c('debt') },
              { value: 'public', label: c('public') },
            ]}
            onChange={(next) => update({ kind: next })}
          />

          <QuickAmounts
            amounts={quickAmounts}
            current={values.amount}
            onPick={(amount) => update({ amount: groupThousands(String(amount)) })}
            label={shell('quickAmounts')}
          />

          <MoneyInput
            id="interest-amount"
            label={c('amount')}
            hint={c('amountHint')}
            value={values.amount}
            onValueChange={(amount) => update({ amount })}
            clearLabel={shell('clearAmount')}
            required
          />

          {(['due', 'paid'] as const).map((name) => (
            <Field
              key={name}
              id={`interest-${name}`}
              label={c(name)}
              hint={c(`${name}Hint`)}
              error={left[name] && !isDay(values[name]) ? date('invalid') : undefined}
              required
            >
              {(props) => (
                <DateInput
                  {...props}
                  value={values[name]}
                  onDayChange={(day) => update({ [name]: day })}
                  onBlur={() => setLeft((was) => ({ ...was, [name]: true }))}
                  className="min-h-13"
                />
              )}
            </Field>
          ))}
        </>
      }
      rows={
        result.state === 'done'
          ? [
              {
                label: c('total'),
                value: money(result.total),
                strong: true,
              },
              { label: c('interest'), value: money(result.interest) },
              { label: c('days'), value: formatNumber(result.days, { decimals: 0 }, locale) },
            ]
          : []
      }
      detail={periods.map((one) => ({
        group: c('table'),
        label: c('periodOf', { from: day(one.from), to: day(one.to) }),
        value: money(one.interest),
        note: c('periodNote', {
          days: c('daysCount', { count: one.days }),
          rate: percent(one.rate),
        }),
      }))}
      resultExtra={
        <div className="mt-4 flex flex-col gap-4">
          {result.state === 'too-early' ? (
            <Alert tone="info">
              <p>{c('tooEarly', { day: day(result.earliest) })}</p>
            </Alert>
          ) : null}
          {result.state === 'incomplete' ? (
            <p className="text-ink-body text-sm">{c('incomplete')}</p>
          ) : null}
          {result.state === 'done' && !periods.length ? (
            <p className="text-ink-body text-sm">{result.early ? c('early') : c('onTime')}</p>
          ) : null}
          {result.state === 'done' && periods.length ? (
            <Periods periods={periods} total={result.interest} days={result.days} />
          ) : null}
          {periods.length && values.paid > now ? (
            <Alert tone="info">
              <p>{c('future', { day: day(now) })}</p>
            </Alert>
          ) : null}
        </div>
      }
      sendResult={sendResult}
    />
  );
}

/** The table adds up to its own total: every period is rounded before the sum. */
function Periods({
  periods,
  total,
  days,
}: {
  periods: InterestPeriod[];
  total: number;
  days: number;
}) {
  const c = useTranslations('calc.lateInterest');
  const locale = useLocale() as Locale;
  const cell = 'py-2 ps-2 text-end align-bottom';
  return (
    <table className="tabular w-full text-sm" data-testid="interest-periods">
      <caption className="text-ink-body mb-1 text-start text-xs font-semibold tracking-wide uppercase">
        {c('table')}
      </caption>
      <thead className="text-ink-muted text-xs">
        <tr className="border-border border-b">
          <th scope="col" className="py-2 text-start font-medium">
            {c('period')}
          </th>
          <th scope="col" className={`${cell} font-medium`}>
            {c('periodDays')}
          </th>
          <th scope="col" className={`${cell} font-medium`}>
            {c('rate')}
          </th>
          <th scope="col" className={`${cell} font-medium`}>
            {c('interest')}, RSD
          </th>
        </tr>
      </thead>
      <tbody>
        {periods.map((one) => (
          <tr key={one.from} className="border-border border-b">
            <th scope="row" className="text-ink-body py-2 text-start font-normal">
              {c('periodOf', { from: formatDay(one.from, locale), to: formatDay(one.to, locale) })}
            </th>
            <td className={cell}>{formatNumber(one.days, { decimals: 0 }, locale)}</td>
            <td className={cell}>{formatPercent(one.rate, locale)}</td>
            <td className={cell}>{formatNumber(one.interest, { decimals: 2 }, locale)}</td>
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr className="font-semibold">
          <th scope="row" className="py-2 text-start">
            {c('sum')}
          </th>
          <td className={cell}>{formatNumber(days, { decimals: 0 }, locale)}</td>
          <td />
          <td className={cell}>{formatNumber(total, { decimals: 2 }, locale)}</td>
        </tr>
      </tfoot>
    </table>
  );
}
