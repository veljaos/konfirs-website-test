import { formatDate, formatMoneyWhole } from '@/lib/i18n/format';
import type { Locale } from '@/lib/i18n/locales';
import { vatOn, type Figure, type Period } from './model';
import type { PriceView } from './store';

/**
 * A price as it stands on the page, for both readers at once.
 *
 * A company compares the price without VAT, because it takes the VAT back.
 * A person pays it, so the figure they need is the one with it. Both are
 * written into the page and one of them is shown, by the switch above the
 * prices, so the page is the same for everybody and can be kept.
 */
export interface Amounts {
  /** "12.000 RSD", or the word that stands for a number. */
  net: string;
  /** With VAT. Null where there is no number, or no VAT. */
  gross: string | null;
}

export interface PriceWords {
  regular: Amounts;
  client: Amounts | null;
  /** "Za klijente Konfirsa besplatno za jednu osobu". */
  clientFree: string | null;
  /** "mesečno", "godišnje", or nothing for what is paid once. */
  per: string | null;
  trial: boolean;
  /** "do 10 osoba". */
  upTo: string | null;
  /** "Ova cena važi do 01.03.2027." */
  until: string | null;
  /** Whether there is a number at all. */
  amount: boolean;
}

type T = (key: string, values?: Record<string, string | number>) => string;

export function pricePrinter(t: T, locale: Locale, vatRegistered: boolean) {
  const figure = (value: Figure): Amounts => {
    if (value.amount === null) {
      const word =
        value.kind === 'included' ? 'included' : value.kind === 'none' ? 'no' : 'onRequest';
      return { net: t(`prices.${word}`), gross: null };
    }
    const write = (amount: number) => {
      const money = formatMoneyWhole(amount, locale);
      return value.kind === 'from' ? t('prices.from', { amount: money }) : money;
    };
    return {
      net: write(value.amount),
      gross: vatRegistered ? write(value.amount + vatOn(value.amount, true)) : null,
    };
  };
  const per = (period: Period): string | null =>
    period === 'month' ? t('prices.perMonth') : period === 'year' ? t('prices.perYear') : null;

  return {
    figure,
    amount: (value: number): Amounts => figure({ kind: 'amount', amount: value }),
    per,
    view(view: PriceView): PriceWords {
      return {
        regular: figure(view.regular),
        client: view.client && view.regular.amount !== null ? figure(view.client) : null,
        clientFree: view.clientFree > 0 ? t('prices.clientFree', { count: view.clientFree }) : null,
        per: view.regular.amount === null ? null : per(view.period),
        trial: view.trial,
        upTo: view.upTo ? t('prices.upTo', { count: view.upTo }) : null,
        until: view.until ? t('prices.until', { date: formatDate(view.until, locale) }) : null,
        amount: view.regular.amount !== null,
      };
    },
  };
}

export type PricePrinter = ReturnType<typeof pricePrinter>;
