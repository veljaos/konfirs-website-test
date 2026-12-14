import type { YearParameters } from './parameters';

/**
 * The flat-tax entrepreneur's monthly bill, and how much turnover is left
 * before the regime is lost.
 *
 * The base is the activity's starting base, multiplied by whichever
 * coefficients the parameters carry and the caller chose. The decree behind
 * it (Uredba o bližim uslovima, kriterijumima i elementima za paušalno
 * oporezivanje) works out the starting base from the municipality's own
 * figures and then multiplies by coefficients for the zone, for years in
 * business and for the age of the entrepreneur. Which of those exist is not
 * decided here: they are rows in the admin, and this applies what it is
 * given. The result says what it left out, because an estimate that pretends
 * to be a tax assessment is worse than one that admits it.
 */

export interface FlatTaxInput {
  /** Activity code as listed in the parameters. */
  activityCode: string;
  /** Keys of the coefficients to apply, as the parameters name them. */
  coefficientKeys?: string[];
  /** Turnover so far this year, for the limit counter. */
  revenueSoFar?: number;
}

export interface FlatTaxResult {
  /** The base the obligations are computed on, per month. */
  base: number;
  incomeTax: number;
  pension: number;
  health: number;
  /** Tax and contributions together, per month. */
  monthlyTotal: number;
  yearlyTotal: number;
  limit: {
    revenueLimit: number;
    revenueSoFar: number;
    remaining: number;
    /** Share of the limit already used, 0 to 1 and beyond. */
    used: number;
    exceeded: boolean;
  };
  /** Message keys under `calc.assumptions`, not sentences. See lib/calculators/README. */
  assumptions: string[];
  /** The coefficients that were actually applied, by key. */
  applied: string[];
  found: { activity: boolean };
}

const round = (value: number): number => Math.round(value);

export function calculateFlatTax(input: FlatTaxInput, parameters: YearParameters): FlatTaxResult {
  const { flatTax } = parameters;
  const activity = flatTax.activities.find((entry) => entry.code === input.activityCode);
  const chosen = (input.coefficientKeys ?? [])
    .map((key) => flatTax.coefficients.find((entry) => entry.key === key))
    .filter((entry): entry is (typeof flatTax.coefficients)[number] => Boolean(entry));

  // The decree says the coefficients multiply, and that their product is
  // never below one half.
  const multiplier = Math.max(
    0.5,
    chosen.reduce((carried, entry) => carried * entry.value, 1),
  );
  const base = (activity?.startingBase ?? 0) * multiplier;
  const incomeTax = (base * flatTax.incomeTaxRate) / 100;
  const pension = (base * flatTax.pensionRate) / 100;
  const health = (base * flatTax.healthRate) / 100;
  const monthlyTotal = incomeTax + pension + health;

  const revenueSoFar = Math.max(0, input.revenueSoFar ?? 0);
  const remaining = flatTax.revenueLimit - revenueSoFar;

  return {
    base: round(base),
    incomeTax: round(incomeTax),
    pension: round(pension),
    health: round(health),
    monthlyTotal: round(monthlyTotal),
    yearlyTotal: round(monthlyTotal * 12),
    limit: {
      revenueLimit: flatTax.revenueLimit,
      revenueSoFar,
      remaining: Math.max(0, remaining),
      used: flatTax.revenueLimit > 0 ? revenueSoFar / flatTax.revenueLimit : 0,
      exceeded: remaining < 0,
    },
    assumptions: ['flatTaxBase', 'flatTaxNoAgeCoefficients', 'flatTaxNoChamberFee'],
    applied: chosen.map((entry) => entry.key),
    found: { activity: Boolean(activity) },
  };
}
