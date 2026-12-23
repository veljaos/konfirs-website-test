import type { Payload } from 'payload';
import { rebuild } from './store';

/**
 * The index, brought level with the content on the way up.
 *
 * Every save keeps it level by itself. What a save does not see is content
 * changed past the admin: a migration that turns a page back into a draft
 * with a line of SQL, a database that was restored. A server starts after
 * all of those, so this reads the content once at every start and writes
 * what differs, which on an ordinary restart is nothing.
 *
 * It never throws and never blocks: the site has to come up either way, and
 * until the table is filled the search asks the database directly.
 *
 * The vectors are not worked out here. They cost real CPU and minutes;
 * `pnpm reindex` does that, and the deploy runs it.
 */
export async function warmSearchIndex(payload: Payload): Promise<void> {
  if (process.env.NODE_ENV === 'test') return;
  if (process.env.NEXT_PHASE === 'phase-production-build') return;
  // A script is not a server: the seed and the migrations start Payload too.
  if (!process.env.NEXT_RUNTIME) return;

  try {
    const written = await rebuild(payload);
    if (written !== null) payload.logger.info(`Search: ${String(written)} sections in the index.`);
  } catch (error) {
    payload.logger.error({ err: error, msg: 'Search: the index could not be filled at startup' });
  }
}
