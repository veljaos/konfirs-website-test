'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Field } from '@/components/ui/field';
import { Select } from '@/components/ui/select';
import { CalculatorShell } from './calculator-shell';
import { QuickAmounts } from './quick-amounts';
import { MoneyInput } from './money-input';
import { parseSerbianNumber, useUrlState } from './use-url-state';
import { calculateSideActivity } from '@/lib/calculators/isplati-li-se';
import type { CalculatorProps } from './types';
import { formatMoneyWhole, formatPercent, groupThousands } from '@/lib/i18n/format';

export function SideActivityCalculator({
  parameters,
  sendResult,
  questionnaireHref,
  asked,
  quickAmounts = [],
}: CalculatorProps) {
  const c = useTranslations('calc.side');
  const optional = useTranslations('calc');
  const shell = useTranslations('calculators');
  const [values, update, shareHref] = useUrlState({
    revenue: groupThousands('150000'),
    costs: '',
    fee: groupThousands('4000'),
    activity: parameters.flatTax.activities[0]?.code ?? '',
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
      questionnaireHref={questionnaireHref}
      asked={asked}
      year={parameters.year}
      confirmed={parameters.confirmed}
      shareHref={shareHref}
      onReset={() => update({ revenue: '', costs: '', fee: '', employed: 'yes' })}
      assumptions={result.assumptions}
      inputs={
        <>
          <QuickAmounts
            amounts={quickAmounts}
            current={values.revenue}
            onPick={(amount) => {
              update({ revenue: groupThousands(String(amount)) });
            }}
            label={shell('quickAmounts')}
          />

          <MoneyInput
            id="side-revenue"
            label={c('revenue')}
            hint={c('revenueHint')}
            value={values.revenue}
            onValueChange={(revenue) => update({ revenue })}
            clearLabel={shell('clearAmount')}
            required
          />

          <MoneyInput
            id="side-costs"
            label={c('costs')}
            hint={c('costsHint')}
            optionalLabel={optional('optional')}
            value={values.costs}
            onValueChange={(costs) => update({ costs })}
            clearLabel={shell('clearAmount')}
          />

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

          <MoneyInput
            id="side-fee"
            label={c('fee')}
            optionalLabel={optional('optional')}
            value={values.fee}
            onValueChange={(fee) => update({ fee })}
            clearLabel={shell('clearAmount')}
          />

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
