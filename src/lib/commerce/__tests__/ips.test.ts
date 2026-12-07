import { describe, expect, it } from 'vitest';
import {
  IPS_MAX_BYTES,
  ipsAccount,
  ipsAmount,
  ipsPayload,
  ipsProblems,
  model97,
  reference00,
  reference97,
} from '../ips';

/**
 * The string printed in Annex 1 of the National Bank of Serbia's decision, as
 * the one example this project did not write itself.
 */
const OFFICIAL =
  'K:PR|V:01|C:1|R:845000000040484987|N:JP EPS BEOGRAD|I:RSD3702,65|SF:289|' +
  'S:UPLATA PO RAČUNU ZA EL. ENERGIJU|RO:97163220000111111111000';

describe('the official example', () => {
  it('is built back, character for character', () => {
    expect(
      ipsPayload({
        account: '845000000040484987',
        payee: 'JP EPS BEOGRAD',
        amount: 3702.65,
        paymentCode: '289',
        purpose: 'UPLATA PO RAČUNU ZA EL. ENERGIJU',
        reference: '97163220000111111111000',
      }),
    ).toBe(OFFICIAL);
  });

  it('has nothing wrong with it', () => {
    expect(ipsProblems(OFFICIAL)).toEqual([]);
  });

  it('carries its own model 97 control digits', () => {
    // Model 97, control 16, reference 3220000111111111000.
    expect(model97('3220000111111111000')).toBe('16');
    expect(reference97('3220000111111111000')).toBe('97163220000111111111000');
  });
});

describe('the account', () => {
  it('pads the three forms the bank prints as examples', () => {
    expect(ipsAccount('840-955845-10')).toBe('840000000095584510');
    expect(ipsAccount('165-55-74')).toBe('165000000000005574');
    expect(ipsAccount('310-1234567891211-86')).toBe('310123456789121186');
  });

  it('takes eighteen digits as they are, spaced or not', () => {
    expect(ipsAccount('845000000040484987')).toBe('845000000040484987');
    expect(ipsAccount(' 845 0000 0004 0484 987 ')).toBe('845000000040484987');
  });

  it('refuses anything else', () => {
    for (const bad of ['', '840-955845', '84000000009558451', 'RS35840000000095584510', 'abc']) {
      expect(ipsAccount(bad), bad).toBeNull();
    }
  });
});

describe('the amount', () => {
  it('writes a comma, two decimals and no separator', () => {
    expect(ipsAmount(3702.65)).toBe('RSD3702,65');
    expect(ipsAmount(1025.5)).toBe('RSD1025,50');
    expect(ipsAmount(1025)).toBe('RSD1025');
    expect(ipsAmount(1234567.89)).toBe('RSD1234567,89');
  });

  it('rounds to the para rather than drifting', () => {
    expect(ipsAmount(0.005)).toBe('RSD0,01');
    expect(ipsAmount(19.999)).toBe('RSD20');
  });

  it('refuses what the decision refuses', () => {
    expect(ipsAmount(-1)).toBeNull();
    expect(ipsAmount(1e15)).toBeNull();
    expect(ipsAmount(Number.NaN)).toBeNull();
  });

  it('never writes the form the bank calls incorrect', () => {
    // RSD,01 is the bank's own example of a wrong amount.
    expect(ipsAmount(0.01)).toBe('RSD0,01');
    expect(ipsProblems('K:PR|V:01|C:1|R:845000000040484987|N:X|I:RSD,01|SF:221')).toContain(
      'I must be RSD, then digits, then an optional comma and up to two decimals',
    );
  });
});

describe('a reference under no model', () => {
  it('starts with two zeros', () => {
    expect(reference00('PF-2027-0001')).toBe('00PF-2027-0001');
  });
});

describe('what the code refuses to be', () => {
  const good = {
    account: '845000000040484987',
    payee: 'Konfirs d.o.o. Beograd',
    amount: 4800,
  };

  it('is nothing at all without an account', () => {
    expect(ipsPayload({ ...good, account: '' })).toBeNull();
    expect(ipsPayload({ ...good, payee: '  ' })).toBeNull();
  });

  it('is nothing at all when a field would carry the delimiter', () => {
    expect(ipsPayload({ ...good, purpose: 'pretplata|januar' })).toBeNull();
  });

  it('is nothing at all when the purpose is too long', () => {
    expect(ipsPayload({ ...good, purpose: 'x'.repeat(36) })).toBeNull();
    expect(ipsPayload({ ...good, purpose: 'x'.repeat(35) })).not.toBeNull();
  });

  it('is nothing at all when the payee runs to four lines', () => {
    expect(ipsPayload({ ...good, payee: 'a\nb\nc\nd' })).toBeNull();
    expect(ipsPayload({ ...good, payee: 'a\nb\nc' })).not.toBeNull();
  });

  it('leaves an unused tag out rather than writing it empty', () => {
    const payload = ipsPayload(good) as string;
    expect(payload).not.toContain('P:');
    expect(payload).not.toContain('S:');
    expect(payload).not.toContain('RO:');
    expect(payload.endsWith('|')).toBe(false);
  });

  it('writes the payment code for goods and services by default', () => {
    expect(ipsPayload(good)).toMatch(/\|SF:221$/);
  });

  it('is nothing at all once it would be too big to scan', () => {
    const payload = ipsPayload({ ...good, payer: 'x'.repeat(70), purpose: 'y'.repeat(35) });
    expect(payload).not.toBeNull();
    expect(Buffer.byteLength(payload as string, 'utf8')).toBeLessThanOrEqual(IPS_MAX_BYTES);
    expect(
      ipsProblems(`${payload as string}|RL:${'ž'.repeat(140)}`).some((problem) =>
        problem.includes('bytes'),
      ),
    ).toBe(true);
  });
});

describe('the problems a reader is told about', () => {
  it('names each broken rule', () => {
    expect(ipsProblems('K:PT|V:02|C:2|R:840|N:|I:4800|SF:22|S:|RO:97-1-2|')).toEqual(
      expect.arrayContaining([
        'the string ends with the delimiter',
        'K must be PR on a printed invoice',
        'V must be 01',
        'C must be 1, which means UTF-8',
        'R must be 18 digits',
        'N is mandatory',
        'SF must be three digits',
        'RO under model 97 may not contain a dash',
      ]),
    );
  });

  it('notices a field that is not a pair at all', () => {
    expect(ipsProblems('K:PR|V:01|C:1|nonsense')).toContain('"nonsense" is not a tag and a value');
  });
});
