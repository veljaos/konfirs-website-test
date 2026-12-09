import { getPayload } from 'payload';
import config from '@payload-config';
import { closeAbandonedAttempts } from '../../src/lib/academy/exam/sweep';

/**
 * `pnpm exam:sweep` — close the test attempts nobody came back to.
 *
 * The same work the hourly job does, by hand. It is here for the two times
 * that matters: after the server has been down for a while and the queue
 * never ran, and when somebody wants to see what the sweep would do before
 * trusting it.
 *
 * It grades what was already saved. A flagged attempt still goes to the
 * review queue for a person to read, and nothing here fails anybody.
 */
async function main(): Promise<void> {
  const payload = await getPayload({ config });
  const result = await closeAbandonedAttempts(payload);

  console.log(`\n  ${String(result.closed)} abandoned attempts closed.`);
  if (result.failed) console.log(`  ${String(result.failed)} would not close; see the log above.`);
  console.log('');
}

await main();
process.exit(0);
