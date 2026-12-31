import type { CalculatorKind } from './kinds';
import { calendarDay } from '@/lib/time/day';

/**
 * The figures every calculator works from.
 *
 * These are the bundled fallback. The live values come from the
 * `calculatorParameters` global, which an editor keeps up to date; a
 * calculator reads the global first and uses what is here only when the
 * global has no row for the year it was asked about. Either way the page says
 * which year the figures belong to.
 *
 * Every row here is marked unconfirmed, and a calculator that reads one says
 * so on the page rather than presenting it as settled. The figures are the
 * ones researched in docs/2027-PORESKE-VREDNOSTI.md, with the act each comes
 * from written beside it; what nobody has published yet is marked, and a
 * number nobody could source is not here at all.
 */

export interface SalaryParameters {
  /** Lowest base contributions may be computed on, per month. */
  minimumBase: number;
  /** Net, for one hour. No calculator needs it yet; the table of figures does. */
  minimumWage?: number;
  /** Highest base contributions may be computed on, per month. */
  maximumBase: number;
  /** The part of a salary that carries no income tax, per month. */
  taxFreeAmount: number;
  /** Income tax, as a percentage. */
  incomeTaxRate: number;
  pensionEmployee: number;
  pensionEmployer: number;
  healthEmployee: number;
  healthEmployer: number;
  unemploymentEmployee: number;
}

export interface VatParameters {
  /** Turnover over twelve months above which registration is required. */
  registrationThreshold: number;
  standardRate: number;
  reducedRate: number;
}

/**
 * A multiplier on the starting base, as the decree in force defines it.
 *
 * It is a list rather than a shape because the decree is rewritten: the one
 * before 2020 sorted activities into groups with a percentage each, the one
 * after it multiplies by zone, by years in business and by the age of the
 * entrepreneur. Whatever the current one has, somebody types in, and the
 * calculator offers exactly what is there.
 */
export interface FlatTaxCoefficient {
  key: string;
  label: string;
  value: number;
  note?: string;
}

export interface FlatTaxActivity {
  code: string;
  label: string;
  /** Starting base for the activity, per month. */
  startingBase: number;
}

export interface FlatTaxParameters {
  /** Turnover above which the flat-tax regime is lost. */
  revenueLimit: number;
  incomeTaxRate: number;
  pensionRate: number;
  healthRate: number;
  coefficients: FlatTaxCoefficient[];
  activities: FlatTaxActivity[];
}

export interface FormationParameters {
  aprFeeDoo: number;
  aprFeeEntrepreneur: number;
  minimumCapital: number;
}

/** Any yearly figure that has no field of its own, by key. */
export interface NamedValue {
  key: string;
  label: string;
  value: number;
  note?: string;
  unit?: 'rsd' | 'eur' | 'percent' | 'number';
  /** What the amount is counted per: a month, a child, a year. */
  per?: string;
  /** Its own first day, when it is not the first day of the row. */
  validFrom?: string;
  /** Which page prints it. */
  group?: string;
  /** Typed in and not checked by anybody yet. */
  unread?: boolean;
}

export interface YearParameters {
  year: number;
  confirmed: boolean;
  /**
   * The day the figures start applying from, as `YYYY-MM-DD`. A row usually
   * starts on 1 January, but not always: a rate changed in the middle of a
   * year is a row of its own, and a calculation for a date before it still
   * has to use the figures that were in force then.
   */
  validFrom?: string;
  salary: SalaryParameters;
  vat: VatParameters;
  flatTax: FlatTaxParameters;
  formation: FormationParameters;
  /** Everything the admin added that no calculator reads by name yet. */
  values: NamedValue[];
}

const SALARY_2026: SalaryParameters = {
  // "Sl. glasnik RS" 112/2025, in force from 1 January 2026: thirty-five per
  // cent of the average wage, and five times it. The figures that stood here
  // before were neither, and nobody could say where they came from.
  minimumBase: 51_297,
  maximumBase: 732_820,
  // Zakon o porezu na dohodak građana, član 15a, as it stood for 2026.
  taxFreeAmount: 34_221,
  // Član 16 of the same act.
  incomeTaxRate: 10,
  // Zakon o doprinosima, član 44 stav 2, and član 8 stav 2 for the employer's
  // health contribution.
  pensionEmployee: 14,
  pensionEmployer: 10,
  healthEmployee: 5.15,
  healthEmployer: 5.15,
  unemploymentEmployee: 0.75,
};

/**
 * 2027, as researched in December 2026. The two bases were published in
 * "Sl. glasnik RS" 123/2026; the non-taxable amount is the one the law
 * carries after 80/2026, and the yearly indexation of it had not been
 * published when this was written.
 */
const SALARY_2027: SalaryParameters = {
  minimumBase: 57_172,
  maximumBase: 816_740,
  taxFreeAmount: 37_369,
  incomeTaxRate: 10,
  pensionEmployee: 14,
  pensionEmployer: 10,
  healthEmployee: 5.15,
  healthEmployer: 5.15,
  unemploymentEmployee: 0.75,
};

const VAT_2026: VatParameters = {
  // Zakon o PDV, član 33 and član 38 stav 1 for the threshold, član 23 for
  // the two rates. Unchanged by the amendments through 80/2026.
  registrationThreshold: 8_000_000,
  standardRate: 20,
  reducedRate: 10,
};

const FLAT_TAX_2026: FlatTaxParameters = {
  // Zakon o porezu na dohodak građana, član 40 stav 2 tačka 4.
  revenueLimit: 6_000_000,
  incomeTaxRate: 10,
  pensionRate: 24,
  healthRate: 10.3,
  // Empty on purpose: the coefficients of the decree in force are typed in
  // the admin, year by year. The fallback carries none rather than carrying
  // the ones of a decree that was replaced in 2020.
  coefficients: [],
  activities: [
    { code: '62.01', label: 'Programiranje', startingBase: 103_000 },
    { code: '69.20', label: 'Računovodstvo', startingBase: 72_000 },
    { code: '47.91', label: 'Trgovina na internetu', startingBase: 48_000 },
    { code: '96.02', label: 'Frizerske usluge', startingBase: 36_000 },
    { code: '43.21', label: 'Elektroinstalacije', startingBase: 42_000 },
    { code: '56.10', label: 'Restorani', startingBase: 44_000 },
    { code: '85.59', label: 'Obrazovanje, ostalo', startingBase: 40_000 },
  ],
};

const FORMATION_2026: FormationParameters = {
  // Odluka o naknadama za poslove registracije koje pruža APR,
  // "Sl. glasnik RS" 95/25, in force from 1 January 2026.
  aprFeeDoo: 8_000,
  aprFeeEntrepreneur: 2_500,
  minimumCapital: 100,
};

export const BUNDLED_PARAMETERS: YearParameters[] = [
  {
    year: 2026,
    confirmed: false,
    validFrom: '2026-01-01',
    salary: SALARY_2026,
    vat: VAT_2026,
    flatTax: FLAT_TAX_2026,
    formation: FORMATION_2026,
    values: [],
  },
  {
    year: 2027,
    confirmed: false,
    validFrom: '2027-01-01',
    salary: SALARY_2027,
    vat: VAT_2026,
    flatTax: FLAT_TAX_2026,
    formation: FORMATION_2026,
    values: [],
  },
];

/**
 * The parameters for a year: the exact row if there is one, otherwise the
 * latest row that is not later than the year asked for. The answer always
 * names the year it actually used, so a page can say "Parametri važe za …".
 */
export function parametersFor(
  year: number,
  rows: YearParameters[] = BUNDLED_PARAMETERS,
): YearParameters {
  const exact = rows.find((row) => row.year === year);
  if (exact) return exact;

  const earlier = rows.filter((row) => row.year <= year).sort((a, b) => b.year - a.year)[0];
  if (earlier) return earlier;

  const first = [...rows].sort((a, b) => a.year - b.year)[0];
  if (!first) throw new Error('No calculator parameters are available.');
  return first;
}

/** Re-exported so a calculator reads the year the same way every page does. */
export { currentYear } from '@/lib/time/day';

/**
 * Which year a page opens on when nobody asked for one.
 *
 * The rule is that an unconfirmed year is never shown by default. Until
 * Veljko confirms a year's figures, the page opens on the last year he did
 * confirm, and says so. A year asked for in the address is shown whatever
 * its state: somebody who typed `?godina=2027` wants 2027.
 *
 * With nothing confirmed at all there is nothing better to show than the
 * row for the year asked about, which names its own year, so the page can
 * still tell the reader what it used.
 */
export function defaultParametersYear(
  year: number,
  rows: YearParameters[] = BUNDLED_PARAMETERS,
): number {
  const exact = rows.find((row) => row.year === year);
  if (exact?.confirmed) return year;

  const confirmed = rows
    .filter((row) => row.confirmed && row.year <= year)
    .sort((a, b) => b.year - a.year)[0];
  return confirmed ? confirmed.year : parametersFor(year, rows).year;
}

/** The day a row starts applying from: its own, or 1 January of its year. */
export function startOf(row: YearParameters): string {
  // `validFrom` can arrive as the moment a date field stores, so it is read
  // as a day in Serbia rather than trusted to be one already: a row valid
  // from 1 July is stored as 30 June at 22:00 UTC in summer, and compared
  // as a string that row started a day early.
  const day = calendarDay(row.validFrom);
  return day || `${row.year}-01-01`;
}

/**
 * The parameters in force on a day.
 *
 * The year is not always enough. A contribution rate that changes on 1 July
 * is a second row for that year, and a salary calculated for June has to be
 * computed on the figures that were in force in June. So the row is chosen
 * by the day asked about: the latest one that had already started. Before
 * the first row there is nothing truer to use than that first row, and it
 * names its own year, so the page still says which figures it used.
 */
export function parametersOn(
  on: Date | string,
  rows: YearParameters[] = BUNDLED_PARAMETERS,
): YearParameters {
  const day = calendarDay(on);
  const sorted = [...rows].sort((a, b) => startOf(a).localeCompare(startOf(b)));
  if (!sorted.length) throw new Error('No calculator parameters are available.');

  let chosen = sorted[0]!;
  for (const row of sorted) {
    if (startOf(row) <= day) chosen = row;
  }
  return chosen;
}

/** Which parameter groups a calculator reads, for the admin to show. */
export const PARAMETERS_USED: Record<CalculatorKind, (keyof YearParameters)[]> = {
  'neto-bruto': ['salary'],
  'pausalni-porez': ['flatTax'],
  'troskovi-prve-godine': ['formation', 'flatTax', 'salary'],
  'pdv-prag': ['vat'],
  'isplati-li-se': ['salary', 'flatTax'],
  // The exchange rate is not a parameter of the tax year: it comes from the
  // National Bank's list, with the date that list applies to.
  'kursna-lista': [],
  // A rule, not a figure: its text is on the calculator row itself.
  'test-samostalnosti': [],
  // Not yearly either: `statutory.ts`, with days of their own.
  'zatezna-kamata': [],
  otpremnina: [],
};
