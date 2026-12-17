import { describe, expect, it } from 'vitest';
import { buildProforma, proformaReference, proformaReferenceDigits } from '../proforma';
import { proformaFromOrder } from '../proforma-order';
import { referenceFor } from '@/lib/academy/invoices/model97';
import { ipsProblems } from '../ips';

const BUYER = {
  name: 'Mala Firma d.o.o.',
  address: 'Nekog 1',
  city: 'Beograd',
  pib: '100000000',
  mb: '20000000',
  email: 'kupac@primer.rs',
};

const FILLED = {
  companyName: 'Konfirs d.o.o. Beograd',
  address: 'Neka ulica 1',
  city: 'Beograd',
  pib: '111111111',
  mb: '21111111',
  bankAccount: '840-955845-10',
  bankName: 'Neka banka',
  paymentCode: '221',
  validDays: 8,
  purpose: 'Pretplata',
  note: 'Platite do roka.',
  signatory: 'Veljko Stanojević',
  vatRegistered: false,
};

const input = (over: Record<string, unknown> = {}) => ({
  number: 'PF-2027-0001',
  issuedAt: '2027-01-10T09:00:00.000Z',
  validUntil: '2027-01-18T09:00:00.000Z',
  amount: 4800,
  planName: 'Liro, mesečno',
  period: 'month' as const,
  buyer: BUYER,
  billing: FILLED,
  ...over,
});

describe('the reference', () => {
  it('is the year and the number, under model 97', () => {
    expect(proformaReferenceDigits('PF-2027-0001')).toBe('20270001');
    const reference = proformaReference('PF-2027-0001') as string;
    expect(reference.startsWith('97')).toBe(true);
    expect(reference.endsWith('20270001')).toBe(true);
    expect(reference).toHaveLength(12);
  });

  it('is nothing for a number that is not one of ours', () => {
    expect(proformaReference('PF-27-1')).toBeNull();
    expect(proformaReference('')).toBeNull();
  });
});

describe('a pro forma that can be paid', () => {
  const proforma = buildProforma(input());

  it('carries a code with nothing wrong with it', () => {
    expect(proforma.payable).toBe(true);
    expect(ipsProblems(proforma.ips as string)).toEqual([]);
  });

  it('pads the account into the code and keeps the readable form for the page', () => {
    expect(proforma.ips).toContain('R:840000000095584510');
    expect(proforma.payee.account).toBe('840-955845-10');
  });

  it('asks for the amount it prints', () => {
    expect(proforma.total).toBe(4800);
    expect(proforma.vat).toBeNull();
    expect(proforma.ips).toContain('I:RSD4800');
  });

  it('says what the payment is for, and what it is against', () => {
    expect(proforma.ips).toContain('S:Pretplata PF-2027-0001');
    expect(proforma.ips).toContain(`RO:${proforma.reference as string}`);
  });
});

describe('VAT', () => {
  it('is not added while the company is outside it', () => {
    expect(buildProforma(input()).total).toBe(4800);
  });

  it('is twenty per cent once it is inside', () => {
    const proforma = buildProforma(input({ billing: { ...FILLED, vatRegistered: true } }));
    expect(proforma.vat).toEqual({ rate: 20, amount: 960 });
    expect(proforma.total).toBe(5760);
    expect(proforma.ips).toContain('I:RSD5760');
  });
});

describe('a pro forma that cannot be paid', () => {
  it('has no code at all when there is no account', () => {
    const proforma = buildProforma(input({ billing: { ...FILLED, bankAccount: '' } }));
    expect(proforma.payable).toBe(false);
    expect(proforma.ips).toBeNull();
    expect(proforma.purpose).toBeNull();
  });

  it('has no code at all when the account is a typo', () => {
    const proforma = buildProforma(input({ billing: { ...FILLED, bankAccount: '840-9558' } }));
    expect(proforma.payable).toBe(false);
  });

  it('still prints the buyer, the plan and the amount', () => {
    const proforma = buildProforma(input({ billing: { bankAccount: '' } }));
    expect(proforma.buyer.name).toBe('Mala Firma d.o.o.');
    expect(proforma.planName).toBe('Liro, mesečno');
    expect(proforma.total).toBe(4800);
  });
});

describe('the purpose line', () => {
  it('writes the words and the number when both fit in 35 characters', () => {
    const proforma = buildProforma(input({ billing: { ...FILLED, purpose: 'Pretplata' } }));
    expect(proforma.purpose).toBe('Pretplata PF-2027-0001');
  });

  it('keeps the words and drops the number, which the reference already carries', () => {
    const proforma = buildProforma(
      input({ billing: { ...FILLED, purpose: 'Pretplata po predračunu' } }),
    );
    expect(proforma.purpose).toBe('Pretplata po predračunu');
    expect(proforma.reference).toBe('977420270001');
  });

  it('keeps the number instead when there is no reference to carry it', () => {
    const proforma = buildProforma(
      input({
        number: 'PREDRACUN-2027-000001',
        billing: { ...FILLED, purpose: 'Pretplata po predračunu' },
      }),
    );
    expect(proforma.reference).toBeNull();
    expect(proforma.purpose).toBe('PREDRACUN-2027-000001');
  });

  it('trims a purpose that is too long on its own', () => {
    const proforma = buildProforma(
      input({
        billing: {
          ...FILLED,
          purpose: 'Pretplata na uslugu koja se plaća po predračunu svakog meseca',
        },
      }),
    );
    expect(proforma.purpose).toHaveLength(35);
  });
});

describe('one number, whichever series wrote it', () => {
  it('reads the number the predračun itself carries', () => {
    expect(proformaReferenceDigits('KA-P-2026-000001')).toBe('2026000001');
    const reference = proformaReference('KA-P-2026-000001') as string;
    expect(reference.startsWith('97')).toBe(true);
    expect(reference.endsWith('2026000001')).toBe(true);
  });

  it('still reads an order placed under the retired scheme', () => {
    expect(proformaReferenceDigits('PF-2027-0001')).toBe('20270001');
  });

  it('agrees with the reference the drawn document carries', () => {
    // The page prints the model and the reference together; the file prints
    // the model in its own field. The digits have to be the same digits.
    expect(proformaReference('KA-P-2026-000001')).toBe(`97${referenceFor('KA-P-2026-000001')}`);
  });

  it('shows what the document says, not what it would compute', () => {
    const proforma = proformaFromOrder({
      order: {
        proformaNumber: 'KA-P-2026-000007',
        paymentReference: '162026000007',
        ipsQr: 'K:PR|V:01|C:1|R:340000100015252011|N:Konfirs|I:RSD1200,00',
        amount: 1_000,
        kind: 'course',
        course: { title: 'Obuka' },
        buyer: { name: 'Kupac d.o.o.' },
      },
      number: 'KA-P-2026-000007',
      billing: { companyName: 'Konfirs d.o.o. Beograd', city: 'Beograd' },
      email: 'kupac@example.com',
    });
    expect(proforma.reference).toBe('97162026000007');
    expect(proforma.ips).toContain('R:340000100015252011');
    expect(proforma.payable).toBe(true);
  });
});
