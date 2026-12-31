/**
 * The hourly sweep over attempts nobody came back to.
 *
 * The attempt module is replaced here, so these tests say only what the
 * sweep itself decides: which rows it asks for, that it grades what was
 * saved rather than refusing a late attempt, and that one broken row does
 * not stop the rest.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';

interface Row {
  id: number;
  test?: unknown;
  dueAt?: string;
}

const rows: Row[] = [];
const queries: unknown[] = [];
const submitted: { attemptId: unknown; late?: boolean; answers: unknown }[] = [];
let refuse = false;

vi.mock('../attempt', () => ({
  GRACE_SECONDS: 30,
  submitAttempt: async (options: { attemptId: unknown; late?: boolean; answers: unknown }) => {
    submitted.push(options);
    return refuse || options.attemptId === 99
      ? { ok: false, reason: 'already-submitted' }
      : { ok: true, grade: { percent: 50, passed: false }, status: 'submitted', passed: false };
  },
}));

const { closeAbandonedAttempts } = await import('../sweep');

const payload = {
  find: async (query: unknown) => {
    queries.push(query);
    return { docs: rows };
  },
  logger: { error: vi.fn(), info: vi.fn() },
} as unknown as Parameters<typeof closeAbandonedAttempts>[0];

beforeEach(() => {
  rows.length = 0;
  queries.length = 0;
  submitted.length = 0;
  refuse = false;
});

describe('closeAbandonedAttempts', () => {
  it('asks only for started attempts whose time ran out, with the grace period', async () => {
    const now = Date.parse('2027-03-01T10:00:00.000Z');
    await closeAbandonedAttempts(payload, now);

    expect(queries).toHaveLength(1);
    expect(queries[0]).toMatchObject({
      collection: 'testAttempts',
      where: {
        and: [
          { status: { equals: 'started' } },
          { dueAt: { less_than: '2027-03-01T09:59:30.000Z' } },
        ],
      },
    });
  });

  it('grades what was saved, as a submission the server made', async () => {
    rows.push({ id: 5, test: 2, dueAt: '2027-03-01T09:00:00.000Z' });

    const result = await closeAbandonedAttempts(payload, Date.parse('2027-03-01T10:00:00.000Z'));

    expect(result).toEqual({ closed: 1, failed: 0 });
    expect(submitted).toHaveLength(1);
    expect(submitted[0]?.late).toBe(true);
    expect(submitted[0]?.answers).toEqual({});
  });

  it('goes on with the rest when one will not close', async () => {
    rows.push({ id: 99, test: 2, dueAt: '2027-03-01T09:00:00.000Z' });
    rows.push({ id: 6, test: 2, dueAt: '2027-03-01T09:00:00.000Z' });

    const result = await closeAbandonedAttempts(payload, Date.parse('2027-03-01T10:00:00.000Z'));

    expect(result).toEqual({ closed: 1, failed: 1 });
    expect(submitted.map((row) => row.attemptId)).toEqual([99, 6]);
  });

  it('closes an attempt whose test is gone: what was asked is on the attempt', async () => {
    rows.push({ id: 7, dueAt: '2027-03-01T09:00:00.000Z' });

    const result = await closeAbandonedAttempts(payload, Date.parse('2027-03-01T10:00:00.000Z'));

    expect(result).toEqual({ closed: 1, failed: 0 });
  });

  it('counts an attempt that would not close', async () => {
    refuse = true;
    rows.push({ id: 5, test: 2, dueAt: '2027-03-01T09:00:00.000Z' });

    const result = await closeAbandonedAttempts(payload, Date.parse('2027-03-01T10:00:00.000Z'));

    expect(result).toEqual({ closed: 0, failed: 1 });
  });
});
