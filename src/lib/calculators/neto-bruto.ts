import type { SalaryParameters, YearParameters } from './parameters';

/**
 * Net and gross salary, and what the employer actually pays.
 *
 * Gross to net is arithmetic. Net to gross is the same arithmetic solved
 * backwards, and because the contribution base has a floor and a ceiling the
 * relation is not a straight line: the inverse is found by bisection, which
 * is exact to the dinar and cannot drift when a rate changes.
 */

export interface SalaryInput {
  /** The amount the user typed. */
  amount: number;
  /** Which way round they typed it. */
  direction: 'gross-to-net' | 'net-to-gross';
}

export interface SalaryBreakdown {
  gross: number;
  net: number;
  /** Base the contributions were actually computed on, after floor and ceiling. */
  contributionBase: number;
  incomeTax: number;
  employee: {
    pension: number;
    health: number;
    unemployment: number;
    total: number;
  };
  employer: {
    pension: number;
    health: number;
    total: number;
  };
  /** Gross plus the employer's own contributions. */
  employerCost: number;
  /** Everything that leaves the employer and does not reach the employee. */
  totalBurden: number;
  /** The share of the employer's cost that the employee receives. */
  netShareOfCost: number;
  notes: {
    baseAtFloor: boolean;
    baseAtCeiling: boolean;
  };
}

const round = (value: number): number => Math.round(value);

function contributionBaseFor(gross: number, salary: SalaryParameters): number {
  if (gross < salary.minimumBase) return salary.minimumBase;
  if (gross > salary.maximumBase) return salary.maximumBase;
  return gross;
}

/** Gross to net, with the employer's side of the bill. */
export function fromGross(gross: number, parameters: YearParameters): SalaryBreakdown {
  const { salary } = parameters;
  const base = contributionBaseFor(gross, salary);

  const pensionEmployee = (base * salary.pensionEmployee) / 100;
  const healthEmployee = (base * salary.healthEmployee) / 100;
  const unemploymentEmployee = (base * salary.unemploymentEmployee) / 100;
  const employeeTotal = pensionEmployee + healthEmployee + unemploymentEmployee;

  const taxable = Math.max(0, gross - salary.taxFreeAmount);
  const incomeTax = (taxable * salary.incomeTaxRate) / 100;

  const pensionEmployer = (base * salary.pensionEmployer) / 100;
  const healthEmployer = (base * salary.healthEmployer) / 100;
  const employerTotal = pensionEmployer + healthEmployer;

  const net = gross - employeeTotal - incomeTax;
  const employerCost = gross + employerTotal;

  return {
    gross: round(gross),
    net: round(net),
    contributionBase: round(base),
    incomeTax: round(incomeTax),
    employee: {
      pension: round(pensionEmployee),
      health: round(healthEmployee),
      unemployment: round(unemploymentEmployee),
      total: round(employeeTotal),
    },
    employer: {
      pension: round(pensionEmployer),
      health: round(healthEmployer),
      total: round(employerTotal),
    },
    employerCost: round(employerCost),
    totalBurden: round(employerCost - net),
    netShareOfCost: employerCost > 0 ? net / employerCost : 0,
    notes: {
      baseAtFloor: gross < salary.minimumBase,
      baseAtCeiling: gross > salary.maximumBase,
    },
  };
}

/**
 * The net of a gross, before rounding. Rounding happens once, at the end of a
 * calculation; an inversion that rounded on the way would land a dinar out.
 */
function exactNet(gross: number, parameters: YearParameters): number {
  const { salary } = parameters;
  const base = contributionBaseFor(gross, salary);
  const employee =
    (base * (salary.pensionEmployee + salary.healthEmployee + salary.unemploymentEmployee)) / 100;
  const incomeTax = (Math.max(0, gross - salary.taxFreeAmount) * salary.incomeTaxRate) / 100;
  return gross - employee - incomeTax;
}

/**
 * Net to gross. Bisection over a range wide enough for any salary; between
 * the two whole dinars that straddle the answer, the one whose net is nearest
 * the figure asked for wins, so a gross put through both directions comes
 * back as itself.
 */
export function fromNet(net: number, parameters: YearParameters): SalaryBreakdown {
  if (net <= 0) return fromGross(0, parameters);

  let low = net;
  let high = Math.max(net * 3, net + parameters.salary.maximumBase);

  for (let step = 0; step < 80; step += 1) {
    const middle = (low + high) / 2;
    if (exactNet(middle, parameters) < net) low = middle;
    else high = middle;
    if (high - low < 1e-6) break;
  }

  const below = Math.floor(high);
  const above = below + 1;
  const distanceBelow = Math.abs(exactNet(below, parameters) - net);
  const distanceAbove = Math.abs(exactNet(above, parameters) - net);
  return fromGross(distanceAbove < distanceBelow ? above : below, parameters);
}

export function calculateSalary(input: SalaryInput, parameters: YearParameters): SalaryBreakdown {
  return input.direction === 'gross-to-net'
    ? fromGross(input.amount, parameters)
    : fromNet(input.amount, parameters);
}
