/**
 * The independence test, as arithmetic.
 *
 * Nine criteria in the law. Meeting enough of them means the income is not
 * a preduzetnik's income at all but an employee's, and the payer owes the
 * difference. So the test is passed by meeting FEWER than the threshold,
 * which is the opposite of how a test usually reads, and the reason this is
 * a function with a name rather than a comparison written inline.
 *
 * The criteria and the threshold are not in this file: they are fields an
 * editor fills in, because they are the text of a rule that changes without
 * asking anybody who writes code.
 */
export interface IndependenceResult {
  /** How many criteria the reader ticked. */
  met: number;
  /** How many of them there are to tick. */
  total: number;
  /** From how many the income counts as an employee's. */
  threshold: number;
  /** True while fewer than the threshold are met. */
  passes: boolean;
  /** The positions ticked, in the order the criteria are written. */
  metPositions: number[];
}

export function assessIndependence(
  ticked: readonly boolean[],
  threshold: number,
): IndependenceResult {
  const metPositions = ticked.reduce<number[]>((out, value, position) => {
    if (value) out.push(position);
    return out;
  }, []);
  const safe = Number.isFinite(threshold) && threshold > 0 ? Math.floor(threshold) : 5;
  return {
    met: metPositions.length,
    total: ticked.length,
    threshold: safe,
    passes: metPositions.length < safe,
    metPositions,
  };
}

/** The ticked criteria as they travel in the address: "0,3,7". */
export function readTicked(value: string, total: number): boolean[] {
  const chosen = new Set(
    value
      .split(',')
      // An empty string is not a zero: `Number('')` is, which would tick
      // the first criterion for every reader who has ticked nothing.
      .map((part) => part.trim())
      .filter((part) => part !== '')
      .map(Number)
      .filter((position) => Number.isInteger(position) && position >= 0 && position < total),
  );
  return Array.from({ length: total }, (_, position) => chosen.has(position));
}

export function writeTicked(ticked: readonly boolean[]): string {
  return ticked
    .reduce<number[]>((out, value, position) => {
      if (value) out.push(position);
      return out;
    }, [])
    .join(',');
}
