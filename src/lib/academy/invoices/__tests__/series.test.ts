import { describe, expect, it } from 'vitest';
import type { Payload } from 'payload';
import { allocateInvoice, formatInvoiceNumber, nextCounter } from '../series';

/**
 * The law wants a gapless sequence, and the only interesting case is the
 * race: two invoices asked for at the same moment must not share a number,
 * and must not leave a hole behind either.
 *
 * The fake below is the database's behaviour that matters: a unique index on
 * (series, year, counter), and a read that returns the highest counter
 * written so far. `await` between the read and the write is what lets the
 * other callers interleave, which is exactly the race in production.
 */
function fakePayload() {
  const rows: { series: string; year: number; counter: number; number: string }[] = [];

  return {
    rows,
    payload: {
      async find({ where, sort }: { where: Record<string, unknown>; sort?: string }) {
        const clauses = (where.and ?? []) as Record<string, { equals: unknown }>[];
        const series = clauses.find((clause) => 'series' in clause)?.series?.equals;
        const year = clauses.find((clause) => 'year' in clause)?.year?.equals;
        // Yield, so another allocation can read the same state.
        await Promise.resolve();
        const mine = rows
          .filter((row) => row.series === series && row.year === year)
          .sort((first, second) =>
            sort === '-counter' ? second.counter - first.counter : first.counter - second.counter,
          );
        return { docs: mine.slice(0, 1) };
      },
      async create({ data }: { data: Record<string, unknown> }) {
        await Promise.resolve();
        const taken = rows.some(
          (row) =>
            row.series === data.series && row.year === data.year && row.counter === data.counter,
        );
        if (taken) throw new Error('duplicate key value violates unique constraint');
        const row = {
          series: String(data.series),
          year: Number(data.year),
          counter: Number(data.counter),
          number: String(data.number),
        };
        rows.push(row);
        return { id: rows.length };
      },
    } as unknown as Payload,
  };
}

describe('invoice numbers', () => {
  it('writes the series, the year and six digits', () => {
    expect(formatInvoiceNumber('P', 2026, 1)).toBe('KA-P-2026-000001');
    expect(formatInvoiceNumber('A', 2027, 42)).toBe('KA-A-2027-000042');
    expect(formatInvoiceNumber('F', 2027, 123456)).toBe('KA-F-2027-123456');
  });

  it('starts at one in an empty series', async () => {
    const { payload } = fakePayload();
    expect(await nextCounter(payload, 'P', 2026)).toBe(1);
  });

  it('is gapless when twenty invoices are asked for at once', async () => {
    const { payload, rows } = fakePayload();

    const allocated = await Promise.all(
      Array.from({ length: 20 }, () =>
        allocateInvoice(payload, { series: 'P', year: 2026, data: {}, attempts: 40 }),
      ),
    );

    const counters = allocated.map((one) => one.counter).sort((a, b) => a - b);
    expect(counters).toEqual(Array.from({ length: 20 }, (_, index) => index + 1));
    expect(new Set(allocated.map((one) => one.number)).size).toBe(20);
    expect(rows).toHaveLength(20);
  });

  it('keeps the three series apart', async () => {
    const { payload } = fakePayload();
    const [proforma, advance, invoice] = await Promise.all([
      allocateInvoice(payload, { series: 'P', year: 2026, data: {} }),
      allocateInvoice(payload, { series: 'A', year: 2026, data: {} }),
      allocateInvoice(payload, { series: 'F', year: 2026, data: {} }),
    ]);
    expect(proforma.number).toBe('KA-P-2026-000001');
    expect(advance.number).toBe('KA-A-2026-000001');
    expect(invoice.number).toBe('KA-F-2026-000001');
  });

  it('starts a new year at one', async () => {
    const { payload } = fakePayload();
    await allocateInvoice(payload, { series: 'P', year: 2026, data: {} });
    const next = await allocateInvoice(payload, { series: 'P', year: 2027, data: {} });
    expect(next.number).toBe('KA-P-2027-000001');
  });

  it('gives up rather than skipping a number', async () => {
    const payload = {
      async find() {
        return { docs: [] };
      },
      async create() {
        throw new Error('duplicate key value violates unique constraint');
      },
    } as unknown as Payload;

    await expect(
      allocateInvoice(payload, { series: 'P', year: 2026, data: {}, attempts: 3 }),
    ).rejects.toThrow('Could not allocate a number in series P for 2026');
  });
});
