import { cache } from 'react';
import type { Payload } from 'payload';
import {
  COLLECTION_PATHS,
  namesOfRow,
  pagePath,
  pathsOfRow,
  type PathByLocale,
  type Row,
} from './addresses-of';
import { offeredOnly } from '@/lib/academy/samples';
import { changedAt } from '@/lib/seo/changed';
import { serves } from '@/lib/routes';
import type { SiteKey } from '@/lib/site';

export { COLLECTION_PATHS, pathsOfRow, rowPaths, type PathByLocale } from './addresses-of';

export interface Address {
  collection: string;
  id: string | number;
  paths: PathByLocale;
  /** Its title, in each language. */
  names: PathByLocale;
  /** When the text last changed, which is not when the row was last saved. */
  changedAt: string | null;
  noindex: boolean;
}

/** Whether a collection has drafts to leave out, read from its own config. */
function keepsDrafts(payload: Payload, collection: string): boolean {
  const all = payload.collections as Record<string, { config: { versions?: unknown } } | undefined>;
  const versions = all?.[collection]?.config.versions as { drafts?: unknown } | false | undefined;
  return typeof versions === 'object' && versions !== null && Boolean(versions.drafts);
}

export async function readAddresses(payload: Payload, site: SiteKey): Promise<Address[]> {
  const read = async (
    collection: string,
    own: SiteKey | null,
    toPath: (slug: string) => string,
  ): Promise<Address[]> => {
    const conditions = [
      ...(own ? [] : [{ site: { equals: site } }]),
      // Asked of a collection without drafts, `_status` is refused and the
      // whole collection falls out of the answer.
      ...(collection === 'pages' || keepsDrafts(payload, collection)
        ? [{ _status: { equals: 'published' } }]
        : []),
      // Dated ahead, a post waits for its day everywhere: in the lists, the
      // feed and here.
      ...(collection === 'posts'
        ? [{ publishedAt: { less_than_equal: new Date().toISOString() } }]
        : []),
      // A sample training has no page a visitor may open.
      ...(collection === 'courses' ? offeredOnly() : []),
    ];
    const found = await payload
      .find({
        collection: collection as never,
        where: { and: conditions } as never,
        locale: 'all',
        select: {
          slug: true,
          title: true,
          name: true,
          term: true,
          summary: true,
          seo: true,
          textChangedAt: true,
          publishedAt: true,
          createdAt: true,
        } as never,
        sort: 'id',
        depth: 0,
        pagination: false,
        overrideAccess: true,
      })
      .catch((error: unknown) => {
        // Silence here is a collection quietly missing from the menus and
        // the sitemap, the sort of thing nobody notices for a year.
        payload.logger?.error({ err: error, msg: `Adrese bez kolekcije ${collection}` });
        return null;
      });
    return ((found?.docs ?? []) as unknown as Row[]).flatMap((row) => {
      const paths = pathsOfRow(row, site, toPath);
      if (Object.keys(paths).length === 0) return [];
      return [
        {
          collection,
          id: row.id as string | number,
          paths,
          names: namesOfRow(row),
          changedAt: changedAt(row),
          noindex: (row.seo as { noindex?: boolean } | null | undefined)?.noindex === true,
        },
      ];
    });
  };

  const lists = await Promise.all([
    read('pages', null, pagePath),
    ...COLLECTION_PATHS.filter(
      ({ route, site: own }) => (!route || serves(site, route)) && (!own || own === site),
    ).map(({ collection, prefix, site: own }) =>
      read(collection, own ?? null, (slug) => `${prefix}/${slug}`),
    ),
  ]);
  return lists.flat();
}

/** The same, once per request however many links a page has. */
export const addressesOn = cache(async (site: SiteKey): Promise<Address[]> => {
  // Loaded when asked for: the sitemap and the scripts read this file too,
  // with a client of their own.
  const { payloadClient } = await import('@/lib/payload/client');
  return readAddresses(await payloadClient(), site);
});
