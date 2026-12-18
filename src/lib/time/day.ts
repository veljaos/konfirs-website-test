/**
 * Calendar days, and why they are not moments.
 *
 * A deadline, a holiday, the day a rate applies from, the day a figure is
 * valid from: these are days in Serbia, not instants. A `Date` is an
 * instant, and every instant is a different day depending on where you
 * stand. That difference is not academic here: Payload stores a date field
 * as a timestamp, so a holiday typed as 1 January 2027 in Belgrade is
 * stored as `2026-12-31T23:00:00.000Z`, and the first thing the old code
 * did with it was take the first ten characters. Every holiday was a day
 * early, and the deadline calendar moved deadlines off days that are not
 * holidays and onto days that are.
 *
 * So there is one rule, and this file is it: a calendar day is read in
 * Serbia's time zone, never in the server's and never in the database's.
 * `TZ` on the machine changes nothing. The suite runs under `TZ=UTC` and
 * under `TZ=Europe/Belgrade` and must agree.
 *
 * A day is written `YYYY-MM-DD`, and arithmetic on days is done on UTC
 * midnights (`dayStart`), which is a representation and not a moment anyone
 * lives in: every day is exactly 24 hours long there, so adding a day never
 * lands at 23:00 of the same day the way it does across a summer-time
 * change.
 */

/** Where Konfirs is, and whose calendar every date on the site means. */
export const SITE_TIME_ZONE = 'Europe/Belgrade';

/** A calendar day, `YYYY-MM-DD`. */
export type Day = string;

const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const formatters = new Map<string, Intl.DateTimeFormat>();

function formatter(timeZone: string): Intl.DateTimeFormat {
  let found = formatters.get(timeZone);
  if (!found) {
    // en-CA writes a date as YYYY-MM-DD, which is the one format that needs
    // no reassembling.
    found = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    formatters.set(timeZone, found);
  }
  return found;
}

/** Is this already a calendar day? */
export function isDay(value: unknown): value is Day {
  return typeof value === 'string' && DAY_PATTERN.test(value);
}

/**
 * The calendar day a moment falls on, in Serbia.
 *
 * A value that is already a day comes back untouched: it carries no time to
 * be shifted, and shifting it would be the very bug this file exists for.
 * Anything unreadable comes back as an empty string, so a caller that has
 * to decide can.
 */
export function calendarDay(
  value: Date | string | number | null | undefined,
  timeZone: string = SITE_TIME_ZONE,
): Day {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') {
    // Already a day: it carries no time to be shifted, and shifting it
    // would be the very bug this file exists for.
    if (DAY_PATTERN.test(value)) return value;
  }
  const moment = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(moment.getTime())) return '';
  return formatter(timeZone).format(moment);
}

/** Today in Serbia, whatever the server thinks the time zone is. */
export function today(now: Date = new Date(), timeZone: string = SITE_TIME_ZONE): Day {
  return calendarDay(now, timeZone);
}

/**
 * The year it is in Serbia, not the year the server thinks it is.
 *
 * On a server in UTC, 1 January at 00:30 Belgrade time is still 31 December,
 * so anything that opens on "this year" would have opened on the old one for
 * an hour. Every calendar day on this site is read in Europe/Belgrade; the
 * year is no different.
 */
export function currentYear(now: Date = new Date(), timeZone: string = SITE_TIME_ZONE): number {
  return Number(today(now, timeZone).slice(0, 4));
}

/**
 * A day as the instant that represents it: UTC midnight.
 *
 * This is the shape a day is stored and compared in, not a moment in
 * anybody's day. Day arithmetic uses it because UTC has no summer time.
 */
export function dayStart(day: Day): Date {
  return new Date(`${day}T00:00:00.000Z`);
}

/** The day `count` days after this one. */
export function addDays(day: Day, count: number): Day {
  const out = dayStart(day);
  out.setUTCDate(out.getUTCDate() + count);
  return out.toISOString().slice(0, 10);
}

/**
 * The window that holds every instant a database row could carry for one
 * calendar day, whichever time zone wrote it.
 *
 * A date field is a timestamp, so the same day can be stored as UTC
 * midnight, as 23:00 the evening before, or at any offset in between. A
 * query for one exact instant finds the row only by luck, which is how
 * seeding a second time came to fail with a unique-index error on a row it
 * had just failed to find.
 *
 * The window is the twelve hours either side of the day's UTC midnight,
 * which is exactly the span of midnights for that day across every offset
 * from UTC-12 to UTC+12, and no more: two neighbouring days never overlap,
 * so the query for 1 January can never find the row for 2 January.
 */
export function dayWindow(day: Day): { from: string; to: string } {
  return { from: `${addDays(day, -1)}T12:00:00.000Z`, to: `${day}T11:59:59.999Z` };
}

/**
 * The clock, read in one place.
 *
 * A component must not read the clock itself: a render that reads `Date.now`
 * is not idempotent, and React says so. Pages that need the time therefore
 * ask for it here and pass it down, which also means a test can pin it
 * instead of waiting for the right minute to come round.
 */
export function currentInstant(): number {
  return Date.now();
}
