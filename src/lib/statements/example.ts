/**
 * The worked example behind /kako-citati-bilans.
 *
 * A reader who has never read a balance sheet does not need a definition of
 * "obrtna imovina"; they need to see one statement, line by line, with
 * somebody saying what each line is and what it is worth looking at. So this
 * module holds one small company's two statements, and the page renders every
 * line as something a reader can open.
 *
 * Two rules keep the example honest:
 *
 *   • The figures are invented, and the page says so. Nothing here is a real
 *     client's statement and nothing here is a promise.
 *   • The figures add up, and a test proves it. A subtotal is never typed in:
 *     `total` sums the lines it covers, so a line cannot be edited without its
 *     subtotal, its total and the ratios below it following along.
 *
 * The prose lives in messages/{sr,en}.json under `statements.lines.<id>`, with
 * `label` and `meaning` for every line and `watch` where there is something
 * worth watching. That is where it is read and where it is translated; this
 * file only decides the shape and the arithmetic.
 */

/** A line of a statement, or a subtotal that sums the lines before it. */
export interface StatementLine {
  /** The key under `statements.lines`. Unique across both statements. */
  id: string;
  /** Dinars. Negative where the line is taken away, as it reads on the page. */
  amount: number;
  /**
   * A subtotal or a total. Its `amount` is computed from the lines it covers,
   * never typed in, so `amount` here is only the expected value a test checks.
   */
  sums?: readonly string[];
}

export interface StatementGroup {
  /** The key under `statements.groups`. */
  id: string;
  lines: readonly StatementLine[];
}

export interface Statement {
  /** The key under `statements.sheets`. */
  id: string;
  groups: readonly StatementGroup[];
}

/**
 * Bilans stanja — what the company owns and who has a claim on it, on one
 * day. Assets first, then where the money for them came from.
 */
export const BALANCE_SHEET: Statement = {
  id: 'balance',
  groups: [
    {
      id: 'fixedAssets',
      lines: [
        { id: 'intangible', amount: 180_000 },
        { id: 'equipment', amount: 1_420_000 },
        { id: 'fixedTotal', amount: 1_600_000, sums: ['intangible', 'equipment'] },
      ],
    },
    {
      id: 'currentAssets',
      lines: [
        { id: 'inventory', amount: 940_000 },
        { id: 'receivables', amount: 2_310_000 },
        { id: 'cash', amount: 760_000 },
        { id: 'currentTotal', amount: 4_010_000, sums: ['inventory', 'receivables', 'cash'] },
      ],
    },
    {
      id: 'assetsTotal',
      lines: [{ id: 'assetsSum', amount: 5_610_000, sums: ['fixedTotal', 'currentTotal'] }],
    },
    {
      id: 'equity',
      lines: [
        { id: 'capital', amount: 100_000 },
        { id: 'retained', amount: 1_790_000 },
        { id: 'equityTotal', amount: 1_890_000, sums: ['capital', 'retained'] },
      ],
    },
    {
      id: 'longTerm',
      lines: [
        { id: 'loanLong', amount: 1_200_000 },
        { id: 'longTotal', amount: 1_200_000, sums: ['loanLong'] },
      ],
    },
    {
      id: 'shortTerm',
      lines: [
        { id: 'suppliers', amount: 1_850_000 },
        { id: 'taxesDue', amount: 420_000 },
        { id: 'loanShort', amount: 250_000 },
        { id: 'shortTotal', amount: 2_520_000, sums: ['suppliers', 'taxesDue', 'loanShort'] },
      ],
    },
    {
      id: 'liabilitiesTotal',
      lines: [
        {
          id: 'liabilitiesSum',
          amount: 5_610_000,
          sums: ['equityTotal', 'longTotal', 'shortTotal'],
        },
      ],
    },
  ],
};

/**
 * Bilans uspeha — what the year brought in, what it cost, and what was left.
 * The tax line uses the rate the example year is written for; the rate itself
 * is a parameter Veljko confirms, see docs/DECISIONS.md.
 */
export const INCOME_STATEMENT: Statement = {
  id: 'income',
  groups: [
    {
      id: 'operating',
      lines: [
        { id: 'revenue', amount: 12_400_000 },
        { id: 'costOfGoods', amount: -5_960_000 },
        { id: 'wages', amount: -3_120_000 },
        { id: 'materials', amount: -640_000 },
        { id: 'otherCosts', amount: -1_480_000 },
        {
          id: 'operatingResult',
          amount: 1_200_000,
          sums: ['revenue', 'costOfGoods', 'wages', 'materials', 'otherCosts'],
        },
      ],
    },
    {
      id: 'belowOperating',
      lines: [
        { id: 'interest', amount: -168_000 },
        { id: 'beforeTax', amount: 1_032_000, sums: ['operatingResult', 'interest'] },
        { id: 'profitTax', amount: -154_800 },
        { id: 'netResult', amount: 877_200, sums: ['beforeTax', 'profitTax'] },
      ],
    },
  ],
};

export const STATEMENTS: readonly Statement[] = [BALANCE_SHEET, INCOME_STATEMENT];

/** The day and the year the example is written for. Example, not a real one. */
export const EXAMPLE_PERIOD = { day: '2026-12-31', year: 2026 } as const;

/** Every line of a statement, groups flattened away. */
export function linesOf(statement: Statement): readonly StatementLine[] {
  return statement.groups.flatMap((group) => group.lines);
}

/** A line by id, from either statement. */
export function lineById(id: string): StatementLine | undefined {
  return STATEMENTS.flatMap(linesOf).find((line) => line.id === id);
}

/**
 * What a line is worth on the page: a plain line is its own amount, a subtotal
 * is the sum of what it covers. Computing it rather than reading `amount` is
 * what stops the table from disagreeing with itself.
 */
export function amountOf(line: StatementLine): number {
  if (!line.sums) return line.amount;
  return line.sums.reduce((total, id) => {
    const part = lineById(id);
    return total + (part ? amountOf(part) : 0);
  }, 0);
}

function value(id: string): number {
  const line = lineById(id);
  return line ? amountOf(line) : 0;
}

/**
 * The four numbers to look at before anything else, each computed from the
 * table above so the two can never drift apart.
 *
 * `days` and `ratio` are read as they are; `share` is a fraction of one, which
 * the page writes as a percentage.
 */
export interface Reading {
  id: string;
  value: number;
  kind: 'ratio' | 'days' | 'share';
}

export function readings(): readonly Reading[] {
  const current = value('currentTotal');
  const shortTerm = value('shortTotal');
  const revenue = value('revenue');
  const receivables = value('receivables');
  const net = value('netResult');
  const assets = value('assetsSum');
  const debt = value('longTotal') + shortTerm;

  return [
    { id: 'liquidity', value: current / shortTerm, kind: 'ratio' },
    { id: 'collection', value: (receivables / revenue) * 365, kind: 'days' },
    { id: 'margin', value: net / revenue, kind: 'share' },
    { id: 'leverage', value: debt / assets, kind: 'share' },
  ];
}
