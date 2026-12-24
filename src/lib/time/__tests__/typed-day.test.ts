import { describe, expect, it } from 'vitest';
import { readTypedDay, weeksOf, withDots } from '../typed-day';

describe('readTypedDay', () => {
  it.each([
    ['31.12.2026.', '2026-12-31'],
    ['31.12.2026', '2026-12-31'],
    ['1.2.2027', '2027-02-01'],
    ['1. 2. 2027.', '2027-02-01'],
    ['01022027', '2027-02-01'],
    ['2027-02-01', '2027-02-01'],
    ['29.02.2028.', '2028-02-29'],
  ])('%s', (typed, day) => {
    expect(readTypedDay(typed)).toBe(day);
  });

  it.each(['', '30.02.2027.', '29.02.2027.', '1.13.2027', '31.12.26', 'sutra', '2027-02-30'])(
    '"%s" is not a date',
    (typed) => {
      expect(readTypedDay(typed)).toBeNull();
    },
  );
});

describe('withDots', () => {
  it('puts the dots in while somebody types only figures', () => {
    let text = '';
    for (const figure of '31122026') text = withDots(text, text + figure);
    expect(text).toBe('31.12.2026');
  });
  it('gives nothing back to somebody who is deleting', () => {
    expect(withDots('31.', '31')).toBe('31');
  });
});

it('a month starts on Monday', () => {
  // December 2026 begins on a Tuesday.
  expect(weeksOf(2026, 12)[0]).toEqual(['', ...[1, 2, 3, 4, 5, 6].map((n) => `2026-12-0${n}`)]);
});
