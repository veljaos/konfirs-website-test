import { beforeEach, describe, expect, it, vi } from 'vitest';

/**
 * Marking an order paid makes its seats.
 *
 * The one thing worth a test here is the trap this hook fell into: it ran
 * inside the transaction of the very update that marked the order paid, so
 * reading the order again gave the state before the change and no seats were
 * made at all. So what is checked is that the hook hands the row it already
 * has to `createSeats`, rather than leaving it to read one.
 */

const calls: { id: number; order?: Record<string, unknown> }[] = [];

vi.mock('@/lib/academy/enrol', () => ({
  createSeats: async (id: number, options?: { order?: Record<string, unknown> }) => {
    calls.push({ id, order: options?.order });
    return { created: 1 };
  },
}));

const { courseOrderPaid } = await import('../course-order-paid');

function run(doc: Record<string, unknown>, previousDoc?: Record<string, unknown>) {
  return (courseOrderPaid as unknown as (args: unknown) => Promise<unknown>)({
    doc,
    previousDoc,
    req: {},
    collection: { slug: 'orders' },
    operation: 'update',
    context: {},
  });
}

beforeEach(() => {
  calls.length = 0;
});

describe('courseOrderPaid', () => {
  it('makes the seats, and passes the order it was given', async () => {
    const doc = { id: 7, kind: 'course', status: 'paid', seats: 3 };
    await run(doc, { id: 7, kind: 'course', status: 'issued' });
    expect(calls).toHaveLength(1);
    expect(calls[0]?.id).toBe(7);
    expect(calls[0]?.order).toBe(doc);
  });

  it('does nothing for an order that was already paid', async () => {
    await run({ id: 7, kind: 'course', status: 'paid' }, { id: 7, kind: 'course', status: 'paid' });
    expect(calls).toHaveLength(0);
  });

  it('does nothing for an unpaid order, or one that is not a training', async () => {
    await run({ id: 7, kind: 'course', status: 'issued' }, { id: 7, status: 'issued' });
    await run({ id: 8, kind: 'subscription', status: 'paid' }, { id: 8, status: 'issued' });
    expect(calls).toHaveLength(0);
  });
});
