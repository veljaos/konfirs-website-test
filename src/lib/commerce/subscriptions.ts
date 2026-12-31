import type { Opens } from '@/lib/access';
import type { Viewer } from '@/lib/auth/viewer';
import { payloadClient } from '@/lib/payload/client';

type Row = Record<string, unknown>;

const idOf = (value: unknown): number | null => {
  const one = value && typeof value === 'object' ? (value as { id?: unknown }).id : value;
  return typeof one === 'number' ? one : null;
};

/** What the mark "Klijent Konfirsa" opens, without an order and for one person. */
export const CLIENT_OPENS: readonly Opens[] = ['knowledge', 'documents'];

/**
 * Everything one person has access through: what they pay for, what somebody
 * else pays for and gave them a place in, and being a client.
 */
export async function subscriptionsOf(
  userId: number,
  mark: { client: boolean; clientUntil: string | null },
): Promise<Viewer['subscriptions']> {
  const payload = await payloadClient();
  const [own, seats] = await Promise.all([
    payload.find({
      collection: 'subscriptions',
      where: { user: { equals: userId } },
      depth: 1,
      limit: 50,
      overrideAccess: true,
    }),
    payload.find({
      collection: 'planSeats',
      where: { and: [{ user: { equals: userId } }, { status: { equals: 'accepted' } }] },
      depth: 2,
      limit: 50,
      overrideAccess: true,
    }),
  ]);
  const rows = [
    ...(own.docs as unknown as Row[]),
    ...(seats.docs as unknown as Row[]).flatMap((seat) =>
      seat.subscription && typeof seat.subscription === 'object' ? [seat.subscription as Row] : [],
    ),
  ];

  const out: Viewer['subscriptions'] = rows.map((row) => {
    const plan = (row.plan && typeof row.plan === 'object' ? row.plan : {}) as Row;
    return {
      status: row.status as Viewer['subscriptions'][number]['status'],
      validFrom: (row.validFrom as string | null) ?? null,
      validUntil: (row.validUntil as string | null) ?? null,
      opens: Array.isArray(plan.opens) ? (plan.opens as Opens[]) : [],
      trainings: Array.isArray(plan.trainings)
        ? plan.trainings.map(idOf).filter((one): one is number => one !== null)
        : [],
    };
  });
  if (mark.client || mark.clientUntil) {
    out.push({
      status: 'active',
      validUntil: mark.client ? null : mark.clientUntil,
      opens: CLIENT_OPENS,
      trainings: [],
    });
  }
  return out;
}
