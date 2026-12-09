import { payloadClient } from '@/lib/payload/client';
import { currentViewer, type Viewer } from '@/lib/auth/viewer';
import { refId } from '@/lib/payload/ids';

/**
 * The one question every Akademija route asks: may this person read this
 * lesson, and under which enrolment?
 *
 * It is here rather than in each route so that the answer cannot drift. A
 * preview lesson is readable by anybody and comes back with no enrolment,
 * which is what tells a route that nothing may be written down for it.
 */
export interface LessonAccess {
  viewer: Viewer | null;
  lesson: Record<string, unknown>;
  courseId: number;
  enrolmentId: number | null;
  /** Readable: enrolled, a preview lesson, or staff. */
  allowed: boolean;
}

export async function lessonAccess(lessonId: number): Promise<LessonAccess | null> {
  const payload = await payloadClient();
  const lesson = (await payload
    .findByID({ collection: 'lessons', id: lessonId, depth: 0, overrideAccess: true })
    .catch(() => null)) as Record<string, unknown> | null;
  if (!lesson) return null;

  const courseId = refId(lesson.course);
  const viewer = await currentViewer();
  const staff = viewer?.roles.some((role) => role === 'admin' || role === 'editor') ?? false;

  let enrolmentId: number | null = null;
  if (viewer) {
    const found = await payload.find({
      collection: 'enrolments',
      where: {
        and: [
          { user: { equals: viewer.id } },
          { course: { equals: courseId } },
          { status: { not_equals: 'cancelled' } },
        ],
      },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    });
    const row = found.docs[0] as { id: number | string } | undefined;
    if (row) enrolmentId = Number(row.id);
  }

  const allowed = enrolmentId !== null || lesson.preview === true || staff;
  return { viewer, lesson, courseId, enrolmentId, allowed };
}

export function notFound(): Response {
  return new Response('Not found', { status: 404, headers: { 'content-type': 'text/plain' } });
}

export function badRequest(message = 'Bad request'): Response {
  return new Response(message, { status: 400, headers: { 'content-type': 'text/plain' } });
}
