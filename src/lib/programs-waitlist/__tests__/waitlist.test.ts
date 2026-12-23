import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { BasePayload } from 'payload';

const deliver = vi.fn(async (_mail: { to: string; text: string }) => ({ delivered: true }));
vi.mock('@/lib/email/transport', () => ({ deliver }));

const { askToBeTold, confirmWait, isReady, tellWaiting } = await import('@/lib/programs-waitlist');

/** Just enough of Payload to hold two collections. */
function fakePayload(state: 'preparing' | 'available') {
  const program = { id: 7, name: 'kPDV', slug: 'kpdv', state, _status: 'published' };
  let rows: Record<string, unknown>[] = [];
  const payload = {
    find: async ({ collection, where }: { collection: string; where: unknown }) => {
      if (collection === 'programs') return { docs: [program] };
      const onlyConfirmed = JSON.stringify(where).includes('confirmedAt');
      return { docs: rows.filter((row) => !onlyConfirmed || row.confirmedAt) };
    },
    create: async ({ data }: { data: Record<string, unknown> }) => {
      rows.push({ id: rows.length + 1, ...data });
    },
    update: async ({ id, data }: { id: number; data: object }) => {
      rows = rows.map((row) => (row.id === id ? { ...row, ...data } : row));
    },
    delete: async ({ id }: { id: number }) => {
      rows = rows.filter((row) => row.id !== id);
    },
  };
  return { payload: payload as unknown as BasePayload, program, rows: () => rows };
}

const linkIn = (text: string) => new URL(/https?:\S+/.exec(text)![0]).searchParams;

describe('those waiting for a program', () => {
  beforeEach(() => deliver.mockClear());

  it('counts an address only after its link is opened, then writes once and forgets it', async () => {
    const { payload, program, rows } = fakePayload('preparing');
    const ask = { slug: 'kpdv', email: 'Ana@Primer.rs', locale: 'sr' as const };
    expect(await askToBeTold(payload, ask)).toBe(true);
    expect(rows()).toHaveLength(1);

    program.state = 'available';
    expect(await tellWaiting(payload, program)).toBe(0);

    program.state = 'preparing';
    const link = linkIn(deliver.mock.calls[0]![0].text);
    const wrong = { slug: 'kpdv', email: 'ana@primer.rs', token: 'nije-to' };
    expect((await confirmWait(payload, wrong)).outcome).toBe('unknown');
    expect((await confirmWait(payload, { ...wrong, token: link.get('token')! })).outcome).toBe(
      'confirmed',
    );

    program.state = 'available';
    expect(await tellWaiting(payload, program)).toBe(1);
    expect(await tellWaiting(payload, program)).toBe(0);
    expect(rows()).toEqual([]);
    expect(deliver).toHaveBeenCalledTimes(2);
  });

  it('keeps the address when the message did not leave', async () => {
    const { payload, program, rows } = fakePayload('available');
    await payload.create({ collection: 'programWaitlist', data: { confirmedAt: 'x' } as never });
    deliver.mockResolvedValueOnce({ delivered: false });
    expect(await tellWaiting(payload, program)).toBe(0);
    expect(rows()).toHaveLength(1);
  });

  it('is not ready while it is a draft', () => {
    expect(isReady({ id: 1, state: 'available', _status: 'draft' })).toBe(false);
  });
});
