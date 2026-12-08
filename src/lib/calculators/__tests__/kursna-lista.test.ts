import { describe, expect, it } from 'vitest';
import { convertCurrency } from '../kursna-lista';
import type { StoredList } from '@/lib/nbs/store';

const list: StoredList = {
  listType: 1,
  number: 236,
  date: '2026-12-08',
  fetchedAt: '2026-12-08T07:31:00.000Z',
  rates: [
    { currency: 'EUR', unit: 1, buying: '116.8210', middle: '117.1718', selling: '117.5226' },
    { currency: 'JPY', unit: 100, buying: '64.1200', middle: '64.3127', selling: '64.5054' },
  ],
};

describe('convertCurrency', () => {
  it('converts into dinars at the middle rate', () => {
    const result = convertCurrency({ amount: 100, currency: 'EUR', direction: 'toRsd' }, list);
    expect(result.converted).toBeCloseTo(11717.18, 2);
    expect(result.date).toBe('2026-12-08');
    expect(result.listNumber).toBe(236);
  });

  it('converts out of dinars', () => {
    const result = convertCurrency(
      { amount: 11717.18, currency: 'EUR', direction: 'fromRsd' },
      list,
    );
    expect(result.converted).toBeCloseTo(100, 6);
  });

  it('divides by the unit the rate is quoted for', () => {
    // 100 JPY cost 64.3127 dinars, so one yen is 0.643127.
    const result = convertCurrency({ amount: 1000, currency: 'JPY', direction: 'toRsd' }, list);
    expect(result.converted).toBeCloseTo(643.127, 3);
    expect(result.unit).toBe(100);
  });

  it('answers with no figure at all when no list is stored', () => {
    const result = convertCurrency({ amount: 100, currency: 'EUR', direction: 'toRsd' }, null);
    expect(result.converted).toBeNull();
    expect(result.middle).toBeNull();
    expect(result.date).toBeNull();
  });

  it('answers with no figure when the list does not carry the currency', () => {
    const result = convertCurrency({ amount: 100, currency: 'CHF', direction: 'toRsd' }, list);
    expect(result.converted).toBeNull();
    // The date is still known, so the page can say which list was looked at.
    expect(result.date).toBe('2026-12-08');
  });

  it('is case-insensitive about the code', () => {
    expect(
      convertCurrency({ amount: 1, currency: 'eur', direction: 'toRsd' }, list).converted,
    ).toBeCloseTo(117.1718, 4);
  });
});
