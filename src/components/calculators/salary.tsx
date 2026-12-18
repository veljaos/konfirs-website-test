'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { CalculatorShell } from './calculator-shell';
import { ProportionBar } from './proportion-bar';
import { QuickAmounts } from './quick-amounts';
import { MoneyInput } from './money-input';
import { Segmented } from './segmented';
import { parseSerbianNumber, useUrlState } from './use-url-state';
import { calculateSalary } from '@/lib/calculators/neto-bruto';
import type { CalculatorProps } from './types';
import { formatMoneyWhole, formatPercent, groupThousands } from '@/lib/i18n/format';

export function SalaryCalculator({
  parameters,
  sendResult,
  questionnaireHref,
  asked,
  quickAmounts = [],
}: CalculatorProps) {
  const c = useTranslations('calc.salary');
  const shell = useTranslations('calculators');
  const [values, update, shareHref] = useUrlState({
    amount: groupThousands('100000'),
    direction: 'gross-to-net',
  });

  const amount = parseSerbianNumber(values.amount);
  const direction = values.direction === 'net-to-gross' ? 'net-to-gross' : 'gross-to-net';
  const result = React.useMemo(
    () => calculateSalary({ amount, direction }, parameters),
    [amount, direction, parameters],
  );

  return (
    <CalculatorShell
      questionnaireHref={questionnaireHref}
      asked={asked}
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
          <Segmented
            name="direction"
            legend={c('whatYouEnter')}
            value={direction}
            options={[
              { value: 'gross-to-net', label: c('grossToNet') },
              { value: 'net-to-gross', label: c('netToGross') },
            ]}
            onChange={(next) => update({ direction: next })}
          />

          <QuickAmounts
            amounts={quickAmounts}
            current={values.amount}
            onPick={(amount) => {
              update({ amount: groupThousands(String(amount)) });
            }}
            label={shell('quickAmounts')}
          />

          <MoneyInput
            id="salary-amount"
            label={direction === 'gross-to-net' ? c('grossLabel') : c('netLabel')}
            hint={c('amountHint')}
            value={values.amount}
            onValueChange={(amount) => update({ amount })}
            clearLabel={shell('clearAmount')}
            required
          />
        </>
      }
      rows={[
        {
          label: c('resultNet'),
          value: formatMoneyWhole(result.net),
          strong: true,
          numeric: result.net,
        },
        { label: c('resultGross'), value: formatMoneyWhole(result.gross), numeric: result.gross },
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
          numeric: result.employerCost,
        },
        { label: c('resultNetShare'), value: formatPercent(result.netShareOfCost * 100) },
      ]}
      resultExtra={
        <>
          {/* Where the money goes, as one bar: the question somebody opens
              this calculator with is how much of the cost reaches the
              person, and seven rows of figures do not answer it. */}
          <ProportionBar
            label={c('shareLabel')}
            total={result.employerCost}
            shares={[
              { label: c('shareNet'), amount: result.net, tone: 'accent' },
              { label: c('shareTax'), amount: result.incomeTax, tone: 'warning' },
              {
                label: c('shareContributions'),
                amount: result.employee.total + result.employer.total,
                tone: 'muted',
              },
            ]}
            formatAmount={(amount) => formatMoneyWhole(amount)}
            formatPercent={(share) => formatPercent(share)}
          />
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
