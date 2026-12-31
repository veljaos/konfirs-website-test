import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres';
import { atTheEnd } from '../../scripts/migrate/at-the-end';
import { roundTwelveCopy } from '../../scripts/migrate/round-twelve-copy';

/**
 * The content of round twelve, on a database that already exists.
 */
export async function up(_args: MigrateUpArgs): Promise<void> {
  atTheEnd('round-twelve-copy', roundTwelveCopy);
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Copy is not rolled back. A page's earlier text is under "Verzije".
}
