import { getPayload } from 'payload';
import config from '@payload-config';
import { importWishes, type Outcome } from '../src/lib/content-sheet/apply';
import roundEleven from './migrate/round-eleven-copy.json';
import roundTwelve from './migrate/round-twelve-copy.json';
import roundThirteen from './migrate/round-thirteen-copy.json';
import { unchanged } from '../src/lib/content-sheet/rich-text';
import { readMark, readWorkbook, tidy } from '../src/lib/content-sheet/workbook';

/**
 * `pnpm content:import <file> [--dry-run]` — the filled-in rows, back.
 *
 * Only a row with something under "Novi tekst" does anything. The dry run
 * prints what would change; the real one writes it, one version per
 * document and language, and every one can be undone in the admin.
 */
const file = process.argv.slice(2).find((one) => one.endsWith('.xlsx'));
const dryRun = process.argv.includes('--dry-run');
if (!file) {
  console.error('  Kaži koji fajl:  pnpm content:import content-export.xlsx --dry-run');
  process.exit(2);
}

const wishes = await readWorkbook(file);
const payload = await getPayload({ config });
const outcomes = await importWishes(payload, wishes, {
  dryRun,
  read: true,
  database: await readMark(file),
  ours: {
    texts: [
      ...roundEleven.map((one) => ({ round: 11, ...one })),
      ...roundTwelve.map((one) => ({ round: 12, ...one })),
      ...roundThirteen.map((one) => ({ round: 13, ...one })),
    ],
    places: [
      // Prices moved out of the pages, the trainings and the services into the
      // catalogue, and are on the tab "Cene" as rows of their own.
      { round: 13, collection: 'pages', locale: null, path: /:priceList\]\.(plans|extras|note)/ },
      { round: 13, collection: 'courses', locale: null, path: /^priceNet$/ },
      { round: 13, collection: 'servicePrices', locale: null, path: /^(client|regular)Price$/ },
      { round: 13, collection: 'plans', locale: null, path: /^price$/ },
      // The price of a service and two copies of a membership number are gone.
      { round: 11, collection: 'services', locale: null, path: /^pricing\b/ },
      { round: 11, collection: 'academy', locale: null, path: /^membershipNumber$/ },
      { round: 11, collection: 'pages', locale: null, path: /:teamSection\]\.people.*\.licence$/ },
      // English labels stood beside the wrong links and were put back.
      {
        round: 11,
        collection: 'siteSettings',
        locale: 'en',
        path: /^sites\[\d+\]\.(nav|footerColumns)\[/,
      },
    ],
  },
});

const lines = (sign: string, value: string) =>
  value
    .split('\n')
    .map((line) => `      ${sign} ${line}`)
    .join('\n');

/** Only the lines that differ. A long article would otherwise be printed twice. */
function difference(before: string, after: string): string {
  const old = before.split('\n');
  const now = after.split('\n');
  const pairs = unchanged(old, now);
  const kept = new Set(pairs.values());
  const gone = old.filter((line, index) => !kept.has(index) && line);
  const come = now.filter((line, index) => !pairs.has(index) && line);
  const rest = [...pairs.keys()].filter((index) => now[index]).length;
  return [
    ...(gone.length || !come.length ? [lines('-', gone.join('\n'))] : []),
    ...(come.length ? [lines('+', come.join('\n'))] : []),
    ...(rest ? [`        (${String(rest)} redova teksta ostaje isto)`] : []),
  ].join('\n');
}

function show(one: Outcome): void {
  const { wish } = one;
  const id = wish.id === null ? '' : ` ${String(wish.id)}`;
  console.log(
    `\n  ${wish.tab}, red ${String(wish.line)}: ${wish.collection}${id}  ${wish.path}  [${wish.locale ?? 'svi'}]`,
  );
  for (const note of one.notes) console.log(`      ! ${note}`);
  if (one.state === 'refused' && one.found !== null && one.found !== wish.current) {
    console.log(`      U izvozu je pisalo:\n${lines(' ', wish.current)}`);
    console.log(`      Sada piše:\n${lines(' ', one.found)}`);
    console.log(`      Tražili ste:\n${lines(' ', wish.next)}`);
    return;
  }
  console.log(difference(tidy(one.found ?? wish.current), wish.next));
}

const of = (state: Outcome['state']) => outcomes.filter((one) => one.state === state);
const ready = of('ready');
const refused = of('refused');

if (ready.length) console.log(dryRun ? '\nMenja se:' : '\nPromenjeno:');
ready.forEach(show);
// Ours first and on their own: they are not a disagreement with anybody, the
// new text only has to be written again over the corrected sentence.
const ours = refused.filter((one) => one.round);
const others = refused.filter((one) => !one.round);
if (ours.length) {
  console.log('\nOdbijeno jer smo tekst promenili mi, posle izvoza (runda piše uz svaki red):');
  ours.forEach(show);
}
if (others.length) {
  console.log(`\nOdbijeno${ours.length ? ' iz drugih razloga' : ''}, ostaje kako jeste:`);
  others.forEach(show);
}

console.log(
  `\n  Popunjenih redova: ${String(wishes.length)}. ` +
    `${dryRun ? 'Za upis' : 'Upisano'}: ${String(ready.length)}. ` +
    `Već tako piše: ${String(of('same').length)}. Odbijeno: ${String(refused.length)}` +
    `${ours.length ? `, od toga ${String(ours.length)} zbog naših izmena` : ''}.`,
);
if (dryRun) console.log('  Ovo je bila proba, ništa nije upisano.');
console.log('');
process.exit(refused.length ? 1 : 0);
