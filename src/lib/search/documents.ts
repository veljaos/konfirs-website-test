import type { Payload } from 'payload';
import { convertLexicalToPlaintext } from '@payloadcms/richtext-lexical/plaintext';
import type { AccessLevel } from '@/lib/access';
import { LOCALES, type Locale } from '@/lib/i18n/locales';
import { serves, type CodeRoute } from '@/lib/routes';
import { SITE_KEYS, type SiteKey } from '@/lib/site';

/**
 * What the index holds.
 *
 * One row per document per language, flattened to the five things a result
 * needs: what it is, where it lives, what it is called, a line of context,
 * and the text itself. Nothing else goes in, because an index is a copy and
 * every field copied is a field that can go stale.
 *
 * `access` travels with the row so a locked document can be listed with its
 * title and a word saying what it would take to open it, which is what the
 * rest of the site does. The body of a locked document is indexed: the
 * search page never prints it, and keeping it out would mean a subscriber
 * cannot find what they are paying for.
 */
export interface SearchDocument {
  /** `posts:17:sr`, unique across collections and languages. */
  id: string;
  collection: string;
  site: SiteKey;
  locale: Locale;
  title: string;
  excerpt: string;
  body: string;
  path: string;
  access: AccessLevel;
  updatedAt: string;
}

interface Source {
  collection: string;
  /**
   * The host this collection belongs to, for the one collection that has no
   * `site` field of its own. Without it the rows have no host to be filtered
   * by and never reach the index at all, silently.
   */
  site?: SiteKey;
  /** Where a row of this collection is read. */
  prefix: string;
  /** The host route that has to be served for this to be reachable. */
  route?: CodeRoute;
  titleField: string;
  excerptFields: string[];
  bodyFields: string[];
  /** Collections with drafts are indexed published only. */
  drafts?: boolean;
}

export const SOURCES: Source[] = [
  {
    collection: 'posts',
    prefix: '/blog',
    route: 'blog',
    titleField: 'title',
    excerptFields: ['excerpt'],
    bodyFields: ['body'],
    drafts: true,
  },
  {
    collection: 'knowledgeBase',
    prefix: '/baza-znanja',
    route: 'baza-znanja',
    titleField: 'title',
    excerptFields: ['summary'],
    bodyFields: ['body'],
    drafts: true,
  },
  {
    collection: 'glossary',
    prefix: '/recnik',
    route: 'recnik',
    titleField: 'term',
    excerptFields: [],
    bodyFields: ['body'],
    drafts: true,
  },
  {
    collection: 'documents',
    prefix: '/dokumenti',
    route: 'dokumenti',
    titleField: 'title',
    excerptFields: ['description'],
    bodyFields: [],
  },
  {
    collection: 'caseStudies',
    prefix: '/studije',
    route: 'studije',
    titleField: 'title',
    excerptFields: ['summary'],
    bodyFields: ['body'],
    drafts: true,
  },
  {
    collection: 'courses',
    prefix: '/kursevi',
    route: 'kursevi',
    titleField: 'title',
    excerptFields: ['summary'],
    bodyFields: ['body'],
    drafts: true,
  },
  {
    collection: 'industries',
    site: 'www',
    prefix: '/knjigovodstvo-za',
    route: 'knjigovodstvo-za',
    titleField: 'name',
    excerptFields: ['summary'],
    bodyFields: ['body'],
    drafts: true,
  },
  {
    collection: 'calculators',
    prefix: '/kalkulatori',
    route: 'kalkulatori',
    titleField: 'name',
    excerptFields: ['description'],
    bodyFields: [],
  },
  {
    collection: 'code-lists',
    prefix: '/sifarnici',
    route: 'sifarnici',
    titleField: 'name',
    excerptFields: ['intro'],
    // The rows themselves are indexed: somebody looking for a code is
    // searching for the thing inside the list, not for the list's title.
    bodyFields: ['data'],
    drafts: true,
  },
  {
    collection: 'pages',
    prefix: '',
    titleField: 'title',
    excerptFields: [],
    bodyFields: [],
    drafts: true,
  },
];

/** Whether a collection has anything to do with the search index at all. */
export function indexed(collection: string): boolean {
  return SOURCES.some((source) => source.collection === collection);
}

/** Every row of every indexed collection, in every language, as documents. */
export async function buildDocuments(
  payload: Payload,
  options: { sites?: SiteKey[]; locales?: Locale[] } = {},
): Promise<SearchDocument[]> {
  const sites = options.sites ?? [...SITE_KEYS];
  const locales = options.locales ?? [...LOCALES];
  const out: SearchDocument[] = [];

  for (const source of SOURCES) {
    for (const locale of locales) {
      const found = await payload
        .find({
          collection: source.collection as never,
          ...(source.drafts ? { where: { _status: { equals: 'published' } } } : {}),
          locale,
          limit: 2000,
          depth: 0,
          overrideAccess: true,
          pagination: false,
        })
        .catch(() => null);
      if (!found) continue;

      for (const raw of found.docs) {
        const document = toDocument(raw as Record<string, unknown>, source, locale);
        if (!document) continue;
        if (!sites.includes(document.site)) continue;
        if (source.route && !serves(document.site, source.route)) continue;
        out.push(document);
      }
    }
  }

  return out;
}

/**
 * The key of one row in one language.
 *
 * Meilisearch accepts only letters, digits, hyphens and underscores in a
 * primary key, so a colon — the obvious separator — is rejected outright
 * and the whole batch fails with it. Underscores it is, and this is the one
 * place that spells the key out, so the hooks that delete a document cannot
 * disagree with the script that wrote it.
 */
export function documentId(collection: string, id: string | number, locale: Locale): string {
  return `${collection}_${String(id)}_${locale}`;
}

export function toDocument(
  row: Record<string, unknown>,
  source: Source,
  locale: Locale,
): SearchDocument | null {
  const slug = typeof row.slug === 'string' ? row.slug : '';
  const site = source.site ?? (typeof row.site === 'string' ? (row.site as SiteKey) : null);
  const title = text(row[source.titleField]);
  if (!slug || !site || !title) return null;

  // A page's slug is its whole address; everything else sits under a prefix.
  const path = source.prefix ? `${source.prefix}/${slug}` : slug === 'home' ? '/' : `/${slug}`;

  // Seeded copy is not something to find. It says so in its own note.
  if (typeof row.placeholderNote === 'string' && row.placeholderNote.trim() !== '') return null;

  return {
    id: documentId(source.collection, row.id as string | number, locale),
    collection: source.collection,
    site,
    locale,
    title,
    excerpt: source.excerptFields.map((field) => text(row[field])).find(Boolean) ?? '',
    body: source.bodyFields
      .map((field) => richText(row[field]))
      .filter(Boolean)
      .join('\n\n'),
    path,
    access: (typeof row.access === 'string' ? row.access : 'public') as AccessLevel,
    updatedAt: typeof row.updatedAt === 'string' ? row.updatedAt : new Date().toISOString(),
  };
}

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function richText(value: unknown): string {
  if (!value || typeof value !== 'object') return '';
  try {
    return convertLexicalToPlaintext({ data: value as never }).trim();
  } catch {
    return '';
  }
}
