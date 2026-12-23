import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
} from 'payload';
import { removeDocument, syncDeadlines, syncDocument } from '@/lib/search/sync';

/**
 * The index follows the editor, and the seed, and every migration that
 * writes through Payload.
 *
 * Bulk writes used to be skipped here and left to the reindex after them,
 * because a write to the index was a call to another service. It is a row
 * in this database now, so nothing is skipped: a page the seed turns back
 * into a draft leaves the search with that very write.
 *
 * Both hooks swallow their own failures on purpose. A search that is a
 * little behind is a far smaller problem than an editor who cannot save.
 */
export const indexOnChange: CollectionAfterChangeHook = async ({ collection, doc, req }) => {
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
  try {
    await removeDocument(req.payload, collection.slug, id, req);
  } catch (error) {
    req.payload.logger.error({ err: error, msg: `Search index not cleaned: ${collection.slug}` });
  }
};

/** Every deadline is a row of its own in the search, and they are one global. */
export const indexDeadlines: GlobalAfterChangeHook = async ({ doc, req }) => {
  try {
    await syncDeadlines(req.payload, req);
  } catch (error) {
    req.payload.logger.error({ err: error, msg: 'Search index not updated: deadlines' });
  }
  return doc;
};
