import { calculateFlatTax } from './pausalni-porez';
import type { YearParameters } from './parameters';

/**
 * Whether a side business is worth registering: what is left after tax and
 * contributions, against what the same work pays through a contract.
 *
 * The comparison is deliberately narrow. It compares money, monthly, and says
 * what it leaves out.
 */

export interface SideActivityInput {
  /** Expected invoicing per month. */
  monthlyRevenue: number;
  /** Costs that can be set against it, per month. */
  monthlyCosts?: number;
  /** For the flat-tax option. */
  activityCode: string;
  municipalityGroup: string;
  /** The person already pays full contributions through employment. */
  employedElsewhere: boolean;
  /** Bookkeeping fee per month, if any. */
  accountingFee?: number;
}

export interface SideActivityResult {
  revenue: number;
  costs: number;
  flatTax: {
    monthlyObligation: number;
    accountingFee: number;
    netPerMonth: number;
    netPerYear: number;
    effectiveRate: number;
  };
  /**
   * The contract alternative: tax on income from an occasional contract, with
   * the standard deduction, and no monthly contributions of its own.
   */
  contract: {
    taxAndContributions: number;
    netPerMonth: number;
    netPerYear: number;
    effectiveRate: number;
  };
  better: 'flat-tax' | 'contract' | 'equal';
  differencePerYear: number;
  assumptions: string[];
}

const round = (value: number): number => Math.round(value);

/**
 * Tax on an occasional contract: 20% of the gross is deducted as costs, the
 * rest carries income tax, and both parts of the social contributions are due
 * on it unless the person is insured through employment.
 */
function contractNet(revenue: number, parameters: YearParameters, employedElsewhere: boolean) {
  const taxableBase = revenue * 0.8;
  const incomeTax = (taxableBase * parameters.salary.incomeTaxRate) / 100;
  const pension =
    (taxableBase * (parameters.salary.pensionEmployee + parameters.salary.pensionEmployer)) / 100;
  const health = employedElsewhere
    ? 0
    : (taxableBase * (parameters.salary.healthEmployee + parameters.salary.healthEmployer)) / 100;
  const total = incomeTax + pension + health;
  return { total, net: revenue - total };
}

export function calculateSideActivity(
  input: SideActivityInput,
  parameters: YearParameters,
): SideActivityResult {
  const revenue = Math.max(0, input.monthlyRevenue);
  const costs = Math.max(0, input.monthlyCosts ?? 0);
  const accountingFee = Math.max(0, input.accountingFee ?? 0);

  const flat = calculateFlatTax(
    { activityCode: input.activityCode, municipalityGroup: input.municipalityGroup },
    parameters,
  );

  const flatNet = revenue - costs - flat.monthlyTotal - accountingFee;
  const contract = contractNet(revenue, parameters, input.employedElsewhere);
  const contractNetAfterCosts = contract.net - costs;

  const difference = (flatNet - contractNetAfterCosts) * 12;

  return {
    revenue,
    costs,
    flatTax: {
      monthlyObligation: flat.monthlyTotal,
      accountingFee,
      netPerMonth: round(flatNet),
      netPerYear: round(flatNet * 12),
      effectiveRate: revenue > 0 ? (flat.monthlyTotal + accountingFee) / revenue : 0,
    },
    contract: {
      taxAndContributions: round(contract.total),
      netPerMonth: round(contractNetAfterCosts),
      netPerYear: round(contractNetAfterCosts * 12),
      effectiveRate: revenue > 0 ? contract.total / revenue : 0,
    },
    better: Math.abs(difference) < 1200 ? 'equal' : difference > 0 ? 'flat-tax' : 'contract',
    differencePerYear: round(difference),
    assumptions: [
      'Poredi se samo novac, mesečno, bez vrednosti vremena i administracije.',
      'Za ugovor je uzet standardni normirani trošak od dvadeset odsto.',
      'Paušal se gubi preko limita prihoda; proverite i taj red u rezultatu.',
      input.employedElsewhere
        ? 'Zdravstveni doprinos po ugovoru nije računat, jer ste osigurani kroz zaposlenje.'
        : 'Zdravstveni doprinos po ugovoru je računat, jer nemate drugo osiguranje.',
    ],
  };
}
