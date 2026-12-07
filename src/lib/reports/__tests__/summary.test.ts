import type { Payload } from 'payload';
import { describe, expect, it } from 'vitest';
import { reportSummary } from '../summary';

/**
 * A payload stand-in that answers a count by what the query asks for, so the
 * test is about the arithmetic and the shape rather than about Postgres.
 */
function fakePayload(
  counts: (collection: string, where: Record<string, unknown> | undefined) => number,
  rows: Record<string, { amount?: number }[]> = {},
): Payload {
  return {
    logger: { error: () => undefined },
    count: ({ collection, where }: { collection: string; where?: Record<string, unknown> }) =>
      Promise.resolve({ totalDocs: counts(collection, where) }),
    find: ({ collection }: { collection: string }) =>
      Promise.resolve({ docs: rows[collection] ?? [] }),
  } as unknown as Payload;
}

function statusOf(where: Record<string, unknown> | undefined): string | null {
  const status = (where as { status?: { equals?: string } } | undefined)?.status;
  return status?.equals ?? null;
}

describe('reportSummary', () => {
  it('reports nothing as nothing, rather than as a blank page', async () => {
    const summary = await reportSummary(fakePayload(() => 0));

    expect(summary.empty).toBe(true);
    expect(summary.leads.total).toBe(0);
    expect(summary.orders.unpaidValue).toBe(0);
    expect(summary.content.every((row) => row.ready === 0)).toBe(true);
  });

  it('splits published content into what is ready and what is still seeded', async () => {
    const summary = await reportSummary(
      fakePayload((collection, where) => {
        if (collection !== 'pages') return 0;
        const asked = JSON.stringify(where ?? {});
        return asked.includes('placeholderNote') ? 6 : 10;
      }),
    );

    const pages = summary.content.find((row) => row.collection === 'pages');
    expect(pages).toEqual({ collection: 'pages', ready: 4, placeholder: 6 });
  });

  it('adds up the money in issued and paid pro formas separately', async () => {
    const summary = await reportSummary(
      fakePayload(
        (collection, where) => (collection === 'orders' && statusOf(where) !== 'cancelled' ? 2 : 0),
        { orders: [{ amount: 2900 }, { amount: 2900 }] },
      ),
    );

    expect(summary.orders.issued).toBe(2);
    expect(summary.orders.unpaidValue).toBe(5800);
    expect(summary.orders.paidValue).toBe(5800);
    expect(summary.empty).toBe(false);
  });

  it('ignores a row whose amount is missing instead of printing NaN', async () => {
    const summary = await reportSummary(
      fakePayload(() => 1, { orders: [{ amount: 2900 }, {}, { amount: undefined }] }),
    );

    expect(summary.orders.unpaidValue).toBe(2900);
  });

  it('counts enquiries waiting for an answer as the new ones', async () => {
    const summary = await reportSummary(
      fakePayload((collection, where) =>
        collection === 'leads' && statusOf(where) === 'new' ? 7 : 0,
      ),
    );

    expect(summary.leads.open).toBe(7);
    expect(summary.leads.byStatus.find((entry) => entry.key === 'new')?.count).toBe(7);
  });

  it('leaves out a form or a host that has never been used', async () => {
    const summary = await reportSummary(
      fakePayload((collection, where) => {
        const asked = JSON.stringify(where ?? {});
        if (collection !== 'leads') return 0;
        return asked.includes('"kind"') && asked.includes('contact') ? 3 : 0;
      }),
    );

    expect(summary.leads.byKind).toEqual([{ key: 'contact', count: 3 }]);
    expect(summary.leads.bySite).toEqual([]);
  });

  it('keeps the window it was asked for', async () => {
    const summary = await reportSummary(
      fakePayload(() => 0),
      { days: 7 },
    );
    expect(summary.days).toBe(7);
  });
});
