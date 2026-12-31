import type { Payload } from 'payload';
import { sql } from '@payloadcms/db-postgres';
import { COLLECTION_PATHS } from '../../src/lib/i18n/addresses';
import { gatherRows } from '../../src/lib/content-sheet/rows';
import { seedEnglish } from '../seed/english';
import { seedSearchWords } from '../seed/search-words';
import { applyCorrections, type Correction } from './round-eleven-copy';
import { roundThirteenDrafts } from './round-thirteen-drafts';
import { roundThirteenFacts } from './round-thirteen-facts';
import list from './round-thirteen-copy.json';

export const corrections = list as Correction[];

/**
 * What round thirteen changed in the content of a database that already exists.
 */
export async function roundThirteenCopy(payload: Payload): Promise<void> {
  const rows = await gatherRows(payload);
  // An empty database: the seed that follows brings the new words itself.
  if (!rows.some((row) => row.collection === 'pages')) return;

  await applyCorrections(payload, rows, corrections, 'round-thirteen-copy');
  console.log(`  naslovi za Google: ${String(await seedSearchWords(payload))} strana`);

  await roundThirteenFacts(payload);
  await roundThirteenDrafts(payload);
  // Once more, for the pages that were just made.
  await seedSearchWords(payload);

  // After the Serbian is right: the English is made from it.
  const english = await seedEnglish(payload);
  console.log(
    `  engleski: ${String(english.written)} tekstova u ${String(english.documents)} dokumenata`,
  );
  for (const one of english.theirs) console.log(`  engleski koji ste pisali sami ostaje: ${one}`);

  await bornAreNotChanged(payload);
}

/**
 * "Dopunjeno" on texts nobody touched: the date was written when the row was
 * made. A row changed in its first second is a row that was only made.
 */
async function bornAreNotChanged(payload: Payload): Promise<void> {
  let many = 0;
  const slugs = new Set(['pages', 'categories', ...COLLECTION_PATHS.map((one) => one.collection)]);
  for (const slug of slugs) {
    const table = slug.replace(/-/g, '_').replace(/[A-Z]/g, (one) => `_${one.toLowerCase()}`);
    const done = await payload.db.drizzle.execute(
      sql`update ${sql.identifier(table)} set text_changed_at = null
          where text_changed_at < created_at + interval '2 seconds'`,
    );
    many += done.rowCount ?? 0;
  }
  if (many) console.log(`  datum izmene skinut sa tekstova koje niko nije menjao: ${String(many)}`);
}
