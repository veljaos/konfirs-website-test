import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres';
import { atTheEnd } from '../../scripts/migrate/at-the-end';
import { roundElevenCopy } from '../../scripts/migrate/round-eleven-copy';

/**
 * The corrected texts of round eleven, on a database that already exists.
 *
 * It says what it wants done; the last file in this folder does it.
 */
export async function up(_args: MigrateUpArgs): Promise<void> {
  atTheEnd('round-eleven-copy', roundElevenCopy);
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Copy is not rolled back. A page's earlier text is under "Verzije".
}
