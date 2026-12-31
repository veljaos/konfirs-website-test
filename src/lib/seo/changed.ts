/**
 * When a text last changed, as opposed to when its row was last saved.
 *
 * `updatedAt` moves on every save, on every import that writes the same
 * words back and on every deploy that touches a row. A search engine that is
 * told a page changed and finds the same page stops believing the date. So a
 * page carries one of its own, moved only when something a reader sees is
 * different, and the sitemap, the Article and "Ažurirano" all read it here.
 */
type Row = Record<string, unknown>;

export const CHANGED_FIELD = 'textChangedAt';

/** Notes, bookkeeping, and what is written for a machine rather than a reader. */
const NOT_TEXT = new Set([
  'id',
  '_status',
  'createdAt',
  'updatedAt',
  'publishedAt',
  CHANGED_FIELD,
  'placeholderNote',
  'reviewNote',
  'holdUntilWritten',
  'englishMarks',
  'englishRead',
  'seo',
  'keywords',
  'questions',
  'related',
  // Where a text stands among the others, not what it says.
  'relatedPosts',
  'crossSiteLinks',
  'tags',
  'category',
  'series',
  'seriesOrder',
  'order',
  'slug',
  'site',
  'access',
  'blockName',
]);

/** A value without row ids, empty fields and the order its keys came in. */
function said(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(said);
  if (value instanceof Date) return value.toISOString();
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(
    Object.entries(value as Row)
      .filter(([key, one]) => !NOT_TEXT.has(key) && !empty(one))
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([key, one]) => [key, said(one)]),
  );
}

const empty = (value: unknown): boolean =>
  value === null ||
  value === undefined ||
  value === '' ||
  value === false ||
  (Array.isArray(value) && value.length === 0);

/** Whether a save changes anything a reader sees. Only what was sent counts. */
export function textChanged(before: Row, sent: Row): boolean {
  return Object.keys(sent).some(
    (key) =>
      !NOT_TEXT.has(key) &&
      JSON.stringify(said({ v: before[key] })) !== JSON.stringify(said({ v: sent[key] })),
  );
}

/** The day to tell a search engine: changed, or else published, or else written. */
export function changedAt(row: Row): string | null {
  for (const key of [CHANGED_FIELD, 'publishedAt', 'createdAt']) {
    const value = row[key];
    if (typeof value === 'string' && value) return value;
  }
  return null;
}
