import { z } from 'zod';
import { lessonAccess, badRequest, notFound } from '../_access';
import { track } from '@/lib/events/track';
import { writeProgress } from '@/lib/academy/progress';
import { currentViewer } from '@/lib/auth/viewer';

export const dynamic = 'force-dynamic';

const schema = z.object({
  lesson: z.coerce.number().int().positive(),
  seconds: z.coerce
    .number()
    .min(0)
    .max(60 * 60 * 24)
    .optional(),
  watched: z.coerce
    .number()
    .min(0)
    .max(60 * 60 * 24)
    .optional(),
  ratio: z.coerce.number().min(0).max(1).optional(),
  done: z.boolean().optional(),
});

/**
 * How far a learner got, written down.
 *
 * Nothing is recorded for a preview lesson somebody is reading without being
 * enrolled: there is no enrolment to hang it on, and a visitor's reading is
 * not ours to keep. The reply carries the new per cent, so the player does
 * not have to ask again.
 */
export async function POST(request: Request): Promise<Response> {
  const body = (await request.json().catch(() => null)) as unknown;
  const parsed = schema.safeParse(body);
  if (!parsed.success) return badRequest();

  const access = await lessonAccess(parsed.data.lesson);
  if (!access) return notFound();
  if (!access.allowed) return notFound();
  if (access.enrolmentId === null) {
    // Readable, but not enrolled: a preview lesson. Nothing to write.
    return Response.json({ status: 'not-enrolled' });
  }

  const result = await writeProgress({
    enrolmentId: access.enrolmentId,
    lessonId: parsed.data.lesson,
    seconds: parsed.data.seconds,
    watched: parsed.data.watched,
    ratio: parsed.data.ratio,
    done: parsed.data.done,
  });

  const viewer = await currentViewer();
  if (parsed.data.ratio !== undefined) {
    await track({
      kind: 'video_progress',
      site: 'akademija',
      meta: { lesson: parsed.data.lesson, ratio: Math.round(parsed.data.ratio * 100) },
      user: viewer,
    });
  }
  if (result.status === 'completed') {
    await track({
      kind: 'lesson_completed',
      site: 'akademija',
      meta: { lesson: parsed.data.lesson },
      user: viewer,
    });
  }

  return Response.json(result, { headers: { 'cache-control': 'private, no-store' } });
}
