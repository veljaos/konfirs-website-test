import type { Payload, PayloadRequest } from 'payload';
import { relationId, relationIds } from '@/lib/payload/ids';

/**
 * What an order is for, in the words it had on the day it was placed.
 *
 * The order carries them (`line`). An order from before that existed is read
 * from the catalogue instead, which is what every document used to do.
 */
type Row = Record<string, unknown>;

export interface Bought {
  kind: 'subscription' | 'course' | 'bundle';
  title: string;
  /** The one training, where there is one. Its hours and date go on the invoice. */
  course: Row | null;
  period: 'once' | 'month' | 'year';
  /** How many people a subscription is for. */
  places: number;
  /**
   * What the invoice counts. A price for a whole group is one line of one,
   * because a hundred and twenty thousand does not divide by seven.
   */
  quantity: number;
}

async function row(
  payload: Payload,
  collection: 'courses' | 'plans' | 'bundles',
  value: unknown,
  req?: PayloadRequest,
): Promise<Row | null> {
  const id = relationId(value);
  if (!id) return null;
  return (await payload
    .findByID({ collection, id, locale: 'sr', depth: 0, overrideAccess: true, req })
    .catch(() => null)) as unknown as Row | null;
}

export async function boughtOf(
  payload: Payload,
  order: Row,
  req?: PayloadRequest,
): Promise<Bought> {
  const line = (order.line ?? {}) as Row;
  const kind =
    order.kind === 'course' || order.kind === 'bundle' ? order.kind : ('subscription' as const);
  const [course, plan, bundle] = await Promise.all([
    row(payload, 'courses', order.course, req),
    row(payload, 'plans', order.plan, req),
    row(payload, 'bundles', order.bundle, req),
  ]);
  const seats = Math.max(1, Number(order.seats ?? 1));
  const named = typeof line.title === 'string' && line.title ? line.title : null;
  return {
    kind,
    title: named ?? String(course?.title ?? plan?.name ?? bundle?.name ?? 'Usluga'),
    course,
    period:
      line.period === 'month' || line.period === 'year' || line.period === 'once'
        ? line.period
        : kind === 'subscription'
          ? 'year'
          : 'once',
    places: Math.max(1, Number(line.places ?? 1)),
    quantity:
      kind === 'subscription' || (named !== null && typeof line.unitNet !== 'number') ? 1 : seats,
  };
}

/** The trainings an order gives places in, by id. */
export function coursesOfOrder(order: Row): number[] {
  if (order.kind === 'bundle') return relationIds(order.courses);
  const id = order.kind === 'course' ? relationId(order.course) : null;
  return id === null ? [] : [id];
}
