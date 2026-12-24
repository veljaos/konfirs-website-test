import type { Day } from './day';

/**
 * A date as somebody types it.
 *
 * `31.12.2026.` is how it is shown; `31.12.2026`, `1.2.2027` and eight
 * figures in a row are how it is typed, and all of them are one day. A form
 * that was opened from an old address may still send `2026-12-31`. Anything
 * else, the thirtieth of February included, is not a date.
 */
export function readTypedDay(text: string): Day | null {
  const typed = text.replace(/\s/g, '');
  const [, day, month, year] =
    /^(\d{1,2})\.(\d{1,2})\.(\d{4})\.?$/.exec(typed) ?? /^(\d{2})(\d{2})(\d{4})$/.exec(typed) ?? [];
  const iso = year ? `${year}-${month!.padStart(2, '0')}-${day!.padStart(2, '0')}` : typed;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const moment = new Date(`${iso}T00:00:00Z`);
  // `2026-02-30` rolls over into March, so it is compared with itself.
  return !Number.isNaN(moment.getTime()) && moment.toISOString().startsWith(iso) ? iso : null;
}

/**
 * The dots, put in for a keyboard that has none.
 *
 * The number pad of some devices holds only figures. After the day and after
 * the month a dot follows by itself, and only while the text is growing at
 * its end: somebody who deletes a dot is not given it back.
 */
export function withDots(before: string, now: string): string {
  if (now.length !== before.length + 1 || !now.startsWith(before)) return now;
  return /^\d{2}$/.test(now) || /^\d{1,2}\.\d{2}$/.test(now) ? `${now}.` : now;
}

/** One month as rows of seven days, Monday first, with blanks at the edges. */
export function weeksOf(year: number, month: number): string[][] {
  const first = `${String(year)}-${String(month).padStart(2, '0')}-01`;
  const weekday = (new Date(`${first}T12:00:00Z`).getUTCDay() + 6) % 7;
  const last = new Date(Date.UTC(year, month, 0)).getUTCDate();

  const cells: string[] = Array.from({ length: weekday }, () => '');
  for (let day = 1; day <= last; day += 1) {
    cells.push(`${String(year)}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`);
  }
  while (cells.length % 7 !== 0) cells.push('');

  const weeks: string[][] = [];
  for (let start = 0; start < cells.length; start += 7) weeks.push(cells.slice(start, start + 7));
  return weeks;
}
