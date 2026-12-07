import type { YearParameters } from './parameters';

/**
 * The flat-tax entrepreneur's monthly bill, and how much turnover is left
 * before the regime is lost.
 *
 * The base is the activity's starting base adjusted by the municipality
 * group. The decree behind it (Uredba o bližim uslovima, kriterijumima i
 * elementima za paušalno oporezivanje) carries further coefficients for years
 * in business and for the age of the entrepreneur; those are not applied here
 * and the result says so, because an estimate that pretends to be a tax
 * assessment is worse than one that admits what it left out.
 */

export interface FlatTaxInput {
  /** Activity code as listed in the parameters. */
  activityCode: string;
  /** Municipality group, I to IV. */
  municipalityGroup: string;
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
  assumptions: string[];
  found: { activity: boolean; group: boolean };
}

const round = (value: number): number => Math.round(value);

export function calculateFlatTax(input: FlatTaxInput, parameters: YearParameters): FlatTaxResult {
  const { flatTax } = parameters;
  const activity = flatTax.activities.find((entry) => entry.code === input.activityCode);
  const group = flatTax.municipalityGroups.find((entry) => entry.group === input.municipalityGroup);

  const base = (activity?.startingBase ?? 0) * (group?.coefficient ?? 1);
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
    assumptions: [
      'Osnovica je polazna osnovica delatnosti pomnožena koeficijentom grupe opštine.',
      'Koeficijenti za godine poslovanja i za starost preduzetnika nisu primenjeni.',
      'Iznos ne uključuje članarinu privrednoj komori ni lokalne naknade.',
    ],
    found: { activity: Boolean(activity), group: Boolean(group) },
  };
}
