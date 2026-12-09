import { describe, expect, it } from 'vitest';
import { addDays, calendarDay, dayStart, dayWindow, isDay, today } from '../day';

/**
 * These are the strings Payload really hands back. A date field is a
 * timestamp, so a holiday typed as 1 January 2027 in Belgrade arrives as
 * `2026-12-31T23:00:00.000Z`, and the first ten characters of that are the
 * wrong day. Every case below is one that was wrong before.
 */
describe('a calendar day', () => {
  it('reads a winter moment stored by a server in Belgrade', () => {
    expect(calendarDay('2026-12-31T23:00:00.000Z')).toBe('2027-01-01');
    expect(calendarDay('2027-01-01T23:00:00.000Z')).toBe('2027-01-02');
    expect(calendarDay('2027-01-06T23:00:00.000Z')).toBe('2027-01-07');
  });

  it('reads a summer moment, when Serbia is two hours ahead', () => {
    expect(calendarDay('2027-06-30T22:00:00.000Z')).toBe('2027-07-01');
  });

  it('reads UTC midnight as the day it names', () => {
    expect(calendarDay('2027-01-01T00:00:00.000Z')).toBe('2027-01-01');
    expect(calendarDay(new Date('2027-01-01T00:00:00.000Z'))).toBe('2027-01-01');
  });

  it('leaves a day that is already a day alone', () => {
    expect(calendarDay('2027-01-01')).toBe('2027-01-01');
  });

  it('says nothing rather than guessing', () => {
    expect(calendarDay('')).toBe('');
    expect(calendarDay(null)).toBe('');
    expect(calendarDay(undefined)).toBe('');
    expect(calendarDay('not a date')).toBe('');
  });

  it('does not depend on where the reader stands', () => {
    // The same moment, asked for in three zones: only Serbia's answer is
    // the one the site means.
    const moment = '2026-12-31T23:30:00.000Z';
    expect(calendarDay(moment, 'UTC')).toBe('2026-12-31');
    expect(calendarDay(moment, 'Europe/Belgrade')).toBe('2027-01-01');
    expect(calendarDay(moment, 'America/New_York')).toBe('2026-12-31');
  });
});

describe('today', () => {
  it('is Serbia’s day, not the machine’s', () => {
    // 00:30 in Belgrade on 1 January, which is still 31 December in UTC.
    const atHalfPastMidnight = new Date('2026-12-31T23:30:00.000Z');
    expect(today(atHalfPastMidnight)).toBe('2027-01-01');
    expect(today(atHalfPastMidnight, 'UTC')).toBe('2026-12-31');
  });

  it('agrees with itself whatever TZ the process was started with', () => {
    // The process time zone is a property of the machine, and the helper
    // never reads it. This is the assertion the two CI runs are about.
    expect(today(new Date('2027-03-15T10:00:00.000Z'))).toBe('2027-03-15');
  });
});

describe('day arithmetic', () => {
  it('counts days, not 24-hour periods across a clock change', () => {
    // Serbia moves its clocks on the last Sunday of March 2027, the 28th.
    expect(addDays('2027-03-27', 1)).toBe('2027-03-28');
    expect(addDays('2027-03-28', 1)).toBe('2027-03-29');
    expect(addDays('2027-01-01', -1)).toBe('2026-12-31');
  });

  it('represents a day as its UTC midnight', () => {
    expect(dayStart('2027-01-01').toISOString()).toBe('2027-01-01T00:00:00.000Z');
  });

  it('knows a day from a moment', () => {
    expect(isDay('2027-01-01')).toBe(true);
    expect(isDay('2027-01-01T00:00:00.000Z')).toBe(false);
  });
});

describe('the window that means one day', () => {
  it('holds every midnight that day has anywhere', () => {
    const window = dayWindow('2027-01-01');
    const inside = (iso: string) => iso >= window.from && iso <= window.to;
    // Belgrade in winter, Belgrade in summer, UTC, and New York.
    expect(inside('2026-12-31T23:00:00.000Z')).toBe(true);
    expect(inside('2026-12-31T22:00:00.000Z')).toBe(true);
    expect(inside('2027-01-01T00:00:00.000Z')).toBe(true);
    expect(inside('2027-01-01T05:00:00.000Z')).toBe(true);
  });

  it('never reaches into the day on either side', () => {
    const first = dayWindow('2027-01-01');
    const second = dayWindow('2027-01-02');
    expect(first.to < second.from).toBe(true);
    // 2 January as a server in Belgrade stores it is outside 1 January.
    expect('2027-01-01T23:00:00.000Z' > first.to).toBe(true);
    expect('2027-01-01T23:00:00.000Z' >= second.from).toBe(true);
  });
});
