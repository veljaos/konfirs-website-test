import type { Payload } from 'payload';

/**
 * Invoice numbers: gapless, per series, per year.
 *
 * The law wants a sequence with no holes in it, so the number is allocated
 * by writing the row: the highest counter of that series and year is read,
 * one is added, and the row is inserted. The database has a unique index on
 * (series, year, counter), so two calls racing each other end with one
 * insert refused rather than two invoices sharing a number, and the refused
 * one tries again.
 */

export type Series = 'P' | 'A' | 'F';

export const SERIES_PREFIX: Record<Series, string> = {
  P: 'KA-P',
  A: 'KA-A',
  F: 'KA-F',
};

export function formatInvoiceNumber(series: Series, year: number, counter: number): string {
  return `${SERIES_PREFIX[series]}-${year}-${String(counter).padStart(6, '0')}`;
}

/** The next counter in a series, read from what is already there. */
export async function nextCounter(payload: Payload, series: Series, year: number): Promise<number> {
  const found = await payload.find({
    collection: 'invoices',
    where: { and: [{ series: { equals: series } }, { year: { equals: year } }] },
    sort: '-counter',
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  const last = found.docs[0] as { counter?: number } | undefined;
  return (typeof last?.counter === 'number' ? last.counter : 0) + 1;
}

export interface AllocatedInvoice {
  id: number | string;
  number: string;
  counter: number;
}

/**
 * Write an invoice row with the next number in its series.
 *
 * `data` is everything about the invoice except its number; the retry is
 * there for the race, and it gives up rather than skipping a number.
 */
export async function allocateInvoice(
  payload: Payload,
  options: { series: Series; year: number; data: Record<string, unknown>; attempts?: number },
): Promise<AllocatedInvoice> {
  const attempts = options.attempts ?? 5;
  let lastError: unknown = null;

  for (let attempt = 0; attempt < attempts; attempt += 1) {
    const counter = await nextCounter(payload, options.series, options.year);
    const number = formatInvoiceNumber(options.series, options.year, counter);
    try {
      const created = (await payload.create({
        collection: 'invoices',
        data: {
          ...options.data,
          number,
          series: options.series,
          year: options.year,
          counter,
        } as never,
        overrideAccess: true,
      })) as unknown as { id: number | string };
      return { id: created.id, number, counter };
    } catch (error) {
      // A unique violation means somebody took that counter between the read
      // and the write. Anything else is a real failure.
      const message = error instanceof Error ? error.message : String(error);
      if (!/unique|duplicate/i.test(message)) throw error;
      lastError = error;
    }
  }

  throw new Error(
    `Could not allocate a number in series ${options.series} for ${String(options.year)}`,
    { cause: lastError },
  );
}
