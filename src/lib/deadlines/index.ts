/**
 * The deadline calendar, from stored rules to dated occurrences.
 *
 * A row in the `deadlines` global is a rule: a day of the month, how often it
 * repeats, and which kinds of business it applies to. This module turns the
 * rules into actual dates for a year, which is what both the monthly view and
 * the iCal feed need.
 *
 * Holidays: a deadline that falls on a Saturday, a Sunday or a public holiday
 * moves to the next working day. The weekend rule never changes; the holidays
 * do, because Orthodox Easter moves and because a day is sometimes carried
 * over by decision. They are a yearly figure, so they are kept in the admin,
 * in "Neradni dani", and read from there. What is in this file is the safety
 * net: the confirmed 2027 list, used when the database cannot be reached, so
 * a calendar never silently stops checking holidays.
 *
 * A year with no day in the table at all is a year nobody has entered. The
 * page says so rather than presenting weekend-only dates as holiday-checked.
 */

import { calendarDay } from '@/lib/time/day';

export const DEADLINE_PROFILES = [
  'pausalac',
  'preduzetnik-knjige',
  'doo',
  'employer',
  'vat',
] as const;

export type DeadlineProfile = (typeof DEADLINE_PROFILES)[number];

export function isDeadlineProfile(value: string | null | undefined): value is DeadlineProfile {
  return !!value && (DEADLINE_PROFILES as readonly string[]).includes(value);
}

/**
 * Serbia's non-working days, per year, as the law on state and other
 * holidays sets them out and as Veljko confirmed them.
 *
 * Each entry is a day nobody files on. Where the law carries a holiday over
 * because it fell on a Sunday, the carried day is its own entry: that is how
 * 4 May 2027 gets in. Where it does not carry one over, there is no entry,
 * which is why 2 January 2027 is a Saturday and the Monday after it is an
 * ordinary working day.
 */
export interface HolidayEntry {
  /** The day itself, as `YYYY-MM-DD`. */
  date: string;
  name: string;
}

/** The holidays a calculation works with: the days, and the years they cover. */
export interface Holidays {
  days: Map<string, string>;
  years: Set<number>;
}

export const BUNDLED_HOLIDAYS: HolidayEntry[] = [
  { date: '2027-01-01', name: 'Nova godina' },
  { date: '2027-01-02', name: 'Nova godina, drugi dan' },
  { date: '2027-01-07', name: 'Božić' },
  { date: '2027-02-15', name: 'Dan državnosti (Sretenje)' },
  { date: '2027-02-16', name: 'Dan državnosti, drugi dan' },
  { date: '2027-04-30', name: 'Veliki petak' },
  { date: '2027-05-01', name: 'Velika subota i Praznik rada' },
  { date: '2027-05-02', name: 'Vaskrs i Praznik rada, drugi dan' },
  { date: '2027-05-03', name: 'Vaskršnji ponedeljak' },
  { date: '2027-05-04', name: 'Neradni dan, prenet za Praznik rada' },
  { date: '2027-11-11', name: 'Dan primirja u Prvom svetskom ratu' },
];

/** The table a calculation reads: built once from the rows, then asked. */
export function holidayTable(entries: HolidayEntry[] = BUNDLED_HOLIDAYS): Holidays {
  const days = new Map<string, string>();
  const years = new Set<number>();
  for (const entry of entries) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(entry.date)) continue;
    days.set(entry.date, entry.name);
    years.add(Number(entry.date.slice(0, 4)));
  }
  return { days, years };
}

/** The 2027 list bundled with the code, as a table. */
export const BUNDLED_TABLE: Holidays = holidayTable();

/** Rows out of the admin collection, cleaned up. */
export function parseHolidays(rows: unknown): HolidayEntry[] {
  if (!Array.isArray(rows)) return [];
  const out: HolidayEntry[] = [];
  for (const row of rows as Record<string, unknown>[]) {
    const raw = row.date;
    // The row carries a moment, not a day: a holiday typed in Belgrade is
    // stored as 23:00 the evening before in UTC. Reading it as a day in
    // Serbia is the whole difference between 1 January and 31 December.
    const date = typeof raw === 'string' || raw instanceof Date ? calendarDay(raw) : '';
    const name = typeof row.name === 'string' ? row.name.trim() : '';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !name) continue;
    out.push({ date, name });
  }
  return out;
}

/** The years whose holidays are entered, so a date can be checked. */
export function holidaysKnown(year: number, holidays: Holidays = BUNDLED_TABLE): boolean {
  return holidays.years.has(year);
}

/** The holiday on a day, or null. Only for a year the table knows. */
export function holidayOn(iso: string, holidays: Holidays = BUNDLED_TABLE): HolidayEntry | null {
  const name = holidays.days.get(iso);
  return name ? { date: iso, name } : null;
}

export type Recurrence = 'monthly' | 'quarterly' | 'yearly';

export interface DeadlineRule {
  title: string;
  description?: string | null;
  profiles: DeadlineProfile[];
  recurrence: Recurrence;
  dayOfMonth: number;
  month?: number | null;
  authority?: string | null;
  formName?: string | null;
  link?: string | null;
  /**
   * The day this rule starts applying, and the day after which it stops.
   *
   * A deadline is not forever: a law moves a return from the 15th to the
   * 20th, or retires an obligation altogether. Editing the row in place
   * would redraw last year's calendar with this year's rule, so a change is
   * a second row that starts where the first one ends, and the calendar for
   * any year is drawn with the rules that applied in it.
   *
   * Both are optional. A rule with neither has always applied and still
   * does, which is what every row seeded before this field existed means.
   */
  validFrom?: string | null;
  validUntil?: string | null;
}

export interface DeadlineOccurrence extends DeadlineRule {
  /** The date as stored in the rule, before the weekend shift. */
  nominal: string;
  /** The date a filer must actually meet. */
  due: string;
  /** True when the weekend moved it. The page says so, so nobody is surprised. */
  moved: boolean;
}

/** Quarterly deadlines are filed for the quarter just ended. */
const QUARTER_MONTHS = [1, 4, 7, 10];

export function parseRule(row: Record<string, unknown>): DeadlineRule | null {
  const title = typeof row.title === 'string' ? row.title.trim() : '';
  const day = Number(row.dayOfMonth);
  const recurrence = row.recurrence;
  if (!title || !Number.isInteger(day) || day < 1 || day > 31) return null;
  if (recurrence !== 'monthly' && recurrence !== 'quarterly' && recurrence !== 'yearly') {
    return null;
  }

  const profiles = (Array.isArray(row.profiles) ? row.profiles : [])
    .map(String)
    .filter(isDeadlineProfile);

  return {
    title,
    description: typeof row.description === 'string' ? row.description : null,
    profiles,
    recurrence,
    dayOfMonth: day,
    month: Number.isInteger(Number(row.month)) ? Number(row.month) : null,
    authority: typeof row.authority === 'string' ? row.authority : null,
    formName: typeof row.formName === 'string' ? row.formName : null,
    link: typeof row.link === 'string' ? row.link : null,
    validFrom: calendarDay(row.validFrom as string | Date | undefined) || null,
    validUntil: calendarDay(row.validUntil as string | Date | undefined) || null,
  };
}

/** Whether a rule applies on a given calendar day. */
export function ruleApplies(rule: DeadlineRule, day: string): boolean {
  if (rule.validFrom && day < rule.validFrom) return false;
  if (rule.validUntil && day > rule.validUntil) return false;
  return true;
}

/**
 * The rules a visitor may be shown. A row somebody still has to read against
 * its law is left out here and not at each reader: the page, the feed, the
 * account and the search all come through this one function.
 */
export function parseRules(rows: unknown): DeadlineRule[] {
  if (!Array.isArray(rows)) return [];
  return rows
    .filter((row) => (row as Record<string, unknown>).unread !== true)
    .map((row) => parseRule(row as Record<string, unknown>))
    .filter((rule): rule is DeadlineRule => rule !== null);
}

/** The months a rule falls in, for one year. */
function monthsOf(rule: DeadlineRule): number[] {
  if (rule.recurrence === 'monthly') return [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  if (rule.recurrence === 'quarterly') return QUARTER_MONTHS;
  return [rule.month && rule.month >= 1 && rule.month <= 12 ? rule.month : 1];
}

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/**
 * The first working day on or after a date: Saturdays, Sundays and the
 * holidays in the table above are stepped over, one day at a time, because a
 * holiday can sit next to a weekend and then the deadline moves past both.
 *
 * The loop is bounded: the longest run of non-working days in the table is
 * five, and the bound of 14 is there so a mistake in a future table can
 * never hang a page.
 */
export function nextWorkingDay(date: Date, holidays: Holidays = BUNDLED_TABLE): Date {
  const out = new Date(date.getTime());
  for (let step = 0; step < 14; step += 1) {
    const day = out.getUTCDay();
    if (day !== 6 && day !== 0 && !holidays.days.has(out.toISOString().slice(0, 10))) return out;
    out.setUTCDate(out.getUTCDate() + 1);
  }
  return out;
}

function isoDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Every occurrence of every rule in one calendar year, in date order. */
export function occurrencesForYear(
  rules: DeadlineRule[],
  year: number,
  holidays: Holidays = BUNDLED_TABLE,
): DeadlineOccurrence[] {
  const out: DeadlineOccurrence[] = [];

  for (const rule of rules) {
    for (const month of monthsOf(rule)) {
      // The 31st of February is the 28th: a rule says "the end of the month"
      // by naming a day no month is shorter than.
      const day = Math.min(rule.dayOfMonth, daysInMonth(year, month));
      const nominal = new Date(Date.UTC(year, month - 1, day));
      // A rule counts for the day it falls on, before the weekend shift:
      // a rule that stopped applying on 31 December does not reappear
      // because its last occurrence was pushed into January.
      if (!ruleApplies(rule, isoDay(nominal))) continue;
      const due = nextWorkingDay(nominal, holidays);
      out.push({
        ...rule,
        nominal: isoDay(nominal),
        due: isoDay(due),
        moved: isoDay(due) !== isoDay(nominal),
      });
    }
  }

  return out.sort((a, b) =>
    a.due < b.due ? -1 : a.due > b.due ? 1 : a.title.localeCompare(b.title),
  );
}

export function forProfile(
  occurrences: DeadlineOccurrence[],
  profile: DeadlineProfile | null,
): DeadlineOccurrence[] {
  if (!profile) return occurrences;
  return occurrences.filter((entry) => entry.profiles.includes(profile));
}

export function byMonth(occurrences: DeadlineOccurrence[]): Map<number, DeadlineOccurrence[]> {
  const out = new Map<number, DeadlineOccurrence[]>();
  for (const entry of occurrences) {
    const month = Number(entry.due.slice(5, 7));
    const list = out.get(month);
    if (list) list.push(entry);
    else out.set(month, [entry]);
  }
  return out;
}

/** A day, this many days after another. Both are calendar days in Belgrade. */
export function dayAfter(day: string, days: number): string {
  const date = new Date(`${day}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/** How many days from one calendar day to another. Negative is in the past. */
export function daysBetween(from: string, to: string): number {
  const one = Date.parse(`${from}T12:00:00Z`);
  const two = Date.parse(`${to}T12:00:00Z`);
  return Math.round((two - one) / 86_400_000);
}

/**
 * Everything due in the next so many days, soonest first.
 *
 * The page's own window, rather than "the next five whatever they are": a
 * reader wants to know what is coming before the month turns, and five
 * deadlines can be five months apart or all in one week.
 */
export function withinDays(
  occurrences: DeadlineOccurrence[],
  from: string,
  days: number,
): DeadlineOccurrence[] {
  const until = dayAfter(from, days);
  return occurrences.filter((entry) => entry.due >= from && entry.due <= until);
}

/** The occurrences of one calendar day. */
export function onDay(occurrences: DeadlineOccurrence[], day: string): DeadlineOccurrence[] {
  return occurrences.filter((entry) => entry.due === day);
}

/** Which days of a year have anything due, as a set of ISO days. */
export function daysWithDeadlines(occurrences: DeadlineOccurrence[]): Set<string> {
  return new Set(occurrences.map((entry) => entry.due));
}

/** The occurrences still ahead of a given day, soonest first. */
export function upcoming(
  occurrences: DeadlineOccurrence[],
  from: string,
  limit = 5,
): DeadlineOccurrence[] {
  return occurrences.filter((entry) => entry.due >= from).slice(0, limit);
}
