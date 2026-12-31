import type { BasePayload, Where } from 'payload';
import type { Locale } from '@/lib/i18n/locales';
import { relationId } from '@/lib/payload/ids';
import { withAmounts } from '../amounts';
import type { PoolQuestion } from './draw';
import type { QuestionUse } from '../model';

/**
 * Questions out of the bank.
 *
 * One place reads them, so nothing else has to know that a question carries
 * its objective, its case and its document, or that a draft is not asked.
 */
type Row = Record<string, unknown>;

const text = (value: unknown): string => (typeof value === 'string' ? value : '');
const list = (value: unknown): Row[] => (Array.isArray(value) ? (value as Row[]) : []);
const linked = (value: unknown): Row | null =>
  value && typeof value === 'object' ? (value as Row) : null;

/** A bank row, as an attempt keeps it. */
export function poolQuestion(row: Row): PoolQuestion {
  const goal = linked(row.objective);
  const told = linked(row.case);
  const file = linked(row.document);
  return {
    id: relationId(row),
    version: text(row.updatedAt) || null,
    type: row.type as PoolQuestion['type'],
    prompt: text(row.prompt),
    points: Number(row.points ?? 0),
    options: list(row.options).map((one) => ({
      text: text(one.text),
      correct: one.correct === true,
      feedback: text(one.feedback) || null,
    })),
    answerNumber: typeof row.answerNumber === 'number' ? row.answerNumber : null,
    tolerance: typeof row.tolerance === 'number' ? row.tolerance : null,
    accepted: list(row.accepted).map((one) => ({ text: text(one.text) })),
    items: list(row.items).map((one) => ({ text: text(one.text) })),
    pairs: list(row.pairs).map((one) => ({ left: text(one.left), right: text(one.right) })),
    explanation: text(row.explanation) || null,
    objective: goal
      ? {
          id: Number(goal.id),
          statement: text(goal.statement),
          critical: goal.critical === true,
        }
      : null,
    situation: told ? text(told.situation) || null : null,
    document: file ? { id: Number(file.id), title: text(file.title) || text(file.filename) } : null,
  };
}

/** The published questions that match, in the order the admin has them in. */
export async function fromBank(
  payload: BasePayload,
  options: {
    locale: Locale;
    use: QuestionUse;
    course?: number | null;
    ids?: readonly number[];
    objectives?: readonly number[];
    /** An answer a person has to read has no place where nobody reads. */
    withFree?: boolean;
  },
): Promise<PoolQuestion[]> {
  const and: Where[] = [
    { _status: { equals: 'published' } },
    { use: { equals: options.use } },
    ...(options.withFree ? [] : [{ type: { not_equals: 'free' } }]),
    ...(options.course ? [{ course: { equals: options.course } }] : []),
    ...(options.ids?.length ? [{ id: { in: [...options.ids] } }] : []),
    ...(options.objectives ? [{ objective: { in: [...options.objectives] } }] : []),
  ];
  if (options.objectives && !options.objectives.length) return [];
  const found = await payload.find({
    collection: 'questions',
    where: { and },
    locale: options.locale,
    limit: 500,
    pagination: false,
    sort: '_order',
    depth: 1,
    overrideAccess: true,
  });
  return withAmounts((found.docs as unknown as Row[]).map(poolQuestion), options.locale);
}

/** A question written inside a lesson, in the shape of one from the bank. */
export function checkAsQuestion(block: Row): PoolQuestion {
  return {
    type: block.kind === 'multiple' ? 'multiple' : 'single',
    prompt: text(block.prompt),
    points: 1,
    options: list(block.options).map((one) => ({
      text: text(one.text),
      correct: one.correct === true,
      feedback: text(one.feedback) || null,
    })),
  };
}
