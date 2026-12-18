import { describe, expect, it } from 'vitest';
import { validityOf } from '../validity';

/**
 * The strings here are the ones Payload really returns for a day-only date
 * field on a server in Belgrade: midnight local, written as UTC.
 */
describe('validityOf', () => {
  const now = new Date('2027-03-01T10:00:00.000Z');

  it('reads the year of a period that is running', () => {
    expect(validityOf('2026-12-31T23:00:00.000Z', '2027-12-31T22:59:59.000Z', now)).toEqual({
      year: 2027,
      past: false,
    });
  });

  it('marks a period that has run out, with the year it ended in', () => {
    // 1 January and 31 December 2026 in Belgrade, as Payload stores them.
    expect(validityOf('2025-12-31T23:00:00.000Z', '2026-12-30T23:00:00.000Z', now)).toEqual({
      year: 2026,
      past: true,
    });
  });

  it('takes the start year when there is no end', () => {
    expect(validityOf('2026-12-31T23:00:00.000Z', null, now)).toEqual({ year: 2027, past: false });
  });

  it('takes the end year when there is no start', () => {
    expect(validityOf(null, '2027-12-31T22:59:59.000Z', now)).toEqual({
      year: 2027,
      past: false,
    });
  });

  it('is nothing at all without dates', () => {
    expect(validityOf(null, null, now)).toBeNull();
    expect(validityOf('', '', now)).toBeNull();
    expect(validityOf('not a date', null, now)).toBeNull();
  });

  it('does not slip a day on a server in another zone', () => {
    // 1 January 2027 in Belgrade, as UTC. A naive slice(0, 10) reads 2026.
    expect(validityOf('2026-12-31T23:00:00.000Z', null, now)?.year).toBe(2027);
  });
});
