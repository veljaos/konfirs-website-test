import type { YearParameters } from './parameters';

/**
 * When registration for VAT becomes compulsory.
 *
 * The threshold is turnover over the preceding twelve months, so the question
 * a visitor is really asking is "at this rate, when do I cross it?". The
 * answer is a projection, with the month it falls in named.
 */

export interface VatThresholdInput {
  /** Turnover so far in the period being counted. */
  revenueSoFar: number;
  /** How many months that turnover covers. */
  monthsElapsed: number;
  /** Expected turnover per month from here on. Defaults to the rate so far. */
  expectedMonthly?: number;
}

export interface VatThresholdResult {
  threshold: number;
  revenueSoFar: number;
  /** Average monthly turnover so far. */
  monthlyRate: number;
  /** The rate used for the projection. */
  projectedMonthly: number;
  /** Turnover projected over twelve months at that rate. */
  twelveMonthProjection: number;
  remaining: number;
  /** Months from now until the threshold is reached; null when it never is. */
  monthsUntilThreshold: number | null;
  alreadyOver: boolean;
  standardRate: number;
  reducedRate: number;
  assumptions: string[];
}

export function calculateVatThreshold(
  input: VatThresholdInput,
  parameters: YearParameters,
): VatThresholdResult {
  const threshold = parameters.vat.registrationThreshold;
  const revenueSoFar = Math.max(0, input.revenueSoFar);
  const months = Math.max(1, Math.round(input.monthsElapsed));
  const monthlyRate = revenueSoFar / months;
  const projectedMonthly = input.expectedMonthly ?? monthlyRate;
  const remaining = threshold - revenueSoFar;

  const monthsUntilThreshold =
    remaining <= 0 ? 0 : projectedMonthly > 0 ? Math.ceil(remaining / projectedMonthly) : null;

  return {
    threshold,
    revenueSoFar,
    monthlyRate: Math.round(monthlyRate),
    projectedMonthly: Math.round(projectedMonthly),
    twelveMonthProjection: Math.round(projectedMonthly * 12),
    remaining: Math.max(0, remaining),
    monthsUntilThreshold,
    alreadyOver: remaining <= 0,
    standardRate: parameters.vat.standardRate,
    reducedRate: parameters.vat.reducedRate,
    assumptions: [
      'Prag se gleda na promet u poslednjih dvanaest meseci.',
      'Projekcija pretpostavlja da promet nastavlja istim tempom.',
      'Promet od opreme i nepokretnosti se u prag ne uračunava.',
    ],
  };
}
