import { describe, expect, it } from 'vitest';
import { BUNDLED_TABLE } from '@/lib/deadlines';
import {
  addWorkingDays,
  dueInWorkingHours,
  isWorkingDay,
  momentAt,
  subtractWorkingDays,
} from '../working-days';

const off = BUNDLED_TABLE.days;

describe('working days', () => {
  it('skips the weekend and the holidays', () => {
    // Thursday 29 April 2027: then Easter and Labour Day until Tuesday.
    expect(addWorkingDays('2027-04-29', 3, off)).toBe('2027-05-07');
    expect(addWorkingDays('2027-06-04', 1, off)).toBe('2027-06-07');
    expect(subtractWorkingDays('2027-05-07', 3, off)).toBe('2027-04-29');
    expect(isWorkingDay('2027-02-15', off)).toBe(false);
  });

  it('answers a question by the same time on the next working day', () => {
    // Friday 14:00 in summer time is Monday 14:00.
    expect(dueInWorkingHours(new Date('2027-06-04T12:00:00Z'), 1, off).toISOString()).toBe(
      '2027-06-07T12:00:00.000Z',
    );
    // Saturday: read on Monday, due by the end of it.
    expect(dueInWorkingHours(new Date('2027-06-05T08:00:00Z'), 1, off).toISOString()).toBe(
      '2027-06-07T21:59:00.000Z',
    );
  });

  it('keeps the clock when the clocks change over the weekend', () => {
    // Friday 26 March 2027 at 10:00 is UTC+1, Monday at 10:00 is UTC+2.
    expect(dueInWorkingHours(new Date('2027-03-26T09:00:00Z'), 1, off).toISOString()).toBe(
      '2027-03-29T08:00:00.000Z',
    );
    // And back in October.
    expect(dueInWorkingHours(new Date('2027-10-29T08:00:00Z'), 1, off).toISOString()).toBe(
      '2027-11-01T09:00:00.000Z',
    );
  });

  it('reads a clock time in Serbia whatever the server is on', () => {
    expect(momentAt('2027-01-15', '08:00').toISOString()).toBe('2027-01-15T07:00:00.000Z');
    expect(momentAt('2027-07-15', '08:00').toISOString()).toBe('2027-07-15T06:00:00.000Z');
    expect(momentAt('2027-07-15', '00:30').toISOString()).toBe('2027-07-14T22:30:00.000Z');
  });
});
