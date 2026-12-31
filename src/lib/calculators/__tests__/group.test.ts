import { describe, expect, it } from 'vitest';
import { figuresOf } from '../group';
import { BUNDLED_PARAMETERS, type NamedValue, type YearParameters } from '../parameters';

const row = (year: number, values: NamedValue[]): YearParameters => ({
  ...BUNDLED_PARAMETERS[0]!,
  year,
  validFrom: `${String(year)}-01-01`,
  values,
});
const gift = (value: number, validFrom?: string): NamedValue => ({
  key: 'poklon',
  label: 'Poklon detetu',
  value,
  group: 'neoporezivo',
  ...(validFrom ? { validFrom } : {}),
});

describe('the figures of one group', () => {
  const rows = [row(2026, [gift(100, '2026-02-01')]), row(2027, [gift(110, '2027-02-01')])];

  it('keeps last year’s amount until its own day comes', () => {
    expect(figuresOf(rows, 'neoporezivo', '2027-01-31')[0]?.now?.value).toBe(100);
    expect(figuresOf(rows, 'neoporezivo', '2027-02-01')[0]?.now?.value).toBe(110);
  });

  it('says nothing for a day before the first amount', () => {
    expect(figuresOf(rows, 'neoporezivo', '2026-01-31')[0]?.now).toBeNull();
  });

  it('keeps every amount, newest first', () => {
    expect(figuresOf(rows, 'neoporezivo', '2027-03-01')[0]?.all.map((one) => one.from)).toEqual([
      '2027-02-01',
      '2026-02-01',
    ]);
  });

  it('starts with its row when it has no day of its own', () => {
    expect(figuresOf([row(2027, [gift(5)])], 'neoporezivo', '2027-01-01')[0]?.now?.value).toBe(5);
  });

  it('leaves another group out', () => {
    expect(figuresOf(rows, 'drugo', '2027-03-01')).toEqual([]);
  });
});
