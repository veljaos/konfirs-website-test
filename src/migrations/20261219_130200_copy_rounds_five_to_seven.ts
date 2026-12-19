import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres';
import { MIGRATIONS } from '../../scripts/migrate';

/**
 * The copy decisions of rounds five to seven, applied to a database that
 * already exists.
 *
 * The seed only ever creates, which is right: it must not overwrite what
 * Veljko has written. The consequence is that every sentence we changed or
 * retired since a database was first seeded is still in that database. The
 * one-time data migrations under `scripts/migrate` do the rewriting, and
 * until now they only ran when somebody typed `pnpm migrate:data`, which is
 * not part of a deploy. So Veljko kept reading copy we had taken out months
 * before.
 *
 * This makes them part of the one command that always runs. Each of them is
 * safe to run twice and changes nothing it has already changed, so running
 * the whole list here costs a few seconds and leaves nothing behind.
 *
 * A data migration added after this one needs a migration file of its own,
 * for the same reason: Payload records which migrations have run, and this
 * one has.
 */
/**
 * The ones this migration was written for, by name.
 *
 * It used to run the whole of `MIGRATIONS`, which meant that a migration
 * added in a later round ran twice on a fresh database: once here, because
 * the list is read at run time, and once in its own file. Naming them keeps
 * this migration what it says it is.
 */
const UP_TO_ROUND_SEVEN_B = [
  'office-not-portfolio',
  'remask-signer-names',
  'one-number-per-proforma',
  'no-talk-about-phones',
  'round-six-copy',
  'round-seven-chrome',
  'round-seven-copy',
  'independence-test',
  'instructor-on-trainings',
  'touch-demo',
  'round-seven-b-copy',
];

export async function up({ payload }: MigrateUpArgs): Promise<void> {
  for (const name of UP_TO_ROUND_SEVEN_B) {
    const one = MIGRATIONS.find((two) => two.name === name);
    if (!one) continue;
    payload.logger.info(`Tekst: ${one.name} — ${one.what}`);
    await one.run(payload);
  }
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Copy is not rolled back. The sentences these migrations removed were
  // removed on purpose, and putting them back would publish them again.
}
