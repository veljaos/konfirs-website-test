import type { Payload } from 'payload';
import { readAddresses } from '@/lib/i18n/addresses';
import { DEFAULT_LOCALE, LOCALES, type Locale } from '@/lib/i18n/locales';
import { serbianOnly } from '@/lib/i18n/serbian-only';
import { demoPageRedirects } from '@/lib/liro';
import { retiredTo } from '@/lib/retired-paths';
import { serves, type CodeRoute } from '@/lib/routes';
import type { SiteKey } from '@/lib/site';
import { calendarDay } from '@/lib/time/day';
import { versionsOf } from './metadata';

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
 * Which languages a page has is `lib/i18n/addresses.ts`, the same answer the
 * language menu and the links get. The code routes have their words in the
 * message catalogues, which are complete in both, and only the ones that
 * `serbian-only.ts` names stay in Serbian.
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
  'odustanak',
];

export async function sitemapEntries(payload: Payload, site: SiteKey): Promise<SitemapEntry[]> {
  const entries: SitemapEntry[] = [{ path: '/', locales: [...LOCALES] }];

  for (const route of INDEXABLE_ROUTES) {
    if (!serves(site, route)) continue;
    const path = `/${route}`;
    entries.push({ path, locales: serbianOnly(site, path) ? [DEFAULT_LOCALE] : [...LOCALES] });
  }

  // A series with no post in it is a heading over an empty list.
  const filled = await seriesWithPosts(payload, site);
  for (const address of await readAddresses(payload, site)) {
    if (address.noindex) continue;
    if (address.collection === 'series' && !filled.has(String(address.id))) continue;
    const path = address.paths[DEFAULT_LOCALE];
    if (!path) continue;
    // An address that redirects is not a page to index. `/demo` hands the
    // visitor to the enquiry while there is no demo, and comes back into the
    // sitemap on the day the demo opens.
    if (address.collection === 'pages' && demoPageRedirects(site, path.slice(1))) continue;
    if (path === '/') {
      entries[0]!.lastModified = address.changedAt;
      entries[0]!.locales = Object.keys(address.paths) as Locale[];
      continue;
    }
    entries.push({
      path,
      lastModified: address.changedAt,
      locales: Object.keys(address.paths) as Locale[],
      pathByLocale: address.paths,
    });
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

/**
 * The XML itself. Every version of a page is an entry of its own, Latin,
 * Cyrillic and English, and each of them carries the whole list.
 */
export function sitemapXml(entries: SitemapEntry[], site: SiteKey): string {
  const urls = entries
    .flatMap((entry) => {
      const paths = Object.fromEntries(
        entry.locales.map((locale) => [locale, entry.pathByLocale?.[locale] ?? entry.path]),
      );
      const versions = versionsOf(site, paths, { locale: DEFAULT_LOCALE, path: entry.path });
      const alternates = Object.entries(versions)
        .map(
          ([tag, href]) =>
            `    <xhtml:link rel="alternate" hreflang="${tag}" href="${escapeXml(href)}"/>`,
        )
        .join('\n');
      const lastmod = entry.lastModified
        ? `    <lastmod>${calendarDay(entry.lastModified)}</lastmod>\n`
        : '';
      return [...new Set(Object.values(versions))].map(
        (href) => `  <url>\n    <loc>${escapeXml(href)}</loc>\n${lastmod}${alternates}\n  </url>`,
      );
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>
`;
}

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}
