import { describe, expect, it } from 'vitest';
import { eachAt, stepsAbove, total } from '../configure';

describe('putting a package together', () => {
  it('counts the steps above what is included', () => {
    expect(stepsAbove(250, 100, 100)).toBe(2);
    expect(stepsAbove(100, 100, 100)).toBe(0);
    expect(stepsAbove(10, undefined, 5)).toBe(2);
    expect(stepsAbove(9999, 'unlimited', 1)).toBe(0);
  });
  it('takes the price of the number that is reached', () => {
    const higher = [{ from: 20, each: 80 }];
    expect(eachAt(19, 100, higher)).toBe(100);
    expect(eachAt(20, 100, higher)).toBe(80);
  });
  it('has no total while one part has no price', () => {
    const plan = { key: 'pro', each: 5000, period: 'month', quantity: 1 };
    expect(total([plan, { key: 'x', each: 300, period: 'month', quantity: 2 }])).toEqual([
      { period: 'month', net: 5600 },
    ]);
    expect(total([plan, { key: 'x', each: null, period: 'month', quantity: 1 }])).toBeNull();
  });
  it('does not add a yearly price to a monthly one', () => {
    expect(
      total([
        { key: 'a', each: 100, period: 'month', quantity: 1 },
        { key: 'b', each: 900, period: 'year', quantity: 1 },
      ]),
    ).toHaveLength(2);
  });
});
