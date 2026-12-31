import type { Locale } from '@/lib/i18n/locales';
import { figuresOf } from './group';
import { FIGURES, inForceOn, periodsOf } from './history';
import type { NamedValue, YearParameters } from './parameters';

/**
 * Amounts inside a text, taken from the yearly table.
 *
 * A lesson that says how much a daily allowance is would be wrong a year
 * later, and nobody would know which lessons to open. So the author writes
 * `{{iznos:dnevnica-zemlja}}`, and a reader sees what the table says for the
 * day of reading. The keys are on the screen "Vrednosti kroz vreme".
 */
const AMOUNT = /\{\{\s*iznos\s*:\s*([\p{L}\d._-]+)\s*\}\}/gu;

export interface Amount {
  /** With its unit, as it stands in a sentence. */
  written: string;
  /** Nobody has checked it yet. */
  unread: boolean;
}

export type Amounts = ReadonlyMap<string, Amount>;

type Unit = NonNullable<NamedValue['unit']>;

/** "1 dinar, 2 dinara, 11 dinara, 21 dinar", and the same for the euro. */
export function writtenAmount(value: number, unit: Unit, locale: Locale): string {
  const number = new Intl.NumberFormat(locale === 'en' ? 'en-GB' : 'sr-Latn-RS', {
    maximumFractionDigits: 2,
  }).format(value);
  if (unit === 'percent') return `${number}%`;
  if (unit === 'number') return number;
  if (locale === 'en') return `${unit === 'eur' ? 'EUR' : 'RSD'} ${number}`;
  const whole = Number.isInteger(value);
  if (whole && value % 10 === 1 && value % 100 !== 11)
    return `${number} ${unit === 'eur' ? 'evro' : 'dinar'}`;
  return `${number} ${unit === 'eur' ? 'evra' : 'dinara'}`;
}

/** Everything a text may name, as it applies on a day. */
export function amountsOn(rows: YearParameters[], day: string, locale: Locale): Amounts {
  const out = new Map<string, Amount>();
  const now = inForceOn(
    periodsOf(rows, () => 'admin'),
    day,
  );
  for (const figure of FIGURES) {
    const value = now?.values[figure.key];
    if (typeof value !== 'number' || !Number.isFinite(value)) continue;
    out.set(figure.key, {
      written: writtenAmount(value, figure.unit, locale),
      unread: !now?.confirmed,
    });
  }
  const groups = new Set(rows.flatMap((row) => (row.values ?? []).map((one) => one.group ?? '')));
  for (const group of groups) {
    for (const figure of figuresOf(rows, group, day)) {
      if (!figure.now) continue;
      out.set(figure.key, {
        written: writtenAmount(figure.now.value, figure.kind, locale),
        unread: figure.now.unread,
      });
    }
  }
  return out;
}

/** The keys a text names, once each, however deep they are. */
export function amountKeys(value: unknown): string[] {
  const found = new Set<string>();
  const walk = (one: unknown): void => {
    if (typeof one === 'string') for (const hit of one.matchAll(AMOUNT)) found.add(hit[1]!);
    else if (Array.isArray(one)) one.forEach(walk);
    else if (one && typeof one === 'object') Object.values(one).forEach(walk);
  };
  walk(value);
  return [...found];
}

/** The same value with every amount written in. */
export function fillAmounts<T>(value: T, amounts: Amounts, missing = 'iznos nije upisan'): T {
  const walk = (one: unknown): unknown => {
    if (typeof one === 'string') {
      return one.includes('{{')
        ? one.replace(AMOUNT, (_all, key: string) => amounts.get(key)?.written ?? `(${missing})`)
        : one;
    }
    if (Array.isArray(one)) return one.map(walk);
    if (one && typeof one === 'object' && Object.getPrototypeOf(one) === Object.prototype) {
      return Object.fromEntries(Object.entries(one).map(([key, inner]) => [key, walk(inner)]));
    }
    return one;
  };
  return walk(value) as T;
}
