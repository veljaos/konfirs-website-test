import { describe, expect, it } from 'vitest';
import {
  BUNDLED_PARAMETERS,
  defaultParametersYear,
  parametersFor,
} from '@/lib/calculators/parameters';
import { currentYear } from '@/lib/time/day';

/**
 * Which year a calculator opens on when nobody asked for one.
 *
 * Two rules, both from round seven: the year is the year it is in Serbia,
 * and an unconfirmed year is never shown by default.
 */
describe('the year a page opens on', () => {
  const base = parametersFor(2026, BUNDLED_PARAMETERS);
  const rows = [
    { ...base, year: 2026, confirmed: true },
    { ...base, year: 2027, confirmed: false },
  ];

  it('opens on the year asked about when that year is confirmed', () => {
    expect(defaultParametersYear(2026, rows)).toBe(2026);
  });

  it('stands in with the last confirmed year when this one is not confirmed', () => {
    expect(defaultParametersYear(2027, rows)).toBe(2026);
  });

  it('falls back to the row it has when nothing is confirmed', () => {
    const none = rows.map((row) => ({ ...row, confirmed: false }));
    expect(defaultParametersYear(2027, none)).toBe(2027);
  });

  it('reads the year in Serbia, not on the server', () => {
    // 1 January 2027 at 00:30 in Belgrade is 31 December 2026 in UTC.
    expect(currentYear(new Date('2026-12-31T23:30:00.000Z'))).toBe(2027);
    expect(currentYear(new Date('2026-12-31T22:30:00.000Z'))).toBe(2026);
  });
});
