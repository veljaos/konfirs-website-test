/**
 * Serbian number, money and date formatting, written out rather than left to
 * Intl: the house style is fixed (1.234,56 and 07.12.2026.) and must not
 * drift when an ICU data table changes under us.
 */

import { calendarDay, SITE_TIME_ZONE } from '@/lib/time/day';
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
 * `19.12.2026.`, in Serbian and in English. The only form a full date has.
 *
 * Two digits, a dot, two digits, a dot, four digits, a dot, and no spaces.
 * Veljko's decision in round 7b, and in round 12 for English too: a reader
 * who changes the language sees the same date, not a second way to write it.
 * A day without its year may stand in words, "31. decembra", because that is
 * a sentence and not a date.
 *
 * The day is the day in Serbia, whatever the clock of the server says.
 */
export function formatDate(
  value: Date | string | number,
  _locale: Locale = DEFAULT_LOCALE,
): string {
  // Midnight without a zone is a calendar day somebody wrote down, and a
  // calendar day is not a moment to be moved into another zone.
  const written =
    typeof value === 'string' ? /^(\d{4}-\d{2}-\d{2})(?:T00:00:00)?$/.exec(value) : null;
  return formatDay(written?.[1] ?? calendarDay(value));
}

/** The same for a calendar day, `2026-12-19`, which has no time zone to be read in. */
export function formatDay(day: string, _locale: Locale = DEFAULT_LOCALE): string {
  return day ? `${day.split('-').reverse().join('.')}.` : '';
}

/** `19.12.2026. u 14.30`, and in English `19.12.2026., 14:30`. */
export function formatDateTime(
  value: Date | string | number,
  locale: Locale = DEFAULT_LOCALE,
): string {
  const date = asDate(value);
  if (!date) return '';
  const time = new Intl.DateTimeFormat('en-GB', {
    timeZone: SITE_TIME_ZONE,
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
  if (locale === 'en') return `${formatDate(date, locale)}, ${time}`;
  return `${formatDate(date, locale)} u ${time.replace(':', '.')}`;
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
