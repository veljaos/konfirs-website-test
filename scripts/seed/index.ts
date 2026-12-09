import { getPayload } from 'payload';
import config from '@payload-config';
import { counts } from './helpers';
import { seedAcademy } from './academy';
import { seedCodeLists } from './code-lists';
import { seedCommerce } from './commerce';
import { seedContent } from './content';
import { collectRefs } from './refs';
import { seedPages } from './pages';
import { seedSettings } from './settings';
import { seedTaxonomy } from './taxonomy';
import { seedUsers } from './users';

/**
 * `pnpm seed` fills an empty database with everything a reviewer needs in
 * order to see the platform: five hosts with navigation and footers, every
 * marketing page from brief 7, the taxonomy behind them, articles, documents,
 * calculators and two accounts.
 *
 * It is idempotent. Every record is found by host and slug and updated rather
 * than duplicated, so running it again on a database that already has content
 * refreshes the seeded rows and leaves everything else alone. Uploaded files
 * are never overwritten once they exist.
 *
 * Every piece of copy it writes is marked `[PLACEHOLDER]`, in the text and in
 * the document's `placeholderNote`, so nothing seeded can reach a visitor as
 * if it had been signed off.
 */
// `payload run` evaluates the module and exits; it does not wait for a
// promise started with a bare call. The work is therefore awaited at the top
// level, which keeps module evaluation open until the seed has finished.
async function main(): Promise<void> {
  const payload = await getPayload({ config });

  console.log('Seeding Konfirs.\n');

  const { adminId } = await seedUsers(payload);
  void adminId;

  await seedSettings(payload);
  console.log('  settings, calculator parameters and deadlines');

  const taxonomy = await seedTaxonomy(payload);
  console.log('  categories, series, authors, industries, glossary');

  await seedContent(payload, taxonomy);
  console.log('  services, proof, documents, knowledge base, calculators, articles, events');

  await seedAcademy(payload);
  console.log('  two sample trainings, with lessons, tests and document templates');

  await seedCodeLists(payload);
  console.log('  code lists');

  await seedCommerce(payload);
  console.log('  plans');

  const refs = await collectRefs(payload, taxonomy);
  await seedPages(payload, refs);
  console.log('  pages, for all five hosts');

  console.log('\nWhat changed:');
  const names = Object.keys(counts).sort();
  const width = Math.max(...names.map((name) => name.length));
  for (const name of names) {
    const entry = counts[name];
    if (!entry) continue;
    console.log(`  ${name.padEnd(width)}  ${entry.created} new, ${entry.updated} updated`);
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
