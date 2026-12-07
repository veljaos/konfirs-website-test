'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { CalculatorShell, ResultLine } from './calculator-shell';
import { parseSerbianNumber, useUrlState } from './use-url-state';
import { calculateFlatTax } from '@/lib/calculators/pausalni-porez';
import type { YearParameters } from '@/lib/calculators/parameters';
import { formatMoneyWhole, formatNumber } from '@/lib/i18n/format';

export function FlatTaxCalculator({ parameters }: { parameters: YearParameters }) {
  const t = useTranslations('calculators');
  const firstActivity = parameters.flatTax.activities[0]?.code ?? '';
  const [values, update, shareHref] = useUrlState({
    activity: firstActivity,
    group: parameters.flatTax.municipalityGroups[0]?.group ?? 'I',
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
      onReset={() => update({ activity: firstActivity, group: 'I', revenue: '' })}
      assumptions={result.assumptions}
      inputs={
        <>
          <Field id="flat-activity" label="Delatnost" required>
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

          <Field
            id="flat-group"
            label="Grupa opštine"
            hint="Grupa u koju je opština razvrstana. Ako ne znate, pišite nam i proverićemo."
            required
          >
            {(props) => (
              <select
                {...props}
                value={values.group}
                onChange={(event) => update({ group: event.target.value })}
                className="min-h-11 w-full rounded-[var(--radius-sm)] border border-border-strong bg-bg-raised px-3"
              >
                {parameters.flatTax.municipalityGroups.map((group) => (
                  <option key={group.group} value={group.group}>
                    {group.group} · koeficijent {formatNumber(group.coefficient, { decimals: 1 })}
                  </option>
                ))}
              </select>
            )}
          </Field>

          <Field
            id="flat-revenue"
            label="Promet od početka godine"
            hint="Za brojač limita. Ostavite prazno ako ne znate."
            optionalLabel="nije obavezno"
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
      result={
        <>
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted">
            {t('result')}
          </h3>
          <ResultLine
            label="Mesečno, ukupno"
            value={formatMoneyWhole(result.monthlyTotal)}
            strong
          />
          <ResultLine label="Osnovica" value={formatMoneyWhole(result.base)} />
          <ResultLine label="Porez" value={formatMoneyWhole(result.incomeTax)} />
          <ResultLine label="PIO" value={formatMoneyWhole(result.pension)} />
          <ResultLine label="Zdravstvo" value={formatMoneyWhole(result.health)} />
          <ResultLine label="Godišnje" value={formatMoneyWhole(result.yearlyTotal)} />

          <div className="mt-5 border-t border-border pt-4">
            <p className="text-sm font-medium">Limit prihoda</p>
            <p className="mt-1 text-sm text-muted">
              Ostalo do limita: {formatMoneyWhole(result.limit.remaining)} od{' '}
              {formatMoneyWhole(result.limit.revenueLimit)}
            </p>
            <div
              className="mt-2 h-2 w-full overflow-hidden rounded-full bg-bg-sunken"
              role="progressbar"
              aria-valuenow={usedPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Iskorišćen deo limita"
            >
              <div
                className={result.limit.exceeded ? 'h-full bg-danger' : 'h-full bg-accent'}
                style={{ width: `${usedPercent}%` }}
              />
            </div>
            {result.limit.exceeded ? (
              <p className="mt-2 text-sm font-medium text-danger">
                Limit je prešao. Paušal se gubi, prelazi se na knjige.
              </p>
            ) : null}
          </div>

          {!result.found.activity ? (
            <p className="mt-4 text-sm text-muted">
              Za ovu delatnost nemamo polaznu osnovicu u tabeli. Pošaljite upitnik i reći ćemo tačan
              iznos.
            </p>
          ) : null}
        </>
      }
    />
  );
}
