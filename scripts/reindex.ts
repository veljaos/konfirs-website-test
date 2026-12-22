import { getPayload } from 'payload';
import type { Payload } from 'payload';
import config from '@payload-config';
import {
  buildDocuments,
  pagesWithoutOwnDocument,
  type SearchDocument,
} from '../src/lib/search/documents';
import {
  meiliConfigured,
  replaceAll,
  synonymsFrom,
  SEEDED_SYNONYMS,
} from '../src/lib/search/meili';
import { askedChunks, chunksOf } from '../src/lib/search/chunks';
import { BATCH, embedTexts, embeddingsConfigured } from '../src/lib/search/embed';
import {
  clearChunks,
  countChunks,
  vectorsByText,
  vectorsReady,
  writeChunks,
} from '../src/lib/search/vectors';

/**
 * `pnpm reindex` — build the search index from the database.
 *
 * Two indexes now, and each can be absent without the other failing. The
 * lexical one is Meilisearch; the semantic one is passages and their vectors
 * in Postgres, which is what makes a question in plain language find the
 * article that answers it.
 *
 * Run it after a seed, after a bulk import, and after anything that changed
 * content outside the admin. Day to day the lexical index keeps itself up to
 * date through the collection hooks; the vectors are rebuilt here, because
 * embedding a document costs real CPU and doing it inside a save would make
 * every save in the admin wait for it.
 */
async function main(): Promise<void> {
  const payload = await getPayload({ config });
  console.log('Reading the content.');
  const documents = await buildDocuments(payload);

  // Said aloud and failed on, because nothing else would notice: a page
  // with only sections in the index is a page whose keywords and questions
  // have nowhere to be.
  const bare = pagesWithoutOwnDocument(documents);
  if (bare.length) {
    throw new Error(`Pages without exactly one document of their own: ${bare.join(', ')}`);
  }

  const counts = new Map<string, number>();
  for (const document of documents) {
    counts.set(document.collection, (counts.get(document.collection) ?? 0) + 1);
  }

  console.log('');
  for (const [collection, count] of [...counts].sort()) {
    console.log(`  ${String(count).padStart(5)}  ${collection}`);
  }

  if (!meiliConfigured()) {
    console.log('\n  MEILI_HOST is not set, so there is no lexical index to fill.');
    console.log('  Search still works: it falls back to the database.');
  } else {
    const written = await replaceAll(documents, await synonyms(payload));
    if (written === null) {
      console.log('\n  MEILI_MASTER_KEY is not set, so nothing could be written.');
    } else {
      console.log(`  ${String(written).padStart(5)}  in the lexical index`);
    }
  }

  await embedAll(payload, documents);
  console.log('');
}

/**
 * The synonyms as Veljko has them, with the seeded list behind them.
 *
 * An empty collection means a database nobody has edited yet, not a
 * decision that there should be no synonyms, so the built-in list stands
 * until the first row is written.
 */
async function synonyms(payload: Payload): Promise<Record<string, string[]>> {
  const found = await payload
    .find({
      collection: 'searchSynonyms' as never,
      limit: 500,
      depth: 0,
      overrideAccess: true,
      pagination: false,
    })
    .catch(() => null);
  const rows = (found?.docs ?? []) as { term?: unknown; synonyms?: unknown; both?: unknown }[];
  return rows.length ? synonymsFrom(rows) : SEEDED_SYNONYMS;
}

/**
 * The passages and their vectors.
 *
 * Done in one pass, in batches the worker accepts, with the count printed as
 * it goes: on real content this is minutes rather than seconds, and a
 * command that prints nothing for four minutes looks hung.
 */
async function embedAll(payload: Payload, documents: SearchDocument[]): Promise<void> {
  if (!embeddingsConfigured()) {
    console.log('\n  EMBEDDING_URL is not set, so there are no vectors.');
    console.log('  Search still works: it is then the lexical half alone.');
    return;
  }
  if (!(await vectorsReady(payload))) {
    console.log('\n  The search_chunks table is not there. Run the migrations first.');
    return;
  }

  console.log('\n  Cutting the text into passages and embedding them.');
  const rows: {
    documentId: string;
    collection: string;
    site: SearchDocument['site'];
    locale: SearchDocument['locale'];
    title: string;
    path: string;
    access: string;
    position: number;
    text: string;
  }[] = [];

  for (const document of documents) {
    for (const chunk of [
      ...chunksOf(document.title, document.body, document.excerpt),
      ...askedChunks(document.title, document.questions, document.keywords),
    ]) {
      rows.push({
        documentId: document.id,
        collection: document.collection,
        site: document.site,
        locale: document.locale,
        title: document.title,
        path: document.path,
        access: document.access,
        position: chunk.position,
        text: chunk.text,
      });
    }
  }

  // A passage that has not changed keeps its vector. `--fresh` works them
  // all out again, which is what a new model needs.
  const known = process.argv.includes('--fresh')
    ? new Map<string, number[]>()
    : await vectorsByText(payload);
  const missing = [...new Set(rows.map((row) => row.text))].filter((text) => !known.has(text));
  console.log(
    `  ${String(rows.length)} passages, ${String(missing.length)} of them new or changed.`,
  );

  let done = 0;
  for (let start = 0; start < missing.length; start += BATCH) {
    const slice = missing.slice(start, start + BATCH);
    const vectors = await embedTexts(slice);
    if (!vectors) {
      console.log('  The embedding worker stopped answering. The old vectors are still there.');
      return;
    }
    slice.forEach((text, index) => known.set(text, vectors[index] ?? []));
    done += slice.length;
    if (done % (BATCH * 5) === 0 || done === missing.length) {
      console.log(`  ${String(done).padStart(5)} / ${String(missing.length)} embedded`);
    }
  }

  // Cleared only once everything is worked out, so a worker that stops
  // halfway leaves the search as it was.
  await clearChunks(payload);
  // In whole documents: writing a document's passages replaces what it had.
  const byDocument = new Map<string, typeof rows>();
  for (const row of rows) {
    const list = byDocument.get(row.documentId) ?? [];
    list.push(row);
    byDocument.set(row.documentId, list);
  }
  let batch: typeof rows = [];
  const flush = async () => {
    await writeChunks(
      payload,
      batch.map((row) => ({ ...row, vector: known.get(row.text) ?? [] })),
    );
    batch = [];
  };
  for (const list of byDocument.values()) {
    batch.push(...list);
    if (batch.length >= 100) await flush();
  }
  await flush();

  console.log(`  ${String(await countChunks(payload)).padStart(5)}  passages with a vector`);
}

try {
  await main();
} catch (error) {
  console.error(error);
  process.exit(1);
}
