import type { Payload } from 'payload';
import { fieldsOf, readDoc, type Doc } from '../../../src/lib/content-sheet/rows';
import { markOf, MARKS_FIELD, type Row } from '../../../src/lib/english/marks';
import { translate, withoutIds, type Table } from '../../../src/lib/english/translate';
import { serbianOnly, SERBIAN_COLLECTIONS } from '../../../src/lib/i18n/serbian-only';
import type { SiteKey } from '../../../src/lib/site';
import { ENGLISH_COLLECTIONS, ENGLISH_GLOBALS } from '../../../src/payload/english';
import addresses from './addresses.json';
import earlier from './earlier.json';
import table from './table.json';
import { SEARCH_WORDS } from '../search-words';

/**
 * The English of the site, out of one table: a Serbian sentence and the
 * English one for it.
 *
 * `table.json` is what gets translated. When a Serbian text changes, it is
 * no longer in the table; `pnpm content:english` prints every sentence that
 * is missing, and running it again after the table is filled writes only
 * those. An English text somebody typed in the admin is never touched:
 * `earlier.json` holds the fingerprints of every draft we wrote before.
 */
const TABLE: Table = {
  ...(table as Table),
  ...Object.fromEntries(
    SEARCH_WORDS.flatMap((one) =>
      one.en
        ? [
            [one.title, one.en.title],
            [one.description, one.en.description],
          ]
        : [],
    ),
  ),
};
const OURS = new Set([...earlier, ...Object.values(TABLE).map(markOf)]);
const mine = (text: string): boolean => OURS.has(markOf(text));

export interface EnglishRun {
  written: number;
  documents: number;
  theirs: string[];
  /** The sentence, and the first place it stands. */
  missing: Map<string, string>;
}

/** What a value says, whatever order its keys and rows were read in. */
const said = (value: unknown): string =>
  JSON.stringify(withoutIds(value), (_key, one: unknown) =>
    one && typeof one === 'object' && !Array.isArray(one)
      ? Object.fromEntries(
          Object.entries(one)
            .filter(([, inner]) => inner !== null && inner !== undefined)
            .sort(([a], [b]) => a.localeCompare(b)),
        )
      : one,
  ) ?? '';

const pathOf = (slug: string): string => (slug === 'pocetna' ? '/' : `/${slug}`);

export async function seedEnglish(
  payload: Payload,
  { dryRun = false }: { dryRun?: boolean } = {},
): Promise<EnglishRun> {
  const run: EnglishRun = { written: 0, documents: 0, theirs: [], missing: new Map() };

  const one = async (slug: string, id: number | null, name: string, serbian: Doc) => {
    const english = await readDoc(payload, slug, id, 'en');
    if (!english) return;
    const fields = fieldsOf(payload, slug);
    const result = translate(slug, fields, serbian, english, TABLE, mine);
    for (const text of result.missing) {
      if (!run.missing.has(text)) run.missing.set(text, `${slug} ${name}`);
    }
    if (result.theirs) run.theirs.push(`${slug} ${name}: ${String(result.theirs)}`);

    // A page still being written is translated once it is written.
    if (serbian._status === 'draft' && result.missing.length > 0) return;

    const doc: Row = { ...result.doc };
    // A page has an address of its own in English, and the rest keep the
    // Serbian one under the same word in the address.
    const slugField = fields.find((field) => field.name === 'slug');
    if (slugField?.localized && !english.slug) {
      doc.slug =
        slug === 'pages'
          ? (addresses as Record<string, Record<string, string>>)[String(serbian.site)]?.[
              String(serbian.slug)
            ]
          : serbian.slug;
      if (!doc.slug) return;
    }
    const data = Object.fromEntries(
      Object.entries(doc).filter(([key, value]) => said(value) !== said(english[key])),
    );
    const marks = { ...((english[MARKS_FIELD] as object | null) ?? {}), ...result.marks };
    const same = JSON.stringify(marks) === JSON.stringify(english[MARKS_FIELD] ?? {});
    if (dryRun || (Object.keys(data).length === 0 && same)) return;
    run.written += result.written;
    run.documents += 1;

    const context = { skipRevalidate: true, seed: true, englishMarks: marks };
    const how = { locale: 'en', depth: 0, overrideAccess: true, context } as const;
    if (id === null) {
      await payload.updateGlobal({ slug: slug as never, data: data as never, ...how });
      return;
    }
    const drafts = Boolean(
      payload.config.collections.find((entry) => entry.slug === slug)?.versions?.drafts,
    );
    const draft = drafts && serbian._status === 'draft';
    await payload
      .update({
        collection: slug as never,
        id,
        data: {
          ...data,
          ...(drafts ? { _status: draft ? 'draft' : 'published' } : {}),
          ...(slug === 'pages' ? { reviewNote: 'Nacrt prevoda, čeka da ga Veljko pročita.' } : {}),
        } as never,
        draft,
        ...how,
      })
      .catch((error: unknown) => {
        const why = (error as { data?: { errors?: unknown } }).data?.errors ?? error;
        console.log(`  engleski nije upisan: ${slug} ${name}: ${JSON.stringify(why)}`);
      });
  };

  for (const slug of ENGLISH_COLLECTIONS) {
    if (SERBIAN_COLLECTIONS.includes(slug) && slug !== 'courses') continue;
    const drafts = Boolean(
      payload.config.collections.find((entry) => entry.slug === slug)?.versions?.drafts,
    );
    const { docs } = await payload.find({
      collection: slug,
      locale: 'sr',
      fallbackLocale: false,
      draft: drafts,
      depth: 0,
      pagination: false,
      sort: 'id',
      overrideAccess: true,
    });
    for (const doc of docs as unknown as Doc[]) {
      const address = pathOf(String(doc.slug ?? ''));
      if (slug === 'pages' && serbianOnly(doc.site as SiteKey, address)) continue;
      const name = `${String(doc.site ?? '')}${slug === 'pages' ? address : ` ${String(doc.slug ?? doc.id)}`}`;
      await one(slug, doc.id as number, name.trim(), doc);
    }
  }
  for (const slug of ENGLISH_GLOBALS) {
    const serbian = await readDoc(payload, slug, null, 'sr');
    if (serbian) await one(slug, null, '', serbian);
  }
  return run;
}
