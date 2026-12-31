import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres';
import { atTheEnd, runWaiting } from '../../scripts/migrate/at-the-end';
import { roundThirteenCopy } from '../../scripts/migrate/round-thirteen-copy';

/**
 * The content of round thirteen, on a database that already exists.
 *
 * It is the last file, and has to stay the last: it is the one that does the
 * work every data migration before it asked for. The next change of shape
 * takes this call with it into a file of its own, after it, and a test
 * checks that the last one has it.
 */
export async function up({ payload }: MigrateUpArgs): Promise<void> {
  atTheEnd('round-thirteen-copy', roundThirteenCopy);
  await runWaiting(payload);
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Copy is not rolled back. A page's earlier text is under "Verzije".
}
