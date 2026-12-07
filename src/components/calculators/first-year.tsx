'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { CalculatorShell } from './calculator-shell';
import { parseSerbianNumber, useUrlState } from './use-url-state';
import { calculateFirstYear } from '@/lib/calculators/troskovi-prve-godine';
import type { CalculatorProps } from './types';
import { formatMoneyWhole } from '@/lib/i18n/format';
import { monthNames } from '@/lib/i18n/months';

const FORMS = [
  ['doo', 'formDoo'],
  ['pausal', 'formPausal'],
  ['preduzetnik-knjige', 'formKnjige'],
] as const;

export function FirstYearCalculator({ parameters, sendResult }: CalculatorProps) {
  const c = useTranslations('calc.firstYear');
  const lines = useTranslations('calc.lines');
  const optional = useTranslations('calc');
  const common = useTranslations('common');
  const months = monthNames(common('months'));

  const [values, update, shareHref] = useUrlState({
    form: 'doo',
    month: '1',
    fee: '12000',
    activity: parameters.flatTax.activities[0]?.code ?? '',
    group: parameters.flatTax.municipalityGroups[0]?.group ?? 'I',
    salary: '',
  });

  const result = React.useMemo(
    () =>
      calculateFirstYear(
        {
          form: values.form as 'doo' | 'pausal' | 'preduzetnik-knjige',
          startMonth: Number(values.month) || 1,
          accountingFee: parseSerbianNumber(values.fee),
          activityCode: values.activity,
          municipalityGroup: values.group,
          employeeNetSalary: parseSerbianNumber(values.salary),
        },
        parameters,
      ),
    [values, parameters],
  );

  return (
    <CalculatorShell
      year={parameters.year}
      confirmed={parameters.confirmed}
      shareHref={shareHref}
      onReset={() => update({ form: 'doo', month: '1', fee: '', salary: '' })}
      assumptions={result.assumptions}
      inputs={
        <>
          <Field id="fy-form" label={c('form')} required>
            {(props) => (
              <Select
                {...props}
                value={values.form}
                onChange={(event) => update({ form: event.target.value })}
              >
                {FORMS.map(([value, key]) => (
                  <option key={value} value={value}>
                    {c(key)}
                  </option>
                ))}
              </Select>
            )}
          </Field>

          <Field id="fy-month" label={c('startMonth')} required>
            {(props) => (
              <Select
                {...props}
                value={values.month}
                onChange={(event) => update({ month: event.target.value })}
              >
                {months.map((label, index) => (
                  <option key={label} value={index + 1}>
                    {label}
                  </option>
                ))}
              </Select>
            )}
          </Field>

          {values.form === 'pausal' ? (
            <Field id="fy-activity" label={c('activity')} required>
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
          ) : null}

          <Field
            id="fy-fee"
            label={c('fee')}
            hint={c('feeHint')}
            optionalLabel={optional('optional')}
          >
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

          <Field
            id="fy-salary"
            label={c('employeeNet')}
            hint={c('employeeNetHint')}
            optionalLabel={optional('optional')}
          >
            {(props) => (
              <Input
                {...props}
                value={values.salary}
                inputMode="numeric"
                onChange={(event) => update({ salary: event.target.value })}
                className="tabular"
              />
            )}
          </Field>
        </>
      }
      rows={[
        { label: c('resultTotal'), value: formatMoneyWhole(result.total), strong: true },
        { label: c('resultOneOff'), value: formatMoneyWhole(result.oneOffTotal) },
        {
          label: c('resultMonthly'),
          value: formatMoneyWhole(result.monthlyTotal),
          note: c('monthsNote', { months: result.monthsCounted }),
        },
        ...result.lines.map((line) => ({
          label: lines(line.label),
          value: formatMoneyWhole(line.amount),
          note:
            line.cadence === 'once'
              ? lines('once')
              : lines('monthly', { months: line.months ?? result.monthsCounted }),
          group: c('linesHeading'),
        })),
      ]}
      sendResult={sendResult}
    />
  );
}
