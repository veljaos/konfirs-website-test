import { describe, expect, it } from 'vitest';
import en from '../../../../messages/en.json';
import sr from '../../../../messages/sr.json';
import { REPORT } from '../monthly-report';

/**
 * The figures of the example agree with each other.
 *
 * It is the first thing on the Insights home page and it says "we are the
 * people who get numbers right". A margin that is not the result over the
 * revenue would say the opposite.
 */
describe('BROJ-I01, the monthly report', () => {
  it('has a result that is the revenue less the costs', () => {
    expect(REPORT.revenue - REPORT.costs).toBe(REPORT.result);
  });

  it('writes the margin those two give', () => {
    const margin = ((REPORT.result / REPORT.revenue) * 100).toFixed(1);
    expect(sr.monthlyReport.resultNote).toContain(`${margin.replace('.', ',')}%`);
    expect(en.monthlyReport.resultNote).toContain(`${margin}%`);
  });

  it('ends the chart on the month it is about, and on its revenue', () => {
    const last = REPORT.months.at(-1)!;
    expect(last.month).toBe(9);
    expect(last.value * 1000).toBeCloseTo(REPORT.revenue, 0);
    expect(REPORT.months).toHaveLength(12);
  });

  it('says September is the best month because it is', () => {
    const best = Math.max(...REPORT.months.map((one) => one.value));
    expect(REPORT.months.at(-1)!.value).toBe(best);
  });

  it('has twelve names of months in both languages', () => {
    expect(sr.monthlyReport.months.split(',')).toHaveLength(12);
    expect(en.monthlyReport.months.split(',')).toHaveLength(12);
  });
});
