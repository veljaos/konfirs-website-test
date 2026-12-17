import payload from 'payload';
import { MIGRATIONS } from './index';

/**
 * `pnpm migrate:data` runs every one-time migration; with a name, only that
 * one. Each says what it changed, and running it twice changes nothing the
 * second time.
 */
const wanted = process.argv.slice(2).filter((argument) => !argument.startsWith('-'));
const list = wanted.length > 0 ? MIGRATIONS.filter((one) => wanted.includes(one.name)) : MIGRATIONS;

if (list.length === 0) {
  console.error('Nijedna migracija se ne zove tako. Postoje:');
  for (const one of MIGRATIONS) console.error(`  ${one.name}  ${one.what}`);
  process.exit(1);
}

for (const one of list) {
  console.log(`\n${one.name}: ${one.what}`);
  await one.run(payload as never);
}

console.log('\nGotovo.');
process.exit(0);
