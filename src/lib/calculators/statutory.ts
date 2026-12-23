import { addDays, calendarDay, dayStart, type Day } from '@/lib/time/day';

/**
 * The figures behind late-payment interest and the statutory severance.
 *
 * They are not yearly figures, so they do not live in the yearly row: the
 * National Bank changes its rate on the day it decides to, and the
 * statistics office publishes a new average salary every month. Each is a
 * table that only ever grows, so an old calculation can be repeated.
 *
 * The admin holds the live ones (`statutoryFigures`). What is here is the
 * same safety net the yearly figures have: a database that cannot be
 * reached does not take a calculator down.
 */

export interface ReferenceRate {
  /** The day the National Bank decided on it. */
  from: Day;
  /** Per cent a year. */
  rate: number;
}

export interface AverageWage {
  /** `YYYY-MM`. */
  month: string;
  gross: number;
  net: number;
  /** Where it was published. Not `source`: that key is never put into Cyrillic. */
  publishedIn: string;
}

export interface NbsMeeting {
  day: Day;
  /** Somebody has looked at what the bank decided and typed it in. */
  checked: boolean;
}

export interface StatutoryFigures {
  /** Oldest first. */
  referenceRates: ReferenceRate[];
  marginDebt: number;
  marginPublic: number;
  interestConfirmed: boolean;
  meetings: NbsMeeting[];
  /** Oldest first. */
  averageWages: AverageWage[];
  /** One severance is one salary divided by this, for every full year. */
  redundancyDivisor: number;
  /** How many average salaries a retiring employee gets at least. */
  retirementWages: number;
  severanceConfirmed: boolean;
}

export const BUNDLED_STATUTORY: StatutoryFigures = {
  // Decisions of the Executive Board of the National Bank of Serbia.
  referenceRates: [
    { from: '2020-12-10', rate: 1 },
    { from: '2022-04-07', rate: 1.5 },
    { from: '2022-05-12', rate: 2 },
    { from: '2022-06-09', rate: 2.5 },
    { from: '2022-07-07', rate: 2.75 },
    { from: '2022-08-11', rate: 3 },
    { from: '2022-09-08', rate: 3.5 },
    { from: '2022-10-06', rate: 4 },
    { from: '2022-11-10', rate: 4.5 },
    { from: '2022-12-08', rate: 5 },
    { from: '2023-01-12', rate: 5.25 },
    { from: '2023-02-09', rate: 5.5 },
    { from: '2023-03-09', rate: 5.75 },
    { from: '2023-04-06', rate: 6 },
    { from: '2023-06-08', rate: 6.25 },
    { from: '2023-07-13', rate: 6.5 },
    { from: '2024-06-13', rate: 6.25 },
    { from: '2024-07-11', rate: 6 },
    { from: '2024-09-12', rate: 5.75 },
    { from: '2026-11-12', rate: 6 },
  ],
  // Zakon o zateznoj kamati.
  marginDebt: 8,
  // Zakon o poreskom postupku i poreskoj administraciji, član 75.
  marginPublic: 10,
  interestConfirmed: false,
  meetings: [{ day: '2027-01-12', checked: false }],
  averageWages: [
    {
      month: '2026-09',
      gross: 164_746,
      net: 119_335,
      publishedIn: 'RZS, saopštenje 314 od 25.11.2026., „Sl. glasnik RS” 119/26',
    },
  ],
  // Zakon o radu, član 158.
  redundancyDivisor: 3,
  // Zakon o radu, član 119.
  retirementWages: 2,
  severanceConfirmed: false,
};

const finite = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value);
const rowsOf = (value: unknown): Record<string, unknown>[] =>
  Array.isArray(value) ? (value as Record<string, unknown>[]) : [];

/** The admin's global as the calculators read it, with the net under it. */
export function parseStatutory(
  row: Record<string, unknown> | null | undefined,
  fallback: StatutoryFigures = BUNDLED_STATUTORY,
): StatutoryFigures {
  const referenceRates = rowsOf(row?.referenceRates)
    .map((one) => ({ from: calendarDay(one.from as string), rate: Number(one.rate) }))
    .filter((one) => one.from && one.rate >= 0)
    .sort((a, b) => a.from.localeCompare(b.from));
  const averageWages = rowsOf(row?.averageWages)
    .map((one) => ({
      month: calendarDay(one.month as string).slice(0, 7),
      gross: Number(one.gross),
      net: Number(one.net),
      publishedIn: String(one.source ?? ''),
    }))
    .filter((one) => one.month && one.gross > 0 && one.net > 0)
    .sort((a, b) => a.month.localeCompare(b.month));
  const pick = (value: unknown, instead: number) => (finite(value) ? value : instead);
  // A table that fell back to the bundled one was not the one confirmed.
  return {
    referenceRates: referenceRates.length ? referenceRates : fallback.referenceRates,
    marginDebt: pick(row?.marginDebt, fallback.marginDebt),
    marginPublic: pick(row?.marginPublic, fallback.marginPublic),
    interestConfirmed: referenceRates.length > 0 && row?.interestConfirmed === true,
    meetings: rowsOf(row?.meetings)
      .map((one) => ({ day: calendarDay(one.day as string), checked: one.checked === true }))
      .filter((one) => one.day)
      .sort((a, b) => a.day.localeCompare(b.day)),
    averageWages: averageWages.length ? averageWages : fallback.averageWages,
    redundancyDivisor: pick(row?.redundancyDivisor, fallback.redundancyDivisor) || 3,
    retirementWages: pick(row?.retirementWages, fallback.retirementWages),
    severanceConfirmed: averageWages.length > 0 && row?.severanceConfirmed === true,
  };
}

/**
 * What the admin has to be told about the bank's rate today, if anything.
 *
 * The bank's web services carry exchange rates and registers and no
 * reference rate, so nobody but a person can bring a new one in.
 */
export type RateReminder =
  { kind: 'check'; day: Day } | { kind: 'soon'; day: Day } | { kind: 'no-date' };

export function rateReminder(meetings: NbsMeeting[], now: Day): RateReminder | null {
  const waiting = meetings.find((one) => one.day <= now && !one.checked);
  if (waiting) return { kind: 'check', day: waiting.day };
  const next = meetings.find((one) => one.day > now);
  if (!next) return { kind: 'no-date' };
  return dayStart(next.day) <= dayStart(addDays(now, 3)) ? { kind: 'soon', day: next.day } : null;
}
