import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { advanceDocument, finalDocument, proformaDocument, type InvoiceInput } from '../build';

/**
 * The three invoices, against the approved samples.
 *
 * `documents/samples/invoices/*.json` are the documents Veljko signed off,
 * and Liro Folio renders them to the PDFs beside them. So the test is not
 * "does this look right" but "is this the same document": every label, every
 * note and every figure, from the same inputs.
 */

const SAMPLES = path.join(process.cwd(), 'documents', 'samples', 'invoices');

function sample(name: string): Record<string, unknown> {
  const parsed = JSON.parse(readFileSync(path.join(SAMPLES, `${name}.json`), 'utf8')) as Record<
    string,
    unknown
  >;
  // The logo is a base64 blob of the same file in both; it says nothing
  // about the document and makes a failure unreadable.
  delete parsed.assets;
  return parsed;
}

const COLUMNS = (sample('predracun').document as { columns: unknown[] }).columns;

const INPUT: InvoiceInput = {
  seller: {
    name: 'Konfirs d.o.o. Beograd',
    email: 'office@konfirs.com',
    account: '340-0000011112222-30',
    street: 'Timočka 22',
    city: 'Beograd',
    lines: [
      'Konfirs d.o.o. Beograd',
      'Timočka 22',
      '11118 Beograd-Vračar',
      'PIB: 114457216',
      'MB: 22026429',
      'Tekući račun: 340-0000011112222-30',
      'office@konfirs.com',
    ],
  },
  buyer: {
    name: 'Lipa Logistika d.o.o. Novi Sad',
    lines: [
      'Lipa Logistika d.o.o. Novi Sad',
      'Bulevar oslobođenja 112',
      '21000 Novi Sad',
      'PIB: 112233445',
      'MB: 21456789',
    ],
  },
  courseTitle: 'Čitanje bilansa za vlasnike',
  courseSubtitle:
    'Konfirs Akademija · 3 časa · uživo, Beograd · 10.12.2026. · Polaznici: Jelena Marković, Marko Ilić',
  finalSubtitle:
    'Konfirs Akademija · 3 časa · održana 10.12.2026. u Beogradu · Polaznici: Jelena Marković, Marko Ilić',
  payerLines: ['Lipa Logistika d.o.o. Novi Sad', 'Bulevar oslobođenja 112, Novi Sad'],
  unitPricePara: 12_000_00,
  seats: 2,
  place: 'Beograd',
  issueDate: '01.12.2026.',
  validUntil: '08.12.2026.',
  paidDate: '03.12.2026.',
  supplyDate: '10.12.2026.',
  proformaNumber: 'KA-P-2026-000001',
  proformaDate: '01.12.2026.',
  advanceNumber: 'KA-A-2026-000001',
  advanceDate: '03.12.2026.',
  statementNumber: '231',
  paymentCode: '221',
  footer:
    'Konfirs d.o.o. Beograd · Konfirs Akademija · MB: 22026429 · PIB: 114457216 · office@konfirs.com',
  logo: { mime: 'image/svg+xml', data: '' },
  columns: COLUMNS,
};

function withoutAssets(document: Record<string, unknown>): Record<string, unknown> {
  const copy = { ...document };
  delete copy.assets;
  return copy;
}

describe('the invoices Liro Folio prints', () => {
  it('builds the approved pro forma, to the last note', () => {
    const built = withoutAssets(proformaDocument({ ...INPUT, number: 'KA-P-2026-000001' }));
    expect(built).toEqual(sample('predracun'));
  });

  it('builds the approved advance invoice', () => {
    const built = withoutAssets(
      advanceDocument({ ...INPUT, number: 'KA-A-2026-000001', receivedPara: 2_880_000 }),
    );
    expect(built).toEqual(sample('avansna-faktura'));
  });

  it('builds the approved final invoice, with the advance deducted to zero', () => {
    const built = withoutAssets(
      finalDocument({ ...INPUT, number: 'KA-F-2026-000001', advancePara: 2_880_000 }),
    );
    expect(built).toEqual(sample('konacna-faktura'));
  });

  it('leaves the QR off an amount above the instant-payment limit', () => {
    const big = proformaDocument({
      ...INPUT,
      number: 'KA-P-2026-000002',
      unitPricePara: 200_000_00,
      seats: 2,
    });
    const payment = (big.document as { payment: Record<string, unknown> }).payment;
    expect(payment.qr).toBeUndefined();
    // The details stay: the buyer pays by typing them in.
    expect(payment.rows).toBeDefined();
  });
});
