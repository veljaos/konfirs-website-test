import type { SendResultTarget } from './calculator-shell';
import type { YearParameters } from '@/lib/calculators/parameters';
import type { StatutoryFigures } from '@/lib/calculators/statutory';
import type { SeveranceViews } from '@/lib/calculators/severance-views';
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
  /** Where "pošaljite upitnik" goes, in the reader's language. */
  questionnaireHref: string;
  /** The year in the address, when it is not the year being calculated with. */
  asked?: number;
  /**
   * Fields of the calculator row itself, for a calculator whose content is
   * a rule rather than a figure: the criteria of the independence test and
   * the number of them at which it fails.
   */
  settings?: { criteria: string[]; threshold: number };
  /** Late interest and severance: figures with days of their own. */
  statutory?: { figures: StatutoryFigures; today: string };
  /** The two opposite views of the severance base, once both are checked. */
  severanceViews?: SeveranceViews | null;
  /** Up to four amounts offered as buttons above the amount field. */
  quickAmounts?: number[];
}
