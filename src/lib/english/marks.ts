import { createHash } from 'node:crypto';
import { isUnread } from '@/lib/blocks/placeholders';
import { leavesOf, type FieldLike, type Leaf } from '@/lib/content-sheet/fields';

/**
 * Which Serbian text each English one was made from.
 *
 * A document keeps, beside its English, the fingerprint of every Serbian
 * sentence that was translated. When the Serbian changes, no fingerprint of
 * that document matches the old one any more, and the English that came
 * from it is out of date. Nothing has to be remembered by the person who
 * changed the Serbian.
 *
 * The key is the English text's own fingerprint and not its place on the
 * page, so moving a section or adding one above it changes nothing.
 */
export type Marks = Record<string, string[]>;

/** The hidden field the marks live in, on every document that has English. */
export const MARKS_FIELD = 'englishFrom';

export type Row = Record<string, unknown>;

/** Line ends and the space at both ends do not make another sentence. */
const settled = (text: string): string => text.replace(/\r\n?/g, '\n').trim();

export const markOf = (text: string): string =>
  createHash('sha1').update(settled(text)).digest('hex').slice(0, 12);

export const marksOf = (doc: Row | null | undefined): Marks => {
  const value = doc?.[MARKS_FIELD];
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as Marks) : {};
};

export function localizedLeaves(collection: string, fields: FieldLike[], doc: Row): Leaf[] {
  return leavesOf(collection, fields, doc).filter(
    (leaf) => leaf.localized && settled(leaf.text) !== '',
  );
}

/** Every English field beside the Serbian one at the same place. */
export function pair(
  collection: string,
  fields: FieldLike[],
  serbian: Row,
  english: Row,
  before: { english: Row; marks: Marks } | null = null,
): Marks {
  const from = new Map(
    localizedLeaves(collection, fields, serbian).map((leaf) => [leaf.path, leaf.text]),
  );
  const known = new Set(
    before
      ? localizedLeaves(collection, fields, before.english).map((leaf) => markOf(leaf.text))
      : [],
  );
  const out: Marks = {};
  for (const leaf of localizedLeaves(collection, fields, english)) {
    const mine = markOf(leaf.text);
    // Nobody touched this sentence, so what it was made from is still what
    // it was made from, whatever the Serbian says today.
    if (known.has(mine)) {
      const had = before?.marks[mine];
      if (had) out[mine] = had;
      continue;
    }
    const source = from.get(leaf.path);
    if (source === undefined) continue;
    out[mine] = [...new Set([...(out[mine] ?? []), markOf(source)])];
  }
  return out;
}

/**
 * Serbian that has no English on purpose: the words people type and the ways
 * they ask, which only the search reads, and what a search engine is told of
 * a training, whose page is in Serbian.
 */
const serbianOnly = (collection: string, path: string): boolean =>
  /^(?:keywords|questions)\[/.test(path) || (collection === 'courses' && path.startsWith('seo.'));

export interface EnglishState {
  /** English made from a Serbian sentence that is not on the page any more. */
  stale: Leaf[];
  /** Serbian that no English was made from. */
  missing: Leaf[];
}

export function englishState(
  collection: string,
  fields: FieldLike[],
  serbian: Row,
  english: Row,
  marks: Marks,
): EnglishState {
  const theirs = localizedLeaves(collection, fields, english);
  // Not one word of English: a page to write, not a page to correct.
  if (theirs.length === 0) return { stale: [], missing: [] };

  const ours = localizedLeaves(collection, fields, serbian);
  const now = new Set(ours.map((leaf) => markOf(leaf.text)));
  const stale = theirs.filter((leaf) => {
    const from = marks[markOf(leaf.text)];
    return from !== undefined && !from.some((one) => now.has(one));
  });
  const covered = new Set(theirs.flatMap((leaf) => marks[markOf(leaf.text)] ?? []));
  const places = new Set(theirs.map((leaf) => leaf.path));
  const missing = covered.size
    ? ours.filter(
        (leaf) =>
          !covered.has(markOf(leaf.text)) &&
          !isUnread(leaf.text) &&
          !places.has(leaf.path) &&
          !serbianOnly(collection, leaf.path),
      )
    : [];
  return { stale, missing };
}
