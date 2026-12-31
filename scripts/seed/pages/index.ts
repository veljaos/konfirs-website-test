import type { Payload } from 'payload';
import { withPrices } from '../catalogue';
import { PLACEHOLDER, upsert } from '../helpers';
import type { SeedRefs } from '../refs';
import { akademijaPages } from './akademija';
import { insightsPages } from './insights';
import { intelligencePages } from './intelligence';
import { liroPages } from './liro';
import { NON_TAXABLE_PAGE } from './nontaxable';
import { strancePages } from './strance';
import type { PageSeed } from './types';
import { wwwPages } from './www';

export type { PageSeed } from './types';

/**
 * Every marketing page of every host, as `pages` documents. A page written
 * here can be reordered, reworded or deleted by an editor without a
 * deployment, which is the point of brief 5.5a.
 */
export function allPages(refs: SeedRefs): PageSeed[] {
  return [
    ...wwwPages(refs),
    ...strancePages(),
    NON_TAXABLE_PAGE,
    ...liroPages(refs),
    ...intelligencePages(refs),
    ...insightsPages(refs),
    ...akademijaPages(refs),
  ].map((page) => ({
    ...page,
    blocks:
      (withPrices(page.site, page.slug, page.blocks as never, refs.products) as never) ??
      page.blocks,
  }));
}

/**
 * Pages the seed used to write and no longer does: the redesign dropped the
 * Konfirs price list, the team page and three quarters of the academy, and
 * a page left in the database would still answer on its address.
 *
 * Only a document that still carries the seed's own placeholder note is
 * removed. One an editor has touched is left alone and reported, because
 * deleting somebody's work to tidy up a script is never the right trade.
 */
async function retireSeedPages(payload: Payload, keep: PageSeed[]): Promise<void> {
  // Deleting is for development. On a live database the seed only ever adds,
  // and a page that is no longer seeded is removed by hand in the admin.
  if (process.env.NODE_ENV === 'production') return;

  const wanted = new Set(keep.map((page) => `${page.site}/${page.slug}`));

  const existing = await payload.find({
    collection: 'pages',
    limit: 0,
    depth: 0,
    pagination: false,
    overrideAccess: true,
  });

  for (const doc of existing.docs) {
    const key = `${String(doc.site)}/${String(doc.slug)}`;
    if (wanted.has(key)) continue;

    if (!String(doc.placeholderNote ?? '').startsWith(PLACEHOLDER)) {
      console.warn(`  kept ${key}: edited since it was seeded, delete it in the admin`);
      continue;
    }

    await payload.delete({
      collection: 'pages',
      id: doc.id,
      overrideAccess: true,
      context: { skipRevalidate: true },
    });
    console.warn(`  removed ${key}: the seed no longer writes it`);
  }
}

export async function seedPages(payload: Payload, refs: SeedRefs): Promise<void> {
  const pages = allPages(refs);
  for (const page of pages) await seedPage(payload, page);
  await retireSeedPages(payload, pages);
}

/** One page, only where there is none on its address. */
export async function seedPage(payload: Payload, page: PageSeed): Promise<void> {
  await upsert(
    payload,
    'pages',
    {
      and: [{ site: { equals: page.site } }, { slug: { equals: page.slug } }],
    },
    {
      site: page.site,
      title: page.title,
      slug: page.slug,
      blocks: page.blocks,
      seo: page.seo,
      reviewNote: page.reviewNote,
      placeholderNote:
        page.note ?? `${PLACEHOLDER} seed strana, pročitati i potvrditi tekst pre objave`,
      holdUntilWritten: page.hold === true,
      _status: page.hold === true ? 'draft' : 'published',
    },
  );
}
