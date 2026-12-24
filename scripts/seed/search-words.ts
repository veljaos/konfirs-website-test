import type { Payload } from 'payload';
import { COLLECTION_PATHS } from '../../src/lib/i18n/addresses-of';
import { markOf } from '../../src/lib/english/marks';
import { SITE_KEYS } from '../../src/lib/site';
import list from './search-words.json';
import earlier from './search-words-earlier.json';

/**
 * The title and the description of every published page, for the search
 * engines. The Serbian is written here; the English comes with the rest of
 * the English, out of the same list (`english/index.ts`).
 *
 * A line somebody wrote in the admin stays. What is replaced is an empty
 * field and a line of ours: one in this list, or one an earlier seed wrote,
 * whose fingerprints are in `search-words-earlier.json`.
 */
export interface SearchWords {
  site: string;
  path: string;
  title: string;
  description: string;
  en?: { title: string; description: string };
}

export const SEARCH_WORDS = list as SearchWords[];

const OURS = new Set([
  ...earlier,
  ...SEARCH_WORDS.flatMap((one) => [markOf(one.title), markOf(one.description)]),
]);

type Row = Record<string, unknown>;
type Words = { title?: string | null; description?: string | null };

/** The two lines as they should stand, or null when nothing is to be written. */
export function wordsFor(current: Words, wanted: Words): Words | null {
  const out: Words = {};
  for (const key of ['title', 'description'] as const) {
    const now = current[key]?.trim();
    if (now === wanted[key] || (now && !OURS.has(markOf(now)))) continue;
    out[key] = wanted[key];
  }
  return Object.keys(out).length ? out : null;
}

export async function seedSearchWords(payload: Payload): Promise<number> {
  const left = new Map(SEARCH_WORDS.map((one) => [`${one.site} ${one.path}`, one]));
  let written = 0;

  for (const source of [
    { collection: 'pages', prefix: '', site: undefined },
    ...COLLECTION_PATHS,
  ]) {
    const drafts = Boolean(
      payload.config.collections.find((one) => one.slug === source.collection)?.versions?.drafts,
    );
    const { docs } = await payload.find({
      collection: source.collection as never,
      locale: 'sr',
      fallbackLocale: false,
      draft: drafts,
      depth: 0,
      pagination: false,
      overrideAccess: true,
    });
    for (const row of docs as unknown as Row[]) {
      const slug = String(row.slug ?? '');
      const path = slug === 'pocetna' ? '/' : `${source.prefix}/${slug}`;
      const key = `${String(source.site ?? row.site ?? '')} ${path}`;
      const wanted = left.get(key);
      if (!wanted) continue;
      left.delete(key);
      const words = wordsFor((row.seo ?? {}) as Words, wanted);
      if (!words) continue;
      await payload.update({
        collection: source.collection as never,
        id: row.id as number,
        locale: 'sr',
        draft: drafts && row._status === 'draft',
        data: { seo: { ...(row.seo as Row | undefined), ...words } } as never,
        overrideAccess: true,
        context: { skipRevalidate: true },
      });
      written += 1;
    }
  }

  // What is left is drawn by code and has no row of its own.
  const settings = await payload.findGlobal({
    slug: 'siteSettings',
    locale: 'sr',
    fallbackLocale: false,
    depth: 0,
    overrideAccess: true,
  });
  let changed = false;
  const sites = (settings.sites ?? []).map((site) => {
    const rows = [...(site.routeWords ?? [])];
    for (const wanted of [...left.values()].filter((one) => one.site === site.site)) {
      const at = rows.findIndex((one) => one.path === wanted.path);
      const words = wordsFor(rows[at] ?? {}, wanted);
      if (!words) continue;
      changed = true;
      written += 1;
      if (at < 0) rows.push({ path: wanted.path, ...words });
      else rows[at] = { ...rows[at]!, ...words };
    }
    return { ...site, routeWords: rows };
  });
  if (changed) {
    await payload.updateGlobal({
      slug: 'siteSettings',
      locale: 'sr',
      data: { sites },
      depth: 0,
      overrideAccess: true,
      context: { skipRevalidate: true },
    });
  }
  const unknown = [...left.values()].filter((one) => !SITE_KEYS.includes(one.site as never));
  for (const one of unknown) console.warn(`  nema strane za ${one.site} ${one.path}`);
  return written;
}
