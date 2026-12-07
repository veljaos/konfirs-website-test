import type { Payload, PayloadRequest } from 'payload';
import { LOCALES, type Locale } from '@/lib/i18n/locales';
import { serves } from '@/lib/routes';
import { SOURCES, documentId, indexed, toDocument, type SearchDocument } from './documents';
import { dropDocuments, meiliConfigured, putDocuments } from './meili';

/**
 * Keeping the index level with the database, one saved row at a time.
 *
 * The reindex script exists for a cold start; after that, an editor who
 * publishes a correction expects to find it. So every indexed collection
 * calls through here on save and on delete.
 *
 * Two rules decide what happens, and both of them are about removal rather
 * than addition. A row that was indexed and is now a draft, or now carries
 * a placeholder note, or whose host stopped serving its route, has to leave
 * the index — otherwise search becomes the one place where withdrawn copy
 * still lives. So this always writes what qualifies and deletes what does
 * not, instead of only writing.
 *
 * The `req` argument matters more than it looks. A collection hook runs
 * inside the save's transaction, so a read that does not carry the request
 * sees the row as it was before the save: without it, a new document never
 * reaches the index and an edit lands one save late. The cost of carrying it
 * is that the index is written just before the commit, so a save that rolls
 * back afterwards leaves one stale row behind until the next reindex. That
 * is the cheaper of the two mistakes.
 */

/** The documents one row should have in the index right now. */
export async function documentsFor(
  payload: Payload,
  collection: string,
  id: string | number,
  req?: PayloadRequest,
): Promise<SearchDocument[]> {
  const source = SOURCES.find((candidate) => candidate.collection === collection);
  if (!source) return [];

  const out: SearchDocument[] = [];

  for (const locale of LOCALES) {
    const row = await payload
      .findByID({
        collection: collection as never,
        id,
        locale,
        depth: 0,
        overrideAccess: true,
        ...(req ? { req } : {}),
      })
      .catch(() => null);
    if (!row) continue;

    const raw = row as Record<string, unknown>;
    if (source.drafts && raw._status !== 'published') continue;

    const document = toDocument(raw, source, locale);
    if (!document) continue;
    if (source.route && !serves(document.site, source.route)) continue;

    out.push(document);
  }

  return out;
}

/** Every id one row could occupy, so the ones it should not can be deleted. */
function idsFor(collection: string, id: string | number): string[] {
  return LOCALES.map((locale: Locale) => documentId(collection, id, locale));
}

/** Write what belongs and delete what no longer does. */
export async function syncDocument(
  payload: Payload,
  collection: string,
  id: string | number,
  req?: PayloadRequest,
): Promise<void> {
  if (!meiliConfigured() || !indexed(collection)) return;

  const documents = await documentsFor(payload, collection, id, req);
  const kept = new Set(documents.map((document) => document.id));
  const gone = idsFor(collection, id).filter((candidate) => !kept.has(candidate));

  await putDocuments(documents);
  await dropDocuments(gone);
}

/** Take a deleted row out, in every language. */
export async function removeDocument(collection: string, id: string | number): Promise<void> {
  if (!meiliConfigured() || !indexed(collection)) return;
  await dropDocuments(idsFor(collection, id));
}
