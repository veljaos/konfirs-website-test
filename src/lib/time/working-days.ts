import { addDays, calendarDay, dayStart, SITE_TIME_ZONE, type Day } from './day';

/**
 * Working days, for the promises made in them: three to sign a certificate,
 * one to answer a question. Mondays to Fridays without the holidays that are
 * written in the admin.
 */
export type DaysOff = { has(day: string): boolean };

export function isWorkingDay(day: Day, holidays: DaysOff): boolean {
  const weekday = dayStart(day).getUTCDay();
  return weekday !== 0 && weekday !== 6 && !holidays.has(day);
}

/** The first working day on or after this one. */
export function workingDayFrom(day: Day, holidays: DaysOff): Day {
  let at = day;
  // A year of holidays in a row is a mistake in the table, not a reason to hang.
  for (let steps = 0; steps < 366 && !isWorkingDay(at, holidays); steps += 1) at = addDays(at, 1);
  return at;
}

/** The day `count` working days after this one, which itself is not counted. */
export function addWorkingDays(day: Day, count: number, holidays: DaysOff): Day {
  let at = day;
  for (let left = count; left > 0; left -= 1) at = workingDayFrom(addDays(at, 1), holidays);
  return at;
}

/** The day `count` working days before this one. */
export function subtractWorkingDays(day: Day, count: number, holidays: DaysOff): Day {
  let at = day;
  for (let left = count; left > 0; left -= 1) {
    at = addDays(at, -1);
    for (let steps = 0; steps < 366 && !isWorkingDay(at, holidays); steps += 1)
      at = addDays(at, -1);
  }
  return at;
}

const clock = new Intl.DateTimeFormat('en-GB', {
  timeZone: SITE_TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

/** `09:15`, the time it was in Serbia at that instant. */
export const clockTime = (at: Date): string => clock.format(at);

/** A clock time in Serbia on a day, as the instant it is. */
export function momentAt(day: Day, time: string): Date {
  const [hours = 0, minutes = 0] = time.split(':').map(Number);
  const guess = new Date(dayStart(day).getTime() + (hours * 60 + minutes) * 60_000);
  // What that instant reads as in Serbia says how far off the guess is. The
  // second pass settles the hour the clocks change in.
  const off = (at: Date) => {
    const [h = 0, m = 0] = clock.format(at).split(':').map(Number);
    const daysOff = Math.round(
      (dayStart(calendarDay(at)).getTime() - dayStart(day).getTime()) / 86_400_000,
    );
    return (daysOff * 1440 + h * 60 + m - hours * 60 - minutes) * 60_000;
  };
  const once = new Date(guess.getTime() - off(guess));
  return new Date(once.getTime() - off(once));
}

/**
 * "Radnim danom u roku od 24 sata": the same time on the next working day.
 * What arrives on a day off is read on the first working morning, so it is
 * due by the end of that day.
 */
export function dueInWorkingHours(from: Date, days: number, holidays: DaysOff): Date {
  const day = calendarDay(from);
  if (!isWorkingDay(day, holidays)) {
    const first = workingDayFrom(day, holidays);
    return momentAt(addWorkingDays(first, days - 1, holidays), '23:59');
  }
  return momentAt(addWorkingDays(day, days, holidays), clock.format(from));
}
