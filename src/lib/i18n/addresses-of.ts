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
  { collection: 'authors', prefix: '/autori', route: 'autori', site: 'www' },
  { collection: 'series', prefix: '/blog/serija', route: 'blog' },
];

export type Row = Record<string, unknown>;

/** What a row is called, in every language it has a name in. */
export function namesOfRow(row: Row): PathByLocale {
  // A person has a name and a title. The page is called by the name.
  if (typeof row.name === 'string' && row.title) row = { ...row, title: null };
  return Object.fromEntries(
    LOCALES.map((locale) => [
      locale,
      wordsIn(row.title, locale) || wordsIn(row.name, locale) || wordsIn(row.term, locale),
    ]).filter(([, name]) => name),
  ) as PathByLocale;
}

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

/** Where one row is read, in each language, or null when it is not a page. */
export function rowPaths(
  collection: string,
  row: Row,
  known: (value: string | undefined) => value is SiteKey,
): { site: SiteKey; paths: PathByLocale } | null {
  const place = COLLECTION_PATHS.find((one) => one.collection === collection);
  if (!place && collection !== 'pages') return null;
  const site = place?.site ?? (typeof row.site === 'string' ? row.site : undefined);
  if (!known(site) || (place?.route && !serves(site, place.route))) return null;
  const toPath = place ? (slug: string) => `${place.prefix}/${slug}` : pagePath;
  return { site, paths: pathsOfRow(row, site, toPath) };
}

export const pagePath = (slug: string): string =>
  slug === 'pocetna' || slug === 'home' ? '/' : `/${slug}`;
