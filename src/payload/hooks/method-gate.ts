import type {
  CollectionAfterChangeHook,
  CollectionBeforeChangeHook,
  CollectionBeforeValidateHook,
  PayloadRequest,
} from 'payload';
import { isAdmin, type ViewerLike } from '@/lib/access';
import { DEFAULT_LOCALE } from '@/lib/i18n/locales';
import {
  caseGaps,
  courseGaps,
  lessonGaps,
  questionGaps,
  refusal,
  stops,
  type Gap,
} from '@/lib/academy/method/gate';
import { courseParts, amountsToday, videoFacts } from '@/lib/academy/method/parts';
import { templateOf } from '@/lib/academy/method/templates';
import type { LessonType } from '@/lib/academy/model';
import { relationId } from '@/lib/payload/ids';
import { refused } from './refuse';

/**
 * The publishing gate, where nothing can walk around it.
 *
 * It is a hook on the collection and not a rule of the admin, so the form,
 * the API, a scheduled publication and the table import all meet it. A
 * training marked as a sample is let through, because a sample is never
 * offered to anybody (`lib/academy/samples.ts`).
 */
type Row = Record<string, unknown>;

const refuse = (gaps: Gap[], what: string): never => {
  throw refused(refusal(gaps, what));
};

/** The document as it will be, in Serbian: that is the language checked. */
async function whole(
  collection: string,
  data: Row,
  original: Row | undefined,
  req: PayloadRequest,
): Promise<Row> {
  if (!req.locale || req.locale === DEFAULT_LOCALE || !original?.id) {
    return { ...(original ?? {}), ...data };
  }
  const serbian = await req.payload
    .findByID({
      collection: collection as never,
      id: original.id as number,
      locale: DEFAULT_LOCALE,
      depth: 0,
      draft: true,
      overrideAccess: true,
      req: { transactionID: req.transactionID } as PayloadRequest,
    })
    .catch(() => null);
  return { ...original, ...data, ...((serbian ?? {}) as Row) };
}

async function isSample(req: PayloadRequest, course: unknown): Promise<boolean> {
  const id = relationId(course);
  if (id === null) return false;
  const row = await req.payload
    .findByID({
      collection: 'courses',
      id,
      depth: 0,
      draft: true,
      overrideAccess: true,
      req,
    })
    .catch(() => null);
  return row?.sample === true;
}

const publishing = (data: unknown, context: PayloadRequest['context']) =>
  (data as Row | undefined)?._status === 'published' && context?.beforeTheMethod !== true;

/** An objective of one training says nothing about another. */
export const oneCourseOnly: CollectionBeforeValidateHook = async ({ data, originalDoc, req }) => {
  const row = { ...((originalDoc ?? {}) as Row), ...((data ?? {}) as Row) };
  const goal = relationId(row.objective);
  const course = relationId(row.course);
  if (goal === null || course === null) return data;
  const found = await req.payload
    .findByID({ collection: 'objectives', id: goal, depth: 0, overrideAccess: true, req })
    .catch(() => null);
  if (found && relationId(found.course) !== course) {
    throw refused('Izabrani cilj pripada drugoj obuci.');
  }
  return data;
};

export const questionGate: CollectionBeforeValidateHook = async ({ data, originalDoc, req }) => {
  if (!publishing(data, req.context)) return data;
  const row = await whole('questions', data as Row, originalDoc as Row, req);
  if (await isSample(req, row.course)) return data;
  const gaps = stops(questionGaps(row, undefined, await amountsToday()), null);
  if (gaps.length) refuse(gaps, 'Pitanje');
  return data;
};

export const caseGate: CollectionBeforeValidateHook = async ({ data, originalDoc, req }) => {
  if (!publishing(data, req.context)) return data;
  const row = await whole('cases', data as Row, originalDoc as Row, req);
  if (await isSample(req, row.course)) return data;
  const gaps = stops(caseGaps(row, undefined, await amountsToday()), null);
  if (gaps.length) refuse(gaps, 'Slučaj');
  return data;
};

/** A reason counts only from an administrator. */
function reasonOf(row: Row, req: PayloadRequest): unknown {
  return isAdmin(req.user as ViewerLike | null) ? row.gateReason : null;
}

export const lessonGate: CollectionBeforeValidateHook = async ({ data, originalDoc, req }) => {
  if (!publishing(data, req.context)) return data;
  const row = await whole('lessons', data as Row, originalDoc as Row, req);
  if (await isSample(req, row.course)) return data;
  const gaps = stops(
    lessonGaps(row, await videoFacts(req, [row]), await amountsToday()),
    reasonOf(row, req),
  );
  if (gaps.length) refuse(gaps, 'Lekcija');
  return data;
};

export const courseGate: CollectionBeforeValidateHook = async ({ data, originalDoc, req }) => {
  if (!publishing(data, req.context)) return data;
  const row = await whole('courses', data as Row, originalDoc as Row, req);
  // A sample is never offered, and a training that has not started teaches
  // nothing yet: its page is a description and a waiting list.
  if (row.sample === true || row.comingSoon === true) return data;
  const gaps = stops(courseGaps(await courseParts(req, row)), reasonOf(row, req));
  if (gaps.length) refuse(gaps, 'Obuka');
  return data;
};

/** Every publication past a gap is written down, with the reason and a name. */
export const logOverride =
  (kind: 'courses' | 'lessons'): CollectionAfterChangeHook =>
  async ({ doc, previousDoc, req }) => {
    const row = doc as Row;
    const reason = typeof row.gateReason === 'string' ? row.gateReason.trim() : '';
    if (row._status !== 'published' || !reason) return doc;
    if ((previousDoc as Row | undefined)?.gateReason === row.gateReason) return doc;
    const gaps =
      kind === 'courses'
        ? courseGaps(await courseParts(req, row))
        : lessonGaps(row, await videoFacts(req, [row]), await amountsToday());
    const passed = gaps.filter((one) => one.level === 'block');
    const user = req.user as { id?: number; name?: string; email?: string } | null;
    await req.payload.create({
      collection: 'settingsChanges',
      data: {
        where: `Objavljeno mimo uslova: „${String(row.title ?? '')}”`,
        ...(user?.id ? { by: user.id } : {}),
        byName: user?.name || user?.email || null,
        changes: [
          { field: 'Razlog', before: '', after: reason },
          {
            field: 'Šta je nedostajalo',
            before: passed.map((one) => one.what).join('\n') || 'Ništa',
            after: '',
          },
        ],
      } as never,
      overrideAccess: true,
      req,
    });
    return doc;
  };

/** The blocks of a lesson of this kind, laid out when its body is empty. */
export const fillTemplate: CollectionBeforeChangeHook = ({ data, originalDoc }) => {
  const row = data as Row;
  if (row._status === 'published') return data;
  const type = (row.type ?? (originalDoc as Row | undefined)?.type) as LessonType | undefined;
  const body = 'body' in row ? row.body : (originalDoc as Row | undefined)?.body;
  if (!type || (Array.isArray(body) && body.length)) return data;
  row.body = templateOf(type);
  return row;
};

/**
 * Who a change to a lesson reaches.
 *
 * Whoever has started keeps the lesson as it was when they started. A small
 * correction and a legal one go to everybody; a legal one is also written
 * about. The choice is about this one save, so it does not stay in the form.
 */
export const reachOfChange: CollectionBeforeChangeHook = ({ data, originalDoc }) => {
  const row = data as Row;
  if (row._status !== 'published') return data;
  const now = new Date().toISOString();
  const before = (originalDoc ?? {}) as Row;
  if (!before.firstPublishedAt && !row.firstPublishedAt) row.firstPublishedAt = now;
  const reach = row.reach ?? 'new';
  if (reach !== 'new') row.forEveryoneFrom = now;
  if (reach === 'correction') row.tellLearnersFrom = now;
  row.reach = 'new';
  return row;
};
