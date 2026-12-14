import { describe, expect, it } from 'vitest';
import {
  documentNumber,
  isWellFormed,
  luhn32,
  normaliseNumber,
  numberFromFields,
} from '../numbers';

/**
 * The numbers, against the reference implementation in
 * `documents/konfirs_documents/idgen.py`: same key, same fields, same answer.
 * If these two ever drift, a document drawn by the worker and a document
 * looked up by the site stop being the same document.
 */

const DEMO = Buffer.from('demo-key-not-for-production', 'utf8');
const REFERENCE_CONFIRMATION = 'KA-4YXJ-75DJ-NFNW-GK6D';

describe('documentNumber', () => {
  it('gives what the reference gives, for the sample certificate', () => {
    // python: certificate_id(demo_key, "S", "Jelena Marković",
    //         "Čitanje bilansa za vlasnike", "2026-12-10")
    const number = numberFromFields(
      ['S', 'Jelena Marković', 'Čitanje bilansa za vlasnike', '2026-12-10'],
      DEMO,
    );
    expect(number).toBe('KA-C86A-K842-06FX-4VTR');
  });

  it('gives what the reference gives for the sample confirmation too', () => {
    // python: certificate_id(demo_key, "P", "Veljko Stanojević",
    //         "Čitanje bilansa za vlasnike", "2026-12-10")
    expect(
      numberFromFields(
        ['P', 'Veljko Stanojević', 'Čitanje bilansa za vlasnike', '2026-12-10'],
        DEMO,
      ),
    ).toBe(REFERENCE_CONFIRMATION);
  });

  it('is the same every time for the same document', () => {
    const fields = {
      kind: 'potvrda' as const,
      enrolmentId: 41,
      holderName: 'Jelena Marković',
      courseId: 7,
      completedOn: '2027-01-20',
    };
    expect(documentNumber(fields)).toBe(documentNumber(fields));
  });

  it('separates two people with the same name on the same day', () => {
    const one = documentNumber({
      kind: 'sertifikat',
      enrolmentId: 41,
      holderName: 'Marko Marković',
      courseId: 7,
      completedOn: '2027-01-20',
    });
    const two = documentNumber({
      kind: 'sertifikat',
      enrolmentId: 42,
      holderName: 'Marko Marković',
      courseId: 7,
      completedOn: '2027-01-20',
    });
    expect(one).not.toBe(two);
  });

  it('separates a Potvrda from a Sertifikat', () => {
    const shared = {
      enrolmentId: 41,
      holderName: 'Ana Anić',
      courseId: 7,
      completedOn: '2027-01-20',
    };
    expect(documentNumber({ ...shared, kind: 'potvrda' })).not.toBe(
      documentNumber({ ...shared, kind: 'sertifikat' }),
    );
  });

  it('changes completely with the key', () => {
    const fields = {
      kind: 'sertifikat' as const,
      enrolmentId: 41,
      holderName: 'Ana Anić',
      courseId: 7,
      completedOn: '2027-01-20',
    };
    expect(documentNumber({ ...fields, key: Buffer.from('one') })).not.toBe(
      documentNumber({ ...fields, key: Buffer.from('two') }),
    );
  });
});

describe('isWellFormed', () => {
  const good = 'KA-C86A-K842-06FX-4VTR';

  it('accepts a number we issued', () => {
    expect(isWellFormed(good)).toBe(true);
  });

  it('accepts it typed in lower case, with spaces around it', () => {
    expect(isWellFormed(` ${good.toLowerCase()} `)).toBe(true);
  });

  it('refuses one character typed wrong', () => {
    const typo = `${good.slice(0, -2)}${good.at(-2) === '0' ? '1' : '0'}${good.at(-1)}`;
    expect(isWellFormed(typo)).toBe(false);
  });

  it('refuses the shapes that are not numbers at all', () => {
    expect(isWellFormed('KA-2027-000123')).toBe(false);
    expect(isWellFormed('KA-C86A-K842-06FX')).toBe(false);
    expect(isWellFormed('KA-C86A-K842-06FX-4VTRX')).toBe(false);
    expect(isWellFormed('KA-C86I-K842-06FX-4VTR')).toBe(false);
    expect(isWellFormed('')).toBe(false);
  });
});

describe('luhn32 and normaliseNumber', () => {
  it('checks the body it was given', () => {
    expect(luhn32('C86AK84206FX4VT')).toBe('R');
  });

  it('writes a number the way it is printed', () => {
    expect(normaliseNumber('  ka-c86a-k842-06fx-4vtr ')).toBe('KA-C86A-K842-06FX-4VTR');
  });
});
