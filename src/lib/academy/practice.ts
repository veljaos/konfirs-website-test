import type { Locale } from '@/lib/i18n/locales';
import { payloadClient } from '@/lib/payload/client';
import { relationIds } from '@/lib/payload/ids';
import { forReader } from '@/lib/request-context';
import type { PoolQuestion } from './exam/draw';
import { fromBank } from './exam/pool';

/** What a question's choices are mixed by, the same on the page and on the server. */
export const practiceKey = (blockId: string, questionId: number | null | undefined): string =>
  questionId ? `${blockId}:${String(questionId)}` : blockId;

/**
 * The practice questions a lesson shows, by the block that shows them.
 *
 * A block names its questions or leaves it to the bank, which then gives the
 * ones for the lesson's own objective. Two such blocks in one lesson do not
 * repeat each other.
 */
export async function practiceOf(
  blocks: readonly Record<string, unknown>[],
  objectiveId: number | null,
  locale: Locale,
): Promise<Map<string, PoolQuestion[]>> {
  const out = new Map<string, PoolQuestion[]>();
  const mine = blocks.flatMap((block, index) =>
    block.blockType === 'lessonQuestions' ? [{ block, id: String(block.id ?? index) }] : [],
  );
  if (!mine.length) return out;

  const payload = await payloadClient();
  const named = [...new Set(mine.flatMap(({ block }) => relationIds(block.questions)))];
  const chosen = named.length
    ? await fromBank(payload, { use: 'practice', locale, ids: named, withFree: true })
    : [];
  const rest =
    objectiveId && mine.some(({ block }) => !relationIds(block.questions).length)
      ? (
          await fromBank(payload, {
            use: 'practice',
            locale,
            objectives: [objectiveId],
            withFree: true,
          })
        ).filter((one) => !named.includes(Number(one.id)))
      : [];

  for (const { block, id } of mine) {
    const ids = relationIds(block.questions);
    out.set(
      id,
      ids.length
        ? ids.flatMap((one) => chosen.filter((question) => question.id === one))
        : rest.splice(0, Math.max(1, Number(block.count ?? 3))),
    );
  }
  return new Map(
    await Promise.all(
      [...out].map(async ([id, list]) => [id, await forReader(list, locale)] as const),
    ),
  );
}
