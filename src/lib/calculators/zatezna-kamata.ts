import { addDays, dayStart, isDay, type Day } from '@/lib/time/day';
import type { StatutoryFigures } from './statutory';

/**
 * Statutory interest on a debt in dinars that was paid late.
 *
 * Simple interest, never on interest. The rate is the National Bank's plus
 * a margin, and what differs between the two kinds of debt is the margin
 * and the day a new rate starts: the day after the decision for a debt
 * between firms and people, the day of the decision for tax.
 *
 * Every period is rounded to two decimals before it is added, so the table
 * on the page adds up to its own total.
 */
export type DebtKind = 'debt' | 'public';

export interface LateInterestInput {
  principal: number;
  due: Day;
  paid: Day;
  kind: DebtKind;
}

export interface InterestPeriod {
  from: Day;
  to: Day;
  days: number;
  /** Per cent a year. */
  rate: number;
  interest: number;
  daysInYear: number;
}

export type LateInterestResult =
  /** A date is missing or is not a date. */
  | { state: 'incomplete' }
  /** Due before the first rate we hold. */
  | { state: 'too-early'; earliest: Day }
  | {
      state: 'done';
      days: number;
      interest: number;
      total: number;
      periods: InterestPeriod[];
      /** Paid before it was due: a different sentence from "paid on the day". */
      early: boolean;
    };

const DAY = 86_400_000;
const daysBetween = (from: Day, to: Day): number =>
  Math.round((dayStart(to).getTime() - dayStart(from).getTime()) / DAY);

const yearLength = (day: Day): number => {
  const year = Number(day.slice(0, 4));
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0 ? 366 : 365;
};

/** `principal * rate * days / (100 * year)`, to the para, in whole numbers. */
function interestOf(principal: number, rate: number, days: number, daysInYear: number): number {
  const above =
    BigInt(Math.round(principal * 100)) * BigInt(Math.round(rate * 10_000)) * BigInt(days);
  const below = 1_000_000n * BigInt(daysInYear);
  return Number((2n * above + below) / (2n * below)) / 100;
}

const real = (day: Day): boolean =>
  isDay(day) && dayStart(day).toString() !== 'Invalid Date' && addDays(day, 0) === day;

export function calculateLateInterest(
  input: LateInterestInput,
  figures: Pick<StatutoryFigures, 'referenceRates' | 'marginDebt' | 'marginPublic'>,
): LateInterestResult {
  const { due, paid, kind } = input;
  const first = figures.referenceRates[0];
  if (!first || !real(due) || !real(paid)) return { state: 'incomplete' };

  // One boundary for both kinds, the later of the two.
  const earliest = addDays(first.from, 1);
  if (due < earliest) return { state: 'too-early', earliest };

  const principal = Math.max(0, input.principal);
  const margin = kind === 'debt' ? figures.marginDebt : figures.marginPublic;
  const rates = figures.referenceRates.map((one) => ({
    from: kind === 'debt' ? addDays(one.from, 1) : one.from,
    rate: one.rate + margin,
  }));

  const periods: InterestPeriod[] = [];
  let from = addDays(due, 1);
  while (from <= paid) {
    const at = rates.findLastIndex((one) => one.from <= from);
    const rate = rates[at]!.rate;
    const daysInYear = yearLength(from);

    let to = paid;
    // A decision that left the rate where it was does not start a period.
    const change = rates.slice(at + 1).find((one) => one.rate !== rate);
    if (change && change.from <= to) to = addDays(change.from, -1);
    for (let year = Number(from.slice(0, 4)); year < Number(to.slice(0, 4)); year += 1) {
      if (yearLength(`${String(year + 1)}-01-01`) !== daysInYear) {
        to = `${String(year)}-12-31`;
        break;
      }
    }

    const days = daysBetween(from, to) + 1;
    const interest = interestOf(principal, rate, days, daysInYear);
    periods.push({ from, to, days, rate, interest, daysInYear });
    from = addDays(to, 1);
  }

  const interest = periods.reduce((sum, one) => sum + Math.round(one.interest * 100), 0) / 100;
  return {
    state: 'done',
    days: Math.max(0, daysBetween(due, paid)),
    interest,
    total: Math.round(principal * 100 + interest * 100) / 100,
    periods,
    early: paid < due,
  };
}
