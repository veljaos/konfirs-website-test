import { getPayload } from 'payload';
import config from '@payload-config';
import { counts, setSeedMode } from './helpers';
import { seedAcademy } from './academy';
import { seedCodeLists } from './code-lists';
import { seedSearch } from './search';
import { makePagesTable, rebuild } from '../../src/lib/search/store';
import { seedSearchFields } from './search-fields';
import { seedCatalogue } from './catalogue';
import { linkEmploymentDocuments, seedContent } from './content';
import { collectRefs } from './refs';
import { seedPages } from './pages';
import { seedSearchWords } from './search-words';
import { seedEnglish } from './english';
import { seedEnglishChrome } from './chrome-en';
import { seedSettings } from './settings';
import { seedTaxonomy } from './taxonomy';
import { seedUsers } from './users';
import { seedGuidedForms } from './guided-forms';
import { seedPrograms } from './programs';

/**
 * `pnpm seed` fills an empty database with everything a reviewer needs in
 * order to see the platform: five hosts with navigation and footers, every
 * marketing page from brief 7, the taxonomy behind them, articles, documents,
 * calculators and two accounts.
 *
 * It creates and it never overwrites. Run it again and every row that is
 * already there is kept exactly as it stands, because a second run happens on
 * a database somebody has been working in: an edited page, a corrected
 * holiday, a changed password. Nothing seeded is a promise either: every
 * piece of copy is marked `[PLACEHOLDER]`, and a placeholder is read in the
 * admin only.
 *
 * Flags:
 *   --production      required when NODE_ENV is production, and even then the
 *                     run stays create-only.
 *   --with-samples    the two sample trainings. Off in production unless asked
 *                     for, on everywhere else.
 *   --reset-samples   development only: refresh the rows marked `sample`.
 */
// `payload run` evaluates the module and exits; it does not wait for a
// promise started with a bare call. The work is therefore awaited at the top
// level, which keeps module evaluation open until the seed has finished.
interface Flags {
  production: boolean;
  withSamples: boolean;
  resetSamples: boolean;
}

function flagsFrom(argv: string[]): Flags {
  // Two ways in, because `payload run` keeps the arguments only when they
  // come after a bare `--` (the `seed` script ends with one), and a shell
  // that cannot pass them at all still has the environment.
  const has = (name: string) => {
    if (argv.includes(`--${name}`)) return true;
    const key = `SEED_${name.toUpperCase().replaceAll('-', '_')}`;
    const value = process.env[key];
    return value === '1' || value === 'true';
  };
  const live = process.env.NODE_ENV === 'production';
  return {
    production: has('production'),
    withSamples: has('with-samples') || !live,
    resetSamples: has('reset-samples'),
  };
}

async function main(): Promise<void> {
  const flags = flagsFrom(process.argv);
  const live = process.env.NODE_ENV === 'production';

  if (live && !flags.production) {
    throw new Error(
      'NODE_ENV is production. Run the seed with --production if you mean to fill ' +
        'this database. It will still only create what is missing, and it will not ' +
        'touch a row that already exists.',
    );
  }
  if (live && flags.resetSamples) {
    throw new Error('--reset-samples is for development. It is refused in production.');
  }
  if (flags.resetSamples) setSeedMode('reset-samples');

  const payload = await getPayload({ config });

  console.log(
    flags.resetSamples
      ? 'Seeding Konfirs. Existing rows are kept; sample rows are refreshed.\n'
      : 'Seeding Konfirs. Existing rows are kept exactly as they are.\n',
  );

  const { adminId } = await seedUsers(payload);
  void adminId;

  await seedSettings(payload);
  // The same frame in English, written only where nobody has written it.
  await seedEnglishChrome(payload);
  console.log('  settings, calculator parameters and deadlines');

  const taxonomy = await seedTaxonomy(payload);
  console.log('  categories, series, authors, industries, glossary');

  await seedContent(payload, taxonomy);
  console.log('  services, proof, documents, knowledge base, calculators, articles, events');

  if (flags.withSamples) {
    await seedAcademy(payload);
    console.log('  two sample trainings, with lessons, tests and document templates');
  } else {
    console.log('  sample trainings skipped (pass --with-samples to create them)');
  }

  await seedCodeLists(payload);
  console.log('  code lists');

  await seedPrograms(payload);
  await seedGuidedForms(payload);
  console.log('  programs');

  await seedSearch(payload);
  console.log('  search synonyms');

  await seedCatalogue(payload);
  console.log('  products, packages and prices');

  const refs = await collectRefs(payload, taxonomy);
  await seedPages(payload, refs);
  await linkEmploymentDocuments(payload);
  console.log('  pages, for all five hosts');

  console.log(`  titles for Google, ${String(await seedSearchWords(payload))} pages`);

  // After every Serbian text there is: the English is made from it.
  const english = await seedEnglish(payload);
  console.log(`  english, ${String(english.written)} texts`);

  // Last, because it reads every document that the run has just written.
  await seedSearchFields(payload);

  // And after it the table the search answers from, which on a database
  // made by `pnpm dev` no migration has made.
  await makePagesTable(payload);
  const found = await rebuild(payload);
  console.log(`  search, ${String(found ?? 0)} pages and sections`);

  console.log('\nWhat this run did:');
  const names = Object.keys(counts).sort();
  const width = Math.max(...names.map((name) => name.length));
  for (const name of names) {
    const entry = counts[name];
    if (!entry) continue;
    const refreshed = entry.refreshed ? `, ${entry.refreshed} refreshed` : '';
    console.log(`  ${name.padEnd(width)}  ${entry.created} new, ${entry.kept} kept${refreshed}`);
  }

  console.log(
    [
      '',
      'What is still seeded rather than confirmed shows as [PLACEHOLDER], and a',
      'placeholder is never rendered to a visitor: it is read in the admin only.',
      'The open ones are the Liro Business Apps prices, the 2027 tax parameters, the',
      'biography, the partner and handover terms, and the retention periods.',
      'Testimonials and case studies stay hidden until a row is marked confirmed.',
      'docs/DATA-NEEDED.md is the whole list; nothing seeded here is a promise.',
      '',
    ].join('\n'),
  );
}

try {
  await main();
} catch (error) {
  console.error(error);
  process.exit(1);
}
