'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/table';
import { CalculatorShell, ResultLine } from './calculator-shell';
import { parseSerbianNumber, useUrlState } from './use-url-state';
import { calculateFirstYear } from '@/lib/calculators/troskovi-prve-godine';
import type { YearParameters } from '@/lib/calculators/parameters';
import { formatMoneyWhole } from '@/lib/i18n/format';

const FORMS = [
  ['doo', 'd.o.o.'],
  ['pausal', 'Preduzetnik, paušal'],
  ['preduzetnik-knjige', 'Preduzetnik, knjige'],
] as const;

const MONTHS = [
  'januar',
  'februar',
  'mart',
  'april',
  'maj',
  'jun',
  'jul',
  'avgust',
  'septembar',
  'oktobar',
  'novembar',
  'decembar',
];

export function FirstYearCalculator({ parameters }: { parameters: YearParameters }) {
  const t = useTranslations('calculators');
  const [values, update, shareHref] = useUrlState({
    form: 'doo',
    month: '1',
    fee: '12000',
    activity: parameters.flatTax.activities[0]?.code ?? '',
    group: 'I',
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
          <Field id="fy-form" label="Pravna forma" required>
            {(props) => (
              <select
                {...props}
                value={values.form}
                onChange={(event) => update({ form: event.target.value })}
                className="min-h-11 w-full rounded-[var(--radius-sm)] border border-border-strong bg-bg-raised px-3"
              >
                {FORMS.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            )}
          </Field>

          <Field id="fy-month" label="Mesec osnivanja" required>
            {(props) => (
              <select
                {...props}
                value={values.month}
                onChange={(event) => update({ month: event.target.value })}
                className="min-h-11 w-full rounded-[var(--radius-sm)] border border-border-strong bg-bg-raised px-3"
              >
                {MONTHS.map((label, index) => (
                  <option key={label} value={index + 1}>
                    {label}
                  </option>
                ))}
              </select>
            )}
          </Field>

          {values.form === 'pausal' ? (
            <Field id="fy-activity" label="Delatnost" required>
              {(props) => (
                <select
                  {...props}
                  value={values.activity}
                  onChange={(event) => update({ activity: event.target.value })}
                  className="min-h-11 w-full rounded-[var(--radius-sm)] border border-border-strong bg-bg-raised px-3"
                >
                  {parameters.flatTax.activities.map((activity) => (
                    <option key={activity.code} value={activity.code}>
                      {activity.code} · {activity.label}
                    </option>
                  ))}
                </select>
              )}
            </Field>
          ) : null}

          <Field id="fy-fee" label="Knjigovodstvo, mesečno" optionalLabel="nije obavezno">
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
            label="Neto zarada jednog zaposlenog"
            hint="Ostavite prazno ako nemate zaposlene."
            optionalLabel="nije obavezno"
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
      result={
        <>
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted">
            {t('result')}
          </h3>
          <ResultLine
            label="Ukupno do kraja godine"
            value={formatMoneyWhole(result.total)}
            strong
          />
          <ResultLine label="Jednokratno" value={formatMoneyWhole(result.oneOffTotal)} />
          <ResultLine
            label="Mesečno"
            value={formatMoneyWhole(result.monthlyTotal)}
            note={`Računato za ${result.monthsCounted} meseci`}
          />

          <Table className="mt-5">
            <THead>
              <TR>
                <TH>Stavka</TH>
                <TH>Iznos</TH>
                <TH>Kako</TH>
              </TR>
            </THead>
            <TBody>
              {result.lines.map((line) => (
                <TR key={line.label}>
                  <TD>{line.label}</TD>
                  <TD className="tabular">{formatMoneyWhole(line.amount)}</TD>
                  <TD className="text-muted">
                    {line.cadence === 'once' ? 'jednokratno' : `mesečno × ${line.months}`}
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </>
      }
    />
  );
}
