import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres';
import { atTheEnd } from '../../scripts/migrate/at-the-end';
import { firstVersions } from '../../scripts/migrate/first-versions';
import { roundTenDrafts } from '../../scripts/migrate/round-ten-drafts';

/**
 * The drafts of round ten, on a database that already exists.
 *
 * They go in only where the seed's own marker still stands, and the pages
 * they go into come off the site until Veljko has read them. Before that,
 * what stands today is written down as the first version of everything that
 * keeps its history from this round on.
 */
export async function up(_args: MigrateUpArgs): Promise<void> {
  atTheEnd('first-versions', firstVersions);
  atTheEnd('round-ten-drafts', roundTenDrafts);
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Copy is not rolled back. A page's earlier text is under "Verzije".
}
