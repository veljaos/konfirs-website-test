import { describe, expect, it } from 'vitest';
import { holdsPersonalNumber, maskPersonal } from '../personal';

/**
 * The second belt on the personal number.
 *
 * The signing worker masks what it reads off a certificate. This is the same
 * rule on our side of the wire, for anything on its way into the database,
 * into a log, into the admin or onto `/provera`. The two together are the
 * reason a leak would have to get past two independent pieces of code.
 */
describe('masking a personal number', () => {
  it('masks a bare thirteen digit number', () => {
    expect(maskPersonal('SERIALNUMBER=1234567890123')).toBe('SERIALNUMBER=[LIČNI BROJ]');
  });

  it('masks the prefixed form', () => {
    const subject = 'Common Name: Petar Petrović, Serial Number: PNORS-0101990710123';
    expect(maskPersonal(subject)).not.toContain('0101990710123');
    expect(maskPersonal(subject)).toContain('[LIČNI BROJ]');
  });

  it('leaves a number that is not one alone', () => {
    // A PIB is nine digits, a document number is not a run of digits at all.
    expect(maskPersonal('PIB 114457216')).toBe('PIB 114457216');
    expect(maskPersonal('KA-A-2026-000001')).toBe('KA-A-2026-000001');
  });

  it('does not eat a longer run of digits', () => {
    expect(maskPersonal('12345678901234')).toBe('12345678901234');
  });

  it('survives nothing', () => {
    expect(maskPersonal(null)).toBeNull();
    expect(maskPersonal(undefined)).toBeUndefined();
    expect(maskPersonal('')).toBe('');
  });

  it('says whether a string still holds one', () => {
    expect(holdsPersonalNumber('PNORS-0101990710123')).toBe(true);
    expect(holdsPersonalNumber('0101990710123')).toBe(true);
    expect(holdsPersonalNumber(maskPersonal('0101990710123'))).toBe(false);
    expect(holdsPersonalNumber('PIB 114457216')).toBe(false);
    expect(holdsPersonalNumber(null)).toBe(false);
  });
});
