'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { CalculatorShell } from './calculator-shell';
import { parseSerbianNumber, useUrlState } from './use-url-state';
import { calculateSideActivity } from '@/lib/calculators/isplati-li-se';
import type { CalculatorProps } from './types';
import { formatMoneyWhole, formatPercent } from '@/lib/i18n/format';

export function SideActivityCalculator({ parameters, sendResult }: CalculatorProps) {
  const c = useTranslations('calc.side');
  const optional = useTranslations('calc');
  const [values, update, shareHref] = useUrlState({
    revenue: '150000',
    costs: '',
    fee: '4000',
    activity: parameters.flatTax.activities[0]?.code ?? '',
    group: parameters.flatTax.municipalityGroups[0]?.group ?? 'I',
    employed: 'yes',
  });

  const result = React.useMemo(
    () =>
      calculateSideActivity(
        {
          monthlyRevenue: parseSerbianNumber(values.revenue),
          monthlyCosts: parseSerbianNumber(values.costs),
          accountingFee: parseSerbianNumber(values.fee),
          activityCode: values.activity,
          municipalityGroup: values.group,
          employedElsewhere: values.employed === 'yes',
        },
        parameters,
      ),
    [values, parameters],
  );

  const verdict = {
    'flat-tax': c('betterFlatTax'),
    contract: c('betterContract'),
    equal: c('betterEqual'),
  }[result.better];

  return (
    <CalculatorShell
      year={parameters.year}
      confirmed={parameters.confirmed}
      shareHref={shareHref}
      onReset={() => update({ revenue: '', costs: '', fee: '', employed: 'yes' })}
      assumptions={result.assumptions}
      inputs={
        <>
          <Field id="side-revenue" label={c('revenue')} hint={c('revenueHint')} required>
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

          <Field
            id="side-costs"
            label={c('costs')}
            hint={c('costsHint')}
            optionalLabel={optional('optional')}
          >
            {(props) => (
              <Input
                {...props}
                value={values.costs}
                inputMode="numeric"
                onChange={(event) => update({ costs: event.target.value })}
                className="tabular"
              />
            )}
          </Field>

          <Field id="side-activity" label={c('activity')} required>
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

          <Field id="side-fee" label={c('fee')} optionalLabel={optional('optional')}>
            {(props) => (
              <Input
                {...props}
                value={values.fee}
                inputMode="numeric"
                onChange={(event) => update({ fee: event.target.value })}
                className="tabular"
              />
            )}
          </Field>

          <label className="flex items-start gap-3 text-sm">
            <input
              type="checkbox"
              name="employed"
              checked={values.employed === 'yes'}
              onChange={(event) => update({ employed: event.target.checked ? 'yes' : 'no' })}
              className="mt-0.5 size-5 accent-[var(--accent)]"
            />
            {c('employed')}
          </label>
        </>
      }
      rows={[
        {
          label: c('netPerMonth'),
          value: formatMoneyWhole(result.flatTax.netPerMonth),
          note: `${c('effectiveRate')}: ${formatPercent(result.flatTax.effectiveRate * 100)}`,
          strong: true,
          group: c('flatTaxHeading'),
        },
        {
          label: c('obligation'),
          value: formatMoneyWhole(result.flatTax.monthlyObligation),
          group: c('flatTaxHeading'),
        },
        {
          label: c('netPerYear'),
          value: formatMoneyWhole(result.flatTax.netPerYear),
          group: c('flatTaxHeading'),
        },
        {
          label: c('netPerMonth'),
          value: formatMoneyWhole(result.contract.netPerMonth),
          note: `${c('effectiveRate')}: ${formatPercent(result.contract.effectiveRate * 100)}`,
          strong: true,
          group: c('contractHeading'),
        },
        {
          label: c('obligation'),
          value: formatMoneyWhole(result.contract.taxAndContributions),
          group: c('contractHeading'),
        },
        {
          label: c('netPerYear'),
          value: formatMoneyWhole(result.contract.netPerYear),
          group: c('contractHeading'),
        },
      ]}
      resultExtra={
        <div className="mt-5 border-t border-border pt-4">
          <p className="font-heading text-xl">{verdict}</p>
          <p className="mt-1 text-sm text-ink-body">
            {c('difference', { amount: formatMoneyWhole(Math.abs(result.differencePerYear)) })}
          </p>
        </div>
      }
      sendResult={sendResult}
    />
  );
}
