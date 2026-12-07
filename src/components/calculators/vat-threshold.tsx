'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { CalculatorShell } from './calculator-shell';
import { parseSerbianNumber, useUrlState } from './use-url-state';
import { calculateVatThreshold } from '@/lib/calculators/pdv-prag';
import type { CalculatorProps } from './types';
import { formatMoneyWhole } from '@/lib/i18n/format';

export function VatThresholdCalculator({ parameters, sendResult }: CalculatorProps) {
  const c = useTranslations('calc.vat');
  const optional = useTranslations('calc');
  const [values, update, shareHref] = useUrlState({
    revenue: '3000000',
    months: '5',
    expected: '',
  });

  const result = React.useMemo(
    () =>
      calculateVatThreshold(
        {
          revenueSoFar: parseSerbianNumber(values.revenue),
          monthsElapsed: Number(values.months) || 1,
          expectedMonthly: values.expected ? parseSerbianNumber(values.expected) : undefined,
        },
        parameters,
      ),
    [values.revenue, values.months, values.expected, parameters],
  );

  return (
    <CalculatorShell
      year={parameters.year}
      confirmed={parameters.confirmed}
      shareHref={shareHref}
      onReset={() => update({ revenue: '', months: '1', expected: '' })}
      assumptions={result.assumptions}
      inputs={
        <>
          <Field id="vat-revenue" label={c('revenue')} hint={c('revenueHint')} required>
            {(props) => (
              <Input
                {...props}
                value={values.revenue}
                inputMode="numeric"
                onChange={(event) => update({ revenue: event.target.value })}
                className="tabular"
              />
            )}
          </Field>

          <Field id="vat-months" label={c('months')} required>
            {(props) => (
              <Input
                {...props}
                type="number"
                min={1}
                max={12}
                value={values.months}
                onChange={(event) => update({ months: event.target.value })}
                className="tabular"
              />
            )}
          </Field>

          <Field
            id="vat-expected"
            label={c('expected')}
            hint={c('expectedHint')}
            optionalLabel={optional('optional')}
          >
            {(props) => (
              <Input
                {...props}
                value={values.expected}
                inputMode="numeric"
                onChange={(event) => update({ expected: event.target.value })}
                className="tabular"
              />
            )}
          </Field>
        </>
      }
      rows={[
        ...(result.alreadyOver
          ? []
          : [
              {
                label: c('monthsUntil'),
                value:
                  result.monthsUntilThreshold === null
                    ? c('neverReached')
                    : String(result.monthsUntilThreshold),
                strong: true,
              },
            ]),
        { label: c('threshold'), value: formatMoneyWhole(result.threshold) },
        { label: c('revenueSoFar'), value: formatMoneyWhole(result.revenueSoFar) },
        { label: c('monthlyRate'), value: formatMoneyWhole(result.monthlyRate) },
        { label: c('projection'), value: formatMoneyWhole(result.twelveMonthProjection) },
        { label: c('remaining'), value: formatMoneyWhole(result.remaining) },
      ]}
      resultExtra={
        result.alreadyOver ? (
          <p className="mt-3 rounded-[var(--radius-sm)] border border-warning bg-warning-soft p-3 text-sm">
            {c('alreadyOver')}
          </p>
        ) : null
      }
      sendResult={sendResult}
    />
  );
}
