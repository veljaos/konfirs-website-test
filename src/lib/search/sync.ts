import type { Payload, PayloadRequest } from 'payload';
import { LOCALES, type Locale } from '@/lib/i18n/locales';
import { serves } from '@/lib/routes';
import { SOURCES, documentId, indexed, toDocuments, type SearchDocument } from './documents';
import { pagesReady, writeCollection, writePages } from './store';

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
 * sees the row as it was before the save, and an edit lands one save late.
 * The index row is written in the same transaction, so a save that is
 * rolled back leaves nothing behind.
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

    for (const document of toDocuments(raw, source, locale)) {
      if (source.route && !serves(document.site, source.route)) continue;
      out.push(document);
    }
  }

  return out;
}

/**
 * Every page key one row could occupy, in every language.
 *
 * A row is several documents now, one per section, and how many there are
 * changes when somebody adds a heading. So the index is written a page at a
 * time, all of its sections together, and nothing of an older, longer
 * version can stay behind.
 */
function pagesFor(collection: string, id: string | number): string[] {
  return LOCALES.map((locale: Locale) => documentId(collection, id, locale));
}

/** Write what belongs and delete what no longer does. */
export async function syncDocument(
  payload: Payload,
  collection: string,
  id: string | number,
  req?: PayloadRequest,
): Promise<void> {
  // Asked before anything is read: a data migration on a new database runs
  // before the later tables and columns exist, and one failed read inside
  // its transaction would fail the whole of it.
  if (!indexed(collection) || !(await pagesReady(payload, req))) return;
  const documents = await documentsFor(payload, collection, id, req);
  await writePages(payload, pagesFor(collection, id), documents, req);
}

/** Take a deleted row out, in every language. */
export async function removeDocument(
  payload: Payload,
  collection: string,
  id: string | number,
  req?: PayloadRequest,
): Promise<void> {
  if (!indexed(collection)) return;
  await writePages(payload, pagesFor(collection, id), [], req);
}

/** The deadlines of the calendar, which are one global and a row each here. */
export async function syncDeadlines(payload: Payload, req?: PayloadRequest): Promise<void> {
  if (!(await pagesReady(payload, req))) return;
  const { deadlineDocuments } = await import('./routes');
  await writeCollection(
    payload,
    'deadlines',
    await deadlineDocuments(payload, req ? { req } : {}),
    req,
  );
}
