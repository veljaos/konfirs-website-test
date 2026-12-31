import { describe, expect, it } from 'vitest';
import {
  forClient,
  freeForClient,
  ordinary,
  quote,
  saving,
  steps,
  unusual,
  type PriceRow,
} from '../model';

let id = 0;
const row = (over: Partial<PriceRow>): PriceRow => ({
  id: ++id,
  basis: 'each',
  from: 1,
  upTo: null,
  plan: null,
  kind: 'amount',
  amount: null,
  period: 'once',
  clientKind: 'same',
  clientAmount: null,
  clientPercent: null,
  clientFree: null,
  validFrom: null,
  validUntil: null,
  trial: false,
  ...over,
});
const now = { day: '2027-02-01', open: false };

describe('which price counts', () => {
  it('an empty one is on request and cannot be bought', () => {
    expect(quote([row({})], 1, now)).toMatchObject({ kind: 'onRequest', total: null });
    expect(quote([], 1, now)).toMatchObject({ kind: 'onRequest', total: null });
    expect(quote([row({ kind: 'from', amount: 25_000 })], 1, now).total).toBeNull();
    expect(quote([row({ kind: 'included' })], 1, now).total).toBeNull();
  });

  it('a new price waits for its day', () => {
    const rows = [row({ amount: 100 }), row({ amount: 120, validFrom: '2027-03-01' })];
    expect(quote(rows, 1, now).total).toBe(100);
    expect(quote(rows, 1, { ...now, day: '2027-03-01' }).total).toBe(120);
  });

  it('an earlier price counts through its last day', () => {
    const rows = [row({ amount: 100 }), row({ amount: 80, validUntil: '2027-02-10' })];
    expect(quote(rows, 1, { ...now, day: '2027-02-10' }).total).toBe(80);
    expect(quote(rows, 1, { ...now, day: '2027-02-11' }).total).toBe(100);
  });

  it('a trial price is there while the site is closed and gone when it opens', () => {
    const rows = [row({ amount: 18_000, trial: true })];
    expect(quote(rows, 1, now)).toMatchObject({ total: 18_000, trial: true });
    expect(quote(rows, 1, { ...now, open: true })).toMatchObject({
      total: null,
      kind: 'onRequest',
    });
  });

  it('a price for one package goes before the price for all', () => {
    const rows = [row({ amount: 500 }), row({ amount: 300, plan: 7 })];
    expect(quote(rows, 1, { ...now, plan: 7 }).total).toBe(300);
    expect(quote(rows, 1, { ...now, plan: 8 }).total).toBe(500);
  });
});

describe('how many', () => {
  const rows = [
    row({ amount: 18_000, clientKind: 'amount', clientAmount: 12_000 }),
    row({ amount: 16_200, from: 3, clientKind: 'amount', clientAmount: 10_800 }),
    row({ amount: 14_400, from: 6, clientKind: 'amount', clientAmount: 9_600 }),
  ];
  it('takes the step for the number and says what the next one costs', () => {
    expect(quote(rows, 2, now)).toMatchObject({ total: 36_000, next: { from: 3, unit: 16_200 } });
    expect(quote(rows, 3, now)).toMatchObject({ total: 48_600, next: { from: 6, unit: 14_400 } });
    expect(quote(rows, 6, { ...now, client: true })).toMatchObject({ total: 57_600, next: null });
    expect(steps(rows, now).map((one) => one.from)).toEqual([1, 3, 6]);
  });
  it('never makes three dearer than three times one', () => {
    const early = [...rows, row({ amount: 15_000, validUntil: '2027-02-20' })];
    expect(quote(early, 3, now).total).toBe(45_000);
  });
  it('takes the group price when it covers everybody and comes to less', () => {
    const group = [...rows, row({ amount: 60_000, basis: 'group', upTo: 8 })];
    expect(quote(group, 2, now)).toMatchObject({ total: 36_000, basis: 'each' });
    expect(quote(group, 6, now)).toMatchObject({ total: 60_000, basis: 'group' });
    expect(quote(group, 9, now)).toMatchObject({ basis: 'each' });
  });
  it('a training at the office is an offer and never the price of a place', () => {
    expect(quote([row({ amount: 120_000, basis: 'onsite', upTo: 10 })], 5, now).total).toBeNull();
  });
});

describe('clients of Konfirs', () => {
  it('pay their amount, their percent, or nothing up to a number', () => {
    expect(forClient(row({ amount: 1000, clientKind: 'percent', clientPercent: 25 }))?.amount).toBe(
      750,
    );
    expect(forClient(row({ amount: 1000 }))).toBeNull();
    expect(forClient(row({ amount: 700, clientKind: 'included' }))).toEqual({
      kind: 'included',
      amount: null,
    });
    const free = [row({ amount: 12_000, period: 'year', clientKind: 'free', clientFree: 1 })];
    expect(freeForClient(free, now)).toBe(1);
    expect(quote(free, 1, { ...now, client: true }).total).toBe(12_000);
    expect(ordinary(free, now)?.period).toBe('year');
  });
});

describe('the rest', () => {
  it('the saving is counted, and not said when a part has no price', () => {
    expect(saving(36_000, [18_000, 24_000])).toBe(6_000);
    expect(saving(36_000, [18_000, null])).toBeNull();
    expect(saving(50_000, [18_000, 24_000])).toBeNull();
  });
  it('asks about a negative price and a client price above the regular one', () => {
    expect(unusual(row({ amount: -1 }))).toBeTruthy();
    expect(unusual(row({ amount: 100, clientKind: 'amount', clientAmount: 200 }))).toBeTruthy();
    expect(unusual(row({ amount: 100, clientKind: 'amount', clientAmount: 100 }))).toBeNull();
    expect(unusual(row({ clientKind: 'amount', clientAmount: 200 }))).toBeNull();
  });
});
