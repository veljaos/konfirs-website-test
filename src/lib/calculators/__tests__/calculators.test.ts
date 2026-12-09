import { describe, expect, it } from 'vitest';
import fixtures from '../../../../fixtures/calculators.json';
import {
  calculateFirstYear,
  calculateFlatTax,
  calculateSideActivity,
  calculateVatThreshold,
  fromGross,
  fromNet,
  parametersFor,
  parametersOn,
  startOf,
} from '../index';

/**
 * Every case here is computed by hand in fixtures/calculators.json. A change
 * to a rate changes the fixture first and the code second, so nobody can
 * quietly make a calculator agree with itself.
 */
const parameters = parametersFor(fixtures.parametersYear);

describe('salary', () => {
  const [ordinary, underFloor, overCeiling, backwards] = fixtures.salary;

  it('computes net, tax and the employer cost in the ordinary range', () => {
    const result = fromGross(ordinary!.gross!, parameters);
    expect(result.net).toBe(ordinary!.expect.net);
    expect(result.contributionBase).toBe(ordinary!.expect.contributionBase);
    expect(result.incomeTax).toBe(ordinary!.expect.incomeTax);
    expect(result.employee.total).toBe(ordinary!.expect.employeeTotal);
    expect(result.employer.total).toBe(ordinary!.expect.employerTotal);
    expect(result.employerCost).toBe(ordinary!.expect.employerCost);
    expect(result.totalBurden).toBe(ordinary!.expect.totalBurden);
  });

  it('lifts the contribution base to the floor', () => {
    const result = fromGross(underFloor!.gross!, parameters);
    expect(result.contributionBase).toBe(underFloor!.expect.contributionBase);
    expect(result.notes.baseAtFloor).toBe(true);
    expect(result.incomeTax).toBe(underFloor!.expect.incomeTax);
  });

  it('caps the contribution base at the ceiling', () => {
    const result = fromGross(overCeiling!.gross!, parameters);
    expect(result.contributionBase).toBe(overCeiling!.expect.contributionBase);
    expect(result.notes.baseAtCeiling).toBe(true);
  });

  it('goes from net back to the gross it came from', () => {
    expect(fromNet(backwards!.net!, parameters).gross).toBe(backwards!.expect.gross);
  });

  it('is self-consistent across the range', () => {
    for (const gross of [30_000, 60_000, 123_456, 400_000, 900_000]) {
      const net = fromGross(gross, parameters).net;
      const back = fromNet(net, parameters);
      expect(Math.abs(back.net - net)).toBeLessThanOrEqual(1);
    }
  });

  it('charges no income tax below the tax-free amount', () => {
    expect(fromGross(20_000, parameters).incomeTax).toBe(0);
  });
});

describe('flat tax', () => {
  const [groupOne, groupFour, limit] = fixtures.flatTax;

  it('computes the monthly bill for group I', () => {
    const result = calculateFlatTax(
      { activityCode: groupOne!.activityCode, municipalityGroup: groupOne!.municipalityGroup },
      parameters,
    );
    expect(result.base).toBe(groupOne!.expect.base);
    expect(result.incomeTax).toBe(groupOne!.expect.incomeTax);
    expect(result.pension).toBe(groupOne!.expect.pension);
    expect(result.health).toBe(groupOne!.expect.health);
    expect(result.monthlyTotal).toBe(groupOne!.expect.monthlyTotal);
    expect(result.yearlyTotal).toBe(groupOne!.expect.yearlyTotal);
  });

  it('applies the municipality coefficient', () => {
    const result = calculateFlatTax(
      { activityCode: groupFour!.activityCode, municipalityGroup: groupFour!.municipalityGroup },
      parameters,
    );
    expect(result.base).toBe(groupFour!.expect.base);
    expect(result.monthlyTotal).toBe(groupFour!.expect.monthlyTotal);
  });

  it('counts what is left of the turnover limit', () => {
    const result = calculateFlatTax(
      {
        activityCode: limit!.activityCode,
        municipalityGroup: limit!.municipalityGroup,
        revenueSoFar: limit!.revenueSoFar,
      },
      parameters,
    );
    expect(result.limit.remaining).toBe(limit!.expect.remaining);
    expect(result.limit.exceeded).toBe(limit!.expect.exceeded);
  });

  it('says when an activity or a group was not found', () => {
    const result = calculateFlatTax({ activityCode: 'nope', municipalityGroup: 'IX' }, parameters);
    expect(result.found).toEqual({ activity: false, group: false });
    expect(result.base).toBe(0);
  });
});

describe('VAT threshold', () => {
  const [projecting, over] = fixtures.vatThreshold;

  it('projects the month the threshold is crossed', () => {
    const result = calculateVatThreshold(
      { revenueSoFar: projecting!.revenueSoFar, monthsElapsed: projecting!.monthsElapsed },
      parameters,
    );
    expect(result.monthlyRate).toBe(projecting!.expect.monthlyRate);
    expect(result.twelveMonthProjection).toBe(projecting!.expect.twelveMonthProjection);
    expect(result.remaining).toBe(projecting!.expect.remaining);
    expect(result.monthsUntilThreshold).toBe(projecting!.expect.monthsUntilThreshold);
    expect(result.alreadyOver).toBe(false);
  });

  it('says plainly when the threshold is already behind you', () => {
    const result = calculateVatThreshold(
      { revenueSoFar: over!.revenueSoFar, monthsElapsed: over!.monthsElapsed },
      parameters,
    );
    expect(result.alreadyOver).toBe(true);
    expect(result.remaining).toBe(0);
    expect(result.monthsUntilThreshold).toBe(0);
  });

  it('returns no projection when nothing is coming in', () => {
    const result = calculateVatThreshold(
      { revenueSoFar: 0, monthsElapsed: 3, expectedMonthly: 0 },
      parameters,
    );
    expect(result.monthsUntilThreshold).toBeNull();
  });
});

describe('first year', () => {
  const [doo, pausal] = fixtures.firstYear;

  it('counts a d.o.o. from the month it starts', () => {
    const result = calculateFirstYear(
      { form: 'doo', startMonth: doo!.startMonth, accountingFee: doo!.accountingFee },
      parameters,
    );
    expect(result.monthsCounted).toBe(doo!.expect.monthsCounted);
    expect(result.oneOffTotal).toBe(doo!.expect.oneOffTotal);
    expect(result.monthlyTotal).toBe(doo!.expect.monthlyTotal);
    expect(result.total).toBe(doo!.expect.total);
  });

  it('counts a flat-tax entrepreneur for the whole year', () => {
    const result = calculateFirstYear(
      {
        form: 'pausal',
        startMonth: pausal!.startMonth,
        accountingFee: pausal!.accountingFee,
        activityCode: pausal!.activityCode,
        municipalityGroup: pausal!.municipalityGroup,
      },
      parameters,
    );
    expect(result.monthsCounted).toBe(pausal!.expect.monthsCounted);
    expect(result.oneOffTotal).toBe(pausal!.expect.oneOffTotal);
    expect(result.monthlyTotal).toBe(pausal!.expect.monthlyTotal);
    expect(result.total).toBe(pausal!.expect.total);
  });
});

describe('side activity', () => {
  const [example] = fixtures.sideActivity;

  it('compares the flat-tax route with a contract', () => {
    const result = calculateSideActivity(
      {
        monthlyRevenue: example!.monthlyRevenue,
        activityCode: example!.activityCode,
        municipalityGroup: example!.municipalityGroup,
        employedElsewhere: example!.employedElsewhere,
        accountingFee: example!.accountingFee,
      },
      parameters,
    );
    expect(result.flatTax.netPerMonth).toBe(example!.expect.flatNetPerMonth);
    expect(result.contract.netPerMonth).toBe(example!.expect.contractNetPerMonth);
    expect(result.better).toBe(example!.expect.better);
    expect(result.differencePerYear).toBe(example!.expect.differencePerYear);
  });

  it('charges the health contribution when there is no other insurance', () => {
    const insured = calculateSideActivity(
      {
        monthlyRevenue: 150_000,
        activityCode: '62.01',
        municipalityGroup: 'I',
        employedElsewhere: true,
      },
      parameters,
    );
    const uninsured = calculateSideActivity(
      {
        monthlyRevenue: 150_000,
        activityCode: '62.01',
        municipalityGroup: 'I',
        employedElsewhere: false,
      },
      parameters,
    );
    expect(uninsured.contract.taxAndContributions).toBeGreaterThan(
      insured.contract.taxAndContributions,
    );
  });
});

describe('parametersFor', () => {
  it('falls back to the latest year that is not in the future', () => {
    expect(parametersFor(2030).year).toBe(2027);
    expect(parametersFor(2026).year).toBe(2026);
    expect(parametersFor(2000).year).toBe(2026);
  });
});

describe('parameters in force on a day', () => {
  const rows = [
    { ...parametersFor(2026), year: 2026, validFrom: '2026-01-01' },
    { ...parametersFor(2026), year: 2026, validFrom: '2026-07-01', confirmed: true },
    { ...parametersFor(2027), year: 2027, validFrom: '2027-01-01' },
  ];

  it('reads the row that was in force, not the one for the year', () => {
    expect(parametersOn('2026-06-30', rows).validFrom).toBe('2026-01-01');
    expect(parametersOn('2026-07-01', rows).validFrom).toBe('2026-07-01');
    expect(parametersOn('2027-03-01', rows).validFrom).toBe('2027-01-01');
  });

  it('reads the day a server in Belgrade stored, not the moment', () => {
    // `validFrom` typed as 1 July arrives as 30 June at 22:00 UTC in
    // summer. Read as a moment, the new figures applied a day early.
    const stored = [
      { ...parametersFor(2026), year: 2026, validFrom: '2025-12-31T23:00:00.000Z' },
      { ...parametersFor(2026), year: 2026, validFrom: '2026-06-30T22:00:00.000Z' },
    ];
    expect(startOf(stored[0]!)).toBe('2026-01-01');
    expect(startOf(stored[1]!)).toBe('2026-07-01');
    expect(parametersOn('2026-06-30', stored).validFrom).toBe('2025-12-31T23:00:00.000Z');
    expect(parametersOn('2026-07-01', stored).validFrom).toBe('2026-06-30T22:00:00.000Z');
  });

  it('uses the first row for a day before any of them', () => {
    expect(parametersOn('2020-01-01', rows).validFrom).toBe('2026-01-01');
  });

  it('treats a row with no date as starting on 1 January of its year', () => {
    const undated = [{ ...parametersFor(2027), year: 2027, validFrom: undefined }];
    expect(parametersOn('2027-01-01', undated).year).toBe(2027);
  });
});
