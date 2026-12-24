import type { CollectionBeforeChangeHook, GlobalBeforeChangeHook, PayloadRequest } from 'payload';
import type { FieldLike } from '@/lib/content-sheet/fields';
import { readDoc } from '@/lib/content-sheet/rows';
import { MARKS_FIELD, marksOf, pair, type Row } from '@/lib/english/marks';

/** The box "Engleski odgovara srpskom". It is asked, answered and forgotten. */
export const READ_FIELD = 'englishRead';

/**
 * Remember which Serbian sentence an English one was made from.
 *
 * Runs when somebody saves. On an English save only the sentences that
 * changed get a new fingerprint, the one of the Serbian beside them now. On
 * a Serbian save nothing is written, and that is what makes the English
 * show as out of date.
 */
async function remember(
  slug: string,
  id: number | null,
  fields: FieldLike[],
  data: Row,
  original: Row | undefined,
  req: PayloadRequest,
  given: unknown,
): Promise<Row> {
  const asked = data[READ_FIELD] === true;
  const rest = Object.fromEntries(Object.entries(data).filter(([name]) => name !== READ_FIELD));
  if (given) return { ...rest, [MARKS_FIELD]: given };
  if (!original || (req.locale !== 'en' && !asked)) return rest;

  const now: Row = { ...original, ...rest };
  if (asked) {
    const other = await readDoc(req.payload, slug, id, req.locale === 'en' ? 'sr' : 'en', req);
    if (!other) return rest;
    const [serbian, english] = req.locale === 'en' ? [other, now] : [now, other];
    return { ...rest, [MARKS_FIELD]: pair(slug, fields, serbian, english) };
  }
  const [serbian, before] = await Promise.all([
    readDoc(req.payload, slug, id, 'sr', req),
    readDoc(req.payload, slug, id, 'en', req),
  ]);
  if (!serbian) return rest;
  const marks = pair(slug, fields, serbian, now, {
    english: before ?? {},
    marks: marksOf(original),
  });
  return { ...rest, [MARKS_FIELD]: marks };
}

export const rememberEnglish: CollectionBeforeChangeHook = async ({
  collection,
  data,
  originalDoc,
  req,
  context,
}) =>
  remember(
    collection.slug,
    (originalDoc as { id?: number } | undefined)?.id ?? null,
    collection.fields as unknown as FieldLike[],
    data as Row,
    originalDoc as Row | undefined,
    req,
    context.englishMarks,
  );

export const rememberEnglishGlobal: GlobalBeforeChangeHook = async ({
  global,
  data,
  originalDoc,
  req,
  context,
}) =>
  remember(
    global.slug,
    null,
    global.fields as unknown as FieldLike[],
    data as Row,
    originalDoc as Row | undefined,
    req,
    context.englishMarks,
  );
