import { englishState, marksOf } from '@/lib/english/marks';
import { NONE, STALE } from '@/lib/english/words';
import type { Payload, PayloadRequest } from 'payload';
import { DEFAULT_LOCALE, LOCALES, type Locale } from '@/lib/i18n/locales';
import { SITE_KEYS, type SiteKey } from '@/lib/site';
import { leavesOf, type FieldLike, type Leaf } from './fields';
import { priceRows } from './price-rows';

/** One line of the spreadsheet: one field, in one language. */
export interface SheetRow {
  site: SiteKey;
  collection: string;
  /** Null for a global, which there is only one of. */
  id: number | null;
  title: string;
  path: string;
  label: string;
  /** `null` where the field is the same in every language. */
  locale: Locale | null;
  status: 'published' | 'draft' | 'published+draft';
  leaf: Leaf;
  /** Whether the English still says what the Serbian says. */
  note?: string;
}

export type Doc = Record<string, unknown>;

/**
 * What is content. The rest is people, orders, logs and keys: a spreadsheet
 * is no place to change an account number or somebody's enrolment.
 */
export const COLLECTIONS: { slug: string; site?: SiteKey }[] = [
  { slug: 'pages' },
  { slug: 'posts' },
  { slug: 'categories' },
  { slug: 'series' },
  { slug: 'services' },
  { slug: 'servicePriceGroups', site: 'www' },
  { slug: 'servicePrices' },
  { slug: 'industries', site: 'www' },
  { slug: 'programs', site: 'www' },
  { slug: 'glossary' },
  { slug: 'knowledgeBase' },
  { slug: 'documents' },
  { slug: 'calculators' },
  { slug: 'code-lists' },
  { slug: 'caseStudies' },
  { slug: 'testimonials' },
  { slug: 'events' },
  { slug: 'holidays', site: 'www' },
  { slug: 'authors', site: 'www' },
  { slug: 'media', site: 'www' },
  { slug: 'products', site: 'www' },
  { slug: 'plans', site: 'www' },
  { slug: 'modules', site: 'www' },
  { slug: 'bundles', site: 'www' },
  { slug: 'limits', site: 'www' },
  { slug: 'addOns', site: 'www' },
  { slug: 'courses' },
  { slug: 'courseModules', site: 'akademija' },
  { slug: 'lessons' },
  { slug: 'liveSessions', site: 'akademija' },
  { slug: 'tests', site: 'akademija' },
  { slug: 'instructors', site: 'akademija' },
];

export const GLOBALS: { slug: string; site?: SiteKey }[] = [
  { slug: 'siteSettings' },
  { slug: 'calculatorParameters', site: 'www' },
  { slug: 'statutoryFigures', site: 'www' },
  { slug: 'deadlines', site: 'www' },
  { slug: 'documentSettings', site: 'www' },
  { slug: 'withdrawal', site: 'akademija' },
  { slug: 'academy', site: 'akademija' },
];

export const isGlobal = (slug: string): boolean => GLOBALS.some((one) => one.slug === slug);

export function fieldsOf(payload: Payload, slug: string): FieldLike[] {
  const list = isGlobal(slug) ? payload.config.globals : payload.config.collections;
  const found = list.find((one) => one.slug === slug);
  if (!found) throw new Error(`Nema zbirke „${slug}”`);
  return found.fields as unknown as FieldLike[];
}

/** The newest version, in one language, with nothing borrowed from another. */
export async function readDoc(
  payload: Payload,
  slug: string,
  id: number | null,
  locale: Locale,
  req?: PayloadRequest,
): Promise<Doc | null> {
  // The same transaction, and not the same request: the local API writes the
  // language it is asked for into the request it is given.
  const own = req ? { req: { transactionID: req.transactionID } } : {};
  const how = { locale, fallbackLocale: false, depth: 0, overrideAccess: true, ...own } as const;
  if (id === null) {
    return (await payload.findGlobal({ slug: slug as never, ...how })) as unknown as Doc;
  }
  return (await payload
    .findByID({ collection: slug as never, id, draft: true, disableErrors: true, ...how })
    .catch(() => null)) as Doc | null;
}

const NAMES = ['title', 'name', 'term', 'person', 'filename'];

export function titleOf(doc: Doc, fallback: string): string {
  const named = NAMES.map((key) => doc[key]).find((one) => typeof one === 'string' && one);
  const slug = typeof doc.slug === 'string' && doc.slug ? `/${doc.slug}` : '';
  return [named ?? fallback, slug].filter(Boolean).join('  ');
}

export const siteOf = (value: unknown, otherwise: SiteKey): SiteKey =>
  SITE_KEYS.includes(value as SiteKey) ? (value as SiteKey) : otherwise;

export async function gatherRows(payload: Payload): Promise<SheetRow[]> {
  const rows: SheetRow[] = [];

  const take = (
    slug: string,
    id: number | null,
    fields: FieldLike[],
    byLocale: Map<Locale, Doc>,
    site: SiteKey,
    status: SheetRow['status'],
  ) => {
    const main = byLocale.get(DEFAULT_LOCALE);
    if (!main) return;
    const other = byLocale.get('en');
    const state = other ? englishState(slug, fields, main, other, marksOf(main)) : null;
    const stale = new Set(state?.stale.map((leaf) => leaf.path));
    const missing = new Set(state?.missing.map((leaf) => leaf.path));
    const title = titleOf(main, id === null ? slug : `${slug} ${String(id)}`);
    for (const [locale, doc] of byLocale) {
      let leaves = leavesOf(slug, fields, doc);
      if (locale !== DEFAULT_LOCALE) {
        leaves = leaves.filter((leaf) => leaf.localized);
        // No translation at all: that is a page to write, not to correct.
        if (!leaves.some((leaf) => leaf.text)) continue;
      }
      for (const leaf of leaves) {
        // The one field that holds a number. It is typed in the admin and
        // does not travel in a spreadsheet.
        if (slug === 'siteSettings' && leaf.path === 'whatsapp') continue;
        // The settings of all five sites are one document with five rows.
        const index = slug === 'siteSettings' ? /^sites\[(\d+)\]/.exec(leaf.path)?.[1] : undefined;
        const owner = index ? (main.sites as Doc[] | undefined)?.[Number(index)]?.site : undefined;
        rows.push({
          site: siteOf(owner, site),
          collection: slug,
          id,
          title,
          path: leaf.path,
          label: leaf.label,
          locale: leaf.localized ? locale : null,
          status,
          leaf,
          ...(locale === 'en' && stale.has(leaf.path) ? { note: STALE } : {}),
          ...(locale === DEFAULT_LOCALE && missing.has(leaf.path) ? { note: NONE } : {}),
        });
      }
    }
  };

  for (const { slug, site } of COLLECTIONS) {
    const fields = fieldsOf(payload, slug);
    const config = payload.config.collections.find((one) => one.slug === slug);
    const drafts = Boolean(config?.versions?.drafts);
    const find = async (locale: Locale, draft: boolean) =>
      (
        await payload.find({
          collection: slug as never,
          locale,
          fallbackLocale: false,
          depth: 0,
          draft,
          limit: 0,
          pagination: false,
          sort: 'id',
          overrideAccess: true,
        })
      ).docs as unknown as Doc[];

    const live = new Map(
      drafts ? (await find(DEFAULT_LOCALE, false)).map((doc) => [doc.id, doc._status]) : [],
    );
    const all = new Map<Locale, Map<unknown, Doc>>();
    for (const locale of LOCALES) {
      all.set(locale, new Map((await find(locale, drafts)).map((doc) => [doc.id, doc])));
    }

    for (const [id, doc] of all.get(DEFAULT_LOCALE) ?? []) {
      const byLocale = new Map<Locale, Doc>();
      for (const locale of LOCALES) {
        const one = all.get(locale)?.get(id);
        if (one) byLocale.set(locale, one);
      }
      const latest = drafts ? doc._status : 'published';
      const status =
        latest === 'published'
          ? 'published'
          : live.get(id) === 'published'
            ? 'published+draft'
            : 'draft';
      take(slug, id as number, fields, byLocale, siteOf(doc.site, site ?? 'www'), status);
    }
  }

  for (const { slug, site } of GLOBALS) {
    const byLocale = new Map<Locale, Doc>();
    for (const locale of LOCALES) {
      const doc = await readDoc(payload, slug, null, locale);
      if (doc) byLocale.set(locale, doc);
    }
    take(slug, null, fieldsOf(payload, slug), byLocale, site ?? 'www', 'published');
  }

  rows.push(...(await priceRows(payload)));
  return rows;
}
