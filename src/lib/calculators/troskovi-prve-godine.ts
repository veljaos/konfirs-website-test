import { calculateFlatTax } from './pausalni-porez';
import { fromNet } from './neto-bruto';
import type { YearParameters } from './parameters';

/**
 * What a company costs in its first year: the registration itself, the
 * monthly obligations for the months that are left, the bookkeeping fee, and
 * one salary if there is one.
 *
 * Every line is shown, because the number at the bottom is only useful if a
 * visitor can see which part of it they can change.
 */

export interface FirstYearInput {
  form: 'doo' | 'pausal' | 'preduzetnik-knjige';
  /** Month of the year the company starts in, 1 to 12. */
  startMonth: number;
  /** Monthly bookkeeping fee agreed, or 0 to leave it out. */
  accountingFee: number;
  /** For a flat-tax entrepreneur. */
  activityCode?: string;
  municipalityGroup?: string;
  /** Net salary of one employee, or 0 for none. */
  employeeNetSalary?: number;
  /** Capital actually paid in, for a d.o.o. */
  paidInCapital?: number;
}

export interface CostLine {
  /** A message key under `calc.lines`, translated by the component. */
  label: string;
  amount: number;
  /** One-off or repeated every month. */
  cadence: 'once' | 'monthly';
  months?: number;
}

export interface FirstYearResult {
  lines: CostLine[];
  oneOffTotal: number;
  monthlyTotal: number;
  monthsCounted: number;
  total: number;
  /** Message keys under `calc.assumptions`, not sentences. */
  assumptions: string[];
}

const round = (value: number): number => Math.round(value);

export function calculateFirstYear(
  input: FirstYearInput,
  parameters: YearParameters,
): FirstYearResult {
  const months = Math.max(1, Math.min(12, 13 - Math.max(1, Math.min(12, input.startMonth))));
  const lines: CostLine[] = [];

  if (input.form === 'doo') {
    lines.push({
      label: 'aprDoo',
      amount: parameters.formation.aprFeeDoo,
      cadence: 'once',
    });
    lines.push({
      label: 'capitalPaidIn',
      amount: Math.max(
        parameters.formation.minimumCapital,
        input.paidInCapital ?? parameters.formation.minimumCapital,
      ),
      cadence: 'once',
    });
  } else {
    lines.push({
      label: 'aprEntrepreneur',
      amount: parameters.formation.aprFeeEntrepreneur,
      cadence: 'once',
    });
  }

  lines.push({
    label: 'sealAndBank',
    amount: parameters.formation.sealAndBank,
    cadence: 'once',
  });

  if (input.form === 'pausal') {
    const flat = calculateFlatTax(
      {
        activityCode: input.activityCode ?? '',
        municipalityGroup: input.municipalityGroup ?? 'I',
      },
      parameters,
    );
    lines.push({
      label: 'flatTaxMonthly',
      amount: flat.monthlyTotal,
      cadence: 'monthly',
      months,
    });
  } else {
    // A company and a book-keeping entrepreneur both owe contributions for
    // the founder's own social insurance; the salary calculator gives the
    // figure for the lowest base, which is what most new companies use.
    const founder = fromNet(0, parameters);
    const minimumContributions =
      (parameters.salary.minimumBase *
        (parameters.salary.pensionEmployee +
          parameters.salary.pensionEmployer +
          parameters.salary.healthEmployee +
          parameters.salary.healthEmployer +
          parameters.salary.unemploymentEmployee)) /
      100;
    lines.push({
      label: 'minimumContributions',
      amount: round(minimumContributions || founder.employer.total),
      cadence: 'monthly',
      months,
    });
  }

  if (input.accountingFee > 0) {
    lines.push({ label: 'accounting', amount: input.accountingFee, cadence: 'monthly', months });
  }

  if (input.employeeNetSalary && input.employeeNetSalary > 0) {
    const salary = fromNet(input.employeeNetSalary, parameters);
    lines.push({
      label: 'oneEmployee',
      amount: salary.employerCost,
      cadence: 'monthly',
      months,
    });
  }

  const oneOffTotal = lines
    .filter((line) => line.cadence === 'once')
    .reduce((sum, line) => sum + line.amount, 0);
  const monthlyTotal = lines
    .filter((line) => line.cadence === 'monthly')
    .reduce((sum, line) => sum + line.amount, 0);

  return {
    lines,
    oneOffTotal: round(oneOffTotal),
    monthlyTotal: round(monthlyTotal),
    monthsCounted: months,
    total: round(oneOffTotal + monthlyTotal * months),
    assumptions: ['firstYearFromStartMonth', 'firstYearExcludes', 'firstYearMinimumBase'],
  };
}
