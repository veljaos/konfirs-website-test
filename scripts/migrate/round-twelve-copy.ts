import type { Payload } from 'payload';
import { PLACEHOLDER_MARK } from '../../src/lib/blocks/placeholders';

/**
 * What round twelve changed in the content of a database that already exists.
 */
export async function roundTwelveCopy(payload: Payload): Promise<void> {
  await sampleStudies(payload);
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
