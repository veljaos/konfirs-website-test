import type { CalculatorKind } from '@/lib/calculators/kinds';
import type { YearParameters } from '@/lib/calculators/parameters';
import type { StoredList } from '@/lib/nbs/store';
import type { SendResultTarget } from './calculator-shell';
import type { CalculatorProps } from './types';
import { CurrencyCalculator } from './currency';
import { IndependenceCalculator } from './independence';
import { FirstYearCalculator } from './first-year';
import { FlatTaxCalculator } from './flat-tax';
import { SalaryCalculator } from './salary';
import { SideActivityCalculator } from './side-activity';
import { VatThresholdCalculator } from './vat-threshold';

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
};

export function CalculatorRuntime({
  kind,
  parameters,
  rates,
  sendResult,
  questionnaireHref,
  asked,
  settings,
  quickAmounts,
}: {
  kind: CalculatorKind;
  parameters: YearParameters;
  rates?: StoredList | null;
  sendResult?: SendResultTarget;
  questionnaireHref: string;
  asked?: number;
  settings?: { criteria: string[]; threshold: number };
  quickAmounts?: number[];
}) {
  const Component = COMPONENTS[kind];
  if (!Component) return null;
  return (
    <Component
      parameters={parameters}
      rates={rates}
      sendResult={sendResult}
      questionnaireHref={questionnaireHref}
      asked={asked}
      settings={settings}
      quickAmounts={quickAmounts}
    />
  );
}
