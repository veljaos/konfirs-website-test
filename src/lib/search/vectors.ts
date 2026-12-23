import type { Payload } from 'payload';
import { sql } from '@payloadcms/db-postgres';
import type { Locale } from '@/lib/i18n/locales';
import type { SiteKey } from '@/lib/site';
import { DIMENSIONS, toVectorLiteral } from './embed';

/**
 * The passages, and their vectors, in the database that is already here.
 *
 * pgvector is an extension of Postgres rather than a second service, so the
 * semantic half of the search costs one table and no new thing to run, back
 * up or keep awake. The table is written by `pnpm reindex` and read by the
 * search; nothing else touches it.
 *
 * It is not a Payload collection. Payload has no vector field, the rows are
 * derived rather than edited, and an editor who opened them would see a
 * thousand numbers per row. So it is plain SQL, created by a migration, and
 * every statement that reads or writes it is in this file.
 *
 * It lives in its own schema, `search`, because Payload's development push
 * makes `public` match the collections and drops everything else in it.
 */

export const TABLE = '"search"."chunks"';

export interface ChunkRow {
  /** `posts_17_sr`, the same key the index by words uses. */
  documentId: string;
  collection: string;
  site: SiteKey;
  locale: Locale;
  title: string;
  path: string;
  access: string;
  position: number;
  text: string;
}

export interface SemanticHit {
  documentId: string;
  collection: string;
  site: SiteKey;
  title: string;
  path: string;
  access: string;
  /** The passage that matched, to show under the title. */
  passage: string;
  /** 0 is identical, 2 is opposite: pgvector's cosine distance. */
  distance: number;
}

type Runner = {
  execute: (query: unknown) => Promise<{ rows?: Record<string, unknown>[] } | unknown>;
};

/** The drizzle handle Payload keeps, or null where there is no Postgres. */
function runner(payload: Payload): Runner | null {
  const db = payload.db as unknown as { drizzle?: Runner };
  return db.drizzle ?? null;
}

async function rowsOf(payload: Payload, query: unknown): Promise<Record<string, unknown>[]> {
  const db = runner(payload);
  if (!db) return [];
  const result = (await db.execute(query)) as { rows?: Record<string, unknown>[] } | undefined;
  return result?.rows ?? [];
}

/** Is the table there? It is created by a migration, not by this code. */
export async function vectorsReady(payload: Payload): Promise<boolean> {
  const rows = await rowsOf(
    payload,
    sql.raw(`select to_regclass('search.chunks') is not null as ready`),
  );
  return rows[0]?.ready === true;
}

/** Everything indexed for one host and language, cleared before a rewrite. */
export async function clearChunks(
  payload: Payload,
  options: { site?: SiteKey; locale?: Locale } = {},
): Promise<void> {
  const db = runner(payload);
  if (!db) return;
  const where: string[] = [];
  if (options.site) where.push(`site = '${options.site}'`);
  if (options.locale) where.push(`locale = '${options.locale}'`);
  await db.execute(
    sql.raw(`delete from ${TABLE}${where.length ? ` where ${where.join(' and ')}` : ''}`),
  );
}

/** The passages of one document go in together, replacing what was there. */
export async function writeChunks(
  payload: Payload,
  rows: (ChunkRow & { vector: number[] })[],
): Promise<void> {
  const db = runner(payload);
  if (!db || rows.length === 0) return;

  const documents = [...new Set(rows.map((row) => row.documentId))];
  await db.execute(
    sql.raw(
      `delete from ${TABLE} where document_id in (${documents
        .map((id) => `'${id.replace(/'/g, "''")}'`)
        .join(',')})`,
    ),
  );

  const values = rows
    .map((row) => {
      const text = (value: string) => `'${value.replace(/'/g, "''")}'`;
      return `(${text(row.documentId)}, ${text(row.collection)}, ${text(row.site)}, ${text(
        row.locale,
      )}, ${text(row.title)}, ${text(row.path)}, ${text(row.access)}, ${String(
        row.position,
      )}, ${text(row.text)}, ${text(toVectorLiteral(row.vector))}::vector(${String(DIMENSIONS)}))`;
    })
    .join(',\n');

  await db.execute(
    sql.raw(
      `insert into ${TABLE}
        (document_id, collection, site, locale, title, path, access, position, text, vector)
       values ${values}`,
    ),
  );
}

/**
 * The vectors already worked out, by the text they came from.
 *
 * A passage's vector depends on its words and on nothing else, so a reindex
 * after a small edit has a handful to embed and not a thousand.
 */
export async function vectorsByText(payload: Payload): Promise<Map<string, number[]>> {
  const rows = await rowsOf(
    payload,
    sql.raw(`select distinct on (text) text, vector::text as vector from ${TABLE}`),
  );
  return new Map(rows.map((row) => [String(row.text), JSON.parse(String(row.vector)) as number[]]));
}

/** How many passages are stored, for the reindex report. */
export async function countChunks(payload: Payload): Promise<number> {
  const rows = await rowsOf(payload, sql.raw(`select count(*)::int as n from ${TABLE}`));
  return Number(rows[0]?.n ?? 0);
}

/**
 * The nearest passages to a question.
 *
 * One row per document: a long article has many passages and all of them are
 * close to a question about it, so without `distinct on` the first page of
 * results would be the same article five times. The passage kept is the
 * nearest one, which is the one worth showing.
 *
 * Two queries deep, for a reason worth remembering: Postgres requires
 * `distinct on (x)` to be ordered by `x` first, so a `limit` beside it cuts
 * by document id and not by distance. Written as one query it looked right
 * and quietly returned whichever documents happened to have the smallest
 * ids, which is how a search for "zzzqqq" came back with sixty results.
 */
export async function nearestPassages(
  payload: Payload,
  vector: number[],
  options: { sites: SiteKey[]; locale: Locale; limit?: number },
): Promise<SemanticHit[]> {
  const db = runner(payload);
  if (!db || options.sites.length === 0) return [];
  const limit = options.limit ?? 30;
  const literal = toVectorLiteral(vector);
  const hosts = options.sites.map((site) => `'${site}'`).join(',');

  const rows = await rowsOf(
    payload,
    sql.raw(
      // `distinct on` has to be ordered by its own key first, so the limit
      // cannot live in the same query: it would take the rows with the
      // lowest document_id rather than the nearest ones. The nearest
      // passage per document is chosen inside, and the nearest documents
      // are chosen outside.
      //
      // A passage below zero is a question or the keywords an editor wrote:
      // it is how the page was found and not what to print under it, so the
      // page's own first passage is returned in its place.
      //
      // Only pages the index still holds. A page set back to draft leaves
      // the index with the save, and its vectors stay for the day it is
      // published again, so what they belong to is asked for here.
      `select nearest.*, case when nearest.position < 0
           then coalesce((select first.text from ${TABLE} first
             where first.document_id = nearest.document_id and first.position = 0), nearest.title)
           else nearest.text end as shown
       from (
         select distinct on (document_id)
           document_id, collection, site, title, path, access, position, text,
           vector <=> '${literal}'::vector(${String(DIMENSIONS)}) as distance
         from ${TABLE}
         where site in (${hosts}) and locale = '${options.locale}'
           and exists (select 1 from "search"."pages" live
             where live.page = regexp_replace(document_id, '_s[0-9]+$', ''))
         order by document_id, distance
       ) as nearest
       order by distance
       limit ${String(limit)}`,
    ),
  );

  return rows
    .map((row) => ({
      documentId: String(row.document_id),
      collection: String(row.collection),
      site: String(row.site) as SiteKey,
      title: String(row.title),
      path: String(row.path),
      access: String(row.access),
      passage: String(row.shown),
      distance: Number(row.distance),
    }))
    .sort((one, two) => one.distance - two.distance)
    .slice(0, limit);
}
