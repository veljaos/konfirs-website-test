import type { Payload } from 'payload';
import type { AccessLevel } from '@/lib/access';
import type { Locale } from '@/lib/i18n/locales';
import { serves } from '@/lib/routes';
import { SITE_KEYS, type SiteKey } from '@/lib/site';
import { SOURCES, documentId, type SearchDocument } from './documents';
import { INDEX, searchClient } from './meili';

export interface SearchHit {
  id: string;
  collection: string;
  /** Which host it is read on. Znanje is spread across several. */
  site: SiteKey;
  title: string;
  excerpt: string;
  path: string;
  access: AccessLevel;
}

export interface SearchAnswer {
  hits: SearchHit[];
  total: number;
  /** Which of the two found them. Shown to nobody; logged and tested. */
  engine: 'meilisearch' | 'database';
}

export interface SearchOptions {
  /** The host the reader is on, which is where a result is linked from. */
  site: SiteKey;
  /**
   * The hosts to look in. Konfirs's knowledge is not on one host: the
   * glossary is read on Insights, the trainings on Akademija, and half the
   * blog posts belong to a product rather than to konfirs.com. A reader
   * asking what amortizacija means does not know that and should not have
   * to, so the search looks everywhere and each result says where it is.
   */
  sites?: SiteKey[];
  locale: Locale;
  limit?: number;
}

/** Every host, unless the caller named some. */
export function sitesOf(options: SearchOptions): SiteKey[] {
  return options.sites ?? [...SITE_KEYS];
}

/**
 * Search, with Meilisearch when it answers and the database when it does
 * not.
 *
 * The fallback is not a toy: it is the same collections, the same fields and
 * the same ordering rules, matched with SQL `like` instead of a ranking
 * engine. It is slower and it does not forgive a typo, but it is never
 * absent, and a search box that quietly returns nothing because a container
 * is down is the one outcome worth engineering against.
 */
export async function search(
  payload: Payload,
  term: string,
  options: SearchOptions,
): Promise<SearchAnswer> {
  const query = term.trim();
  const limit = options.limit ?? 30;
  if (query.length < 2) return { hits: [], total: 0, engine: 'database' };

  const fromIndex = await fromMeili(query, options, limit);
  if (fromIndex) return fromIndex;

  return fromDatabase(payload, query, options, limit);
}

async function fromMeili(
  query: string,
  options: SearchOptions,
  limit: number,
): Promise<SearchAnswer | null> {
  const client = searchClient();
  if (!client) return null;

  try {
    const sites = sitesOf(options);
    const result = await client.index(INDEX).search(query, {
      limit,
      // People type questions, and a question's rarest word is its subject.
      // Meilisearch's default drops words from the end when it cannot match
      // them all, which for "šta znači amortizacija" drops "amortizacija"
      // and keeps "znači": the one word that matters, thrown away first.
      // "frequency" drops the commonest word instead.
      matchingStrategy: 'frequency',
      filter: [`site IN [${sites.join(', ')}]`, `locale = ${options.locale}`],
      attributesToRetrieve: ['id', 'collection', 'site', 'title', 'excerpt', 'path', 'access'],
    });

    const hits = (result.hits as unknown as SearchDocument[]).map(toHit);
    return { hits, total: result.estimatedTotalHits ?? hits.length, engine: 'meilisearch' };
  } catch (error) {
    console.warn(
      `Search: Meilisearch did not answer, falling back to the database. ${
        error instanceof Error ? error.message : String(error)
      }`,
    );
    return null;
  }
}

async function fromDatabase(
  payload: Payload,
  query: string,
  options: SearchOptions,
  limit: number,
): Promise<SearchAnswer> {
  const hits: SearchHit[] = [];
  const sites = sitesOf(options);

  for (const source of SOURCES) {
    if (source.route && !sites.some((site) => serves(site, source.route as never))) continue;

    const fields = [source.titleField, ...source.excerptFields];
    const found = await payload
      .find({
        collection: source.collection as never,
        where: {
          and: [
            { site: { in: sites } },
            ...(source.drafts ? [{ _status: { equals: 'published' } }] : []),
            { or: fields.map((field) => ({ [field]: { like: query } })) },
          ],
        } as never,
        locale: options.locale,
        limit,
        depth: 0,
        overrideAccess: true,
      })
      .catch(() => null);
    if (!found) continue;

    for (const raw of found.docs) {
      const row = raw as Record<string, unknown>;
      if (typeof row.placeholderNote === 'string' && row.placeholderNote.trim() !== '') continue;
      const slug = typeof row.slug === 'string' ? row.slug : '';
      const title =
        typeof row[source.titleField] === 'string' ? (row[source.titleField] as string) : '';
      if (!slug || !title) continue;

      const site = source.site ?? (typeof row.site === 'string' ? (row.site as SiteKey) : null);
      if (!site || !sites.includes(site)) continue;

      hits.push({
        id: documentId(source.collection, row.id as string | number, options.locale),
        collection: source.collection,
        site,
        title,
        excerpt:
          source.excerptFields
            .map((field) => (typeof row[field] === 'string' ? (row[field] as string) : ''))
            .find(Boolean) ?? '',
        path: source.prefix ? `${source.prefix}/${slug}` : slug === 'home' ? '/' : `/${slug}`,
        access: (typeof row.access === 'string' ? row.access : 'public') as AccessLevel,
      });
    }
  }

  // A title that matches is a better answer than a summary that does, which
  // is the one piece of ranking SQL will not do for us.
  const needle = query.toLocaleLowerCase('sr-RS');
  hits.sort((a, b) => score(b, needle) - score(a, needle));

  return { hits: hits.slice(0, limit), total: hits.length, engine: 'database' };
}

function score(hit: SearchHit, needle: string): number {
  const title = hit.title.toLocaleLowerCase('sr-RS');
  if (title === needle) return 3;
  if (title.startsWith(needle)) return 2;
  if (title.includes(needle)) return 1;
  return 0;
}

function toHit(document: SearchDocument): SearchHit {
  return {
    id: document.id,
    collection: document.collection,
    site: document.site,
    title: document.title,
    excerpt: document.excerpt,
    path: document.path,
    access: document.access,
  };
}
