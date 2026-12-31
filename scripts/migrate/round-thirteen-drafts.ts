import type { Payload } from 'payload';
import { isUnread } from '../../src/lib/blocks/placeholders';
import { richText } from '../../src/lib/payload/rich-text';
import { BUSINESS_DOCUMENTS } from '../seed/business-documents';
import { seedDocuments } from '../seed/content';
import { correctDeadlines } from '../seed/deadlines';
import { seedCriteria } from '../seed/independence';
import { seedKnowledgeDrafts } from '../seed/knowledge';
import { seedPage } from '../seed/pages';
import { NON_TAXABLE_PAGE } from '../seed/pages/nontaxable';
import { TITLES, TITLES_EXPLAINED } from '../seed/titles';
import { seedYearly } from '../seed/yearly';
import { pageBlocks, save } from './round-thirteen-facts';

type Row = Record<string, unknown>;

/**
 * The texts written from the law in round thirteen, on a site that already
 * runs. Everything here is a draft or carries the mark that keeps it from a
 * visitor. The one thing that is taken away is five testimonials nobody gave.
 */
export async function roundThirteenDrafts(payload: Payload): Promise<void> {
  await removeSampleTestimonials(payload);
  await seedKnowledgeDrafts(payload);
  await seedDocuments(
    payload,
    BUSINESS_DOCUMENTS.map((one) => one.slug),
  );
  await seedPage(payload, NON_TAXABLE_PAGE);
  await seedYearly(payload);
  await correctDeadlines(payload);
  await seedCriteria(payload);
  await titles(payload);
}

/** Only the five the seed wrote: nobody is called "Ime Vlasnika". */
async function removeSampleTestimonials(payload: Payload): Promise<void> {
  const { docs } = await payload.delete({
    collection: 'testimonials',
    where: { person: { equals: 'Ime Vlasnika' } },
    overrideAccess: true,
  });
  if (docs.length) console.log(`  izmišljene preporuke obrisane: ${String(docs.length)}`);
}

/** What each title means, on O nama, where the note to write it still stands. */
async function titles(payload: Payload): Promise<void> {
  const page = await pageBlocks(payload, 'o-nama', 'sr');
  if (!page) return;
  let changed = false;

  for (const one of page.blocks) {
    for (const person of (one.people as Row[] | undefined) ?? []) {
      const said = String(person.titleMeans ?? '');
      const ours = Object.values(TITLES).find((title) => said.includes(title.was));
      if (!ours || !isUnread(said)) continue;
      person.titleMeans = ours.sr;
      changed = true;
    }
    if (one.blockType !== 'richText') continue;
    const said = JSON.stringify(one.content ?? '');
    if (!isUnread(said) || !said.includes(TITLES_EXPLAINED.was)) continue;
    one.content = richText([...TITLES_EXPLAINED.sr]);
    changed = true;
  }
  if (changed) await save(payload, page, 'sr');
}
