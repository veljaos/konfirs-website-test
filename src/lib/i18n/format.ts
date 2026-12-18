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

/** `7. 12. 2026.` in Serbian, `7 December 2026` in English. */
export function formatDate(value: Date | string | number, locale: Locale = DEFAULT_LOCALE): string {
  const date = asDate(value);
  if (!date) return '';
  if (locale === 'en') {
    return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  }
  return `${date.getDate()}. ${date.getMonth() + 1}. ${date.getFullYear()}.`;
}

const SR_MONTHS = [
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

/** `7. decembar 2026.` for a reading date, where the long form reads better. */
export function formatDateLong(
  value: Date | string | number,
  locale: Locale = DEFAULT_LOCALE,
): string {
  const date = asDate(value);
  if (!date) return '';
  if (locale === 'en') return formatDate(date, locale);
  return `${date.getDate()}. ${SR_MONTHS[date.getMonth()]} ${date.getFullYear()}.`;
}

/** `7. 12. 2026. u 14.30` */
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
