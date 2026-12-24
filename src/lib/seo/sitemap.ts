import type { Payload } from 'payload';
import { LOCALES, type Locale } from '@/lib/i18n/locales';
import { absoluteUrl } from '@/lib/i18n/paths';
import { demoPageRedirects } from '@/lib/liro';
import { retiredTo } from '@/lib/retired-paths';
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
 * Published means published. Two things never appear: anything under
 * `/nalog`, because it is a page about one reader, and anything an editor
 * marked noindex. A note that nobody has read the text yet decides nothing
 * here: the seed puts it on every document, and while it did decide, the
 * sitemap held a tenth of the site and said so to nobody. An unread
 * sentence is kept from a reader where it is drawn, not by hiding the page.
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
  /**
   * The address in each locale, where a locale spells it differently. A
   * translated document carries its own slug: `/za-strance` is
   * `/en/for-foreigners`, not `/en/za-strance`. Without this the alternate
   * pointed at an address that answers 404, which is worse than no
   * alternate at all.
   */
  pathByLocale?: Partial<Record<Locale, string>>;
}

/** The code routes whose own address is a page worth indexing. */
export const INDEXABLE_ROUTES: CodeRoute[] = [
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
 * `services` is not here, and that is the point: it has no route. A service
 * is rendered as an editor's page of the same slug, and listing it sent
 * crawlers and search results to `/usluge/knjigovodstvo`, which answers 404.
 * A collection belongs in this list only when code answers under its prefix,
 * which the test next to this file now checks.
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

interface Row {
  id?: string | number;
  slug?: string;
  updatedAt?: string;
  seo?: { noindex?: boolean | null } | null;
}

/** Whether a collection has drafts to leave out, read from its own config. */
function keepsDrafts(payload: Payload, collection: string): boolean {
  const all = payload.collections as Record<string, { config: { versions?: unknown } } | undefined>;
  const versions = all[collection]?.config.versions as { drafts?: unknown } | false | undefined;
  return typeof versions === 'object' && versions !== null && Boolean(versions.drafts);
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

  const pageSlugs = await slugsByLocale(payload, 'pages', site);

  for (const page of pages.docs as unknown as Row[]) {
    if (!page.slug || skip(page)) continue;
    // The home page is already in the list, as `/`. Its document answers at
    // `/pocetna` too, and listing both invites a search engine to pick
    // between two addresses for one page.
    if (page.slug === 'pocetna') continue;
    // An address that redirects is not a page to index. `/demo` hands the
    // visitor to the enquiry while there is no demo, and comes back into the
    // sitemap on the day the demo opens.
    if (demoPageRedirects(site, page.slug)) continue;
    const byLocale = pageSlugs.get(String(page.id ?? '')) ?? { sr: page.slug };
    entries.push({
      path: `/${page.slug}`,
      lastModified: page.updatedAt,
      locales: Object.keys(byLocale) as Locale[],
      pathByLocale: pathsFrom(byLocale, (slug) => `/${slug}`),
    });
  }

  for (const { collection, prefix, route, site: fixed } of COLLECTION_PATHS) {
    if (route && !serves(site, route)) continue;
    if (fixed && fixed !== site) continue;

    const found = await payload
      .find({
        collection: collection as never,
        /*
         * Published only, as the pages above already are.
         *
         * Round 9's new test found three draft Rečnik terms offered to
         * crawlers and answering 404. A draft is a page nobody outside the
         * admin can open. A collection that keeps none has no such column,
         * and asking for it refused the whole query: every calculator was
         * missing from the sitemap for two rounds because of it.
         */
        where: {
          and: [
            ...(fixed ? [] : [{ site: { equals: site } }]),
            ...(keepsDrafts(payload, collection)
              ? [{ _status: { equals: 'published' as const } }]
              : []),
          ],
        },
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

    const slugs = await slugsByLocale(payload, collection, fixed ? null : site);
    // A series with no post in it is a heading over an empty list.
    const filled = collection === 'series' ? await seriesWithPosts(payload, site) : null;

    for (const row of found.docs as unknown as Row[]) {
      if (!row.slug || skip(row)) continue;
      if (filled && !filled.has(String(row.id))) continue;
      const byLocale = slugs.get(String(row.id ?? '')) ?? { sr: row.slug };
      entries.push({
        path: `${prefix}/${row.slug}`,
        lastModified: row.updatedAt,
        locales: Object.keys(byLocale) as Locale[],
        pathByLocale: pathsFrom(byLocale, (slug) => `${prefix}/${slug}`),
      });
    }
  }

  // One address, once, however many lists put it there.
  const seen = new Set<string>();
  return entries.filter((entry) => {
    if (seen.has(entry.path)) return false;
    seen.add(entry.path);
    // An address that hands over to another is not a page to offer.
    return !entry.path.startsWith('/nalog') && retiredTo(entry.path) === null;
  });
}

/**
 * Every document of one collection, with the slug it has in each locale.
 *
 * Asked for with `locale: 'all'`, which hands back each localized field as a
 * map of locale to value instead of falling back to Serbian. A locale counts
 * only when both the slug and the title are written in it: Payload will
 * happily answer in English with Serbian words, and telling a search engine
 * that the Serbian text is the English version of itself is not true.
 *
 * Keyed by id rather than by slug, because the slug is the thing that
 * differs between locales.
 */
async function slugsByLocale(
  payload: Payload,
  collection: string,
  site: SiteKey | null,
): Promise<Map<string, Partial<Record<Locale, string>>>> {
  const found = await payload
    .find({
      collection: collection as never,
      ...(site ? { where: { site: { equals: site } } } : {}),
      locale: 'all',
      limit: 1000,
      depth: 0,
      overrideAccess: true,
    })
    .catch(() => null);

  const out = new Map<string, Partial<Record<Locale, string>>>();
  type Localized = Record<string, unknown> | undefined;
  for (const row of (found?.docs ?? []) as unknown as {
    id?: string | number;
    slug?: Localized;
    title?: Localized;
    name?: Localized;
  }[]) {
    if (row.id === undefined) continue;
    const byLocale: Partial<Record<Locale, string>> = {};
    for (const locale of LOCALES) {
      const slug = row.slug?.[locale];
      const written = row.title?.[locale] ?? row.name?.[locale];
      if (typeof slug !== 'string' || slug.trim() === '') continue;
      if (typeof written !== 'string' || written.trim() === '') continue;
      byLocale[locale] = slug;
    }
    if (Object.keys(byLocale).length > 0) out.set(String(row.id), byLocale);
  }
  return out;
}

async function seriesWithPosts(payload: Payload, site: SiteKey): Promise<Set<string>> {
  const { docs } = await payload.find({
    collection: 'posts',
    where: {
      and: [
        { site: { equals: site } },
        { _status: { equals: 'published' } },
        { series: { exists: true } },
      ],
    },
    pagination: false,
    depth: 0,
    overrideAccess: true,
  });
  return new Set((docs as { series?: unknown }[]).map((post) => String(post.series)));
}

function pathsFrom(
  byLocale: Partial<Record<Locale, string>>,
  toPath: (slug: string) => string,
): Partial<Record<Locale, string>> {
  const out: Partial<Record<Locale, string>> = {};
  for (const [locale, slug] of Object.entries(byLocale)) {
    if (slug) out[locale as Locale] = toPath(slug);
  }
  return out;
}

function skip(row: Row): boolean {
  return row.seo?.noindex === true;
}

/** The XML itself, with an alternate for every locale a page exists in. */
export function sitemapXml(entries: SitemapEntry[], site: SiteKey): string {
  const urls = entries
    .map((entry) => {
      const alternates = entry.locales
        .map((locale) => {
          const path = entry.pathByLocale?.[locale] ?? entry.path;
          return `    <xhtml:link rel="alternate" hreflang="${locale}" href="${escapeXml(absoluteUrl(path, site, locale))}"/>`;
        })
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
