import { describe, expect, it } from 'vitest';
import { addMonths, gateOf, lastDayToWithdraw, refundOf, type Part } from '../rules';

const terms = { concludedOn: '2027-02-01', toldOn: '2027-02-01', days: 14, months: 12 };
const live: Part = {
  title: 'Uživo',
  weight: 1,
  treatment: 'service',
  begun: true,
  done: 3,
  total: 10,
  unit: 'lessons',
};
const base = { paid: 12_000, terms, statedOn: '2027-02-10', consent: true, confirmed: true };

describe('what goes back to a private buyer', () => {
  it('returns everything when nothing has begun', () => {
    const got = refundOf({ ...base, parts: [{ ...live, begun: false, done: 0 }] });
    expect(got).toMatchObject({ inTime: true, keep: 0, back: 12_000 });
  });

  it('keeps the lessons held: 3 of 10 for 12.000 keeps 3.600 and returns 8.400', () => {
    expect(refundOf({ ...base, parts: [live] })).toMatchObject({ keep: 3600, back: 8400 });
  });

  it('returns nothing for a live training held in full', () => {
    expect(refundOf({ ...base, parts: [{ ...live, done: 10 }] })).toMatchObject({ back: 0 });
  });

  it('returns nothing for opened content with consent and its confirmation', () => {
    const content: Part = { ...live, treatment: 'content', done: 1 };
    expect(refundOf({ ...base, parts: [content] })).toMatchObject({ back: 0 });
    // The confirmation never left: the right was not lost.
    expect(refundOf({ ...base, confirmed: false, parts: [content] }).back).toBe(12_000);
  });

  it('returns everything when it began without consent, or nobody told the buyer', () => {
    expect(refundOf({ ...base, consent: false, parts: [live] }).back).toBe(12_000);
    expect(refundOf({ ...base, terms: { ...terms, toldOn: null }, parts: [live] }).back).toBe(
      12_000,
    );
  });

  it('counts each training of a package by its own price, and loses no para', () => {
    const got = refundOf({
      ...base,
      paid: 10_000,
      parts: [
        { ...live, weight: 1, done: 1, total: 3 },
        { ...live, weight: 2, begun: false },
      ],
    });
    expect(got.parts.map((part) => part.price)).toEqual([3333.33, 6666.67]);
    expect(got.keep + got.back).toBeCloseTo(10_000, 2);
    expect(got.keep).toBe(1111.11);
  });
});

describe('until when', () => {
  it('is fourteen days after the purchase, the last one included', () => {
    expect(lastDayToWithdraw(terms)).toBe('2027-02-15');
    expect(refundOf({ ...base, statedOn: '2027-02-15', parts: [live] }).inTime).toBe(true);
    const late = refundOf({ ...base, statedOn: '2027-02-16', parts: [live] });
    expect(late).toMatchObject({ inTime: false, back: 0, keep: 12_000 });
  });

  it('is twelve months longer when the buyer was never told', () => {
    expect(lastDayToWithdraw({ ...terms, toldOn: null })).toBe('2028-02-15');
  });

  it('is fourteen days from the day the buyer was told late', () => {
    expect(lastDayToWithdraw({ ...terms, toldOn: '2027-06-10' })).toBe('2027-06-24');
  });

  it('does not run past the end of a short month', () => {
    expect(addMonths('2027-08-31', 6)).toBe('2028-02-29');
  });
});

describe('when a paid training opens', () => {
  it('opens a company at once', () => {
    expect(gateOf({ applies: false, opensOn: null }, '2027-02-01').state).toBe('open');
    expect(gateOf(null, '2027-02-01').state).toBe('open');
  });

  it('waits for the contract, then for the term when nobody asked to begin', () => {
    const asked = { applies: true, consent: true, opensOn: '2027-02-16' };
    expect(gateOf(asked, '2027-02-01').state).toBe('contract');
    expect(gateOf({ ...asked, contractSentAt: 'x' }, '2027-02-01').state).toBe('open');
    const quiet = { ...asked, consent: false, contractSentAt: 'x' };
    expect(gateOf(quiet, '2027-02-15')).toEqual({ state: 'term', opensOn: '2027-02-16' });
    expect(gateOf(quiet, '2027-02-16').state).toBe('open');
  });
});
