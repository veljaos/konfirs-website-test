'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { CalculatorShell } from './calculator-shell';
import { parseSerbianNumber, useUrlState } from './use-url-state';
import { calculateSalary } from '@/lib/calculators/neto-bruto';
import type { CalculatorProps } from './types';
import { formatMoneyWhole, formatPercent } from '@/lib/i18n/format';

export function SalaryCalculator({ parameters, sendResult }: CalculatorProps) {
  const c = useTranslations('calc.salary');
  const [values, update, shareHref] = useUrlState({ amount: '100000', direction: 'gross-to-net' });

  const amount = parseSerbianNumber(values.amount);
  const direction = values.direction === 'net-to-gross' ? 'net-to-gross' : 'gross-to-net';
  const result = React.useMemo(
    () => calculateSalary({ amount, direction }, parameters),
    [amount, direction, parameters],
  );

  return (
    <CalculatorShell
      year={parameters.year}
      confirmed={parameters.confirmed}
      shareHref={shareHref}
      onReset={() => update({ amount: '', direction: 'gross-to-net' })}
      assumptions={[
        'salaryRegularEmployment',
        'salaryBaseBetweenLimits',
        'salaryExcludesAllowances',
      ]}
      inputs={
        <>
          <fieldset className="flex flex-col gap-3">
            <legend className="text-sm font-medium">{c('whatYouEnter')}</legend>
            {(
              [
                ['gross-to-net', 'grossToNet'],
                ['net-to-gross', 'netToGross'],
              ] as const
            ).map(([value, key]) => (
              <label key={value} className="flex items-center gap-3 text-sm">
                <input
                  type="radio"
                  name="direction"
                  value={value}
                  checked={direction === value}
                  onChange={() => update({ direction: value })}
                  className="size-5 accent-[var(--accent)]"
                />
                {c(key)}
              </label>
            ))}
          </fieldset>

          <Field
            id="salary-amount"
            label={direction === 'gross-to-net' ? c('grossLabel') : c('netLabel')}
            hint={c('amountHint')}
            required
          >
            {(props) => (
              <Input
                {...props}
                value={values.amount}
                inputMode="numeric"
                onChange={(event) => update({ amount: event.target.value })}
                className="tabular"
              />
            )}
          </Field>
        </>
      }
      rows={[
        { label: c('resultNet'), value: formatMoneyWhole(result.net), strong: true },
        { label: c('resultGross'), value: formatMoneyWhole(result.gross) },
        {
          label: c('resultIncomeTax'),
          value: formatMoneyWhole(result.incomeTax),
          note: c('taxFreeNote', { amount: formatMoneyWhole(parameters.salary.taxFreeAmount) }),
        },
        { label: c('resultEmployee'), value: formatMoneyWhole(result.employee.total) },
        { label: c('resultEmployer'), value: formatMoneyWhole(result.employer.total) },
        {
          label: c('resultEmployerCost'),
          value: formatMoneyWhole(result.employerCost),
          strong: true,
        },
        { label: c('resultNetShare'), value: formatPercent(result.netShareOfCost * 100) },
      ]}
      resultExtra={
        <>
          {result.notes.baseAtFloor ? (
            <p className="mt-3 text-sm text-ink-body">
              {c('atFloor', { amount: formatMoneyWhole(parameters.salary.minimumBase) })}
            </p>
          ) : null}
          {result.notes.baseAtCeiling ? (
            <p className="mt-3 text-sm text-ink-body">
              {c('atCeiling', { amount: formatMoneyWhole(parameters.salary.maximumBase) })}
            </p>
          ) : null}
        </>
      }
      sendResult={sendResult}
    />
  );
}
