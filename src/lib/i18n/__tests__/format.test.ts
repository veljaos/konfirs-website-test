import { describe, expect, it } from 'vitest';
import {
  formatDate,
  formatDateLong,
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
  const day = new Date(2026, 11, 7, 14, 30);

  it('writes a Serbian date with spaces and a trailing full stop', () => {
    expect(formatDate(day)).toBe('7. 12. 2026.');
    expect(formatDateLong(day)).toBe('7. decembar 2026.');
    expect(formatDateTime(day)).toBe('7. 12. 2026. u 14.30');
  });

  it('writes an English date in the long British form', () => {
    expect(formatDate(day, 'en')).toBe('7 December 2026');
  });

  it('returns an empty string for an unusable value', () => {
    expect(formatDate('not a date')).toBe('');
  });
});
