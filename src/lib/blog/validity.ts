import { calendarDay, today, type Day } from '@/lib/time/day';

/**
 * When a post applies, as a badge rather than a sentence in the footer.
 *
 * A text that quotes a rate carries the year it is the year of. On a card
 * that was a fragment at the end of a line of metadata, between the author
 * and the reading time, which is where a reader looks last. It is a badge
 * now, beside the category, and a post whose period has run out says so in
 * a muted warning rather than in the same grey as everything else.
 *
 * The year is read as a calendar day in Belgrade, never in the server's
 * zone: a date field holds a moment, and 1 January in Belgrade is still
 * 31 December in UTC.
 */
export interface Validity {
  /** The year the post is, or was, written for. */
  year: number;
  /** True once the period has run out. */
  past: boolean;
}

export function validityOf(
  validFrom: string | null | undefined,
  validUntil: string | null | undefined,
  now: Date = new Date(),
): Validity | null {
  const from = dayOf(validFrom);
  const until = dayOf(validUntil);
  if (!from && !until) return null;

  const current: Day = today(now);
  const past = until ? until < current : false;
  // The year a reader cares about: the one the period ends in when it has
  // ended, and the one it starts in while it is running.
  const year = Number((past ? (until ?? from) : (from ?? until))?.slice(0, 4));
  if (!Number.isFinite(year)) return null;
  return { year, past };
}

function dayOf(value: string | null | undefined): Day | null {
  if (typeof value !== 'string' || value === '') return null;
  const moment = new Date(value);
  if (Number.isNaN(moment.getTime())) return null;
  return calendarDay(moment);
}
