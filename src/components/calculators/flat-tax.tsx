'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Field } from '@/components/ui/field';
import { Select } from '@/components/ui/select';
import { CalculatorShell } from './calculator-shell';
import { QuickAmounts } from './quick-amounts';
import { MoneyInput } from './money-input';
import { parseSerbianNumber, useUrlState } from './use-url-state';
import { calculateFlatTax } from '@/lib/calculators/pausalni-porez';
import type { CalculatorProps } from './types';
import { formatMoneyWhole, formatNumber, groupThousands } from '@/lib/i18n/format';

export function FlatTaxCalculator({
  parameters,
  sendResult,
  questionnaireHref,
  asked,
  quickAmounts = [],
}: CalculatorProps) {
  const c = useTranslations('calc.flatTax');
  const optional = useTranslations('calc');
  const shell = useTranslations('calculators');
  const firstActivity = parameters.flatTax.activities[0]?.code ?? '';
  // The decree's coefficients are rows in the admin, so there may be none,
  // and the ones there are can apply together: a zone and a year in business
  // and an age. They are carried in the address as a comma separated list of
  // keys, so a shared link brings the same answer back.
  const [values, update, shareHref] = useUrlState({
    activity: firstActivity,
    koef: '',
    revenue: '',
  });

  const chosen = React.useMemo(() => values.koef.split(',').filter(Boolean), [values.koef]);

  const toggle = (key: string) => {
    const next = chosen.includes(key) ? chosen.filter((entry) => entry !== key) : [...chosen, key];
    update({ koef: next.join(',') });
  };

  const result = React.useMemo(
    () =>
      calculateFlatTax(
        {
          activityCode: values.activity,
          coefficientKeys: chosen,
          revenueSoFar: parseSerbianNumber(values.revenue),
        },
        parameters,
      ),
    [values.activity, chosen, values.revenue, parameters],
  );

  const usedPercent = Math.min(100, Math.round(result.limit.used * 100));

  return (
    <CalculatorShell
      questionnaireHref={questionnaireHref}
      asked={asked}
      year={parameters.year}
      confirmed={parameters.confirmed}
      shareHref={shareHref}
      onReset={() => update({ activity: firstActivity, koef: '', revenue: '' })}
      assumptions={result.assumptions}
      inputs={
        <>
          <Field id="flat-activity" label={c('activity')} required>
            {(props) => (
              <Select
                {...props}
                value={values.activity}
                onChange={(event) => update({ activity: event.target.value })}
              >
                {parameters.flatTax.activities.map((activity) => (
                  <option key={activity.code} value={activity.code}>
                    {activity.code} · {activity.label}
                  </option>
                ))}
              </Select>
            )}
          </Field>

          {parameters.flatTax.coefficients.length > 0 ? (
            <fieldset className="grid gap-2 border-0 p-0">
              <legend className="text-sm font-medium">{c('group')}</legend>
              <p className="text-muted-foreground text-sm">{c('groupHint')}</p>
              {parameters.flatTax.coefficients.map((entry) => (
                <label key={entry.key} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={chosen.includes(entry.key)}
                    onChange={() => toggle(entry.key)}
                  />
                  <span>
                    {c('groupOption', {
                      group: entry.label,
                      coefficient: formatNumber(entry.value, { decimals: 2 }),
                    })}
                  </span>
                </label>
              ))}
            </fieldset>
          ) : null}

          <QuickAmounts
            amounts={quickAmounts}
            current={values.revenue}
            onPick={(amount) => {
              update({ revenue: groupThousands(String(amount)) });
            }}
            label={shell('quickAmounts')}
          />

          <MoneyInput
            id="flat-revenue"
            label={c('revenue')}
            hint={c('revenueHint')}
            optionalLabel={optional('optional')}
            value={values.revenue}
            onValueChange={(revenue) => update({ revenue })}
            clearLabel={shell('clearAmount')}
          />
        </>
      }
      rows={[
        { label: c('resultMonthly'), value: formatMoneyWhole(result.monthlyTotal), strong: true },
        { label: c('resultBase'), value: formatMoneyWhole(result.base) },
        { label: c('resultTax'), value: formatMoneyWhole(result.incomeTax) },
        { label: c('resultPension'), value: formatMoneyWhole(result.pension) },
        { label: c('resultHealth'), value: formatMoneyWhole(result.health) },
        { label: c('resultYearly'), value: formatMoneyWhole(result.yearlyTotal) },
      ]}
      resultExtra={
        <>
          <div className="mt-5 border-t border-border pt-4">
            <p className="text-sm font-medium">{c('limitHeading')}</p>
            <p className="mt-1 text-sm text-ink-body">
              {c('limitRemaining', {
                remaining: formatMoneyWhole(result.limit.remaining),
                limit: formatMoneyWhole(result.limit.revenueLimit),
              })}
            </p>
            <div
              className="mt-2 h-2 w-full overflow-hidden rounded-full bg-surface-sunken"
              role="progressbar"
              aria-valuenow={usedPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={c('limitUsedLabel')}
            >
              <div
                className={result.limit.exceeded ? 'h-full bg-danger' : 'h-full bg-accent'}
                style={{ width: `${usedPercent}%` }}
              />
            </div>
            {result.limit.exceeded ? (
              <p className="mt-2 text-sm font-medium text-danger">{c('limitExceeded')}</p>
            ) : null}
          </div>
          {!result.found.activity ? (
            <p className="mt-4 text-sm text-ink-body">{c('activityMissing')}</p>
          ) : null}
        </>
      }
      sendResult={sendResult}
    />
  );
}
