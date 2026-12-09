/**
 * What a proctor flag does to an attempt, and what it must never do.
 *
 * The Payload client is replaced here, so these tests say only what
 * `recordFlag` decides: it appends, it refuses an attempt that is not the
 * caller's or is no longer running, it never touches the status, and it
 * stops writing once an attempt holds a sensible number of events.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';

interface Row {
  id: number;
  user?: unknown;
  status?: string;
  events?: Record<string, unknown>[] | null;
}

const rows = new Map<number, Row>();
const updates: { id: number; data: Record<string, unknown> }[] = [];

/** The write under test, or a clear failure instead of an undefined. */
function firstUpdate(): { id: number; data: Record<string, unknown> } {
  const update = updates[0];
  if (!update) throw new Error('Nothing was written.');
  return update;
}

vi.mock('@/lib/payload/client', () => ({
  payloadClient: async () => ({
    findByID: async ({ id }: { id: number }) => {
      const row = rows.get(Number(id));
      if (!row) throw new Error('not found');
      return row;
    },
    update: async ({ id, data }: { id: number; data: Record<string, unknown> }) => {
      updates.push({ id: Number(id), data });
      const row = rows.get(Number(id));
      if (row) row.events = data.events as Record<string, unknown>[];
      return row;
    },
  }),
}));

const { isProctorFlag, recordFlag } = await import('../record');

beforeEach(() => {
  rows.clear();
  updates.length = 0;
  rows.set(1, { id: 1, user: 7, status: 'started', events: [] });
});

describe('recordFlag', () => {
  it('appends one event and leaves the status alone', async () => {
    const result = await recordFlag({
      attempt: 1,
      flag: 'no-face',
      seconds: 11,
      userId: 7,
      now: 1_700_000_000_000,
    });

    expect(result.ok).toBe(true);
    expect(updates).toHaveLength(1);
    expect(Object.keys(firstUpdate().data)).toEqual(['events']);
    expect(firstUpdate().data.events).toEqual([
      { at: 1_700_000_000_000, flag: 'no-face', seconds: 11, detail: null },
    ]);
  });

  it('keeps the events already recorded', async () => {
    rows.set(1, {
      id: 1,
      user: 7,
      status: 'started',
      events: [{ at: 1, flag: 'focus-lost', seconds: null, detail: null }],
    });

    await recordFlag({ attempt: 1, flag: 'paste', userId: 7, now: 2 });

    const events = firstUpdate().data.events as Record<string, unknown>[];
    expect(events).toHaveLength(2);
    expect(events[0]?.flag).toBe('focus-lost');
    expect(events[1]).toEqual({ at: 2, flag: 'paste', seconds: null, detail: null });
  });

  it('refuses an attempt that belongs to somebody else', async () => {
    const result = await recordFlag({ attempt: 1, flag: 'no-face', userId: 8 });

    expect(result.ok).toBe(false);
    expect(updates).toHaveLength(0);
  });

  it('refuses an attempt that is no longer running', async () => {
    rows.set(1, { id: 1, user: 7, status: 'submitted', events: [] });

    const result = await recordFlag({ attempt: 1, flag: 'no-face', userId: 7 });

    expect(result.ok).toBe(false);
    expect(updates).toHaveLength(0);
  });

  it('refuses an attempt that is not there', async () => {
    const result = await recordFlag({ attempt: 404, flag: 'no-face', userId: 7 });

    expect(result.ok).toBe(false);
    expect(updates).toHaveLength(0);
  });

  it('stops writing once the attempt is full, without reporting a failure', async () => {
    rows.set(1, {
      id: 1,
      user: 7,
      status: 'started',
      events: Array.from({ length: 200 }, (_, index) => ({ at: index, flag: 'focus-lost' })),
    });

    const result = await recordFlag({ attempt: 1, flag: 'no-face', userId: 7 });

    // The learner is not told their test is broken, and nothing is written.
    expect(result.ok).toBe(true);
    expect(updates).toHaveLength(0);
  });

  it('knows a flag from a word somebody made up', () => {
    expect(isProctorFlag('no-face')).toBe(true);
    expect(isProctorFlag('cheating')).toBe(false);
    expect(isProctorFlag(7)).toBe(false);
  });
});
