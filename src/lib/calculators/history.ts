import type { NamedValue, YearParameters } from './parameters';

/**
 * Every yearly figure, across every period it has had, and which period is
 * in force on a given day.
 *
 * A figure is not a number: it is a number with a day it started applying
 * from. The non-taxable salary amount was 34.221 and then 37.369; a
 * calculation for March 2026 has to read the first and one for March 2027
 * the second. So the figures are kept as periods, and this turns them into
 * the two things a person wants to see: what applies now, and what applied
 * before.
 *
 * Nothing here reads the database. It is given the rows and answers about
 * them, which is why it can be tested without one.
 */

export interface Figure {
  /** The key the row carries it under, for the admin to point at. */
  key: string;
  /** What it is called where a person reads it. */
  label: string;
  /** The act it comes from, where one was written down. */
  act?: string;
  /** How to read the number: a sum in dinars, a percentage, or a count. */
  unit: 'rsd' | 'percent' | 'number';
}

export interface Period {
  /** The day this set of figures starts applying from, as `YYYY-MM-DD`. */
  validFrom: string;
  year: number;
  confirmed: boolean;
  /** Whether a person typed this in, or it is the fallback bundled in code. */
  from: 'admin' | 'bundled';
  values: Record<string, number | undefined>;
  /** The flexible rows: anything typed in that has no field of its own. */
  extra: NamedValue[];
}

/** The figures a calculator reads by name, in the order a person reads them. */
export const FIGURES: Figure[] = [
  {
    key: 'salary.minimumBase',
    label: 'Najniža osnovica doprinosa',
    act: 'Zakon o doprinosima, član 37',
    unit: 'rsd',
  },
  {
    key: 'salary.maximumBase',
    label: 'Najviša osnovica doprinosa',
    act: 'Zakon o doprinosima, član 42',
    unit: 'rsd',
  },
  {
    key: 'salary.minimumWage',
    label: 'Minimalna cena rada, neto po satu',
    act: 'Odluka o visini minimalne cene rada',
    unit: 'rsd',
  },
  {
    key: 'salary.taxFreeAmount',
    label: 'Neoporezivi iznos zarade',
    act: 'Zakon o porezu na dohodak građana, član 15a',
    unit: 'rsd',
  },
  {
    key: 'salary.incomeTaxRate',
    label: 'Porez na zaradu',
    act: 'Zakon o porezu na dohodak građana, član 16',
    unit: 'percent',
  },
  {
    key: 'salary.pensionEmployee',
    label: 'PIO, zaposleni',
    act: 'Zakon o doprinosima, član 44',
    unit: 'percent',
  },
  {
    key: 'salary.pensionEmployer',
    label: 'PIO, poslodavac',
    act: 'Zakon o doprinosima, član 44',
    unit: 'percent',
  },
  {
    key: 'salary.healthEmployee',
    label: 'Zdravstvo, zaposleni',
    act: 'Zakon o doprinosima, član 44',
    unit: 'percent',
  },
  {
    key: 'salary.healthEmployer',
    label: 'Zdravstvo, poslodavac',
    act: 'Zakon o doprinosima, član 44',
    unit: 'percent',
  },
  {
    key: 'salary.unemploymentEmployee',
    label: 'Nezaposlenost, zaposleni',
    act: 'Zakon o doprinosima, član 44',
    unit: 'percent',
  },
  {
    key: 'vat.registrationThreshold',
    label: 'Prag za PDV',
    act: 'Zakon o PDV, član 33',
    unit: 'rsd',
  },
  {
    key: 'vat.standardRate',
    label: 'Opšta stopa PDV-a',
    act: 'Zakon o PDV, član 23 stav 1',
    unit: 'percent',
  },
  {
    key: 'vat.reducedRate',
    label: 'Posebna stopa PDV-a',
    act: 'Zakon o PDV, član 23 stav 2',
    unit: 'percent',
  },
  {
    key: 'flatTax.revenueLimit',
    label: 'Limit prometa za paušal',
    act: 'Zakon o porezu na dohodak građana, član 40',
    unit: 'rsd',
  },
  {
    key: 'formation.aprFeeDoo',
    label: 'APR, osnivanje d.o.o.',
    act: 'Odluka o naknadama APR',
    unit: 'rsd',
  },
  {
    key: 'formation.aprFeeEntrepreneur',
    label: 'APR, registracija preduzetnika',
    act: 'Odluka o naknadama APR',
    unit: 'rsd',
  },
  {
    key: 'formation.minimumCapital',
    label: 'Najmanji osnovni kapital',
    act: 'Zakon o privrednim društvima',
    unit: 'rsd',
  },
];

function at(row: YearParameters, key: string): number | undefined {
  const [group, field] = key.split('.');
  if (!group || !field) return undefined;
  const holder = (row as unknown as Record<string, Record<string, unknown>>)[group];
  const value = holder?.[field];
  return typeof value === 'number' ? value : undefined;
}

/** One period per row, oldest first, with the day each starts from. */
export function periodsOf(
  rows: YearParameters[],
  from: (row: YearParameters) => 'admin' | 'bundled',
): Period[] {
  return rows
    .map((row) => ({
      validFrom: row.validFrom ?? `${String(row.year)}-01-01`,
      year: row.year,
      confirmed: row.confirmed,
      from: from(row),
      values: Object.fromEntries(FIGURES.map((figure) => [figure.key, at(row, figure.key)])),
      extra: row.values ?? [],
    }))
    .sort((first, second) => first.validFrom.localeCompare(second.validFrom));
}

/**
 * Which period applies on a day: the latest one that started on or before
 * it. Nothing applies before the first period, and the answer says so
 * rather than reaching for the nearest number.
 */
export function inForceOn(periods: Period[], day: string): Period | null {
  let found: Period | null = null;
  for (const period of periods) {
    if (period.validFrom <= day) found = period;
  }
  return found;
}

/** Whether a figure changed from one period to the next, for the eye. */
export function changedFrom(periods: Period[], index: number, key: string): boolean {
  if (index === 0) return false;
  return periods[index]?.values[key] !== periods[index - 1]?.values[key];
}
