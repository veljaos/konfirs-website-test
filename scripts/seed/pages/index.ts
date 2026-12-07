import type { Payload } from 'payload';
import { PLACEHOLDER, upsert } from '../helpers';
import type { SeedRefs } from '../refs';
import { akademijaPages } from './akademija';
import { insightsPages } from './insights';
import { intelligencePages } from './intelligence';
import { liroPages } from './liro';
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
    ...liroPages(refs),
    ...intelligencePages(refs),
    ...insightsPages(refs),
    ...akademijaPages(refs),
  ];
}

export async function seedPages(payload: Payload, refs: SeedRefs): Promise<void> {
  for (const page of allPages(refs)) {
    const { id } = await upsert(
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
        placeholderNote: `${PLACEHOLDER} seed strana, pročitati i potvrditi tekst pre objave`,
        _status: 'published',
      },
    );

    if (page.en) {
      // The same document in the other locale: localized fields take the
      // English values and the Serbian ones are left as they are.
      await payload.update({
        collection: 'pages',
        id,
        locale: 'en',
        data: {
          title: page.en.title,
          slug: page.en.slug,
          blocks: page.en.blocks as never,
          _status: 'published',
        },
        overrideAccess: true,
        context: { skipRevalidate: true },
      });
    }
  }
}
