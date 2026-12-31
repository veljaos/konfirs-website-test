import type { Payload } from 'payload';
import { sql } from '@payloadcms/db-postgres';
import { COLLECTION_PATHS } from '../../src/lib/i18n/addresses';

/**
 * What round thirteen changed in the content of a database that already exists.
 */
export async function roundThirteenCopy(payload: Payload): Promise<void> {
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
