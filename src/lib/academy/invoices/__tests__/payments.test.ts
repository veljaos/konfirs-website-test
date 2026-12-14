import { describe, expect, it } from 'vitest';
import { readAmount, readCsv, readDay } from '../import';
import { toPara } from '../money';

/**
 * Reading a statement. The file is the bank's, so nothing here assumes a
 * shape: the mapping says which heading holds what, and these are the two
 * things every bank writes differently.
 */

describe('readAmount', () => {
  it('reads the Serbian way by default', () => {
    expect(readAmount('28.800,00')).toBe(28800);
    expect(readAmount('1.234.567,89')).toBe(1234567.89);
    expect(readAmount('500,50')).toBe(500.5);
  });

  it('reads the other way when the mapping says so', () => {
    expect(readAmount('28,800.00', false)).toBe(28800);
  });

  it('answers nothing for what is not a number', () => {
    expect(readAmount('')).toBeNull();
    expect(readAmount('n/a')).toBeNull();
  });
});

describe('readDay', () => {
  it('reads the three shapes a statement uses', () => {
    expect(readDay('10.12.2026.')).toBe('2026-12-10');
    expect(readDay('1/2/2027')).toBe('2027-02-01');
    expect(readDay('2026-12-10')).toBe('2026-12-10');
    expect(readDay('')).toBeNull();
  });
});

describe('readCsv', () => {
  const mapping = {
    delimiter: ';',
    date: 'Datum',
    amount: 'Iznos',
    payerName: 'Nalogodavac',
    payerAccount: 'Racun',
    model: 'Model',
    reference: 'Poziv na broj',
    purpose: 'Svrha',
    decimalComma: true,
  };

  const file = [
    'Datum;Iznos;Nalogodavac;Racun;Model;Poziv na broj;Svrha',
    '03.12.2026.;28.800,00;Lipa Logistika d.o.o.;160-123456-12;97;162026000001;Uplata po predracunu',
    '04.12.2026.;12.000,00;"Marko, Marković";265-000111-22;97;162026000002;Obuka',
  ].join('\n');

  it('reads the rows by their headings, in any order', () => {
    const rows = readCsv(file, mapping);
    expect(rows).toHaveLength(2);
    expect(rows[0]).toEqual({
      receivedOn: '2026-12-03',
      amount: 28800,
      payerName: 'Lipa Logistika d.o.o.',
      payerAccount: '160-123456-12',
      model: '97',
      reference: '162026000001',
      purpose: 'Uplata po predracunu',
    });
  });

  it('keeps a comma that is inside quotes', () => {
    expect(readCsv(file, mapping)[1]?.payerName).toBe('Marko, Marković');
  });

  it('leaves a column the mapping does not name empty', () => {
    const rows = readCsv(file, { ...mapping, purpose: null });
    expect(rows[0]?.purpose).toBeNull();
    expect(rows[0]?.reference).toBe('162026000001');
  });
});

describe('toPara', () => {
  it('turns the dinars on a statement into para', () => {
    expect(toPara(28800)).toBe(2_880_000);
    expect(toPara(500.5)).toBe(50_050);
    expect(toPara(0.01)).toBe(1);
  });
});
