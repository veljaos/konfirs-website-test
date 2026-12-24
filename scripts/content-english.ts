import { writeFileSync } from 'node:fs';
import { getPayload } from 'payload';
import config from '@payload-config';
import { seedEnglish } from './seed/english';

/**
 * `pnpm content:english [--write] [file.json]`
 *
 * Says which Serbian sentences have no English, and with a file name writes
 * them there. `--write` puts in whatever the table already has.
 */
const payload = await getPayload({ config });
const run = await seedEnglish(payload, { dryRun: !process.argv.includes('--write') });
const file = process.argv.slice(2).find((one) => one.endsWith('.json'));
if (file) writeFileSync(file, `${JSON.stringify(Object.fromEntries(run.missing), null, 2)}\n`);
else for (const [text, where] of run.missing) console.log(`  ${where}: ${text}`);
console.log(
  `\n  Bez engleskog: ${String(run.missing.size)}. Upisano tekstova: ${String(run.written)}, ` +
    `dokumenata: ${String(run.documents)}. Ručno napisano i ostavljeno: ${String(run.theirs.length)}.`,
);
for (const one of run.theirs) console.log(`    ${one}`);
process.exit(0);
