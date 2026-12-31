import { describe, expect, it } from 'vitest';
import { amountKeys, amountsOn, fillAmounts, writtenAmount } from '../amounts';
import { BUNDLED_PARAMETERS, type YearParameters } from '../parameters';

const base = BUNDLED_PARAMETERS[0]!;
const allowance = (value: number, validFrom: string, unread = false) => ({
  key: 'dnevnica-zemlja',
  label: 'Dnevnica u zemlji',
  value,
  unit: 'rsd' as const,
  validFrom,
  group: 'neoporezivo',
  unread,
});
const rows: YearParameters[] = [
  {
    ...base,
    year: 2026,
    validFrom: '2026-01-01',
    confirmed: true,
    values: [allowance(3471, '2026-02-01')],
  },
  {
    ...base,
    year: 2027,
    validFrom: '2027-01-01',
    confirmed: false,
    values: [allowance(3601, '2027-02-01', true)],
  },
];

describe('an amount inside a text', () => {
  it('is the one that applies on the day of reading', () => {
    const text = 'Dnevnica je {{iznos:dnevnica-zemlja}} po danu.';
    const on = (day: string) => fillAmounts(text, amountsOn(rows, day, 'sr'));
    expect(on('2026-06-01')).toBe('Dnevnica je 3.471 dinar po danu.');
    // The new year has begun, the new amount has not.
    expect(on('2027-01-15')).toBe('Dnevnica je 3.471 dinar po danu.');
    expect(on('2027-02-01')).toBe('Dnevnica je 3.601 dinar po danu.');
  });

  it('reaches a figure that has a field of its own', () => {
    const amounts = amountsOn(rows, '2026-06-01', 'sr');
    expect(amounts.get('salary.taxFreeAmount')?.written).toBe(
      writtenAmount(base.salary.taxFreeAmount, 'rsd', 'sr'),
    );
    expect(amounts.get('vat.standardRate')?.written).toMatch(/%$/);
  });

  it('knows which amounts nobody has checked', () => {
    expect(amountsOn(rows, '2026-06-01', 'sr').get('dnevnica-zemlja')?.unread).toBe(false);
    expect(amountsOn(rows, '2027-03-01', 'sr').get('dnevnica-zemlja')?.unread).toBe(true);
    expect(amountsOn(rows, '2027-03-01', 'sr').get('vat.standardRate')?.unread).toBe(true);
  });

  it('is found and written at any depth, and nothing else changes', () => {
    const lesson = {
      body: [{ root: { children: [{ text: 'Do {{ iznos: dnevnica-zemlja }}.' }] } }, { n: 3 }],
      on: null,
    };
    expect(amountKeys(lesson)).toEqual(['dnevnica-zemlja']);
    expect(fillAmounts(lesson, amountsOn(rows, '2026-06-01', 'sr'))).toEqual({
      body: [{ root: { children: [{ text: 'Do 3.471 dinar.' }] } }, { n: 3 }],
      on: null,
    });
  });

  it('never shows its own mark to a reader', () => {
    expect(fillAmounts('{{iznos:nema}}', new Map())).toBe('(iznos nije upisan)');
  });

  it('is written the way it is said', () => {
    expect(writtenAmount(21, 'rsd', 'sr')).toBe('21 dinar');
    expect(writtenAmount(11, 'rsd', 'sr')).toBe('11 dinara');
    expect(writtenAmount(5782, 'rsd', 'sr')).toBe('5.782 dinara');
    expect(writtenAmount(90, 'eur', 'sr')).toBe('90 evra');
    expect(writtenAmount(5.15, 'percent', 'sr')).toBe('5,15%');
    expect(writtenAmount(3471, 'rsd', 'en')).toBe('RSD 3,471');
  });
});
