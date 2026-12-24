import type { Payload } from 'payload';
import { seedSearchWords } from '../seed/search-words';
import { seedEnglish } from '../seed/english';
import { LEAVE_FITS } from '../seed/employment-documents';
import { PLACEHOLDER_MARK } from '../../src/lib/blocks/placeholders';
import { gatherRows } from '../../src/lib/content-sheet/rows';
import { applyCorrections, type Correction } from './round-eleven-copy';
import list from './round-twelve-copy.json';

export const corrections = list as Correction[];

/**
 * What round twelve changed in the content of a database that already exists.
 */
export async function roundTwelveCopy(payload: Payload): Promise<void> {
  const rows = await gatherRows(payload);
  // An empty database: the seed that follows brings the new words itself.
  if (!rows.some((row) => row.collection === 'pages')) return;

  await sampleStudies(payload);
  await leaveForm(payload);
  await applyCorrections(payload, rows, corrections, 'round-twelve-copy');

  console.log(`  naslovi za Google: ${String(await seedSearchWords(payload))} strana`);

  // After the Serbian is right: the English is made from it.
  const english = await seedEnglish(payload);
  console.log(
    `  engleski: ${String(english.written)} tekstova u ${String(english.documents)} dokumenata`,
  );
  for (const one of english.theirs) console.log(`  engleski koji ste pisali sami ostaje: ${one}`);
}

/**
 * The invented case studies become drafts.
 *
 * They were published in the admin and hidden from everybody by the note on
 * them, which was the one place where published did not mean published.
 */
async function sampleStudies(payload: Payload): Promise<void> {
  const { docs } = await payload.find({
    collection: 'caseStudies',
    where: {
      and: [
        { _status: { equals: 'published' } },
        { placeholderNote: { contains: PLACEHOLDER_MARK } },
      ],
    },
    pagination: false,
    depth: 0,
    overrideAccess: true,
  });
  for (const study of docs) {
    await payload.update({
      collection: 'caseStudies',
      id: study.id,
      data: { _status: 'draft' },
      overrideAccess: true,
      context: { skipRevalidate: true },
    });
  }
  if (docs.length) console.log(`  izmišljene studije vraćene u nacrt: ${String(docs.length)}`);
}

/**
 * The decision on a leave: the year is a year, and the days have to fit.
 *
 * Only these two are touched. The questions may have been rewritten since,
 * so the row is read and written back whole, language by language.
 */
async function leaveForm(payload: Payload): Promise<void> {
  const { docs } = await payload.find({
    collection: 'documents',
    where: { slug: { equals: 'resenje-o-godisnjem-odmoru' } },
    draft: true,
    limit: 1,
    depth: 0,
    locale: 'sr',
    overrideAccess: true,
  });
  const found = docs[0];
  if (!found) return;
  const fields = found.engineFields ?? [];
  const checks = found.engineChecks ?? [];
  const year = fields.some((one) => one.name === 'godina' && one.kind === 'number');
  const fits = checks.some((one) => one.kind === 'workdays');
  if (!year && fits) return;
  await payload.update({
    collection: 'documents',
    id: found.id,
    locale: 'sr',
    draft: found._status !== 'published',
    data: {
      engineFields: fields.map((one) =>
        one.name === 'godina' && one.kind === 'number' ? { ...one, kind: 'year' } : one,
      ),
      engineChecks: fits ? checks : [...checks, LEAVE_FITS],
    },
    overrideAccess: true,
    context: { skipRevalidate: true },
  });
  console.log('  rešenje o godišnjem odmoru: godina i radni dani se proveravaju');
}
