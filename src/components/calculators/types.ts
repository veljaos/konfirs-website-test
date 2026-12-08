import type { SendResultTarget } from './calculator-shell';
import type { YearParameters } from '@/lib/calculators/parameters';
import type { StoredList } from '@/lib/nbs/store';

/**
 * Every calculator component takes the same things: the parameters for the
 * year it is running on, the exchange-rate list for the calculators that
 * need one, and, optionally, where to send the result if the reader asks for
 * it by e-mail.
 *
 * `rates` is null until the National Bank's credentials are in `.env` and
 * the job has run once. A calculator that needs a rate says so in that case;
 * it never falls back to a figure of its own.
 */
export interface CalculatorProps {
  parameters: YearParameters;
  rates?: StoredList | null;
  sendResult?: SendResultTarget;
}
