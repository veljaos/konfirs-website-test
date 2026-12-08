import type { Payload } from 'payload';
import { LOCALES, type Locale } from '@/lib/i18n/locales';
import { absoluteUrl } from '@/lib/i18n/paths';
import { serves, type CodeRoute } from '@/lib/routes';
import type { SiteKey } from '@/lib/site';

/**
 * What one host offers a search engine.
 *
 * The sitemap is built from the same two sources the site is: the code
 * routes a host serves, and the published documents that belong to it. It is
 * not a second list to keep in step — a route taken out of `routes.ts` or a
 * document unpublished disappears from here on the next request.
 *
 * Three things never appear: anything under `/nalog`, because it is a page
 * about one reader; anything still marked `[PLACEHOLDER]`, because inviting
 * a search engine to copy seeded text is worse than not being indexed; and
 * anything an editor marked noindex.
 *
 * A document is offered as English only when somebody has written English
 * into it. Payload falls back to Serbian for a field nobody translated, so
 * every page answers at `/en/...`; telling a search engine that the Serbian
 * text is the English version of itself is not true, and `hreflang` is a
 * claim rather than a link. The code routes are different: their own words
 * come from the message catalogues, which are complete in both.
 */
export interface SitemapEntry {
  path: string;
  lastModified?: string | null;
  /** Which locales this page really exists in. */
  locales: Locale[];
}

/** The code routes whose own address is a page worth indexing. */
const INDEXABLE_ROUTES: CodeRoute[] = [
  'blog',
  'recnik',
  'knjigovodstvo-za',
  'bilten',
  'kalendar-rokova',
  'srednji-kurs',
  'sifarnici',
  'upitnik',
  'pausal-ili-doo',
  'kako-citati-bilans',
  'kursevi',
];

/**
 * Collections whose rows are a page, and the address they live at. `site`
 * is for the one collection with no `site` field of its own: it belongs to
 * the main host and to no other.
 *
 * `services` and `series` are not here, and that is the point: neither has a
 * route. A service is rendered as an editor's page of the same slug, and a
 * series groups posts. Listing them sent crawlers and search results to
 * `/usluge/knjigovodstvo` and `/serijal/...`, which answer 404. A collection
 * belongs in this list only when code answers under its prefix, which the
 * test next to this file now checks.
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
];

interface Row {
  slug?: string;
  updatedAt?: string;
  placeholderNote?: string | null;
  seo?: { noindex?: boolean | null } | null;
}

export async function sitemapEntries(payload: Payload, site: SiteKey): Promise<SitemapEntry[]> {
  const entries: SitemapEntry[] = [{ path: '/', locales: [...LOCALES] }];

  for (const route of INDEXABLE_ROUTES) {
    if (serves(site, route)) entries.push({ path: `/${route}`, locales: [...LOCALES] });
  }

  const pages = await payload.find({
    collection: 'pages',
    where: { and: [{ site: { equals: site } }, { _status: { equals: 'published' } }] },
    sort: 'slug',
    limit: 500,
    depth: 0,
    overrideAccess: true,
  });

  const pagesInEnglish = await translated(payload, 'pages', site);

  for (const page of pages.docs as unknown as Row[]) {
    if (!page.slug || skip(page)) continue;
    entries.push({
      path: page.slug === 'home' ? '/' : `/${page.slug}`,
      lastModified: page.updatedAt,
      locales: localesFor(page.slug, pagesInEnglish),
    });
  }

  for (const { collection, prefix, route, site: fixed } of COLLECTION_PATHS) {
    if (route && !serves(site, route)) continue;
    if (fixed && fixed !== site) continue;

    const found = await payload
      .find({
        collection: collection as never,
        ...(fixed ? {} : { where: { site: { equals: site } } }),
        sort: 'slug',
        limit: 1000,
        depth: 0,
        overrideAccess: true,
      })
      .catch((error: unknown) => {
        // Silence here means a collection quietly missing from the sitemap,
        // which is the sort of thing nobody notices for a year.
        payload.logger.error({ err: error, msg: `Sitemap skipped ${collection}` });
        return null;
      });
    if (!found) continue;

    const inEnglish = await translated(payload, collection, fixed ? null : site);

    for (const row of found.docs as unknown as Row[]) {
      if (!row.slug || skip(row)) continue;
      entries.push({
        path: `${prefix}/${row.slug}`,
        lastModified: row.updatedAt,
        locales: localesFor(row.slug, inEnglish),
      });
    }
  }

  // One address, once, however many lists put it there.
  const seen = new Set<string>();
  return entries.filter((entry) => {
    if (seen.has(entry.path)) return false;
    seen.add(entry.path);
    return !entry.path.startsWith('/nalog');
  });
}

/**
 * The slugs of one collection that really have English in them, asked for
 * with the fallback switched off so an untranslated row comes back empty.
 */
async function translated(
  payload: Payload,
  collection: string,
  site: SiteKey | null,
): Promise<Set<string>> {
  const found = await payload
    .find({
      collection: collection as never,
      ...(site ? { where: { site: { equals: site } } } : {}),
      locale: 'en',
      fallbackLocale: false as never,
      limit: 1000,
      depth: 0,
      overrideAccess: true,
    })
    .catch(() => null);

  const slugs = new Set<string>();
  for (const row of (found?.docs ?? []) as unknown as (Row & { title?: string })[]) {
    if (row.slug && typeof row.title === 'string' && row.title.trim() !== '') slugs.add(row.slug);
  }
  return slugs;
}

function localesFor(slug: string, inEnglish: Set<string>): Locale[] {
  return inEnglish.has(slug) ? [...LOCALES] : ['sr'];
}

function skip(row: Row): boolean {
  if (row.placeholderNote && row.placeholderNote.trim() !== '') return true;
  return row.seo?.noindex === true;
}

/** The XML itself, with an alternate for every locale a page exists in. */
export function sitemapXml(entries: SitemapEntry[], site: SiteKey): string {
  const urls = entries
    .map((entry) => {
      const alternates = entry.locales
        .map(
          (locale) =>
            `    <xhtml:link rel="alternate" hreflang="${locale}" href="${escapeXml(absoluteUrl(entry.path, site, locale))}"/>`,
        )
        .join('\n');

      return [
        '  <url>',
        `    <loc>${escapeXml(absoluteUrl(entry.path, site))}</loc>`,
        entry.lastModified ? `    <lastmod>${isoDay(entry.lastModified)}</lastmod>` : null,
        alternates,
        '  </url>',
      ]
        .filter(Boolean)
        .join('\n');
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>
`;
}

function isoDay(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? new Date().toISOString().slice(0, 10)
    : date.toISOString().slice(0, 10);
}

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}
