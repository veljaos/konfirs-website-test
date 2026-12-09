import { badRequest, notFound } from '../../_access';
import { serveFile } from '../../_serve';
import { currentViewer } from '@/lib/auth/viewer';
import { payloadClient } from '@/lib/payload/client';
import { refId } from '@/lib/payload/ids';
import { ACADEMY_DIR } from '@/payload/upload-dirs';

export const dynamic = 'force-dynamic';

/**
 * A file or an animation a lesson holds.
 *
 * The check is enrolment in the training the file belongs to, or staff. A
 * file with no training on it is readable by anybody enrolled in anything,
 * which is the deliberate shape of a shared asset such as a logo used in
 * several animations.
 *
 * An animation is served inline, because a script on the page reads it; a
 * file asked for with `?preuzmi=1` is served as a download.
 */
export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<Response> {
  const { id } = await context.params;
  const fileId = Number(id);
  if (!Number.isInteger(fileId) || fileId < 1) return badRequest('Bad id');

  const payload = await payloadClient();
  const file = (await payload
    .findByID({ collection: 'academyFiles', id: fileId, depth: 0, overrideAccess: true })
    .catch(() => null)) as Record<string, unknown> | null;
  if (!file) return notFound();

  const viewer = await currentViewer();
  if (!viewer) return notFound();
  const staff = viewer.roles.some((role) => role === 'admin' || role === 'editor');

  if (!staff) {
    const courseId = file.course === null || file.course === undefined ? null : refId(file.course);
    const where = courseId
      ? {
          and: [
            { user: { equals: viewer.id } },
            { course: { equals: courseId } },
            { status: { not_equals: 'cancelled' } },
          ],
        }
      : { and: [{ user: { equals: viewer.id } }, { status: { not_equals: 'cancelled' } }] };

    const enrolled = await payload.count({
      collection: 'enrolments',
      where: where as never,
      overrideAccess: true,
    });
    if (enrolled.totalDocs < 1) return notFound();
  }

  const download = new URL(request.url).searchParams.get('preuzmi') === '1';
  return serveFile(ACADEMY_DIR, file, download ? 'attachment' : 'inline');
}
