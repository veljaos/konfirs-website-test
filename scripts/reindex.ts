import { getPayload } from 'payload';
import config from '@payload-config';
import { buildDocuments } from '../src/lib/search/documents';
import { meiliConfigured, replaceAll } from '../src/lib/search/meili';

/**
 * `pnpm reindex` — build the search index from the database.
 *
 * Run it after a seed, after a bulk import, and after anything that changed
 * content outside the admin. Day to day the index keeps itself up to date
 * through the collection hooks; this is the one that makes it right again
 * when it has drifted.
 */
async function main(): Promise<void> {
  if (!meiliConfigured()) {
    console.log('\n  MEILI_HOST is not set. There is no index to fill.');
    console.log('  Search still works: it falls back to the database.\n');
    return;
  }

  const payload = await getPayload({ config });
  console.log('Reading the content.');
  const documents = await buildDocuments(payload);

  const counts = new Map<string, number>();
  for (const document of documents) {
    counts.set(document.collection, (counts.get(document.collection) ?? 0) + 1);
  }

  const written = await replaceAll(documents);
  if (written === null) {
    console.log('\n  MEILI_MASTER_KEY is not set, so nothing could be written.\n');
    return;
  }

  console.log('');
  for (const [collection, count] of [...counts].sort()) {
    console.log(`  ${String(count).padStart(5)}  ${collection}`);
  }
  console.log(`  ${String(written).padStart(5)}  in the index\n`);
}

try {
  await main();
} catch (error) {
  console.error(error);
  process.exit(1);
}
