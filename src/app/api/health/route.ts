import { payloadClient } from '@/lib/payload/client';
import { indexStatus } from '@/lib/search/store';

export const dynamic = 'force-dynamic';

/**
 * Is this container fit to serve?
 *
 * The compose healthcheck reads this, so it has to answer the question the
 * orchestrator is really asking: not "is Node running" — the request
 * arriving proves that — but "can this process reach the one thing it
 * cannot work without". That is the database. A failing answer takes the
 * container out of rotation, so nothing else may fail it: an empty search
 * index is reported and is not an outage, because the site falls back to
 * reading the content directly.
 *
 * It says nothing a stranger could use: no versions, no hostnames, no
 * connection strings, no counts.
 */
export async function GET(): Promise<Response> {
  const database = await checkDatabase();
  const search = await checkSearch();

  const body = { status: database ? 'ok' : 'failing', database, search };

  return Response.json(body, {
    status: database ? 200 : 503,
    headers: { 'cache-control': 'no-store' },
  });
}

async function checkDatabase(): Promise<boolean> {
  try {
    const payload = await payloadClient();
    await payload.count({ collection: 'users', overrideAccess: true });
    return true;
  } catch {
    return false;
  }
}

/** `empty` is a database nobody has filled yet; the search reads it directly. */
async function checkSearch(): Promise<'ok' | 'empty' | 'failing'> {
  const status = await payloadClient()
    .then(indexStatus)
    .catch(() => null);
  if (!status) return 'failing';
  return status.pages > 0 ? 'ok' : 'empty';
}
