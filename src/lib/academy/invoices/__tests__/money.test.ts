import { describe, expect, it } from 'vitest';
import { formatRsd, netFromGross, vatFromGross, vatOnNet } from '../money';
import { isValidReference, mod97, referenceDigits, referenceFor } from '../model97';
import { IPS_LIMIT_PARA, ipsAmount, ipsPayload, qrAllowed } from '../ips';

/**
 * The three things an invoice can get wrong and nobody notices until a bank
 * refuses it: the shape of a number, the reference's control digits, and the
 * amount inside the QR.
 */

describe('formatRsd', () => {
  it('writes the sample invoice’s amounts exactly as they are printed', () => {
    expect(formatRsd(2_880_000)).toBe('28.800,00');
    expect(formatRsd(2_400_000)).toBe('24.000,00');
    expect(formatRsd(480_000)).toBe('4.800,00');
    expect(formatRsd(0, true)).toBe('0,00 RSD');
  });

  it('uses the minus sign and not a hyphen', () => {
    expect(formatRsd(-2_880_000)).toBe('−28.800,00');
    expect(formatRsd(-2_880_000).startsWith('-')).toBe(false);
  });

  it('groups thousands and keeps two decimals', () => {
    expect(formatRsd(1_00)).toBe('1,00');
    expect(formatRsd(999_99)).toBe('999,99');
    expect(formatRsd(1_000_00)).toBe('1.000,00');
    expect(formatRsd(1_234_567_89)).toBe('1.234.567,89');
  });
});

describe('VAT', () => {
  it('adds twenty per cent to a net amount', () => {
    expect(vatOnNet(2_400_000)).toBe(480_000);
  });

  it('takes the tax out of an advance, which arrives gross', () => {
    expect(vatFromGross(2_880_000)).toBe(480_000);
    expect(netFromGross(2_880_000)).toBe(2_400_000);
  });

  it('always reconciles: net plus VAT is the gross it came from', () => {
    for (const gross of [1, 99, 100, 12_345, 2_880_000, 7_777_777]) {
      expect(netFromGross(gross) + vatFromGross(gross)).toBe(gross);
    }
  });
});

describe('model 97', () => {
  it('gives the reference the specification names', () => {
    expect(mod97('2026000001')).toBe('162026000001');
    expect(referenceDigits('KA-P-2026-000001')).toBe('2026000001');
    expect(referenceFor('KA-P-2026-000001')).toBe('162026000001');
  });

  it('checks a reference the way a bank does', () => {
    expect(isValidReference('162026000001')).toBe(true);
    expect(isValidReference('97 162026000001')).toBe(true);
    expect(isValidReference('172026000001')).toBe(false);
    expect(isValidReference('162026000002')).toBe(false);
  });

  it('holds for every counter in a year, with no overflow', () => {
    for (let counter = 1; counter <= 999_999; counter += 37_513) {
      const number = `KA-A-2027-${String(counter).padStart(6, '0')}`;
      expect(isValidReference(referenceFor(number))).toBe(true);
    }
  });
});

describe('the IPS payload', () => {
  const payment = {
    account: '340-0000011112222-30',
    payeeName: 'Konfirs d.o.o. Beograd',
    amountPara: 2_880_000,
    paymentCode: '221',
    purpose: 'Predracun KA-P-2026-000001',
    reference: '162026000001',
  };

  it('carries the decimal comma and no thousands separator', () => {
    expect(ipsAmount(2_880_000)).toBe('28800,00');
    expect(ipsAmount(1_234_567_89)).toBe('1234567,89');
    expect(ipsAmount(43_200_00)).toBe('43200,00');
  });

  it('is the line the sample pro forma carries', () => {
    expect(ipsPayload(payment)).toBe(
      'K:PR|V:01|C:1|R:340000001111222230|N:Konfirs d.o.o. Beograd|I:RSD28800,00|SF:221|' +
        'S:Predracun KA-P-2026-000001|RO:97162026000001',
    );
  });

  it('writes the purpose without diacritics', () => {
    expect(ipsPayload({ ...payment, purpose: 'Uplata za obuku Čitanje' })).toContain(
      'S:Uplata za obuku Citanje',
    );
  });

  it('has no QR above three hundred thousand dinars', () => {
    expect(qrAllowed(IPS_LIMIT_PARA)).toBe(true);
    expect(qrAllowed(IPS_LIMIT_PARA + 1)).toBe(false);
    expect(qrAllowed(0)).toBe(false);
  });
});
