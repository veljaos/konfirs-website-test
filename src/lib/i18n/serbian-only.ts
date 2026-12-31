import type { SiteKey } from '@/lib/site';

/**
 * What exists in Serbian only, in one place.
 *
 * The English menus, the footer, the sitemap, the search, the language
 * menu and hreflang all ask here, so a page is either offered in English
 * everywhere or nowhere.
 *
 * Articles, answers, documents and code lists are written in Serbian for
 * people who read it, and so is a training. The pages below them are for a
 * Serbian sole trader, or are legal text that has to be translated by
 * somebody who answers for it.
 */
const ROUTES = ['blog', 'baza-znanja', 'dokumenti', 'sifarnici', 'pausal-ili-doo'] as const;

/** A list that is offered in English over documents that are not. */
const CHILDREN = ['kursevi'] as const;

const PAGES: Partial<Record<SiteKey, readonly string[]>> = {
  www: ['/za-preduzetnike', '/pravno', '/neoporezivi-iznosi'],
  // A promise in writing that binds us. Veljko signs the English of it too.
  liro: ['/za-knjigovodje/vas-klijent-je-vas'],
};

export const SERBIAN_COLLECTIONS: readonly string[] = [
  'posts',
  'series',
  'knowledgeBase',
  'documents',
  'code-lists',
  'courses',
];

const under = (path: string, root: string): boolean => path === root || path.startsWith(`${root}/`);

/** An address without its language prefix and without a query. */
export function serbianOnly(site: SiteKey, path: string): boolean {
  return (
    ROUTES.some((route) => under(path, `/${route}`)) ||
    CHILDREN.some((route) => path.startsWith(`/${route}/`)) ||
    (PAGES[site] ?? []).some((page) => under(path, page))
  );
}

/**
 * Where a reader goes who asks for English on a page that has none: the
 * nearest page that does, by what it is about.
 */
export function nearestEnglish(site: SiteKey, path: string): string {
  if (site === 'www') {
    if (under(path, '/za-preduzetnike')) return '/racunovodstvo';
    if (under(path, '/pausal-ili-doo') || under(path, '/neoporezivi-iznosi')) return '/kalkulatori';
    if (under(path, '/pravno')) return '/';
    if (serbianOnly(site, path)) return '/znanje';
  }
  if (under(path, '/za-knjigovodje')) return '/za-knjigovodje';
  if (under(path, '/kursevi')) return '/kursevi';
  return '/';
}
