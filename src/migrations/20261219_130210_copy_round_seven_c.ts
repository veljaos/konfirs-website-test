import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres';
import { atTheEnd } from '../../scripts/migrate/at-the-end';
import { roundSevenCCopy } from '../../scripts/migrate/round-seven-c-copy';

/**
 * Round 7c's data changes, applied to a database that already exists.
 *
 * A file of its own, because Payload records which migrations have run and
 * `20261219_130200_copy_rounds_five_to_seven` has: adding this round's
 * migration to that list would change nothing on a database that has
 * already seen it. The same will be true of the next round.
 *
 * It takes POPDV out of the one sentence that asked for it, moves every
 * Rečnik definition into the field of its own that round 7c gave it, and
 * ticks the box on the two pages that must not go live half written.
 */
export async function up(_args: MigrateUpArgs): Promise<void> {
  atTheEnd('round-seven-c-copy', roundSevenCCopy);
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Copy is not rolled back: POPDV is abolished whichever way the schema
  // goes, and a definition that has moved into its own field belongs there.
}
