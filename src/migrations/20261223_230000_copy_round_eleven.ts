import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres';
import { roundElevenCopy } from '../../scripts/migrate/round-eleven-copy';

/**
 * The corrected texts of round eleven, on a database that already exists.
 * It stands after every change of shape in this round, because it reads the
 * content the way the application does.
 */
export async function up({ payload }: MigrateUpArgs): Promise<void> {
  payload.logger.info('Tekst: round-eleven-copy');
  await roundElevenCopy(payload);
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Copy is not rolled back. A page's earlier text is under "Verzije".
}
