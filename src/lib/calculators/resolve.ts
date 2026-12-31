import { calculatorParameters, statutoryFigures } from '@/lib/payload/queries';
import type { Locale } from '@/lib/i18n/locales';
import { calendarDay } from '@/lib/time/day';
import {
  BUNDLED_PARAMETERS,
  currentYear,
  defaultParametersYear,
  parametersFor,
  parametersOn,
  type NamedValue,
  type YearParameters,
} from './parameters';
import { BUNDLED_STATUTORY, parseStatutory, type StatutoryFigures } from './statutory';

/**
 * The parameters a calculator actually runs on: the rows an editor keeps in
 * the `calculatorParameters` global, falling back to the figures bundled with
 * the code. The answer always carries the year it belongs to, so the page can
 * say which year it used and whether the figures are confirmed.
 */
/**
 * Every period there is, oldest first: the rows an editor typed, and the
 * bundled ones for a day nobody has typed yet. A screen that shows the
 * history needs all of them, where a calculator needs only the one.
 */
export async function resolveEveryPeriod(locale: Locale): Promise<YearParameters[]> {
  try {
    const global = await calculatorParameters(locale);
    const rows = (global.years ?? [])
      .map(fromGlobalRow)
      .filter((row): row is YearParameters => !!row);
    if (rows.length) return rows;
  } catch {
    // Same reason as below: a database that is not reachable is not a reason
    // to show nothing.
  }
  return BUNDLED_PARAMETERS;
}

export async function resolveParameters(
  locale: Locale,
  /**
   * A year, or the exact day being calculated. A day picks the row that was
   * in force on it, which matters when a figure changes mid-year; a year
   * picks that year's row, which is what a calculator page asks for.
   */
  on: number | Date | string = currentYear(),
): Promise<YearParameters> {
  const pick = (rows: YearParameters[]): YearParameters =>
    typeof on === 'number' ? parametersFor(on, rows) : parametersOn(on, rows);

  try {
    const global = await calculatorParameters(locale);
    const rows = (global.years ?? [])
      .map(fromGlobalRow)
      .filter((row): row is YearParameters => !!row);
    if (rows.length) return pick(rows);
  } catch {
    // A database that is not reachable must not take a calculator down with
    // it: the bundled figures are a complete set.
  }
  return pick(BUNDLED_PARAMETERS);
}

const unitOf = (value: unknown): NamedValue['unit'] =>
  value === 'eur' || value === 'percent' || value === 'number' ? value : 'rsd';

function fromGlobalRow(row: Record<string, unknown>): YearParameters | null {
  const year = Number(row.year);
  if (!Number.isFinite(year)) return null;
  const fallback = parametersFor(year, BUNDLED_PARAMETERS);

  const salary = (row.salary ?? {}) as Record<string, number | null>;
  const vat = (row.vat ?? {}) as Record<string, number | null>;
  const flatTax = (row.flatTax ?? {}) as Record<string, unknown>;
  const formation = (row.formation ?? {}) as Record<string, number | null>;

  const pick = (value: number | null | undefined, instead: number): number =>
    typeof value === 'number' && Number.isFinite(value) ? value : instead;

  const coefficients = Array.isArray(flatTax.coefficients)
    ? (flatTax.coefficients as Record<string, unknown>[])
        .map((entry) => ({
          key: String(entry.key ?? ''),
          label: String(entry.label ?? entry.key ?? ''),
          value: Number(entry.value ?? 1),
          ...(entry.note ? { note: String(entry.note) } : {}),
        }))
        .filter((entry) => entry.key && Number.isFinite(entry.value))
    : fallback.flatTax.coefficients;

  // Anything the admin added that has no field of its own.
  const values = Array.isArray(row.values)
    ? (row.values as Record<string, unknown>[])
        .map((entry) => ({
          key: String(entry.key ?? ''),
          label: String(entry.label ?? entry.key ?? ''),
          value: Number(entry.value ?? 0),
          unit: unitOf(entry.unit),
          ...(entry.note ? { note: String(entry.note) } : {}),
          ...(entry.per ? { per: String(entry.per) } : {}),
          ...(entry.group ? { group: String(entry.group) } : {}),
          ...(entry.unread === true ? { unread: true } : {}),
          ...(entry.validFrom
            ? { validFrom: calendarDay(entry.validFrom as string | Date) || undefined }
            : {}),
        }))
        .filter((entry) => entry.key && Number.isFinite(entry.value))
    : [];

  const activities = Array.isArray(flatTax.activities)
    ? (flatTax.activities as Record<string, unknown>[]).map((entry) => ({
        code: String(entry.code ?? ''),
        label: String(entry.label ?? entry.code ?? ''),
        startingBase: Number(entry.coefficient ?? 0),
      }))
    : fallback.flatTax.activities;

  // Stored as a moment, meant as a day: read in Serbia, or a figure valid
  // from 1 January would start applying on 31 December.
  const validFrom = calendarDay(row.validFrom as string | Date | undefined) || undefined;

  return {
    year,
    confirmed: Boolean(row.confirmed),
    validFrom,
    salary: {
      minimumBase: pick(salary.minimumBase, fallback.salary.minimumBase),
      ...(salary.minimumWage ? { minimumWage: Number(salary.minimumWage) } : {}),
      maximumBase: pick(salary.maximumBase, fallback.salary.maximumBase),
      taxFreeAmount: pick(salary.taxFreeAmount, fallback.salary.taxFreeAmount),
      incomeTaxRate: pick(salary.incomeTaxRate, fallback.salary.incomeTaxRate),
      pensionEmployee: pick(salary.pensionEmployee, fallback.salary.pensionEmployee),
      pensionEmployer: pick(salary.pensionEmployer, fallback.salary.pensionEmployer),
      healthEmployee: pick(salary.healthEmployee, fallback.salary.healthEmployee),
      healthEmployer: pick(salary.healthEmployer, fallback.salary.healthEmployer),
      unemploymentEmployee: pick(salary.unemploymentEmployee, fallback.salary.unemploymentEmployee),
    },
    vat: {
      registrationThreshold: pick(vat.registrationThreshold, fallback.vat.registrationThreshold),
      standardRate: pick(vat.standardRate, fallback.vat.standardRate),
      reducedRate: pick(vat.reducedRate, fallback.vat.reducedRate),
    },
    flatTax: {
      revenueLimit: pick(flatTax.revenueLimit as number | null, fallback.flatTax.revenueLimit),
      incomeTaxRate: fallback.flatTax.incomeTaxRate,
      pensionRate: fallback.flatTax.pensionRate,
      healthRate: fallback.flatTax.healthRate,
      coefficients,
      activities: activities.length ? activities : fallback.flatTax.activities,
    },
    formation: {
      aprFeeDoo: pick(formation.aprFeeDoo, fallback.formation.aprFeeDoo),
      aprFeeEntrepreneur: pick(formation.aprFeeEntrepreneur, fallback.formation.aprFeeEntrepreneur),
      minimumCapital: pick(formation.minimumCapital, fallback.formation.minimumCapital),
    },
    values,
  };
}

/**
 * The parameters a page opens on, with the year it would have liked to use.
 *
 * A calculator asked for no particular year opens on the last confirmed one,
 * so nobody is given figures Veljko has not checked. `asked` is the year it
 * is in Serbia, so a page can say "the 2027 figures are not confirmed yet,
 * this is calculated on 2026".
 */
export async function resolveDefaultParameters(
  locale: Locale,
  asked: number = currentYear(),
): Promise<{ parameters: YearParameters; asked: number; standingIn: boolean }> {
  const rows = await resolveEveryPeriod(locale);
  const year = defaultParametersYear(asked, rows);
  const parameters = parametersFor(year, rows);
  return { parameters, asked, standingIn: parameters.year !== asked };
}

/** The reference rate, the average salary, and what the law adds to them. */
export async function resolveStatutory(): Promise<StatutoryFigures> {
  try {
    return parseStatutory((await statutoryFigures()) as unknown as Record<string, unknown>);
  } catch {
    return BUNDLED_STATUTORY;
  }
}
