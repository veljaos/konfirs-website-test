import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { getPayload } from 'payload';
import config from '@payload-config';
import { isAdmin } from '@/lib/access';
import { unusual } from '@/lib/prices/model';

export const dynamic = 'force-dynamic';

/** What the screen may write. Anything else in the request is left out. */
const FIELDS = [
  'kind',
  'amount',
  'period',
  'clientKind',
  'clientAmount',
  'clientPercent',
  'clientFree',
  'basis',
  'from',
  'upTo',
  'plan',
  'validFrom',
  'validUntil',
  'trial',
] as const;

interface Sent {
  key: string;
  id?: number;
  item?: { relationTo: string; value: number };
  values?: Record<string, unknown>;
  remove?: boolean;
  sure?: boolean;
}

/**
 * Saves the screen "Cene": as many rows as were changed, in one call.
 *
 * Each row answers for itself. One that looks like a slip comes back with a
 * question and the others are saved, because losing thirty amounts to one
 * typing mistake is how somebody stops trusting a screen.
 */
export async function POST(request: Request): Promise<NextResponse> {
  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: await headers() });
  if (!isAdmin(user as never)) {
    return NextResponse.json({ error: 'Cene menja samo administrator.' }, { status: 403 });
  }
  const body = (await request.json().catch(() => null)) as { rows?: Sent[] } | null;
  const rows = Array.isArray(body?.rows) ? body.rows.slice(0, 1000) : [];

  const answers = [];
  for (const row of rows) {
    const how = { user, overrideAccess: false, depth: 0 } as const;
    try {
      if (row.remove && row.id) {
        await payload.delete({ collection: 'prices', id: row.id, ...how });
        answers.push({ key: row.key, state: 'removed' });
        continue;
      }
      const values: Record<string, unknown> = {};
      for (const name of FIELDS) {
        if (row.values && name in row.values) values[name] = row.values[name];
      }
      const before = row.id
        ? await payload.findByID({ collection: 'prices', id: row.id, ...how })
        : {};
      const ask = unusual({ ...before, ...values } as never);
      if (ask && !row.sure) {
        answers.push({ key: row.key, state: 'ask', message: ask });
        continue;
      }
      const saved = row.id
        ? await payload.update({
            collection: 'prices',
            id: row.id,
            data: { ...values, sure: row.sure === true } as never,
            ...how,
          })
        : await payload.create({
            collection: 'prices',
            data: { item: row.item, ...values, sure: row.sure === true } as never,
            ...how,
          });
      answers.push({ key: row.key, state: 'saved', id: saved.id, title: saved.title });
    } catch (error) {
      answers.push({
        key: row.key,
        state: 'error',
        message: error instanceof Error ? error.message : 'Nije sačuvano.',
      });
    }
  }
  return NextResponse.json({ rows: answers });
}
