import path from 'node:path';
import { getPayload } from 'payload';
import config from '@payload-config';
import { gatherRows } from '../src/lib/content-sheet/rows';
import { databaseMark } from '../src/lib/content-sheet/locate';
import { NONE, STALE } from '../src/lib/english/words';
import { writeWorkbook } from '../src/lib/content-sheet/workbook';

/**
 * `pnpm content:export [file]` — every text and every price, one per row.
 *
 * The file holds drafts and the answers of the tests, so it is ignored by
 * git: this repository is public.
 */
const file = path.resolve(
  process.argv.slice(2).find((one) => one.endsWith('.xlsx')) ?? 'content-export.xlsx',
);
const payload = await getPayload({ config });
const rows = await gatherRows(payload);
const counts = await writeWorkbook(rows, file, await databaseMark(payload));

console.log(`\n  ${file}\n`);
for (const [tab, count] of counts)
  console.log(`  ${tab.padEnd(14)} ${String(count).padStart(5)} redova`);
const locked = rows.filter((row) => row.leaf.locked);
console.log(`\n  Polja ukupno: ${String(rows.length)}`);
console.log(`  Još sa placeholderom: ${String(rows.filter((row) => row.leaf.placeholder).length)}`);
console.log(
  `  Engleski je zastareo: ${String(rows.filter((row) => row.note === STALE).length)}, nema engleskog: ${String(rows.filter((row) => row.note === NONE).length)}`,
);
console.log(`  Samo za čitanje: ${String(locked.length)}\n`);
for (const row of locked) console.log(`    ${row.title}  ${row.path}: ${row.leaf.locked ?? ''}`);
process.exit(0);
