import type { Payload } from 'payload';
import { buildDocuments } from './documents';
import { indexStatus, meiliConfigured, replaceAll, SEEDED_SYNONYMS, synonymsFrom } from './meili';

/**
 * An empty index, filled on the way up.
 *
 * Meilisearch keeps its own data, and that data can be gone: a fresh
 * container, a volume somebody cleared, a first deploy. The index then
 * answers every question with nothing, which to a reader looks exactly like
 * a site with no content, and nothing in the application would notice.
 *
 * So the count is read once at startup. Only when it is zero is the index
 * built, which means this costs one round trip on an ordinary restart. It
 * never throws and never blocks: the site has to come up whatever
 * Meilisearch is doing, and the search falls back to the database until it
 * does not have to.
 *
 * The vectors are not built here. They cost real CPU and minutes, and a
 * server that spends its first four minutes embedding is a server that is
 * not serving; `pnpm reindex` does that, deliberately, by hand.
 */
export async function warmSearchIndex(payload: Payload): Promise<void> {
  if (!meiliConfigured()) return;
  if (process.env.NODE_ENV === 'test') return;
  if (process.env.NEXT_PHASE === 'phase-production-build') return;

  try {
    const status = await indexStatus();
    if (status === null) return;
    if (status.documents > 0) return;

    payload.logger.info('Search: the index is empty, filling it.');
    const documents = await buildDocuments(payload);
    const rows = (
      await payload
        .find({
          collection: 'searchSynonyms',
          limit: 500,
          depth: 0,
          overrideAccess: true,
          pagination: false,
        })
        .catch(() => null)
    )?.docs as { term?: unknown; synonyms?: unknown; both?: unknown }[] | undefined;

    const written = await replaceAll(
      documents,
      rows?.length ? synonymsFrom(rows) : SEEDED_SYNONYMS,
    );
    payload.logger.info(`Search: ${String(written ?? 0)} sections indexed.`);
  } catch (error) {
    payload.logger.error({ err: error, msg: 'Search: the index could not be filled at startup' });
  }
}
