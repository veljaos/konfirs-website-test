import { describe, expect, it } from 'vitest';
import { dayAfter, daysBetween, daysWithDeadlines, onDay, withinDays } from '../index';
import { weeksOf } from '@/components/deadlines/month-grid';
import type { DeadlineOccurrence } from '../index';

/**
 * The arithmetic the new calendar rests on.
 *
 * All of it is calendar days as strings, never `Date` objects carrying a
 * time: a deadline is a day, and the moment anything here starts working in
 * moments it is one time zone away from being wrong.
 */

function due(day: string): DeadlineOccurrence {
  return {
    title: `Rok ${day}`,
    dayOfMonth: Number(day.slice(8, 10)),
    frequency: 'monthly',
    profiles: [],
    nominal: day,
    due: day,
    moved: false,
  } as unknown as DeadlineOccurrence;
}

describe('counting days', () => {
  it('adds days across a month end', () => {
    expect(dayAfter('2027-01-25', 14)).toBe('2027-02-08');
  });

  it('adds days across a year end', () => {
    expect(dayAfter('2026-12-28', 7)).toBe('2027-01-04');
  });

  it('crosses the spring clock change without losing a day', () => {
    // Serbia moves its clocks on the last Sunday of March. A day's worth of
    // milliseconds is 23 hours that night, which is how this arithmetic goes
    // wrong when it is done in moments.
    expect(dayAfter('2027-03-27', 2)).toBe('2027-03-29');
    expect(daysBetween('2027-03-27', '2027-03-29')).toBe(2);
  });

  it('counts backwards as a negative number', () => {
    expect(daysBetween('2027-05-10', '2027-05-03')).toBe(-7);
  });
});

describe('what is coming', () => {
  const all = ['2027-03-01', '2027-03-10', '2027-03-15', '2027-04-20'].map(due);

  it('takes everything inside the window, and nothing outside it', () => {
    const soon = withinDays(all, '2027-03-05', 14);
    expect(soon.map((entry) => entry.due)).toEqual(['2027-03-10', '2027-03-15']);
  });

  it('includes today and the last day of the window', () => {
    const soon = withinDays(all, '2027-03-01', 14);
    expect(soon.map((entry) => entry.due)).toEqual(['2027-03-01', '2027-03-10', '2027-03-15']);
  });

  it('finds the deadlines of one day', () => {
    expect(onDay(all, '2027-03-10')).toHaveLength(1);
    expect(onDay(all, '2027-03-11')).toHaveLength(0);
  });

  it('lists the days that have anything on them', () => {
    expect(daysWithDeadlines(all).has('2027-03-15')).toBe(true);
    expect(daysWithDeadlines(all).has('2027-03-16')).toBe(false);
  });
});

describe('a month as a grid', () => {
  it('starts the week on Monday', () => {
    // 1 January 2027 is a Friday, so the first row has four blanks.
    const weeks = weeksOf(2027, 1);
    expect(weeks[0]?.slice(0, 4)).toEqual(['', '', '', '']);
    expect(weeks[0]?.[4]).toBe('2027-01-01');
  });

  it('holds every day of the month and no day of another', () => {
    const days = weeksOf(2027, 2).flat().filter(Boolean);
    expect(days).toHaveLength(28);
    expect(days.at(-1)).toBe('2027-02-28');
  });

  it('knows a leap year', () => {
    expect(weeksOf(2028, 2).flat().filter(Boolean)).toHaveLength(29);
  });

  it('is always whole weeks', () => {
    for (let month = 1; month <= 12; month += 1) {
      for (const week of weeksOf(2027, month)) expect(week).toHaveLength(7);
    }
  });
});
