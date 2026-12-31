import { describe, expect, it } from 'vitest';
import { readAmount, readCell, readDay, writeCell } from '../cells';

describe('a price typed into one cell', () => {
  it('reads what people write', () => {
    expect(readCell('12.000')).toMatchObject({ kind: 'amount', amount: 12_000 });
    expect(readCell(' 12 000 RSD ')).toMatchObject({ kind: 'amount', amount: 12_000 });
    expect(readCell('od 25.000')).toMatchObject({ kind: 'from', amount: 25_000 });
    expect(readCell('Uključeno')?.kind).toBe('included');
    expect(readCell('ukljuceno')?.kind).toBe('included');
    expect(readCell('na upit')?.kind).toBe('onRequest');
    expect(readCell('/')?.kind).toBe('none');
    expect(readCell('')).toMatchObject({ kind: 'amount', amount: null });
    expect(readCell('990,50')?.amount).toBe(990.5);
    expect(readCell('-5')?.amount).toBe(-5);
  });
  it('reads the client column, where empty means the same', () => {
    expect(readCell('', true)?.kind).toBe('same');
    expect(readCell('10 %', true)).toMatchObject({ kind: 'percent', percent: 10 });
    expect(readCell('besplatno do 1', true)).toMatchObject({ kind: 'free', free: 1 });
    expect(readCell('besplatno do 1')).toBeNull();
  });
  it('says no to what it does not understand, and to 1.50, which could be two amounts', () => {
    expect(readCell('po dogovoru')).toBeNull();
    expect(readAmount('1.50')).toBeNull();
  });
  it('writes back what it reads', () => {
    for (const text of ['12.000', 'od 25.000', 'uključeno', 'na upit', '/', '']) {
      const cell = readCell(text)!;
      expect(writeCell(cell)).toBe(text);
    }
    for (const text of ['10 %', 'besplatno do 2', '']) {
      expect(writeCell(readCell(text, true)!)).toBe(text);
    }
  });
  it('reads a day', () => {
    expect(readDay('1.2.2027')).toBe('2027-02-01');
    expect(readDay('31.02.2027.')).toBeNull();
  });
});
