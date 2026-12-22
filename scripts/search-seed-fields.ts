import { getPayload } from 'payload';
import config from '@payload-config';
import { PAGE_METADATA } from '../src/lib/search/metadata';
import { fillSearchFields } from './seed/search-fields';

/**
 * `pnpm search:seed-fields` — the first keywords and questions, for a
 * database that was seeded before there were any. Then it reindexes.
 *
 * Only empty fields are filled, so running it twice does nothing the
 * second time, and it says what it left alone and why.
 *
 * `pnpm search:seed-fields --replace-guesses` also replaces the keywords an
 * earlier seed guessed, where nobody has touched them since.
 */
const payload = await getPayload({ config });
const report = await fillSearchFields(payload, {
  replaceGuesses: process.argv.includes('--replace-guesses'),
});

const list = (title: string, rows: string[]) => {
  if (!rows.length) return;
  console.log(`\n  ${title} (${String(rows.length)}):`);
  for (const row of rows) console.log(`    ${row}`);
};

console.log(`\n  Strana u fajlu: ${String(Object.keys(PAGE_METADATA).length)}`);
list(
  'Upisano',
  report.filled.map(
    (one) => `${one.key}  ključnih reči ${String(one.keywords)}, pitanja ${String(one.questions)}`,
  ),
);
if (report.named) {
  console.log(`\n  Drugi nazivi iz sinonima, na još ${String(report.named)} dokumenata.`);
}
list('Već popunjeno, ostavljeno kako jeste', report.kept);
list('Ključne reči je pogodio raniji seme; --replace-guesses ih menja boljim', report.guesses);
list('Ima nacrt preko objavljene strane, ostavljeno', report.open);
list('Strana je u kodu, reči čita indeks iz fajla', report.inCode);
list('Nema takve strane, preskočeno', report.unresolved);
console.log('');

await import('./reindex');
process.exit(0);
