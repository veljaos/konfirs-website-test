import type { Payload } from 'payload';
import type { AccessLevel } from '@/lib/access';
import type { Locale } from '@/lib/i18n/locales';
import { serves } from '@/lib/routes';
import type { SiteKey } from '@/lib/site';
import { SOURCES, documentId, type SearchDocument } from './documents';
import { INDEX, searchClient } from './meili';

export interface SearchHit {
  id: string;
  collection: string;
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
  site: SiteKey;
  locale: Locale;
  limit?: number;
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
    const result = await client.index(INDEX).search(query, {
      limit,
      filter: [`site = ${options.site}`, `locale = ${options.locale}`],
      attributesToRetrieve: ['id', 'collection', 'title', 'excerpt', 'path', 'access'],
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

  for (const source of SOURCES) {
    if (source.route && !serves(options.site, source.route)) continue;

    const fields = [source.titleField, ...source.excerptFields];
    const found = await payload
      .find({
        collection: source.collection as never,
        where: {
          and: [
            { site: { equals: options.site } },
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
      const title = typeof row[source.titleField] === 'string' ? (row[source.titleField] as string) : '';
      if (!slug || !title) continue;

      hits.push({
        id: documentId(source.collection, row.id as string | number, options.locale),
        collection: source.collection,
        title,
        excerpt:
          source.excerptFields
            .map((field) => (typeof row[field] === 'string' ? (row[field] as string) : ''))
            .find(Boolean) ?? '',
        path: source.prefix
          ? `${source.prefix}/${slug}`
          : slug === 'home'
            ? '/'
            : `/${slug}`,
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
    title: document.title,
    excerpt: document.excerpt,
    path: document.path,
    access: document.access,
  };
}
