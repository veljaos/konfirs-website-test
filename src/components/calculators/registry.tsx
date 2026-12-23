import type { CalculatorKind } from '@/lib/calculators/kinds';
import type { CalculatorProps } from './types';
import { CurrencyCalculator } from './currency';
import { IndependenceCalculator } from './independence';
import { FirstYearCalculator } from './first-year';
import { FlatTaxCalculator } from './flat-tax';
import { SalaryCalculator } from './salary';
import { SideActivityCalculator } from './side-activity';
import { VatThresholdCalculator } from './vat-threshold';
import { LateInterestCalculator } from './late-interest';
import { SeveranceCalculator } from './severance';

/**
 * Kind to component. Adding a calculator is one function in lib/calculators,
 * one component beside this file, and one line here.
 */
const COMPONENTS: Record<CalculatorKind, React.ComponentType<CalculatorProps>> = {
  'neto-bruto': SalaryCalculator,
  'pausalni-porez': FlatTaxCalculator,
  'pdv-prag': VatThresholdCalculator,
  'troskovi-prve-godine': FirstYearCalculator,
  'isplati-li-se': SideActivityCalculator,
  'kursna-lista': CurrencyCalculator,
  'test-samostalnosti': IndependenceCalculator,
  'zatezna-kamata': LateInterestCalculator,
  otpremnina: SeveranceCalculator,
};

export function CalculatorRuntime({ kind, ...props }: CalculatorProps & { kind: CalculatorKind }) {
  const Component = COMPONENTS[kind];
  return Component ? <Component {...props} /> : null;
}
