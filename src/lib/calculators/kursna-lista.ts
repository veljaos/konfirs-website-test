import type { StoredList } from '@/lib/nbs/store';

/**
 * Converting between dinars and a foreign currency at the National Bank's
 * middle rate.
 *
 * The rate is never fetched here and never guessed: it comes from the list
 * stored by the scheduled job, with the date that list applies to, and the
 * answer carries that date so a reader always knows which day they are
 * looking at. With no list stored, there is no answer — not a zero.
 */

export interface CurrencyInput {
  amount: number;
  /** ISO code of the foreign currency, e.g. EUR. */
  currency: string;
  /** `toRsd` converts the foreign amount into dinars, `fromRsd` the other way. */
  direction: 'toRsd' | 'fromRsd';
}

export interface CurrencyResult {
  /** Null when the list holds no such currency, or no list is stored at all. */
  converted: number | null;
  /** The middle rate for one unit of the currency, as a number. */
  middle: number | null;
  /** How many units the bank quotes the rate for. Usually one. */
  unit: number;
  buying: number | null;
  selling: number | null;
  /** The day the list applies to. */
  date: string | null;
  /** The list's number within its year, when the bank sends one. */
  listNumber: number | null;
  assumptions: string[];
}

function toNumber(value: string | null): number | null {
  if (value === null) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function convertCurrency(input: CurrencyInput, list: StoredList | null): CurrencyResult {
  const empty: CurrencyResult = {
    converted: null,
    middle: null,
    unit: 1,
    buying: null,
    selling: null,
    date: null,
    listNumber: null,
    assumptions: ['middleRate'],
  };
  if (!list) return empty;

  const rate = list.rates.find((item) => item.currency === input.currency.toUpperCase());
  if (!rate) return { ...empty, date: list.date, listNumber: list.number };

  const middle = toNumber(rate.middle);
  if (middle === null || middle <= 0) return { ...empty, date: list.date, listNumber: list.number };

  const perUnit = middle / rate.unit;
  const amount = Number.isFinite(input.amount) ? input.amount : 0;

  return {
    converted: input.direction === 'toRsd' ? amount * perUnit : amount / perUnit,
    middle,
    unit: rate.unit,
    buying: toNumber(rate.buying),
    selling: toNumber(rate.selling),
    date: list.date,
    listNumber: list.number,
    assumptions: ['middleRate'],
  };
}
