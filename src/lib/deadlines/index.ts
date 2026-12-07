/**
 * The deadline calendar, from stored rules to dated occurrences.
 *
 * A row in the `deadlines` global is a rule: a day of the month, how often it
 * repeats, and which kinds of business it applies to. This module turns the
 * rules into actual dates for a year, which is what both the monthly view and
 * the iCal feed need.
 *
 * What it does not do: holidays. A deadline that falls on a Saturday or a
 * Sunday moves to the Monday, because that rule never changes. Orthodox
 * Easter does change, and the published list of non-working days is a legal
 * fact we are not going to guess at, so the page says in one line that
 * holidays are not accounted for. Once Veljko confirms a holiday table it
 * belongs in a global beside this one, and `nextWorkingDay` is the only
 * function that has to learn about it.
 */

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
  };
}

export function parseRules(rows: unknown): DeadlineRule[] {
  if (!Array.isArray(rows)) return [];
  return rows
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

/** Saturday and Sunday push a deadline to the Monday. */
export function nextWorkingDay(date: Date): Date {
  const out = new Date(date.getTime());
  const day = out.getUTCDay();
  if (day === 6) out.setUTCDate(out.getUTCDate() + 2);
  else if (day === 0) out.setUTCDate(out.getUTCDate() + 1);
  return out;
}

function isoDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** Every occurrence of every rule in one calendar year, in date order. */
export function occurrencesForYear(rules: DeadlineRule[], year: number): DeadlineOccurrence[] {
  const out: DeadlineOccurrence[] = [];

  for (const rule of rules) {
    for (const month of monthsOf(rule)) {
      // The 31st of February is the 28th: a rule says "the end of the month"
      // by naming a day no month is shorter than.
      const day = Math.min(rule.dayOfMonth, daysInMonth(year, month));
      const nominal = new Date(Date.UTC(year, month - 1, day));
      const due = nextWorkingDay(nominal);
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

/** The occurrences still ahead of a given day, soonest first. */
export function upcoming(
  occurrences: DeadlineOccurrence[],
  from: string,
  limit = 5,
): DeadlineOccurrence[] {
  return occurrences.filter((entry) => entry.due >= from).slice(0, limit);
}
