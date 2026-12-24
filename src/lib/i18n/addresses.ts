import { cache } from 'react';
import type { Payload } from 'payload';
import { DEFAULT_LOCALE, LOCALES, type Locale } from './locales';
import { serbianOnly } from './serbian-only';
import { serves, type CodeRoute } from '@/lib/routes';
import type { SiteKey } from '@/lib/site';

/**
 * Every published page of a host, with its address in each language it is
 * really written in.
 *
 * The language menu, the links, the sitemap, hreflang and the search all
 * read this, so a page is offered in English everywhere or nowhere. A
 * language counts when the page has both an address and a name in it, and
 * when `serbian-only.ts` does not keep it in Serbian. Asked with
 * `locale: 'all'`: with a single locale Payload falls back to Serbian and
 * answers in English with Serbian words.
 */
export type PathByLocale = Partial<Record<Locale, string>>;

/**
 * Collections whose rows are a page, and the address they live at. `site`
 * is for the collections with no `site` field of their own.
 *
 * `services` is not here, and that is the point: it has no route. A service
 * is rendered as an editor's page of the same slug, and listing it sent
 * crawlers and search results to `/usluge/knjigovodstvo`, which answers 404.
 * A collection belongs in this list only when code answers under its prefix,
 * which the sitemap's test checks.
 */
export const COLLECTION_PATHS: {
  collection: string;
  prefix: string;
  route?: CodeRoute;
  site?: SiteKey;
}[] = [
  { collection: 'posts', prefix: '/blog', route: 'blog' },
  { collection: 'documents', prefix: '/dokumenti', route: 'dokumenti' },
  { collection: 'knowledgeBase', prefix: '/baza-znanja', route: 'baza-znanja' },
  { collection: 'glossary', prefix: '/recnik', route: 'recnik' },
  { collection: 'caseStudies', prefix: '/studije', route: 'studije' },
  { collection: 'courses', prefix: '/kursevi', route: 'kursevi' },
  { collection: 'industries', prefix: '/knjigovodstvo-za', route: 'knjigovodstvo-za', site: 'www' },
  { collection: 'calculators', prefix: '/kalkulatori', route: 'kalkulatori' },
  { collection: 'code-lists', prefix: '/sifarnici', route: 'sifarnici' },
  { collection: 'programs', prefix: '/programi', route: 'programi', site: 'www' },
  { collection: 'series', prefix: '/blog/serija', route: 'blog' },
];

export interface Address {
  collection: string;
  id: string | number;
  paths: PathByLocale;
  updatedAt?: string;
  noindex: boolean;
}

/** Whether a collection has drafts to leave out, read from its own config. */
function keepsDrafts(payload: Payload, collection: string): boolean {
  const all = payload.collections as Record<string, { config: { versions?: unknown } } | undefined>;
  const versions = all?.[collection]?.config.versions as { drafts?: unknown } | false | undefined;
  return typeof versions === 'object' && versions !== null && Boolean(versions.drafts);
}

type Row = Record<string, unknown>;

/** One localized field's words in one language; a field in one language has them in all. */
function wordsIn(value: unknown, locale: Locale): string {
  const one = value && typeof value === 'object' ? (value as Row)[locale] : value;
  return typeof one === 'string' ? one.trim() : '';
}

/** The languages a row is written in, and its address in each. */
export function pathsOfRow(
  row: Row,
  site: SiteKey,
  toPath: (slug: string) => string,
): PathByLocale {
  const names = [row.title, row.name, row.term].filter((value) => value != null);
  // A program is called the same in every language, so what says whether it
  // is translated is the sentence under its name.
  const named = names.find((value) => typeof value === 'object') ?? row.summary ?? names[0];
  const out: PathByLocale = {};
  for (const locale of LOCALES) {
    const slug = wordsIn(row.slug, locale);
    if (!slug || !wordsIn(named, locale)) continue;
    const path = toPath(slug);
    const serbian = toPath(wordsIn(row.slug, DEFAULT_LOCALE) || slug);
    if (locale !== DEFAULT_LOCALE && serbianOnly(site, serbian)) continue;
    out[locale] = path;
  }
  return out;
}

const pagePath = (slug: string): string =>
  slug === 'pocetna' || slug === 'home' ? '/' : `/${slug}`;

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
          updatedAt: true,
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
          updatedAt: row.updatedAt as string | undefined,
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
