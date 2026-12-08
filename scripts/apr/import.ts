import { getPayload } from 'payload';
import config from '@payload-config';
import { importRegister } from '../../src/lib/apr/import';

/**
 * `pnpm apr:import` — refresh the local copy of the APR company register.
 *
 * The work itself is in `src/lib/apr/import.ts`, because the same import
 * also runs as a scheduled job on the server. This is the hand crank: it is
 * what a freshly set up machine runs once, before the first month is up.
 *
 * Pass a path to use a file already on disk:
 *   pnpm apr:import ./apr.json
 */

const payload = await getPayload({ config });
const result = await importRegister(payload, {
  from: process.argv[2],
  log: (line) => {
    console.log(line);
  },
});

console.log(`  ${result.written.toLocaleString('sr-RS')} companies written`);
if (result.removed) {
  console.log(`  ${result.removed.toLocaleString('sr-RS')} no longer in the register`);
}
console.log('');
process.exit(0);
