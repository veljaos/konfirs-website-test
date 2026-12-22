import type { Payload } from 'payload';
import { PLACEHOLDER, upsert } from '../helpers';
import type { SeedRefs } from '../refs';
import { akademijaPages } from './akademija';
import { insightsPages } from './insights';
import { intelligencePages } from './intelligence';
import { liroPages } from './liro';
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
    ...liroPages(refs),
    ...intelligencePages(refs),
    ...insightsPages(refs),
    ...akademijaPages(refs),
  ];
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

  for (const page of pages) {
    const { id, created } = await upsert(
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

    // A page that already exists is left alone, except for one thing: an
    // English title that was never written. The first English pages were
    // seeded without one, so every English page wore the Serbian title in
    // the browser tab and in a search result. An empty field is not somebody's
    // work, so filling it overwrites nothing.
    if (page.en?.seo?.title && !created) {
      const existing = (await payload.findByID({
        collection: 'pages',
        id,
        locale: 'en',
        fallbackLocale: false as never,
        depth: 0,
        overrideAccess: true,
      })) as { seo?: { title?: string | null } };
      if (!existing.seo?.title) {
        await payload.update({
          collection: 'pages',
          id,
          locale: 'en',
          data: { seo: { ...existing.seo, title: page.en.seo.title } },
          overrideAccess: true,
          context: { skipRevalidate: true },
        });
      }
    }

    if (page.en && created) {
      // The same document in the other locale: localized fields take the
      // English values and the Serbian ones are left as they are. Only for a
      // page this run made, so an edited translation is never rewritten.
      await payload.update({
        collection: 'pages',
        id,
        locale: 'en',
        data: {
          title: page.en.title,
          slug: page.en.slug,
          blocks: page.en.blocks as never,
          seo: page.en.seo,
          // Veljko reads the English before it counts as finished. The note
          // is localized, so it marks the translation and not the page.
          reviewNote: 'Draft, for Veljko\u2019s review.',
          _status: page.hold === true ? 'draft' : 'published',
        },
        overrideAccess: true,
        context: { skipRevalidate: true },
      });
    }
  }

  await retireSeedPages(payload, pages);
}
