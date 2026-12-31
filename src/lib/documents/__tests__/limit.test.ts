import { describe, expect, it, vi } from 'vitest';
import type { Payload } from 'payload';
import type { Viewer } from '@/lib/auth/viewer';
import { opensFor } from '@/lib/access';
import { addressOf, allowanceFor, hashAddress, newDeviceKey } from '../limit';

/**
 * The free limit, and what it honestly is.
 *
 * It counts three keys and spends the allowance when any of them has spent
 * it. These check the arithmetic and the shape of the question that is put
 * to the database, which is the part a change could silently break.
 */

const settings = {
  freeWithoutAccount: 1,
  freeWithAccount: 0,
  windowDays: 30,
  lockedMessage: 'Za sledeće dokumente potrebna je pretplata.',
};

function payloadWith(used: number) {
  const count = vi.fn((_: { collection: string }) => Promise.resolve({ totalDocs: used }));
  return {
    payload: { findGlobal: () => Promise.resolve(settings), count } as unknown as Payload,
    count,
  };
}

const viewer = { id: 7 } as Viewer;

describe('how many documents are left', () => {
  it('gives a visitor who has made none their one free document', async () => {
    const { payload } = payloadWith(0);
    const answer = await allowanceFor(payload, { viewer: null, deviceKey: 'd', ipHash: 'i' });
    expect(answer).toMatchObject({ allowed: true, used: 0, allowance: 1 });
  });

  it('refuses the second one', async () => {
    const { payload } = payloadWith(1);
    const answer = await allowanceFor(payload, { viewer: null, deviceKey: 'd', ipHash: 'i' });
    expect(answer).toMatchObject({ allowed: false, used: 1, reason: 'spent' });
  });

  it('counts the device, the address and the account together', async () => {
    const { payload, count } = payloadWith(0);
    await allowanceFor(payload, { viewer, deviceKey: 'd', ipHash: 'i' });
    const where = count.mock.calls.at(-1)?.[0] as unknown as {
      where: { and: [unknown, { or: unknown[] }] };
    };
    expect(where.where.and[1].or).toHaveLength(3);
  });

  it('does not count whoever runs the site', async () => {
    const { payload } = payloadWith(5);
    const staff = { id: 1, roles: ['editor'] } as unknown as Viewer;
    const answer = await allowanceFor(payload, { viewer: staff, deviceKey: 'd', ipHash: 'i' });
    expect(answer).toMatchObject({ allowed: true, allowance: null });
  });

  it('lets a visitor through when nothing identifies them at all', async () => {
    // No cookie and no address: refusing everybody who blocks cookies is
    // worse than one free document per request.
    const { payload, count } = payloadWith(99);
    const answer = await allowanceFor(payload, { viewer: null, deviceKey: null, ipHash: null });
    expect(answer.allowed).toBe(true);
    expect(count).not.toHaveBeenCalledWith(expect.objectContaining({ collection: 'documentUses' }));
  });

  it('does not limit a subscriber at all', async () => {
    const { payload } = payloadWith(50);
    const subscriber = {
      id: 7,
      subscriptions: [{ status: 'active', opens: ['documents'] }],
    } as unknown as Viewer;
    const answer = await allowanceFor(payload, { viewer: subscriber, deviceKey: 'd', ipHash: 'i' });
    expect(answer).toMatchObject({ allowed: true, allowance: null });
  });
});

describe('what a subscription opens', () => {
  it('is what stands on the plan, and nothing else', () => {
    const base = {
      id: 7,
      subscriptions: [{ status: 'active' as const, opens: ['knowledge' as const] }],
    };
    expect(opensFor(base, 'knowledge')).toBe(true);
    expect(opensFor(base, 'documents')).toBe(false);
  });

  it('ends with its last day', () => {
    const over = {
      id: 7,
      subscriptions: [
        {
          status: 'active' as const,
          opens: ['documents' as const],
          validUntil: '2026-01-31T00:00:00.000Z',
        },
      ],
    };
    expect(opensFor(over, 'documents', new Date('2026-01-10T12:00:00Z'))).toBe(true);
    expect(opensFor(over, 'documents', new Date('2026-02-02T12:00:00Z'))).toBe(false);
  });
});

describe('who the visitor is counted as', () => {
  it('keeps the address as a hash and never as itself', () => {
    const hash = hashAddress('198.51.100.7');
    expect(hash).not.toContain('198');
    expect(hash).toMatch(/^[0-9a-f]{32}$/);
  });

  it('reads the first address of a forwarded chain', () => {
    expect(hashAddress('198.51.100.7, 10.0.0.1')).toBe(hashAddress('198.51.100.7'));
  });

  it('has nothing to hash when there is no address', () => {
    expect(hashAddress(null)).toBeNull();
    expect(hashAddress('  ')).toBeNull();
  });

  it('reads the address a proxy reports', () => {
    const headers = new Headers({ 'x-forwarded-for': '203.0.113.9' });
    expect(addressOf(headers)).toBe('203.0.113.9');
  });

  it('makes a device key that is not the same twice', () => {
    expect(newDeviceKey()).not.toBe(newDeviceKey());
  });
});
