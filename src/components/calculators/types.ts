import type { SendResultTarget } from './calculator-shell';
import type { YearParameters } from '@/lib/calculators/parameters';

/**
 * Every calculator component takes the same two things: the parameters for
 * the year it is running on, and, optionally, where to send the result if the
 * reader asks for it by e-mail.
 */
export interface CalculatorProps {
  parameters: YearParameters;
  sendResult?: SendResultTarget;
}
