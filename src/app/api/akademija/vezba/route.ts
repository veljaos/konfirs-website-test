import { z } from 'zod';
import { enrolmentFor } from '@/lib/academy/data';
import { withAmounts } from '@/lib/academy/amounts';
import { lessonAsOf } from '@/lib/academy/edition';
import { ask, seedFrom, seeded, type PoolQuestion } from '@/lib/academy/exam/draw';
import { feedbackOn } from '@/lib/academy/exam/feedback';
import { checkAsQuestion } from '@/lib/academy/exam/pool';
import { practiceKey, practiceOf } from '@/lib/academy/practice';
import { currentViewer } from '@/lib/auth/viewer';
import { payloadClient } from '@/lib/payload/client';
import { relationId } from '@/lib/payload/ids';
import { forReader, requestContext } from '@/lib/request-context';

/**
 * What there is to say about an answer given inside a lesson.
 *
 * The page never holds the right answer, so this is where one is asked for,
 * and only together with an answer. Nothing is written down: practice is for
 * the learner, and neither their employer nor we have any use for a list of
 * what somebody got wrong while they were learning.
 */
export const dynamic = 'force-dynamic';

const bodySchema = z.object({
  lesson: z.number().int().positive(),
  block: z.string().min(1).max(60),
  question: z.number().int().positive().optional(),
  answer: z.union([
    z.number().int().min(0).max(100),
    z.string().min(1).max(5000),
    z.array(z.number().int().min(0).max(100).nullable()).min(1).max(40),
  ]),
});

const no = (status: number) => Response.json({ ok: false }, { status });

export async function POST(request: Request): Promise<Response> {
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return no(400);
  const { lesson: id, block: blockId, question: questionId, answer } = parsed.data;

  const { locale } = await requestContext();
  const payload = await payloadClient();
  const current = await payload
    .findByID({ collection: 'lessons', id, locale, depth: 2, overrideAccess: true })
    .catch(() => null);
  if (!current) return no(404);

  const viewer = await currentViewer();
  const staff = viewer?.roles.some((role) => role === 'admin' || role === 'editor') ?? false;
  const courseId = relationId(current.course);
  const enrolment = viewer && courseId ? await enrolmentFor(viewer.id, courseId) : null;
  const open = current._status === 'published' && (current.preview === true || enrolment !== null);
  if (!open && !staff) return no(404);

  const lesson = await lessonAsOf(
    payload,
    current as never,
    enrolment?.contentAsOf as string | null | undefined,
    locale,
  );
  const blocks = await withAmounts(
    (Array.isArray(lesson.body) ? lesson.body : []) as Record<string, unknown>[],
    locale,
  );
  const block = blocks.find((one, index) => String(one.id ?? index) === blockId);
  if (!block) return no(404);

  const say = (question: PoolQuestion) =>
    Response.json(
      feedbackOn(ask(question, seeded(seedFrom(practiceKey(blockId, questionId)))), answer),
      { headers: { 'cache-control': 'no-store' } },
    );

  switch (block.blockType) {
    case 'lessonCheck':
      return say(await forReader(checkAsQuestion(block), locale));

    case 'lessonQuestions': {
      const shown = await practiceOf(blocks, relationId(lesson.objective), locale);
      const question = shown.get(blockId)?.find((one) => one.id === questionId);
      return question ? say(question) : no(404);
    }

    case 'lessonCommit': {
      const options = Array.isArray(block.options)
        ? (block.options as Record<string, unknown>[])
        : [];
      const chosen = typeof answer === 'number' ? options[answer] : null;
      return Response.json(
        await forReader({ consequence: (chosen?.consequence as string | null) || null }, locale),
      );
    }

    case 'lessonCase': {
      const told = block.case as Record<string, unknown> | null;
      if (!told || typeof told !== 'object' || told._status === 'draft') return no(404);
      return Response.json(
        await forReader(
          {
            solution: String(told.solution ?? ''),
            reasoning: String(told.reasoning ?? ''),
            misleadingDetail: (told.misleadingDetail as string | null) || null,
          },
          locale,
        ),
      );
    }

    default:
      return no(404);
  }
}
