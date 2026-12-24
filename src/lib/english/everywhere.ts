import type { Payload } from 'payload';
import { fieldsOf, type Doc } from '@/lib/content-sheet/rows';
import { ENGLISH_COLLECTIONS, ENGLISH_GLOBALS } from '@/payload/english';
import { englishState, marksOf } from './marks';

export interface OutOfDate {
  collection: string;
  /** Null for a global. */
  id: number | null;
  title: string;
  stale: number;
  missing: number;
}

const NAMES = ['title', 'name', 'term'];

/** Every document whose English has fallen behind, for the first screen. */
export async function outOfDate(payload: Payload): Promise<OutOfDate[]> {
  const out: OutOfDate[] = [];
  const look = (slug: string, id: number | null, serbian: Doc, english: Doc, title: string) => {
    const { stale, missing } = englishState(
      slug,
      fieldsOf(payload, slug),
      serbian,
      english,
      marksOf(serbian),
    );
    if (stale.length || missing.length) {
      out.push({ collection: slug, id, title, stale: stale.length, missing: missing.length });
    }
  };
  const how = { fallbackLocale: false, depth: 0, overrideAccess: true } as const;

  await Promise.all([
    ...ENGLISH_COLLECTIONS.map(async (slug) => {
      const drafts = Boolean(
        payload.config.collections.find((one) => one.slug === slug)?.versions?.drafts,
      );
      const read = async (locale: 'sr' | 'en') =>
        (await payload.find({ collection: slug, locale, draft: drafts, pagination: false, ...how }))
          .docs as unknown as Doc[];
      const [serbian, english] = await Promise.all([read('sr'), read('en')]);
      const other = new Map(english.map((doc) => [doc.id, doc]));
      for (const doc of serbian) {
        const theirs = other.get(doc.id);
        const named = NAMES.map((name) => doc[name]).find((one) => typeof one === 'string');
        if (theirs) look(slug, doc.id as number, doc, theirs, String(named ?? doc.id));
      }
    }),
    ...ENGLISH_GLOBALS.map(async (slug) => {
      const read = async (locale: 'sr' | 'en') =>
        (await payload.findGlobal({ slug, locale, ...how })) as unknown as Doc;
      const [serbian, english] = await Promise.all([read('sr'), read('en')]);
      const config = payload.config.globals.find((one) => one.slug === slug);
      look(slug, null, serbian, english, String(config?.label ?? slug));
    }),
  ]);
  return out.sort((a, b) => b.stale - a.stale || b.missing - a.missing);
}
