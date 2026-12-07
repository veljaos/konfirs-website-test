import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload';
import { removeDocument, syncDocument } from '@/lib/search/sync';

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
