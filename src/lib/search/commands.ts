import { localePath } from '@/lib/i18n/paths';
import type { Locale } from '@/lib/i18n/locales';

/**
 * The few things somebody types that are not a search.
 *
 * "neto 150000" is not a question to answer with articles: it is the salary
 * calculator with an amount in it. The palette recognises a handful of these
 * and offers the thing itself above the results.
 *
 * It is deliberately a short list and a dumb one. Guessing wrongly here
 * costs a reader a wasted click and the trust that the box understood them,
 * so a command fires only on an exact shape.
 */
export interface Command {
  /** Which message key says what this does. */
  key: 'salary' | 'glossary' | 'certificate' | 'trainings';
  /** What the command carries: an amount, a number, a term. */
  value?: string;
  href: string;
}

const CERTIFICATE = /^(?:sertifikat|certificate)\s+([A-Za-z0-9/-]{3,40})$/i;

export function commandFor(text: string, locale: Locale): Command | null {
  const asked = text.trim().toLowerCase();
  if (!asked) return null;

  // "neto 150000", "bruto 150.000": the calculator, with the amount and the
  // direction already set.
  const salary = /^(neto|bruto)\s+([\d.\s]{3,})$/.exec(asked);
  if (salary) {
    const amount = (salary[2] ?? '').replace(/\D+/g, '');
    if (amount) {
      const direction = salary[1] === 'neto' ? 'net-to-gross' : 'gross-to-net';
      return {
        key: 'salary',
        value: amount,
        href: `${localePath('/kalkulatori/neto-bruto', locale)}?amount=${amount}&direction=${direction}`,
      };
    }
  }

  // "pdv prag": the term, which is where the figure and the rule are.
  if (asked === 'pdv prag' || asked === 'prag za pdv' || asked === 'vat threshold') {
    return { key: 'glossary', href: localePath('/recnik/pdv-prag', locale) };
  }

  // "sertifikat KA-S-2027-0042": the verification page for that number.
  const certificate = CERTIFICATE.exec(text.trim());
  if (certificate) {
    const number = (certificate[1] ?? '').toUpperCase();
    return {
      key: 'certificate',
      value: number,
      href: localePath(`/provera/${encodeURIComponent(number)}`, locale),
    };
  }

  if (asked === 'moje obuke' || asked === 'my trainings') {
    return { key: 'trainings', href: localePath('/nalog/obuke', locale) };
  }

  return null;
}
