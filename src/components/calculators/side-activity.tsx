'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { CalculatorShell, ResultLine } from './calculator-shell';
import { parseSerbianNumber, useUrlState } from './use-url-state';
import { calculateSideActivity } from '@/lib/calculators/isplati-li-se';
import type { YearParameters } from '@/lib/calculators/parameters';
import { formatMoneyWhole, formatPercent } from '@/lib/i18n/format';

export function SideActivityCalculator({ parameters }: { parameters: YearParameters }) {
  const t = useTranslations('calculators');
  const [values, update, shareHref] = useUrlState({
    revenue: '150000',
    costs: '',
    fee: '4000',
    activity: parameters.flatTax.activities[0]?.code ?? '',
    group: 'I',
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
    'flat-tax': 'Paušal je povoljniji.',
    contract: 'Ugovor je povoljniji.',
    equal: 'Razlika je mala. Odlučite po administraciji, ne po novcu.',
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
          <Field id="side-revenue" label="Očekivani prihod, mesečno" required>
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

          <Field id="side-costs" label="Troškovi, mesečno" optionalLabel="nije obavezno">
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

          <Field id="side-activity" label="Delatnost" required>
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

          <Field id="side-fee" label="Knjigovodstvo, mesečno" optionalLabel="nije obavezno">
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

          <fieldset className="flex flex-col gap-3">
            <legend className="text-sm font-medium">Imate li zaposlenje na drugom mestu</legend>
            {(
              [
                ['yes', 'Da, osiguran sam kroz zaposlenje'],
                ['no', 'Ne'],
              ] as const
            ).map(([value, label]) => (
              <label key={value} className="flex items-center gap-3 text-sm">
                <input
                  type="radio"
                  name="employed"
                  value={value}
                  checked={values.employed === value}
                  onChange={() => update({ employed: value })}
                  className="size-5 accent-[var(--accent)]"
                />
                {label}
              </label>
            ))}
          </fieldset>
        </>
      }
      result={
        <>
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted">
            {t('result')}
          </h3>
          <p className="mb-3 font-heading text-xl">{verdict}</p>
          <ResultLine
            label="Paušal, ostaje mesečno"
            value={formatMoneyWhole(result.flatTax.netPerMonth)}
            note={`Efektivno ${formatPercent(result.flatTax.effectiveRate * 100)}`}
            strong
          />
          <ResultLine
            label="Ugovor, ostaje mesečno"
            value={formatMoneyWhole(result.contract.netPerMonth)}
            note={`Efektivno ${formatPercent(result.contract.effectiveRate * 100)}`}
            strong
          />
          <ResultLine
            label="Razlika na godišnjem nivou"
            value={formatMoneyWhole(Math.abs(result.differencePerYear))}
            note={result.better === 'flat-tax' ? 'u korist paušala' : 'u korist ugovora'}
          />
          <ResultLine
            label="Paušalne obaveze, mesečno"
            value={formatMoneyWhole(result.flatTax.monthlyObligation)}
          />
          <ResultLine
            label="Porez i doprinosi po ugovoru"
            value={formatMoneyWhole(result.contract.taxAndContributions)}
          />
        </>
      }
    />
  );
}
