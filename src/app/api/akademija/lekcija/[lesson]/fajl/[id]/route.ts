import { badRequest, notFound } from '@/app/api/akademija/_access';
import { serveFile } from '@/app/api/akademija/_serve';
import { currentViewer } from '@/lib/auth/viewer';
import { payloadClient } from '@/lib/payload/client';
import { refId } from '@/lib/payload/ids';
import { ACADEMY_DIR } from '@/payload/upload-dirs';

export const dynamic = 'force-dynamic';

/**
 * A file a particular lesson holds.
 *
 * `/api/akademija/fajl/[id]` asks one question: is this reader enrolled. That
 * is right for a handout, and wrong for an animation inside a preview lesson,
 * which anybody may read. The animation then failed to load and the block
 * fell back to its own alt text in a box, which is what the review saw.
 *
 * So the lesson is part of the address. The file has to be one this lesson
 * actually names, which keeps the route from becoming a way to read any file
 * by its number, and then a preview lesson's file is served to anybody while
 * every other lesson's file still needs the enrolment.
 */
export async function GET(
  request: Request,
  context: { params: Promise<{ lesson: string; id: string }> },
): Promise<Response> {
  const { lesson: lessonId, id } = await context.params;
  const fileId = Number(id);
  if (!Number.isInteger(fileId) || fileId < 1) return badRequest('Bad id');

  const payload = await payloadClient();
  const lesson = (await payload
    .findByID({ collection: 'lessons', id: lessonId, depth: 0, overrideAccess: true })
    .catch(() => null)) as Record<string, unknown> | null;
  if (!lesson || (lesson as { _status?: string })._status === 'draft') return notFound();

  if (!namesFile(lesson, fileId)) return notFound();

  const file = (await payload
    .findByID({ collection: 'academyFiles', id: fileId, depth: 0, overrideAccess: true })
    .catch(() => null)) as Record<string, unknown> | null;
  if (!file) return notFound();

  const download = new URL(request.url).searchParams.get('preuzmi') === '1';
  const serve = () => serveFile(ACADEMY_DIR, file, download ? 'attachment' : 'inline');

  // A preview lesson is readable, so what is inside it is readable too. A
  // handout is the exception: it is a file to keep, not part of the reading.
  if (lesson.preview === true && !download) return serve();

  const viewer = await currentViewer();
  if (!viewer) return notFound();
  if (viewer.roles.some((role) => role === 'admin' || role === 'editor')) return serve();

  const courseId = refId(lesson.course);
  const enrolled = await payload.count({
    collection: 'enrolments',
    where: {
      and: [
        { user: { equals: viewer.id } },
        ...(courseId ? [{ course: { equals: courseId } }] : []),
        { status: { not_equals: 'cancelled' } },
      ],
    } as never,
    overrideAccess: true,
  });
  if (enrolled.totalDocs < 1) return notFound();
  return serve();
}

/** Does this lesson hold a block that points at this file? */
function namesFile(lesson: Record<string, unknown>, fileId: number): boolean {
  const blocks = Array.isArray(lesson.blocks) ? (lesson.blocks as Record<string, unknown>[]) : [];
  return blocks.some((block) => {
    for (const key of ['file', 'poster'] as const) {
      const value = block[key];
      const id = value === null || value === undefined ? null : refId(value);
      if (id !== null && Number(id) === fileId) return true;
    }
    return false;
  });
}
