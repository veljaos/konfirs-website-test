import type { AverageWage, StatutoryFigures } from './statutory';

/**
 * The least an employer must pay when a job ends, and nothing more than
 * that: a contract or the employer's own act may set a higher amount.
 *
 * Whether the base is the gross or the net salary is not decided here.
 * Practice differs, so the reader says which one they are looking at.
 */
export type SeveranceInput =
  | {
      /** Zakon o radu, član 158 i 159. */
      reason: 'redundancy';
      /** For the three months before the month of payment. */
      averageSalary: number;
      fullYears: number;
      /** Years a severance was already paid for, with this employer. */
      yearsAlreadyPaid: number;
    }
  | {
      /** Zakon o radu, član 119. */
      reason: 'retirement';
      base: 'gross' | 'net';
    };

export interface SeveranceResult {
  minimum: number;
  /** The years counted; null when the job ends with a pension. */
  years: number | null;
  /** The published salary it stands on; null for a redundancy. */
  wage: AverageWage | null;
}

/** Years that are not full do not count, and there are no minus years. */
const whole = (value: number): number =>
  Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;

export function calculateSeverance(
  input: SeveranceInput,
  figures: Pick<StatutoryFigures, 'averageWages' | 'redundancyDivisor' | 'retirementWages'>,
): SeveranceResult {
  if (input.reason === 'retirement') {
    const wage = figures.averageWages.at(-1) ?? null;
    return {
      minimum: wage ? Math.round(wage[input.base] * figures.retirementWages * 100) / 100 : 0,
      years: null,
      wage,
    };
  }
  const years = Math.max(0, whole(input.fullYears) - whole(input.yearsAlreadyPaid));
  const paras = Math.round(Math.max(0, input.averageSalary) * 100) * years;
  return {
    minimum: Math.round(paras / figures.redundancyDivisor) / 100,
    years,
    wage: null,
  };
}
