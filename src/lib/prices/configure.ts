/**
 * What a visitor put together, and what it comes to.
 *
 * Pure, and shared by the tool on the page and its test. It adds up only
 * what has a price: one part without one and there is no total, because a
 * total that leaves something out is a wrong total.
 */
export interface Part {
  key: string;
  /** Null where nobody has set a price. Zero where it is in the package. */
  each: number | null;
  period: string;
}

export interface Choice extends Part {
  quantity: number;
}

/** How many steps above what the package has. */
export function stepsAbove(
  asked: number,
  has: number | 'unlimited' | undefined,
  step: number,
): number {
  if (has === 'unlimited') return 0;
  return Math.max(0, Math.ceil((asked - (has ?? 0)) / Math.max(1, step)));
}

/** The price of a number of them, where a higher number has a price of its own. */
export function eachAt(
  quantity: number,
  ordinary: number | null,
  higher: readonly { from: number; each: number | null }[],
): number | null {
  let each = ordinary;
  for (const one of higher) if (quantity >= one.from) each = one.each;
  return each;
}

/** The sum, by period, or null where a part has no price. */
export function total(parts: readonly Choice[]): { period: string; net: number }[] | null {
  const sums = new Map<string, number>();
  for (const part of parts) {
    if (part.quantity === 0 || part.each === 0) continue;
    if (part.each === null) return null;
    sums.set(part.period, (sums.get(part.period) ?? 0) + part.each * part.quantity);
  }
  return [...sums].map(([period, net]) => ({ period, net }));
}
