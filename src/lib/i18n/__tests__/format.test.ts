import { describe, expect, it } from 'vitest';
import {
  formatDate,
  formatDateTime,
  formatMoney,
  formatMoneyWhole,
  formatNumber,
  formatPercent,
} from '../format';

describe('formatNumber', () => {
  it('groups with a full stop and separates decimals with a comma', () => {
    expect(formatNumber(1234.56, { decimals: 2 })).toBe('1.234,56');
    expect(formatNumber(1000000)).toBe('1.000.000');
    expect(formatNumber(999)).toBe('999');
    expect(formatNumber(-1234.5, { decimals: 2 })).toBe('-1.234,50');
    expect(formatNumber(0)).toBe('0');
  });

  it('uses English conventions for the English locale', () => {
    expect(formatNumber(1234.56, { decimals: 2 }, 'en')).toBe('1,234.56');
  });
});

describe('money', () => {
  it('puts the currency after the amount, and never lets it wrap away', () => {
    // A non-breaking space, so "18.000" cannot end one line and "RSD"
    // begin the next.
    expect(formatMoney(1234.5)).toBe('1.234,50\u00a0RSD');
    expect(formatMoneyWhole(12000)).toBe('12.000\u00a0RSD');
    // The locale is the second argument, as it is everywhere else here.
    expect(formatMoney(1234.5, 'en')).toBe('1,234.50\u00a0RSD');
    expect(formatMoneyWhole(12000, 'en')).toBe('12,000\u00a0RSD');
    expect(formatMoneyWhole(12000, 'sr', 'EUR')).toBe('12.000\u00a0EUR');
  });

  it('breaks nowhere inside an amount', () => {
    for (const money of [formatMoney(1234.5), formatMoneyWhole(12000)]) {
      expect(money).not.toMatch(/ /);
    }
  });
});

describe('formatPercent', () => {
  it('drops decimals on whole rates', () => {
    expect(formatPercent(20)).toBe('20%');
    expect(formatPercent(10.5)).toBe('10,50%');
  });
});

describe('dates', () => {
  const day = new Date('2026-12-07T13:30:00Z');

  it('writes two digits, two digits, four digits, and a full stop', () => {
    // Veljko, round 7b: one date form on every site, in every e-mail and in
    // every document the site formats. It used to be `7. 12. 2026.`, with
    // spaces and no leading zeros, and a long form beside it.
    expect(formatDate(day)).toBe('07.12.2026.');
    expect(formatDate(new Date(2026, 11, 19))).toBe('19.12.2026.');
    expect(formatDate(new Date(2027, 0, 5))).toBe('05.01.2027.');
    expect(formatDateTime(day)).toBe('07.12.2026. u 14.30');
  });

  it('writes the same date in English, the last dot included', () => {
    expect(formatDate(day, 'en')).toBe('07.12.2026.');
    expect(formatDateTime(day, 'en')).toBe('07.12.2026., 14:30');
  });

  it('never writes the spaced form', () => {
    for (const value of [day, new Date(2027, 4, 1), new Date(2027, 10, 11)]) {
      expect(formatDate(value)).not.toMatch(/\s/);
      expect(formatDate(value, 'en')).not.toMatch(/\s/);
    }
  });

  it('reads the day in Serbia, whatever the clock of the server says', () => {
    // Half past midnight on the first of January in Belgrade.
    expect(formatDate('2026-12-31T23:30:00.000Z')).toBe('01.01.2027.');
    expect(formatDate('2027-01-01')).toBe('01.01.2027.');
    expect(formatDate('2027-01-01T00:00:00')).toBe('01.01.2027.');
  });

  it('returns an empty string for an unusable value', () => {
    expect(formatDate('not a date')).toBe('');
  });
});
