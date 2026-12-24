import type {
  CollectionAfterChangeHook,
  CollectionBeforeChangeHook,
  PayloadRequest,
} from 'payload';
import { rowPaths, type PathByLocale } from '@/lib/i18n/addresses';
import { LOCALES } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import { recordMoves } from '@/lib/seo/moves';
import { isSiteKey, type SiteKey } from '@/lib/site';

interface Live {
  site: SiteKey;
  paths: PathByLocale;
}

/**
 * The page as visitors have it, in every language. Not the draft: a slug is
 * often changed in a draft first, and by the time it is published the draft
 * no longer remembers the address the world has.
 */
export async function livePage(
  collection: string,
  id: number | string,
  req: PayloadRequest,
): Promise<Live | null> {
  const row = (await req.payload
    .findByID({
      collection: collection as never,
      id,
      locale: 'all' as never,
      depth: 0,
      draft: false,
      disableErrors: true,
      overrideAccess: true,
      // The transaction, never the request: a read that names a language
      // sets it on the request it is given.
      req: { transactionID: req.transactionID } as PayloadRequest,
    })
    .catch(() => null)) as Record<string, unknown> | null;
  if (!row || ('_status' in row && row._status !== 'published')) return null;
  return rowPaths(collection, row, isSiteKey);
}

/** What the page's addresses were when this save began. */
export const liveBefore = (
  context: Record<string, unknown>,
  collection: string,
  id: number,
): Live | null => (context[key(collection, id)] as Live | null | undefined) ?? null;

const key = (collection: string, id: unknown) => `addresses:${collection}:${String(id)}`;

export const rememberAddress: CollectionBeforeChangeHook = async ({
  collection,
  data,
  originalDoc,
  req,
  context,
}) => {
  const id = (originalDoc as { id?: number } | undefined)?.id;
  if (id !== undefined)
    context[key(collection.slug, id)] = await livePage(collection.slug, id, req);
  return data;
};

export const redirectOldAddress: CollectionAfterChangeHook = async ({
  collection,
  doc,
  req,
  context,
}) => {
  const id = (doc as { id: number }).id;
  const before = liveBefore(context, collection.slug, id);
  if (!before) return doc;
  const after = await livePage(collection.slug, id, req);
  if (!after || after.site !== before.site) return doc;
  const moves = LOCALES.flatMap((locale) => {
    const from = before.paths[locale];
    const to = after.paths[locale];
    return from && to && from !== to
      ? [{ from: localePath(from, locale), to: localePath(to, locale) }]
      : [];
  });
  if (moves.length) {
    await recordMoves(req.payload, after.site, moves, {
      transactionID: req.transactionID,
    } as PayloadRequest);
  }
  return doc;
};
