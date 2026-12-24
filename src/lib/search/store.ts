import type { Payload, PayloadRequest } from 'payload';
import { sql } from '@payloadcms/db-postgres';
import { LOCALES, type Locale } from '@/lib/i18n/locales';
import { buildDocuments, type SearchDocument } from './documents';
import { buildIndex, cut, type CutDocument, type Index } from './ranker';
import { ENGLISH_PAIRS } from './english';
import { SEEDED_ROWS, synonymsFrom, type SynonymRow } from './words';

/**
 * What the search by words is made of, and how every process gets it.
 *
 * The text of every page that may be found is in one table, `search.pages`,
 * a row per page and language. Each server process keeps it cut into words
 * in memory, and that is what answers a query.
 *
 * Several processes, one table: before it answers, a process asks the table
 * for its stamp, which is one small query, and reads the rows that changed
 * since it last looked. An editor who publishes a page in one process is
 * therefore found by the next query in any other, and so is a page that
 * was taken down.
 *
 * The rows are derived and nobody edits them, so like the vectors beside
 * them they live in the schema `search`, outside what Payload manages.
 */
const PAGES = '"search"."pages"';

type Runner = { execute: (query: unknown) => Promise<unknown> };

interface Database {
  drizzle?: Runner;
  sessions?: Record<string, { db?: Runner } | undefined>;
}

/**
 * The connection to write on: the save's own transaction when there is one,
 * so that a save that is rolled back takes its index row with it.
 */
async function runner(payload: Payload, req?: PayloadRequest): Promise<Runner | null> {
  const db = payload.db as unknown as Database;
  const id = await req?.transactionID;
  return (
    (id === undefined || id === null ? null : db.sessions?.[String(id)]?.db) ?? db.drizzle ?? null
  );
}

async function rowsOf(db: Runner, query: unknown): Promise<Record<string, unknown>[]> {
  const result = (await db.execute(query)) as { rows?: Record<string, unknown>[] } | undefined;
  return result?.rows ?? [];
}

interface Kept {
  ready: boolean;
  stamp: string;
  rows: Map<string, { stamp: string; locale: Locale; documents: CutDocument[] }>;
  indexes: Map<Locale, Index>;
  loading: Promise<void> | null;
}

/*
 * On `globalThis`, because a page and a route handler can each be given
 * their own copy of this module, and two copies would be the same few
 * megabytes twice.
 */
const HOLDER = Symbol.for('konfirs.search');
const holder = globalThis as unknown as Record<symbol, Kept | undefined>;
const kept: Kept = (holder[HOLDER] ??= {
  ready: false,
  stamp: '',
  rows: new Map(),
  indexes: new Map(),
  loading: null,
});

/**
 * The table on a database that never saw a migration.
 *
 * In development Payload shapes the database itself and runs none, and the
 * site would then answer every search from the plain tables, much worse.
 * The seed calls this, so the quick start ends with a search that works.
 * The same statement as in the migration, and nothing where it has run.
 */
export async function makePagesTable(payload: Payload): Promise<void> {
  const db = await runner(payload);
  if (!db) return;
  await db.execute(
    sql.raw(`
      CREATE SCHEMA IF NOT EXISTS "search";
      CREATE SEQUENCE IF NOT EXISTS "search"."pages_stamp_seq";
      CREATE TABLE IF NOT EXISTS "search"."pages" (
        "page" varchar PRIMARY KEY,
        "collection" varchar NOT NULL,
        "locale" varchar NOT NULL,
        "documents" jsonb NOT NULL,
        "stamp" bigint NOT NULL DEFAULT nextval('"search"."pages_stamp_seq"')
      );
      CREATE INDEX IF NOT EXISTS "pages_stamp_idx" ON "search"."pages" ("stamp");
      CREATE INDEX IF NOT EXISTS "pages_collection_idx" ON "search"."pages" ("collection");`),
  );
}

/** Whether the table is there. A migration makes it, or the seed. */
export async function pagesReady(payload: Payload, req?: PayloadRequest): Promise<boolean> {
  if (kept.ready) return true;
  const db = await runner(payload, req);
  if (!db) return false;
  const [row] = await rowsOf(
    db,
    sql.raw(`select to_regclass('search.pages') is not null as ready`),
  );
  kept.ready = row?.ready === true;
  return kept.ready;
}

/**
 * The index of one language, as the table is right now, or null when there
 * is nothing to search in yet.
 */
export async function currentIndex(payload: Payload, locale: Locale): Promise<Index | null> {
  try {
    if (!(await pagesReady(payload))) return null;
    const db = await runner(payload);
    if (!db) return null;

    // A sum and not the highest stamp: of two saves at the same moment, the
    // one that took the lower number can be the one that lands last.
    const [now] = await rowsOf(
      db,
      sql.raw(`select
        (select count(*)::text || ':' || coalesce(sum(stamp), 0)::text from ${PAGES}) as pages,
        (select count(*)::text || ':' || coalesce(max(updated_at)::text, '') from search_synonyms) as words`),
    );
    const stamp = `${String(now?.pages)} ${String(now?.words)}`;
    // Somebody else's reading may have begun before the change this query
    // has already seen, so it is waited for and then checked.
    if (stamp !== kept.stamp && kept.loading) await kept.loading;
    if (stamp !== kept.stamp) {
      kept.loading ??= load(payload, db, stamp).finally(() => {
        kept.loading = null;
      });
      await kept.loading;
    }
    const index = kept.indexes.get(locale);
    return index && index.pages.length > 0 ? index : null;
  } catch (error) {
    payload.logger.error({ err: error, msg: 'Search: the index could not be read' });
    return null;
  }
}

/** Reads what changed and puts the indexes together again. */
async function load(payload: Payload, db: Runner, stamp: string): Promise<void> {
  const list = await rowsOf(db, sql.raw(`select page, stamp::text as stamp from ${PAGES}`));
  const wanted = new Map(list.map((row) => [String(row.page), String(row.stamp)]));
  for (const page of kept.rows.keys()) if (!wanted.has(page)) kept.rows.delete(page);

  const changed = [...wanted].filter(([page, one]) => kept.rows.get(page)?.stamp !== one);
  if (changed.length > 0) {
    const found = await rowsOf(
      db,
      sql`select page, locale, stamp::text as stamp, documents from search.pages
        where page in (select jsonb_array_elements_text(${JSON.stringify(changed.map(([page]) => page))}::jsonb))`,
    );
    for (const row of found) {
      kept.rows.set(String(row.page), {
        stamp: String(row.stamp),
        locale: String(row.locale) as Locale,
        documents: (row.documents as SearchDocument[]).map(cut),
      });
    }
  }

  const words = synonymsFrom(await synonymRows(payload));
  for (const locale of LOCALES) {
    const documents = [...kept.rows.values()]
      .filter((row) => row.locale === locale)
      .flatMap((row) => row.documents);
    kept.indexes.set(
      locale,
      buildIndex(documents, locale === 'en' ? [...words, ...ENGLISH_PAIRS] : words, locale),
    );
  }
  kept.stamp = stamp;
}

/**
 * The synonyms as Veljko has them, with the seeded list behind them.
 *
 * An empty collection means a database nobody has edited yet, not a
 * decision that there should be none.
 */
async function synonymRows(payload: Payload): Promise<SynonymRow[]> {
  const found = await payload
    .find({
      collection: 'searchSynonyms',
      limit: 0,
      depth: 0,
      overrideAccess: true,
      pagination: false,
    })
    .catch(() => null);
  return found?.docs.length ? found.docs : SEEDED_ROWS;
}

function byPage(documents: SearchDocument[]): Map<string, SearchDocument[]> {
  const pages = new Map<string, SearchDocument[]>();
  for (const document of documents) {
    const list = pages.get(document.page);
    if (list) list.push(document);
    else pages.set(document.page, [document]);
  }
  return pages;
}

/** Written only where something changed, so an idle rewrite rebuilds nothing. */
async function write(db: Runner, documents: SearchDocument[]): Promise<void> {
  const rows = [...byPage(documents)].map(([page, list]) => ({
    page,
    collection: list[0]!.collection,
    locale: list[0]!.locale,
    documents: list,
  }));
  for (let start = 0; start < rows.length; start += 200) {
    await db.execute(sql`
      insert into search.pages (page, collection, locale, documents)
      select page, collection, locale, documents
      from jsonb_to_recordset(${JSON.stringify(rows.slice(start, start + 200))}::jsonb)
        as given(page text, collection text, locale text, documents jsonb)
      on conflict (page) do update
        set collection = excluded.collection, locale = excluded.locale,
            documents = excluded.documents, stamp = nextval('search.pages_stamp_seq')
        where search.pages.documents is distinct from excluded.documents`);
  }
}

/** The rows of these pages, replaced by these documents. None means gone. */
export async function writePages(
  payload: Payload,
  pages: string[],
  documents: SearchDocument[],
  req?: PayloadRequest,
): Promise<void> {
  const db = await runner(payload, req);
  if (!db || !(await pagesReady(payload, req))) return;
  const present = new Set(documents.map((document) => document.page));
  const gone = pages.filter((page) => !present.has(page));
  if (gone.length > 0) {
    await db.execute(
      sql`delete from search.pages
        where page in (select jsonb_array_elements_text(${JSON.stringify(gone)}::jsonb))`,
    );
  }
  await write(db, documents);
}

/** Every row of one kind of content, replaced together. */
export async function writeCollection(
  payload: Payload,
  collection: string,
  documents: SearchDocument[],
  req?: PayloadRequest,
): Promise<void> {
  const db = await runner(payload, req);
  if (!db || !(await pagesReady(payload, req))) return;
  await write(db, documents);
  const pages = JSON.stringify([...byPage(documents).keys()]);
  await db.execute(
    sql`delete from search.pages where collection = ${collection}
      and page not in (select jsonb_array_elements_text(${pages}::jsonb))`,
  );
}

/**
 * The whole table, brought level with the content. Returns how many
 * documents are in it, or null when there is no table to write to.
 */
export async function replaceAll(
  payload: Payload,
  documents: SearchDocument[],
): Promise<number | null> {
  const db = await runner(payload);
  if (!db || !(await pagesReady(payload))) return null;
  const pages = [...byPage(documents).keys()];
  await write(db, documents);
  await db.execute(
    sql`delete from search.pages
      where page not in (select jsonb_array_elements_text(${JSON.stringify(pages)}::jsonb))`,
  );
  return documents.length;
}

/** Everything read again from the content, for the button and the start. */
export async function rebuild(payload: Payload): Promise<number | null> {
  return replaceAll(payload, await buildDocuments(payload));
}

/** How many pages and sections can be found, or null when it cannot be read. */
export async function indexStatus(
  payload: Payload,
): Promise<{ pages: number; documents: number } | null> {
  try {
    const db = await runner(payload);
    if (!db || !(await pagesReady(payload))) return null;
    const [row] = await rowsOf(
      db,
      sql.raw(`select count(*)::int as pages,
        coalesce(sum(jsonb_array_length(documents)), 0)::int as documents from ${PAGES}`),
    );
    return { pages: Number(row?.pages ?? 0), documents: Number(row?.documents ?? 0) };
  } catch {
    return null;
  }
}
