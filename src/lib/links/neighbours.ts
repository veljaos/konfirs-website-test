import type { Payload } from 'payload';
import { cyrillicToLatin } from '@/lib/i18n/transliterate';
import { COLLECTION_PATHS } from '@/lib/i18n/addresses-of';
import type { Locale } from '@/lib/i18n/locales';
import type { RelatedPage } from '@/lib/search/related';
import type { SiteKey } from '@/lib/site';
import { nameOf } from '@/lib/seo/trail';
import { BESIDE } from './beside';
import { pathsOn } from './exists';

/**
 * The service a page belongs to, and the pages beside it.
 *
 * Meaning decides better, and where the embeddings run it does. This is what
 * holds without them: a text names its subject in its title, and the pages
 * of one topic are neighbours. Every page of the library therefore has a way
 * to the service somebody can buy and to two or three pages like it.
 */

/** The first line that fits wins, so the narrow ones come first. */
const SERVICES: { site: SiteKey; path: string; when?: RegExp }[] = [
  { site: 'www', path: '/racunovodstvo-za-it', when: /\bit\b|frilens|freelanc|softver/ },
  {
    site: 'www',
    path: '/osnivanje-firme',
    when: /osniv|prve godine|prva godina|first year|starting a|set up a company/,
  },
  {
    site: 'www',
    path: '/za-preduzetnike',
    when: /pausal|preduzetni|samostalnosti|flat rate|sole trader|independence/,
  },
  {
    site: 'www',
    path: '/administracija',
    when: /otpremnin|ugovor|odluk|severance|contract/,
  },
  { site: 'www', path: '/racunovodstvo' },
  { site: 'liro', path: '/moduli' },
  { site: 'insights', path: '/probni-izvestaj' },
  { site: 'intelligence', path: '/jedno-pitanje' },
  { site: 'akademija', path: '/kursevi' },
];

export function serviceOf(site: SiteKey, text: string): string | null {
  const words = cyrillicToLatin(text)
    .toLowerCase()
    .replace(/đ/g, 'dj')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  return (
    SERVICES.find((one) => one.site === site && (!one.when || one.when.test(words)))?.path ?? null
  );
}

const PAGE = (path: string) =>
  COLLECTION_PATHS.find((one) => one.prefix && path.startsWith(`${one.prefix}/`));

/** The service, when there is one and it has a page in this language. */
export async function servicePage(options: {
  site: SiteKey;
  locale: Locale;
  text: string;
}): Promise<RelatedPage | null> {
  const { site, locale } = options;
  const asked = serviceOf(site, options.text);
  const path = asked ? (await pathsOn(site, locale)).get(asked) : undefined;
  if (!path) return null;
  const title = await nameOf(site, locale, path);
  return title ? { title, path, site, chosen: false } : null;
}

/** The pages put beside this one by hand, those a visitor can open. */
export async function placedBeside(
  site: SiteKey,
  locale: Locale,
  serbian: string,
): Promise<RelatedPage[]> {
  const live = await pathsOn(site, locale);
  const found = await Promise.all(
    (BESIDE[site]?.[serbian] ?? []).map(async (asked) => {
      const path = live.get(asked);
      const title = path && (await nameOf(site, locale, path));
      return title ? [{ title, path, site, chosen: false }] : [];
    }),
  );
  return found.flat();
}

/**
 * Up to three rows of the same kind: the same topic first, then whatever
 * stands next in the list, in a circle, so that no row is left out of
 * everybody's neighbours.
 */
export async function besideIt(
  payload: Payload,
  row: Record<string, unknown>,
  options: { site: SiteKey; locale: Locale; path: string; limit: number },
): Promise<RelatedPage[]> {
  const kind = PAGE(options.path);
  if (!kind) return [];
  const live = await pathsOn(options.site, options.locale);
  const { docs } = await payload.find({
    collection: kind.collection as never,
    locale: options.locale,
    depth: 0,
    pagination: false,
    sort: 'id',
    overrideAccess: true,
  });
  const rows = (docs as unknown as Record<string, unknown>[])
    .map((one) => ({
      id: one.id,
      topic: topicOf(one),
      title: String(one[TITLES[kind.collection] ?? 'title'] ?? ''),
      path: `${kind.prefix}/${String(one.slug ?? '')}`,
      site: one.site,
    }))
    .filter((one) => one.title && live.has(one.path) && (!one.site || one.site === options.site));
  const at = rows.findIndex((one) => one.id === row.id);
  const after = [...rows.slice(at + 1), ...rows.slice(0, Math.max(at, 0))];
  const topic = topicOf(row);
  const ranked = [
    ...after.filter((one) => topic && one.topic === topic),
    ...after.filter((one) => !topic || one.topic !== topic),
  ];
  return ranked
    .slice(0, options.limit)
    .map(({ title, path }) => ({ title, path, site: options.site, chosen: false }));
}

const TITLES: Record<string, string> = {
  glossary: 'term',
  calculators: 'name',
  industries: 'name',
  programs: 'name',
  'code-lists': 'name',
};

function topicOf(row: Record<string, unknown>): string {
  const category = row.category ?? row.letter;
  if (category && typeof category === 'object') return String((category as { id?: unknown }).id);
  return category ? String(category) : '';
}
