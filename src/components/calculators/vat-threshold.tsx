'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { CalculatorShell, ResultLine } from './calculator-shell';
import { parseSerbianNumber, useUrlState } from './use-url-state';
import { calculateVatThreshold } from '@/lib/calculators/pdv-prag';
import type { YearParameters } from '@/lib/calculators/parameters';
import { formatMoneyWhole } from '@/lib/i18n/format';

export function VatThresholdCalculator({ parameters }: { parameters: YearParameters }) {
  const t = useTranslations('calculators');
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
          <Field id="vat-revenue" label="Promet do sada" hint="Bez PDV-a, u dinarima." required>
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

          <Field id="vat-months" label="Na koliko meseci se taj promet odnosi" required>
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
            label="Očekivani promet po mesecu"
            hint="Ostavite prazno i uzećemo tempo do sada."
            optionalLabel="nije obavezno"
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
      result={
        <>
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted">
            {t('result')}
          </h3>
          {result.alreadyOver ? (
            <p className="mb-3 rounded-[var(--radius-sm)] border border-warning bg-warning-soft p-3 text-sm">
              Prag ste već prešli. Prijava za PDV je obavezna, rok je osam dana od prelaska.
            </p>
          ) : (
            <ResultLine
              label="Meseci do praga"
              value={
                result.monthsUntilThreshold === null
                  ? 'ne dostiže se'
                  : String(result.monthsUntilThreshold)
              }
              strong
            />
          )}
          <ResultLine label="Prag" value={formatMoneyWhole(result.threshold)} />
          <ResultLine label="Promet do sada" value={formatMoneyWhole(result.revenueSoFar)} />
          <ResultLine label="Tempo po mesecu" value={formatMoneyWhole(result.monthlyRate)} />
          <ResultLine
            label="Projekcija za dvanaest meseci"
            value={formatMoneyWhole(result.twelveMonthProjection)}
          />
          <ResultLine label="Ostalo do praga" value={formatMoneyWhole(result.remaining)} />
        </>
      }
    />
  );
}
