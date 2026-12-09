/**
 * What the pro forma PDF says.
 *
 * The engine is not called here: these tests are about the data the
 * template reads, which is where a wrong figure or a missing line would
 * come from. The arithmetic itself is `buildProforma`'s, and has its own
 * tests.
 */
import { describe, expect, it } from 'vitest';
import { buildProforma } from '../proforma';
import { proformaData, type ProformaLabels } from '../proforma-pdf';
import type { BillingDetails } from '@/payload/globals/billing';

const labels: ProformaLabels = {
  notAnInvoice: 'Predračun nije račun.',
  issued: 'Izdat',
  validUntil: 'Plativo do',
  payee: 'Prodavac',
  buyer: 'Kupac',
  description: 'Opis',
  amount: 'Iznos',
  perMonth: 'mesečna pretplata',
  perYear: 'godišnja pretplata',
  seats: (count, unit) => `${String(count)} mesta po ${unit}`,
  vat: (rate) => `PDV ${String(rate)}%`,
  total: 'Za uplatu',
  noVat: 'Iznos je bez PDV-a.',
  howToPay: 'Kako da platite',
  account: 'Račun',
  bank: 'Banka',
  purpose: 'Svrha uplate',
  reference: 'Poziv na broj',
  qrNote: 'Većina bankarskih aplikacija pročita ovaj kod.',
  issuedBy: (who) => `Izdao: ${who}`,
  writtenOnly: 'Pišemo, ne zovemo.',
  pibIs: (value) => `PIB ${value}`,
  mbIs: (value) => `Matični broj ${value}`,
};

const billing: BillingDetails = {
  companyName: 'Konfirs d.o.o. Beograd',
  address: 'Timočka 22',
  city: '11118 Beograd',
  pib: '114457216',
  mb: '22026429',
  vatRegistered: true,
  bankAccount: '340-0001000152520-11',
  bankName: 'Erste Bank a.d. Novi Sad',
  paymentCode: '221',
  purpose: 'Pretplata po predracunu',
  validDays: 15,
  signatory: 'Veljko Stanojević, direktor',
  note: null,
} as unknown as BillingDetails;

function training(seats: number) {
  return buildProforma({
    number: 'PF-2027-0007',
    issuedAt: '2027-02-01T09:00:00.000Z',
    validUntil: '2027-02-16T09:00:00.000Z',
    amount: 18_000 * seats,
    planName: 'Poreski postupak u praksi',
    period: null,
    quantity: seats,
    unitAmount: seats > 1 ? 18_000 : null,
    purpose: 'Obuka po predracunu',
    buyer: {
      name: 'Dunavik Solutions d.o.o.',
      address: 'Nemanjina 4',
      city: '11000 Beograd',
      pib: '100000005',
      mb: null,
      email: 'kupac@primer.rs',
    },
    billing,
  });
}

describe('proformaData', () => {
  it('prints the net amount, the VAT and the sum, in that order', () => {
    const data = proformaData(training(2), 'sr', labels);
    const rows = data.rows as { title: string; amount: string; strong: boolean; note: string }[];

    expect(rows).toHaveLength(3);
    expect(rows[0]?.title).toBe('Poreski postupak u praksi');
    expect(rows[0]?.note).toBe('2 mesta po 18.000,00 RSD');
    expect(rows[1]?.title).toBe('PDV 20%');
    expect(rows[2]?.title).toBe('Za uplatu');
    expect(rows[2]?.strong).toBe(true);
    // 36.000 plus 20 per cent.
    expect(rows[2]?.amount.replace(/\s/g, '')).toContain('43.200,00');
  });

  it('says nothing about seats when there is one', () => {
    const data = proformaData(training(1), 'sr', labels);
    const rows = data.rows as { note: string }[];

    expect(rows[0]?.note).toBe('');
  });

  it('carries the account, the purpose and the reference for the payment', () => {
    const data = proformaData(training(1), 'sr', labels);
    const payment = data.payment as { label: string; value: string }[];

    expect(payment.map((pair) => pair.label)).toEqual([
      'Račun',
      'Banka',
      'Svrha uplate',
      'Poziv na broj',
      'Iznos',
    ]);
    expect(payment[3]?.value).toMatch(/^\d{2}-?/);
    expect(data.hasQr).toBe(true);
  });

  it('leaves the code and its note out when there is no account to pay into', () => {
    const proforma = buildProforma({
      number: 'PF-2027-0008',
      issuedAt: '2027-02-01T09:00:00.000Z',
      validUntil: '2027-02-16T09:00:00.000Z',
      amount: 1000,
      planName: 'Obuka',
      period: null,
      buyer: { name: 'Kupac', email: 'kupac@primer.rs' },
      billing: { ...billing, bankAccount: null } as unknown as BillingDetails,
    });

    const data = proformaData(proforma, 'sr', labels);

    expect(data.hasQr).toBe(false);
    expect(data.qrNote).toBe('');
    expect((data.payment as { label: string }[]).map((pair) => pair.label)).not.toContain('Račun');
  });

  it('names both sides, each line of them', () => {
    const data = proformaData(training(1), 'sr', labels);

    expect(data.payee).toEqual([
      'Konfirs d.o.o. Beograd',
      'Timočka 22',
      '11118 Beograd',
      'PIB 114457216',
      'Matični broj 22026429',
    ]);
    expect(data.buyer).toEqual([
      'Dunavik Solutions d.o.o.',
      'Nemanjina 4',
      '11000 Beograd',
      'PIB 100000005',
      'kupac@primer.rs',
    ]);
  });
});
