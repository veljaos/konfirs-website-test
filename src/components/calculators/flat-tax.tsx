'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { CalculatorShell } from './calculator-shell';
import { parseSerbianNumber, useUrlState } from './use-url-state';
import { calculateFlatTax } from '@/lib/calculators/pausalni-porez';
import type { CalculatorProps } from './types';
import { formatMoneyWhole, formatNumber } from '@/lib/i18n/format';

export function FlatTaxCalculator({ parameters, sendResult }: CalculatorProps) {
  const c = useTranslations('calc.flatTax');
  const optional = useTranslations('calc');
  const firstActivity = parameters.flatTax.activities[0]?.code ?? '';
  const firstGroup = parameters.flatTax.municipalityGroups[0]?.group ?? 'I';
  const [values, update, shareHref] = useUrlState({
    activity: firstActivity,
    group: firstGroup,
    revenue: '',
  });

  const result = React.useMemo(
    () =>
      calculateFlatTax(
        {
          activityCode: values.activity,
          municipalityGroup: values.group,
          revenueSoFar: parseSerbianNumber(values.revenue),
        },
        parameters,
      ),
    [values.activity, values.group, values.revenue, parameters],
  );

  const usedPercent = Math.min(100, Math.round(result.limit.used * 100));

  return (
    <CalculatorShell
      year={parameters.year}
      confirmed={parameters.confirmed}
      shareHref={shareHref}
      onReset={() => update({ activity: firstActivity, group: firstGroup, revenue: '' })}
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

          <Field id="flat-group" label={c('group')} hint={c('groupHint')} required>
            {(props) => (
              <Select
                {...props}
                value={values.group}
                onChange={(event) => update({ group: event.target.value })}
              >
                {parameters.flatTax.municipalityGroups.map((group) => (
                  <option key={group.group} value={group.group}>
                    {c('groupOption', {
                      group: group.group,
                      coefficient: formatNumber(group.coefficient, { decimals: 1 }),
                    })}
                  </option>
                ))}
              </Select>
            )}
          </Field>

          <Field
            id="flat-revenue"
            label={c('revenue')}
            hint={c('revenueHint')}
            optionalLabel={optional('optional')}
          >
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
