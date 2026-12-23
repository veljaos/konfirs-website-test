/**
 * Serbian number, money and date formatting, written out rather than left to
 * Intl: the house style is fixed (1.234,56 and 7. 12. 2026.) and must not
 * drift when an ICU data table changes under us.
 */

import { DEFAULT_LOCALE, type Locale } from './locales';

const SR_DECIMAL = ',';
const SR_GROUP = '.';

export interface NumberOptions {
  /** Digits after the decimal mark. Default 0, or 2 for money. */
  decimals?: number;
  /** Group thousands. Default true. */
  group?: boolean;
}

export function formatNumber(
  value: number,
  { decimals = 0, group = true }: NumberOptions = {},
  locale: Locale = DEFAULT_LOCALE,
): string {
  if (!Number.isFinite(value)) return '';
  if (locale === 'en') {
    return value.toLocaleString('en-GB', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
      useGrouping: group,
    });
  }

  const negative = value < 0;
  const fixed = Math.abs(value).toFixed(decimals);
  const [whole = '0', fraction] = fixed.split('.');
  const grouped = group ? whole.replace(/\B(?=(\d{3})+(?!\d))/g, SR_GROUP) : whole;
  const body = fraction ? `${grouped}${SR_DECIMAL}${fraction}` : grouped;
  return negative ? `-${body}` : body;
}

/**
 * Currency goes after the amount: `1.234,56 RSD`.
 *
 * The locale is the second argument in every function here, currency last,
 * so that `formatMoney(total, locale)` cannot quietly pass a language where a
 * currency was meant and print `2.900 sr`.
 */
/**
 * An amount never breaks across two lines.
 *
 * The space between the figure and the currency is a non-breaking one, so
 * "18.000 RSD" cannot end a line with "18.000" and begin the next with
 * "RSD". It is written here rather than as a CSS rule at each of the thirty
 * places an amount is printed.
 */
const NBSP = '\u00a0';

export function formatMoney(
  value: number,
  locale: Locale = DEFAULT_LOCALE,
  currency = 'RSD',
): string {
  return `${formatNumber(value, { decimals: 2 }, locale)}${NBSP}${currency}`;
}

/** Whole dinars, the way a price is written on a page: `12.000 RSD`. */
export function formatMoneyWhole(
  value: number,
  locale: Locale = DEFAULT_LOCALE,
  currency = 'RSD',
): string {
  return `${formatNumber(value, { decimals: 0 }, locale)}${NBSP}${currency}`;
}

export function formatPercent(value: number, locale: Locale = DEFAULT_LOCALE): string {
  return `${formatNumber(value, { decimals: value % 1 === 0 ? 0 : 2 }, locale)}%`;
}

function asDate(value: Date | string | number): Date | null {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * `19.12.2026.` in Serbian, `19.12.2026` in English. The only date form.
 *
 * Veljko's decision in round 7b. It used to be `7. 12. 2026.`, with spaces
 * and without the leading zeros, and there was a second, long form beside it
 * (`7. decembar 2026.`) that some pages used and others did not. Two forms
 * is how a third one appears: a page that formats a date by hand looks right
 * next to one of them and wrong next to the other.
 *
 * So there is one function and one shape: two digits, a dot, two digits, a
 * dot, four digits, and in Serbian a dot after the year, because in Serbian
 * the year is an ordinal and the dot is part of the word. English drops that
 * last dot and nothing else.
 *
 * The day is read in `Europe/Belgrade` by whoever passes the value; this
 * prints what it is given.
 */
export function formatDate(value: Date | string | number, locale: Locale = DEFAULT_LOCALE): string {
  const date = asDate(value);
  if (!date) return '';
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = String(date.getFullYear());
  return locale === 'en' ? `${day}.${month}.${year}` : `${day}.${month}.${year}.`;
}

/** The same for a calendar day, `2026-12-19`, which has no time zone to be read in. */
export function formatDay(day: string, locale: Locale = DEFAULT_LOCALE): string {
  const written = day.split('-').reverse().join('.');
  return locale === 'en' || !written ? written : `${written}.`;
}

/** `19.12.2026. u 14.30` */
export function formatDateTime(
  value: Date | string | number,
  locale: Locale = DEFAULT_LOCALE,
): string {
  const date = asDate(value);
  if (!date) return '';
  const time = `${String(date.getHours()).padStart(2, '0')}.${String(date.getMinutes()).padStart(2, '0')}`;
  if (locale === 'en') return `${formatDate(date, locale)}, ${time.replace('.', ':')}`;
  return `${formatDate(date, locale)} u ${time}`;
}

/** The ISO form a `<time datetime>` attribute and a sitemap need. */
export function isoDate(value: Date | string | number): string {
  return asDate(value)?.toISOString() ?? '';
}

/**
 * A typed amount, grouped as it is typed.
 *
 * Somebody entering 1250000 should see 1.250.000 before they have finished,
 * because that is how the figure is read back to them everywhere else on the
 * site. What is pasted in is accepted as it comes: dots, spaces,
 * non-breaking spaces, a comma as the decimal.
 *
 * It never reorders or rounds: it groups the whole part and leaves the
 * decimals the way they were typed, so a half-written "1.250," stays
 * half-written rather than jumping to "1.250".
 */
export function groupThousands(input: string): string {
  if (!input) return '';
  const cleaned = input.replace(/[^\d,]/g, '');
  const [whole = '', ...rest] = cleaned.split(',');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  if (rest.length === 0) return grouped;
  // Only the first comma is a decimal mark; anything after it is a typo.
  return `${grouped},${rest.join('').slice(0, 2)}`;
}
