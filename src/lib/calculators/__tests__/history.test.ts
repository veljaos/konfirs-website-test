import { describe, expect, it } from 'vitest';
import { changedFrom, FIGURES, inForceOn, periodsOf } from '../history';
import { BUNDLED_PARAMETERS, type YearParameters } from '../parameters';

/**
 * The history of a figure, and which one applies today.
 *
 * A figure that changes in the middle of a year is the case that matters: a
 * calculation for a day before the change has to read what was in force
 * then, and the screen that shows the history has to put the two periods
 * side by side rather than keeping only the newer.
 */

const base = BUNDLED_PARAMETERS[0]!;

function row(year: number, validFrom: string, taxFree: number): YearParameters {
  return {
    ...base,
    year,
    validFrom,
    confirmed: false,
    salary: { ...base.salary, taxFreeAmount: taxFree },
  };
}

const rows = [
  row(2027, '2027-02-01', 38_000),
  row(2026, '2026-01-01', 34_221),
  row(2027, '2027-01-01', 37_369),
];

describe('the periods of a figure', () => {
  const periods = periodsOf(rows, () => 'admin');

  it('puts them oldest first, whatever order they were written in', () => {
    expect(periods.map((period) => period.validFrom)).toEqual([
      '2026-01-01',
      '2027-01-01',
      '2027-02-01',
    ]);
  });

  it('keeps two periods of the same year apart', () => {
    expect(periods[1]?.values['salary.taxFreeAmount']).toBe(37_369);
    expect(periods[2]?.values['salary.taxFreeAmount']).toBe(38_000);
  });

  it('says where each one came from', () => {
    const mixed = periodsOf(rows, (one) => (one.year === 2026 ? 'bundled' : 'admin'));
    expect(mixed.map((period) => period.from)).toEqual(['bundled', 'admin', 'admin']);
  });

  it('carries the flexible rows through', () => {
    const withExtra = periodsOf(
      [{ ...rows[0]!, values: [{ key: 'zona', label: 'Zona', value: 1.1 }] }],
      () => 'admin',
    );
    expect(withExtra[0]?.extra).toEqual([{ key: 'zona', label: 'Zona', value: 1.1 }]);
  });
});

describe('which period is in force', () => {
  const periods = periodsOf(rows, () => 'admin');

  it('is the last one that had started', () => {
    expect(inForceOn(periods, '2026-06-30')?.validFrom).toBe('2026-01-01');
    expect(inForceOn(periods, '2027-01-31')?.validFrom).toBe('2027-01-01');
    expect(inForceOn(periods, '2027-02-01')?.validFrom).toBe('2027-02-01');
    expect(inForceOn(periods, '2030-01-01')?.validFrom).toBe('2027-02-01');
  });

  it('is nothing at all before the first one', () => {
    expect(inForceOn(periods, '2025-12-31')).toBeNull();
  });
});

describe('what changed between two periods', () => {
  const periods = periodsOf(rows, () => 'admin');

  it('marks the figure that moved', () => {
    expect(changedFrom(periods, 1, 'salary.taxFreeAmount')).toBe(true);
    expect(changedFrom(periods, 1, 'salary.incomeTaxRate')).toBe(false);
  });

  it('marks nothing in the first period, which follows nothing', () => {
    expect(changedFrom(periods, 0, 'salary.taxFreeAmount')).toBe(false);
  });
});

describe('the list of figures', () => {
  it('names every one a calculator reads', () => {
    const keys = FIGURES.map((figure) => figure.key);
    for (const group of ['salary', 'vat', 'flatTax', 'formation']) {
      expect(
        keys.some((key) => key.startsWith(`${group}.`)),
        group,
      ).toBe(true);
    }
  });

  it('writes every label in Serbian, capitalised', () => {
    for (const figure of FIGURES) {
      expect(figure.label, figure.key).toMatch(/^[A-ZČĆĐŠŽ]/);
      expect(figure.label, figure.key).not.toMatch(/[–—]/);
    }
  });
});
