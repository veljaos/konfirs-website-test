'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { CalculatorShell, ResultLine } from './calculator-shell';
import { parseSerbianNumber, useUrlState } from './use-url-state';
import { calculateSalary } from '@/lib/calculators/neto-bruto';
import type { YearParameters } from '@/lib/calculators/parameters';
import { formatMoneyWhole, formatPercent } from '@/lib/i18n/format';

export function SalaryCalculator({ parameters }: { parameters: YearParameters }) {
  const t = useTranslations('calculators');
  const [values, update, shareHref] = useUrlState({ amount: '100000', direction: 'gross-to-net' });

  const amount = parseSerbianNumber(values.amount);
  const direction = values.direction === 'net-to-gross' ? 'net-to-gross' : 'gross-to-net';
  const result = React.useMemo(
    () => calculateSalary({ amount, direction }, parameters),
    [amount, direction, parameters],
  );

  return (
    <CalculatorShell
      year={parameters.year}
      confirmed={parameters.confirmed}
      shareHref={shareHref}
      onReset={() => update({ amount: '', direction: 'gross-to-net' })}
      assumptions={[
        'Redovan radni odnos, bez poreskih olakšica i bez subvencija.',
        'Doprinosi se računaju na osnovicu između najniže i najviše propisane.',
        'Ne uključuje naknadu za prevoz, obroke ni druga primanja.',
      ]}
      inputs={
        <>
          <fieldset className="flex flex-col gap-3">
            <legend className="text-sm font-medium">Šta unosite</legend>
            {(
              [
                ['gross-to-net', 'Bruto, tražim neto'],
                ['net-to-gross', 'Neto, tražim bruto'],
              ] as const
            ).map(([value, label]) => (
              <label key={value} className="flex items-center gap-3 text-sm">
                <input
                  type="radio"
                  name="direction"
                  value={value}
                  checked={direction === value}
                  onChange={() => update({ direction: value })}
                  className="size-5 accent-[var(--accent)]"
                />
                {label}
              </label>
            ))}
          </fieldset>

          <Field
            id="salary-amount"
            label={direction === 'gross-to-net' ? 'Bruto zarada, mesečno' : 'Neto zarada, mesečno'}
            hint="U dinarima. Unesite samo cifre."
            required
          >
            {(props) => (
              <Input
                {...props}
                value={values.amount}
                inputMode="numeric"
                onChange={(event) => update({ amount: event.target.value })}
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
          <ResultLine label="Neto, na račun" value={formatMoneyWhole(result.net)} strong />
          <ResultLine label="Bruto zarada" value={formatMoneyWhole(result.gross)} />
          <ResultLine
            label="Porez na zaradu"
            value={formatMoneyWhole(result.incomeTax)}
            note={`Neoporezivo: ${formatMoneyWhole(parameters.salary.taxFreeAmount)}`}
          />
          <ResultLine
            label="Doprinosi, zaposleni"
            value={formatMoneyWhole(result.employee.total)}
          />
          <ResultLine
            label="Doprinosi, poslodavac"
            value={formatMoneyWhole(result.employer.total)}
          />
          <ResultLine
            label="Ukupan trošak poslodavca"
            value={formatMoneyWhole(result.employerCost)}
            strong
          />
          <ResultLine
            label="Od toga stiže zaposlenom"
            value={formatPercent(result.netShareOfCost * 100)}
          />
          {result.notes.baseAtFloor ? (
            <p className="mt-3 text-sm text-muted">
              Doprinosi su obračunati na najnižu osnovicu od{' '}
              {formatMoneyWhole(parameters.salary.minimumBase)}, jer je zarada niža od nje.
            </p>
          ) : null}
          {result.notes.baseAtCeiling ? (
            <p className="mt-3 text-sm text-muted">
              Doprinosi su obračunati na najvišu osnovicu od{' '}
              {formatMoneyWhole(parameters.salary.maximumBase)}.
            </p>
          ) : null}
        </>
      }
    />
  );
}
