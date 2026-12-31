import { describe, expect, it } from 'vitest';
import { priceData } from '@/lib/content-sheet/price-rows';
import { priceListDocument } from '../price-list-pdf';

const text = {
  title: 'Cenovnik dodatnih usluga',
  issuer: {
    name: 'Konfirs d.o.o.',
    address: ['Beograd'],
    email: 'a@b.rs',
    pib: '1',
    maticniBroj: '2',
  },
  changed: '31.12.2026.',
  labels: {
    changed: 'Izmenjen',
    currency: 'Valuta',
    vat: 'PDV',
    service: 'Usluga',
    client: 'Za klijente',
    regular: 'Redovna',
  },
  allNet: 'Cene su bez PDV-a.',
  notes: [],
};

describe('the price list as a document', () => {
  const groups = [
    { id: 1, title: 'Administracija', note: '', rows: [{ name: 'Osnivanje', unit: 'po firmi' }] },
  ] as unknown as Parameters<typeof priceListDocument>[0];

  it('prints the words the page prints, with the group above its rows', () => {
    const made = priceListDocument(
      groups,
      text,
      () => ({ regular: { net: '25.000' }, client: { net: 'od 20.000' } }) as never,
    ) as { document: { items: unknown[][] } };
    expect(made.document.items).toEqual([
      [{ text: 'Administracija', group: true }],
      [{ text: 'Osnivanje', sub: 'po firmi' }, 'od 20.000', '25.000'],
    ]);
  });

  it('gives a client the regular price where there is no other', () => {
    const made = priceListDocument(
      groups,
      text,
      () => ({ regular: { net: 'Na upit' }, client: null }) as never,
    ) as {
      document: { items: unknown[][] };
    };
    expect(made.document.items[1]!.slice(1)).toEqual(['Na upit', 'Na upit']);
  });
});

describe('a price typed into the spreadsheet', () => {
  it('writes the same as the screen "Cene"', () => {
    expect(priceData('regular', 'od 25.000')).toEqual({ kind: 'from', amount: 25_000 });
    expect(priceData('client', '10 %')).toMatchObject({ clientKind: 'percent', clientPercent: 10 });
    expect(priceData('client', '')).toMatchObject({ clientKind: 'same' });
  });
  it('refuses what is not a price', () => {
    expect(priceData('regular', 'po dogovoru')).toBeNull();
  });
});
