/**
 * What a payment does to an order.
 *
 * The Payload client and the seat maker are replaced here, so these tests say
 * only what `applyPayment` decides: when an order becomes paid, when it does
 * not, and that the same callback twice changes nothing the second time.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';

interface Row {
  id: number;
  status?: string;
  amount?: number | null;
  paymentStatus?: string | null;
  providerRef?: string | null;
  providerEvents?: unknown[] | null;
  kind?: string | null;
}

const rows = new Map<number, Row>();
const seatCalls: number[] = [];

vi.mock('@/lib/payload/client', () => ({
  payloadClient: async () => ({
    findByID: async ({ id }: { id: number }) => {
      const row = rows.get(Number(id));
      if (!row) throw new Error('not found');
      return row;
    },
    update: async ({ id, data }: { id: number; data: Record<string, unknown> }) => {
      const row = rows.get(Number(id));
      if (!row) throw new Error('not found');
      Object.assign(row, data);
      return row;
    },
  }),
}));

vi.mock('../../enrol', () => ({
  createSeats: async (id: number) => {
    seatCalls.push(id);
    return { created: 1 };
  },
}));

const { applyPayment } = await import('../apply');

function outcome(over: Partial<Parameters<typeof applyPayment>[0]> = {}) {
  return {
    reference: 'MOCK-1-a',
    orderId: '1',
    status: 'captured' as const,
    amount: 12_000,
    raw: {},
    ...over,
  };
}

beforeEach(() => {
  rows.clear();
  seatCalls.length = 0;
  rows.set(1, { id: 1, status: 'pending', amount: 10_000, kind: 'course', providerEvents: [] });
});

describe('applyPayment', () => {
  it('pays the order, writes the reference and makes the seats', async () => {
    expect(await applyPayment(outcome())).toEqual({ ok: true, changed: true, status: 'paid' });
    const row = rows.get(1)!;
    expect(row.status).toBe('paid');
    expect(row.paymentStatus).toBe('captured');
    expect(row.providerRef).toBe('MOCK-1-a');
    expect(seatCalls).toEqual([1]);
  });

  it('is idempotent: the same callback twice pays once and makes the seats once', async () => {
    await applyPayment(outcome());
    const again = await applyPayment(outcome({ reference: 'MOCK-1-b' }));
    expect(again).toEqual({ ok: true, changed: false, status: 'paid' });
    const row = rows.get(1)!;
    // The first reference stands, and the repeat is only written to the history.
    expect(row.providerRef).toBe('MOCK-1-a');
    expect(row.providerEvents).toHaveLength(2);
    expect(seatCalls).toEqual([1]);
  });

  it('refuses a callback that took less than the order asks for', async () => {
    expect(await applyPayment(outcome({ amount: 500 }))).toEqual({ ok: false, reason: 'amount' });
    const row = rows.get(1)!;
    expect(row.status).toBe('pending');
    expect(row.paymentStatus).toBe('refused');
    expect(seatCalls).toEqual([]);
  });

  it('expects exactly what the order says is owed, and no more arithmetic', async () => {
    // The order holds the sum with VAT, because that is what the predračun
    // asked for; the card is charged that and nothing is added on the way.
    // A callback that took the price before tax is short.
    expect(await applyPayment(outcome({ amount: 8_334 }))).toEqual({
      ok: false,
      reason: 'amount',
    });
    expect(await applyPayment(outcome({ amount: 10_000 }))).toEqual({
      ok: true,
      changed: true,
      status: 'paid',
    });
  });

  it('writes a refusal and a cancellation without touching the order status', async () => {
    expect(await applyPayment(outcome({ status: 'refused', amount: 0 }))).toEqual({
      ok: true,
      changed: true,
      status: 'refused',
    });
    expect(rows.get(1)!.status).toBe('pending');

    expect(await applyPayment(outcome({ status: 'cancelled', amount: 0 }))).toEqual({
      ok: true,
      changed: true,
      status: 'cancelled',
    });
    expect(rows.get(1)!.paymentStatus).toBe('cancelled');
    expect(rows.get(1)!.status).toBe('pending');
  });

  it('says nothing about an order it cannot find, and nothing about a bad id', async () => {
    expect(await applyPayment(outcome({ orderId: '404' }))).toEqual({
      ok: false,
      reason: 'unknown-order',
    });
    expect(await applyPayment(outcome({ orderId: 'banana' }))).toEqual({
      ok: false,
      reason: 'unknown-order',
    });
  });

  it('does not make seats for an order that is not a course', async () => {
    rows.set(2, { id: 2, status: 'pending', amount: 1_000, kind: 'subscription' });
    await applyPayment(outcome({ orderId: '2', amount: 1_200 }));
    expect(rows.get(2)!.status).toBe('paid');
    expect(seatCalls).toEqual([]);
  });
});
