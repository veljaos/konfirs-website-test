import { formatDay } from '@/lib/i18n/format';
import { addDays, calendarDay, dayStart, type Day } from '@/lib/time/day';
import { clockTime, isWorkingDay, momentAt, type DaysOff } from '@/lib/time/working-days';
import type { TodoKind } from './kinds';

/** One row of "Za uraditi", before anybody has touched it. */
export interface Found {
  /** The same thing always has the same key; that is what is postponed. */
  key: string;
  kind: TodoKind;
  /** What has to be done. Never a person's name: this goes into the mail. */
  what: string;
  /** For whom, in full. The admin only. */
  who?: string;
  /** All the mail may say about a person. */
  firstName?: string;
  due: Date;
  /** The one screen where it is done. */
  href: string;
  button: string;
  /** Who it belongs to before somebody gives it to another. */
  owner?: number | null;
  /** May an editor see it, or is it money and access. */
  editors?: boolean;
  /** Mail that does not wait for the morning. Late, when nothing is said. */
  alerts?: Alert[];
  /** Once a week, on its first working day. */
  weekly?: boolean;
  /** "Urađeno" on the row itself: nothing in the data would ever close it. */
  closable?: boolean;
}

export interface Alert {
  id: string;
  at: Date;
}

/** What people did with a row. */
export interface State {
  until?: Day | null;
  assignedTo?: number | null;
  closed?: boolean | null;
  mailed?: string[] | null;
}

export interface Item extends Found {
  owner: number | null;
  alerts: Alert[];
  mailed: string[];
  /** Hidden until this day. */
  postponed: Day | null;
}

export type Band = 'late' | 'today' | 'week' | 'later';
export const BAND_LABELS: Record<Band, string> = {
  late: 'Kasni',
  today: 'Danas',
  week: 'Ove nedelje',
  later: 'Kasnije',
};

export const endOf = (day: Day): Date => momentAt(day, '23:59');

/** The Sunday this week ends with. */
export function sundayOf(day: Day): Day {
  return addDays(day, (7 - dayStart(day).getUTCDay()) % 7);
}

export function bandOf(due: Date, now: Date): Band {
  if (due.getTime() < now.getTime()) return 'late';
  const day = calendarDay(due);
  const today = calendarDay(now);
  if (day === today) return 'today';
  return day <= sundayOf(today) ? 'week' : 'later';
}

const days = (count: number) => (count % 10 === 1 && count % 100 !== 11 ? 'dan' : 'dana');
const isEndOfDay = (due: Date) => endOf(calendarDay(due)).getTime() === due.getTime();

/** By when, in words. Late is said, not only coloured. */
export function dueWords(due: Date, now: Date): string {
  const day = calendarDay(due);
  const today = calendarDay(now);
  if (due.getTime() < now.getTime()) {
    const late = Math.round((dayStart(today).getTime() - dayStart(day).getTime()) / 86_400_000);
    return late === 0
      ? `Kasni, rok je bio danas u ${clockTime(due)}`
      : `Kasni ${String(late)} ${days(late)}`;
  }
  const clock = isEndOfDay(due) ? '' : ` do ${clockTime(due)}`;
  if (day === today) return `Danas${clock}`;
  if (day === addDays(today, 1)) return `Sutra${clock}`;
  return `Do ${formatDay(day)}`;
}

/** Puts what people did over what was found. */
export function withState(found: Found, state: State | undefined, now: Date): Item | null {
  if (state?.closed) return null;
  const until = state?.until ?? null;
  const moved = until ? endOf(until) : null;
  const later = moved && moved.getTime() > found.due.getTime() ? moved : null;
  const due = later ?? found.due;
  // A row postponed and late again is a new thing to say, once.
  const late: Alert = { id: later && until ? `late:${until}` : 'late', at: due };
  return {
    ...found,
    due,
    owner: state?.assignedTo ?? found.owner ?? null,
    alerts: found.weekly ? [] : later ? [late] : (found.alerts ?? [late]),
    mailed: state?.mailed ?? [],
    postponed: until && until > calendarDay(now) ? until : null,
  };
}

export const inOrder = (a: Item, b: Item) =>
  a.due.getTime() - b.due.getTime() || a.key.localeCompare(b.key);

/** What has to be said now and has not been said yet. */
export function alertsDue(item: Item, now: Date): string[] {
  if (item.postponed) return [];
  return item.alerts
    .filter((one) => one.at.getTime() <= now.getTime() && !item.mailed.includes(one.id))
    .map((one) => one.id);
}

/** The first working day of its week, which is when a weekly row is said. */
export function firstWorkingDayOfWeek(day: Day, holidays: DaysOff): boolean {
  if (!isWorkingDay(day, holidays)) return false;
  for (let at = addDays(sundayOf(day), -6); at < day; at = addDays(at, 1)) {
    if (isWorkingDay(at, holidays)) return false;
  }
  return true;
}

/** The last working day of this week, or of the next when this one is over. */
export function lastWorkingDayOfWeek(day: Day, holidays: DaysOff): Day {
  for (let sunday = sundayOf(day), weeks = 0; weeks < 53; sunday = addDays(sunday, 7), weeks += 1) {
    for (let at = sunday; at >= day && at > addDays(sunday, -7); at = addDays(at, -1)) {
      if (isWorkingDay(at, holidays)) return at;
    }
  }
  return day;
}

/** Is it time for the morning mail: a working day, at eight or later. */
export function digestDue(options: { now: Date; time: string; holidays: DaysOff }): boolean {
  const day = calendarDay(options.now);
  if (!isWorkingDay(day, options.holidays)) return false;
  return options.now.getTime() >= momentAt(day, options.time).getTime();
}

/** What goes into the morning mail: not what is only for later. */
export function forDigest(items: Item[], now: Date, holidays: DaysOff): Item[] {
  const monday = firstWorkingDayOfWeek(calendarDay(now), holidays);
  return items
    .filter((one) => !one.postponed)
    .filter((one) => (one.weekly ? monday : bandOf(one.due, now) !== 'later'))
    .sort(inOrder);
}

export type Repeat = 'once' | 'month' | 'year';

/**
 * The next time a repeated duty is due, after today. The day of the month
 * is the one it started with, so the 31st comes back after February.
 */
export function nextTime(due: Day, repeat: Repeat, dayOfMonth: number, today: Day): Day | null {
  if (repeat === 'once') return null;
  let [year = 0, month = 1] = due.split('-').map(Number);
  let next = due;
  while (next <= today || next <= due) {
    if (repeat === 'year') year += 1;
    else month += 1;
    if (month > 12) {
      month = 1;
      year += 1;
    }
    const last = new Date(Date.UTC(year, month, 0)).getUTCDate();
    const day = String(Math.min(dayOfMonth, last)).padStart(2, '0');
    next = `${String(year)}-${String(month).padStart(2, '0')}-${day}`;
  }
  return next;
}
