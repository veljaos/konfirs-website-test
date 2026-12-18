'use client';

import * as React from 'react';
import { useTranslations } from 'next-intl';
import { ChoiceChip, ChoiceGroup } from '@/components/ui/choice-chip';
import { Alert } from '@/components/ui/alert';
import { convertCurrency } from '@/lib/calculators/kursna-lista';
import { formatDate, formatNumber } from '@/lib/i18n/format';
import { CalculatorShell } from './calculator-shell';
import { MoneyInput } from './money-input';
import { Segmented } from './segmented';
import { parseSerbianNumber, useUrlState } from './use-url-state';
import type { CalculatorProps } from './types';

/** The currencies most invoices in Serbia are written in. */
const CURRENCIES = ['EUR', 'USD', 'CHF', 'GBP'] as const;

/**
 * Conversion at the National Bank's middle rate, and the list itself below
 * it.
 *
 * The rate is read from the database by the page and handed down as data.
 * This component never calls the bank, and with no list stored it says so
 * rather than printing a figure it cannot stand behind.
 */
export function CurrencyCalculator({
  rates,
  sendResult,
  questionnaireHref,
  asked,
}: CalculatorProps) {
  const c = useTranslations('calc.currency');
  const frame = useTranslations('calculators');
  const [values, update, shareHref] = useUrlState({
    amount: '100',
    currency: 'EUR',
    direction: 'toRsd',
  });

  const result = React.useMemo(
    () =>
      convertCurrency(
        {
          amount: parseSerbianNumber(values.amount),
          currency: values.currency,
          direction: values.direction === 'fromRsd' ? 'fromRsd' : 'toRsd',
        },
        rates ?? null,
      ),
    [values.amount, values.currency, values.direction, rates],
  );

  const toRsd = values.direction !== 'fromRsd';
  const from = toRsd ? values.currency : 'RSD';
  const to = toRsd ? 'RSD' : values.currency;
  const decimals = to === 'RSD' ? 2 : 2;

  const shell = (
    <CalculatorShell
      questionnaireHref={questionnaireHref}
      asked={asked}
      shareHref={shareHref}
      onReset={() => update({ amount: '', currency: 'EUR', direction: 'toRsd' })}
      assumptions={result.assumptions}
      inputs={
        <>
          <ChoiceGroup legend={c('currency')}>
            {CURRENCIES.map((code) => (
              <ChoiceChip
                key={code}
                name="currency"
                value={code}
                label={code}
                checked={values.currency === code}
                onChange={() => update({ currency: code })}
              />
            ))}
          </ChoiceGroup>

          <Segmented
            name="direction"
            legend={c('direction')}
            value={toRsd ? 'toRsd' : 'fromRsd'}
            options={[
              { value: 'toRsd', label: c('toRsd', { currency: values.currency }) },
              { value: 'fromRsd', label: c('fromRsd', { currency: values.currency }) },
            ]}
            onChange={(direction) => update({ direction })}
          />

          <MoneyInput
            id="fx-amount"
            label={c('amount', { currency: from })}
            value={values.amount}
            onValueChange={(amount) => update({ amount })}
            currency={from}
            clearLabel={frame('clearAmount')}
            required
          />
        </>
      }
      rows={
        result.converted === null
          ? []
          : [
              {
                label: c('converted', { currency: to }),
                value: `${formatNumber(result.converted, { decimals })} ${to}`,
                strong: true,
              },
              {
                label: c('middle', { currency: values.currency, unit: String(result.unit) }),
                value: formatNumber(result.middle ?? 0, { decimals: 4 }),
              },
              ...(result.buying === null
                ? []
                : [{ label: c('buying'), value: formatNumber(result.buying, { decimals: 4 }) }]),
              ...(result.selling === null
                ? []
                : [{ label: c('selling'), value: formatNumber(result.selling, { decimals: 4 }) }]),
              {
                label: c('listDate'),
                value: result.date ? formatDate(result.date) : '',
                note:
                  result.listNumber === null
                    ? undefined
                    : c('listNumber', { number: String(result.listNumber) }),
              },
            ]
      }
      resultExtra={
        result.converted === null ? (
          <Alert tone="warning">
            <p>{rates ? c('currencyMissing', { currency: values.currency }) : c('noList')}</p>
          </Alert>
        ) : null
      }
      sendResult={sendResult}
    />
  );

  return (
    <>
      {shell}
      {rates && rates.rates.length > 0 ? (
        <section className="mt-12">
          <h2 className="text-h4 font-heading">{c('listHeading')}</h2>
          <p className="text-small text-ink-muted mt-1">
            {c('listOn', { date: formatDate(rates.date) })}
          </p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-start text-sm">
              <caption className="sr-only">{c('listOn', { date: formatDate(rates.date) })}</caption>
              <thead>
                <tr className="text-ink-muted border-border border-b">
                  <th scope="col" className="py-2 pe-4 text-start font-medium">
                    {c('colCurrency')}
                  </th>
                  <th scope="col" className="py-2 pe-4 text-end font-medium">
                    {c('colUnit')}
                  </th>
                  <th scope="col" className="py-2 pe-4 text-end font-medium">
                    {c('buying')}
                  </th>
                  <th scope="col" className="py-2 pe-4 text-end font-medium">
                    {c('colMiddle')}
                  </th>
                  <th scope="col" className="py-2 text-end font-medium">
                    {c('selling')}
                  </th>
                </tr>
              </thead>
              <tbody className="tabular">
                {rates.rates.map((rate) => (
                  <tr key={rate.currency} className="border-border/60 border-b">
                    <th scope="row" className="py-2 pe-4 text-start font-normal">
                      {rate.currency}
                    </th>
                    <td className="py-2 pe-4 text-end">{rate.unit}</td>
                    <td className="py-2 pe-4 text-end">
                      {rate.buying ? formatNumber(Number(rate.buying), { decimals: 4 }) : '—'}
                    </td>
                    <td className="py-2 pe-4 text-end">
                      {formatNumber(Number(rate.middle), { decimals: 4 })}
                    </td>
                    <td className="py-2 text-end">
                      {rate.selling ? formatNumber(Number(rate.selling), { decimals: 4 }) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </>
  );
}
