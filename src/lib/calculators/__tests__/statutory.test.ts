import { describe, expect, it } from 'vitest';
import cases from '../../../../fixtures/statutory.json';
import { BUNDLED_STATUTORY, parseStatutory, rateReminder } from '../statutory';
import { calculateLateInterest, type DebtKind } from '../zatezna-kamata';
import { calculateSeverance, type SeveranceInput } from '../otpremnina';

const figures = BUNDLED_STATUTORY;

describe('the bundled figures', () => {
  it('are the ones the cases were computed with', () => {
    expect(figures.referenceRates).toEqual(cases.referenceRate.rows);
    expect([figures.marginDebt, figures.marginPublic]).toEqual([
      cases.margins.debt,
      cases.margins.public,
    ]);
    const { source: _source, ...wage } = cases.averageWage;
    expect(figures.averageWages.at(-1)).toMatchObject(wage);
  });
});

describe('late interest', () => {
  it.each(cases.lateInterest)('$kind $principal, $due to $paid', (one) => {
    const result = calculateLateInterest({ ...one, kind: one.kind as DebtKind }, figures);
    expect(result).toEqual({ state: 'done', early: false, ...one.expect });
  });

  const ask = (due: string, paid: string, kind: DebtKind = 'debt', principal = 100_000) =>
    calculateLateInterest({ principal, due, paid, kind }, figures);

  it('has a sentence and not a number before the first rate', () => {
    expect(ask('2020-12-10', '2021-01-10')).toEqual({ state: 'too-early', earliest: '2020-12-11' });
    expect(ask('2020-12-11', '2021-01-10')).toMatchObject({ state: 'done', days: 30 });
    expect(ask('2020-12-11', '2020-12-12', 'public')).toMatchObject({ days: 1 });
  });

  it('charges nothing for a payment before the day', () => {
    expect(ask('2026-12-22', '2026-12-01')).toEqual({
      state: 'done',
      days: 0,
      interest: 0,
      total: 100_000,
      periods: [],
      early: true,
    });
  });

  it('starts no period on 1 January when both years are equally long', () => {
    const result = ask('2025-12-01', '2026-02-01');
    expect(result.state === 'done' && result.periods).toHaveLength(1);
  });

  it('covers every day once, and the table adds up to its total', () => {
    for (const kind of ['debt', 'public'] as const) {
      const result = ask('2020-12-11', '2028-03-01', kind, 123_456.78);
      if (result.state !== 'done') throw new Error('no result');
      expect(result.periods.reduce((sum, one) => sum + one.days, 0)).toBe(result.days);
      const cents = result.periods.reduce((sum, one) => sum + Math.round(one.interest * 100), 0);
      expect(Math.round(result.interest * 100)).toBe(cents);
      expect(result.periods.at(-1)?.rate).toBe(kind === 'debt' ? 14 : 16);
    }
  });

  it('says nothing about a date that is not one', () => {
    for (const bad of ['', '2026-02-30', 'juče']) {
      expect(ask(bad, '2026-12-01').state).toBe('incomplete');
    }
  });

  it('starts no new period where the bank left the rate alone', () => {
    const result = calculateLateInterest(
      { principal: 100, due: '2026-11-15', paid: '2026-12-31', kind: 'debt' },
      { ...figures, referenceRates: [...figures.referenceRates, { from: '2026-12-10', rate: 6 }] },
    );
    expect(result.state === 'done' && result.periods).toHaveLength(1);
  });
});

describe('severance', () => {
  it.each(cases.severance)('$reason $averageSalary, $fullYears years', (one) => {
    const input = { base: 'gross', ...one } as unknown as SeveranceInput;
    expect(calculateSeverance(input, figures).minimum).toBe(one.expect.minimum);
  });

  it('counts full years only, and never fewer than none', () => {
    const ask = (fullYears: number, yearsAlreadyPaid: number) =>
      calculateSeverance(
        { reason: 'redundancy', averageSalary: 90_000, fullYears, yearsAlreadyPaid },
        figures,
      );
    expect(ask(7.9, 0)).toMatchObject({ years: 7, minimum: 210_000 });
    expect(ask(3, 5)).toMatchObject({ years: 0, minimum: 0 });
  });

  it('stands on the net salary when asked to', () => {
    expect(calculateSeverance({ reason: 'retirement', base: 'net' }, figures).minimum).toBe(
      238_670,
    );
  });
});

describe('the figures out of the admin', () => {
  it('reads days in Serbia, sorts them, and takes the newest salary', () => {
    const read = parseStatutory({
      referenceRates: [
        { from: '2027-01-11T23:00:00.000Z', rate: 5.75 },
        { from: '2026-11-12T00:00:00.000Z', rate: 6 },
      ],
      interestConfirmed: true,
      averageWages: [
        { month: '2026-10-01T00:00:00.000Z', gross: 2, net: 1, source: 'b' },
        { month: '2026-09-01T00:00:00.000Z', gross: 4, net: 3, source: 'a' },
      ],
    });
    expect(read.referenceRates.map((one) => one.from)).toEqual(['2026-11-12', '2027-01-12']);
    expect(read.averageWages.at(-1)?.month).toBe('2026-10');
    expect([read.interestConfirmed, read.severanceConfirmed]).toEqual([true, false]);
  });

  it('never calls the bundled table confirmed', () => {
    const read = parseStatutory({ interestConfirmed: true, severanceConfirmed: true });
    expect(read.referenceRates).toBe(figures.referenceRates);
    expect([read.interestConfirmed, read.severanceConfirmed]).toEqual([false, false]);
  });
});

describe('the reminder about the bank', () => {
  const on = (now: string, checked = false) =>
    rateReminder([{ day: '2027-01-12', checked }], now)?.kind ?? null;
  it('is quiet, then near, then asks until somebody has looked', () => {
    expect(on('2026-12-23')).toBeNull();
    expect(on('2027-01-10')).toBe('soon');
    expect(on('2027-01-12')).toBe('check');
    expect(on('2027-02-20')).toBe('check');
    expect(on('2027-01-13', true)).toBe('no-date');
  });
});
