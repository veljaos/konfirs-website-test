import { cyrillicToLatin } from '@/lib/i18n/transliterate';

/**
 * The register writes legal form, municipality and status in Cyrillic and
 * the company's name in Latin. Everything on this platform is authored in
 * Latin and converted at render time, so what comes out of APR is brought
 * to Latin first and converted back with the rest of the page.
 *
 * The company's name is left exactly as the register spells it, capitals
 * and all. It is the registered name, and tidying it would be our wording
 * in place of the record's.
 */

/** `ПАНЧЕВО` becomes `Pančevo`; `ПАЛИЛУЛА (БЕОГРАД)` becomes `Palilula (Beograd)`. */
export function municipalityName(value: string): string {
  const latin = cyrillicToLatin(value).toLocaleLowerCase('sr-Latn');
  return latin.replace(/(^|[\s(\-/])(\p{Ll})/gu, (_, before: string, letter: string) => {
    return before + letter.toLocaleUpperCase('sr-Latn');
  });
}

/** `Друштво са ограниченом одговорношћу` becomes `društvo sa ograničenom odgovornošću`. */
export function legalFormName(value: string): string {
  return cyrillicToLatin(value).toLocaleLowerCase('sr-Latn');
}

/** `Активан` becomes `Aktivan`. */
export function statusName(value: string): string {
  const latin = cyrillicToLatin(value);
  return latin.charAt(0).toLocaleUpperCase('sr-Latn') + latin.slice(1).toLocaleLowerCase('sr-Latn');
}

/** True for a company the register still lists as trading. */
export function isActive(status: string): boolean {
  return statusName(status).toLocaleLowerCase('sr-Latn').startsWith('aktiv');
}

/**
 * The one line under the company's name on the confirmation card: where it
 * is, what it is, and where that came from.
 */
export function companySummary(input: { municipality: string; legalForm: string }): string {
  const parts = [municipalityName(input.municipality), legalFormName(input.legalForm)].filter(
    (part) => part !== '',
  );
  parts.push('podaci iz APR-a');
  return parts.join(' · ');
}
