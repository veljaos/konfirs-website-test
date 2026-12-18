import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, Payload } from 'payload';
import { removeDocument, syncDocument } from '@/lib/search/sync';
import { ensureIndex, meiliConfigured, SEEDED_SYNONYMS, synonymsFrom } from '@/lib/search/meili';

/**
 * The index follows the editor.
 *
 * Both hooks swallow their own failures on purpose. Meilisearch is a
 * separate process, and a search index that is a few minutes stale is a far
 * smaller problem than an editor who cannot save because a container is
 * down. The failure is logged where the rest of the server's failures are
 * logged, and `pnpm reindex` puts the index right.
 */
export const indexOnChange: CollectionAfterChangeHook = async ({ collection, doc, req }) => {
  // A bulk write (the seed, an import) sets this flag and reindexes once at
  // the end; doing it per row would mean a few thousand index writes for
  // one command.
  if (req.context?.skipRevalidate) return doc;

  const id = (doc as { id?: string | number }).id;
  if (id === undefined) return doc;

  try {
    await syncDocument(req.payload, collection.slug, id, req);
  } catch (error) {
    req.payload.logger.error({ err: error, msg: `Search index not updated: ${collection.slug}` });
  }

  return doc;
};

export const dropFromIndex: CollectionAfterDeleteHook = async ({ collection, id, req }) => {
  if (req.context?.skipRevalidate) return;

  try {
    await removeDocument(collection.slug, id);
  } catch (error) {
    req.payload.logger.error({ err: error, msg: `Search index not cleaned: ${collection.slug}` });
  }
};

/**
 * A synonym saved in the admin reaches the index at once.
 *
 * The whole list is written each time rather than the one row, because
 * Meilisearch holds synonyms as one setting and not as rows. It is a few
 * hundred short strings, so rewriting it is cheaper than keeping a diff.
 */
export const synonymsOnChange: CollectionAfterChangeHook = async ({ req }) => {
  await writeSynonyms(req.payload);
};

export const synonymsOnDelete: CollectionAfterDeleteHook = async ({ req }) => {
  await writeSynonyms(req.payload);
};

async function writeSynonyms(payload: Payload): Promise<void> {
  if (!meiliConfigured()) return;
  try {
    const found = await payload.find({
      collection: 'searchSynonyms' as never,
      limit: 500,
      depth: 0,
      overrideAccess: true,
      pagination: false,
    });
    const rows = found.docs as { term?: unknown; synonyms?: unknown; both?: unknown }[];
    await ensureIndex(rows.length ? synonymsFrom(rows) : SEEDED_SYNONYMS);
  } catch (error) {
    payload.logger.error({ err: error, msg: 'Search synonyms not written' });
  }
}
