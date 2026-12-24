import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, PayloadRequest } from 'payload';
import { rowPaths, type PathByLocale } from '@/lib/i18n/addresses';
import { localePath } from '@/lib/i18n/paths';
import { LOCALES } from '@/lib/i18n/locales';
import { indexNowKey } from '@/lib/seo/index-now';
import { isSiteKey, type SiteKey } from '@/lib/site';
import { shouldRun } from '../jobs/should-run';
import { liveBefore, livePage } from './moved';

/** A row that was or is a page, put in the queue once per address. */
async function queue(
  req: PayloadRequest,
  rows: ({ site: SiteKey; paths: PathByLocale } | null | undefined)[],
): Promise<void> {
  if (!shouldRun() || !(await indexNowKey(req.payload))) return;
  const site = rows.find(Boolean)?.site;
  const paths = new Set(
    rows.flatMap((row) =>
      row
        ? LOCALES.flatMap((locale) =>
            row.paths[locale] ? [localePath(row.paths[locale], locale)] : [],
          )
        : [],
    ),
  );
  if (!site || !paths.size) return;
  await req.payload.jobs.queue({
    task: 'index-now',
    input: { site, paths: [...paths] },
    queue: 'index-now',
    req,
  });
}

const quietly = async (req: PayloadRequest, work: Promise<void>): Promise<void> => {
  // Nobody should fail to save because a search engine was not told.
  await work.catch((error: unknown) => {
    req.payload.logger.error({ err: error, msg: 'IndexNow: adresa nije stavljena u red' });
  });
};

export const tellIndexNow: CollectionAfterChangeHook = async ({
  collection,
  doc,
  req,
  context,
}) => {
  if (context.skipRevalidate) return doc;
  const before = liveBefore(context, collection.slug, doc.id as number);
  await quietly(
    req,
    livePage(collection.slug, doc.id as number, req).then((now) => queue(req, [before, now])),
  );
  return doc;
};

export const tellIndexNowGone: CollectionAfterDeleteHook = async ({ collection, doc, req }) => {
  const row = doc as Record<string, unknown>;
  if ('_status' in row && row._status !== 'published') return;
  await quietly(req, queue(req, [rowPaths(collection.slug, row, isSiteKey)]));
};
