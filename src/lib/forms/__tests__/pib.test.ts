import { describe, expect, it } from 'vitest';
import { checkPib, normalisePib, pibControlDigit } from '../pib';

/**
 * Publicly listed tax numbers, used here only for their control digit.
 * Veljko is to confirm this set before the control digit becomes a hard rule.
 */
const KNOWN_GOOD = ['100002887', '101670560', '100001011'];

describe('normalisePib', () => {
  it('keeps digits and drops everything else', () => {
    expect(normalisePib(' 100 002 887 ')).toBe('100002887');
    expect(normalisePib('PIB: 100-002-887')).toBe('100002887');
  });
});

describe('pibControlDigit', () => {
  it('reproduces the ninth digit of a known number', () => {
    for (const pib of KNOWN_GOOD) {
      expect(pibControlDigit(pib.slice(0, 8))).toBe(Number(pib[8]));
    }
  });
});

describe('checkPib', () => {
  it('accepts a well-formed number with a matching control digit', () => {
    for (const pib of KNOWN_GOOD) {
      expect(checkPib(pib)).toEqual({ wellFormed: true, checksumOk: true, normalised: pib });
    }
  });

  it('reports a bad control digit without calling the number malformed', () => {
    const broken = '100002886';
    expect(checkPib(broken)).toEqual({
      wellFormed: true,
      checksumOk: false,
      normalised: broken,
    });
  });

  it('refuses anything that is not nine digits', () => {
    expect(checkPib('12345678').wellFormed).toBe(false);
    expect(checkPib('1234567890').wellFormed).toBe(false);
    expect(checkPib('').wellFormed).toBe(false);
    expect(checkPib(null).wellFormed).toBe(false);
  });
});
