import { describe, expect, it } from 'vitest';
import { holdsPersonalNumber, maskPersonal, personName } from '../personal';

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

  it('masks a longer run, whole', () => {
    // This used to say the opposite: exactly thirteen digits were masked and
    // anything longer was left alone. eUprava writes sixteen, the personal
    // number with three more digits after it, so the rule that looked
    // careful was the one that published the number.
    expect(maskPersonal('12345678901234')).toBe('[LIČNI BROJ]');
    expect(maskPersonal('ПЕТАР ПЕТРОВИЋ 0101990710123001')).toBe('ПЕТАР ПЕТРОВИЋ [LIČNI BROJ]');
    expect(maskPersonal('CA:RS-0101990710123001')).toBe('[LIČNI BROJ]');
  });

  it('never leaves the personal number inside a longer run', () => {
    for (const subject of [
      'ПЕТАР ПЕТРОВИЋ 0101990710123001',
      'CA:RS-0101990710123001',
      'CN=PETAR PETROVIĆ 0101990710123001,SERIALNUMBER=CA:RS-0101990710123001',
    ]) {
      expect(maskPersonal(subject)).not.toMatch(/\d{13,}/);
      expect(maskPersonal(subject)).not.toContain('0101990710123');
    }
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

/**
 * The name printed on the public verification page.
 *
 * A Serbian qualified certificate's common name is the holder's name with
 * their personal number appended. Masking it leaves "[LIČNI BROJ]" on a
 * public page, which still says what the certificate carries. The name is
 * what a reader needs, and nothing else.
 */
describe('the holder as a name', () => {
  it('drops the digits that follow the name', () => {
    expect(personName('ПЕТАР ПЕТРОВИЋ 0101990710123001')).toBe('ПЕТАР ПЕТРОВИЋ');
    expect(personName('PETAR PETROVIĆ 0101990710123')).toBe('PETAR PETROVIĆ');
  });

  it('leaves a plain name alone', () => {
    expect(personName('Veljko Stanojević')).toBe('Veljko Stanojević');
  });

  it('survives nothing', () => {
    expect(personName(null)).toBeNull();
    expect(personName(undefined)).toBeUndefined();
    expect(personName('0101990710123001')).toBeNull();
  });
});
