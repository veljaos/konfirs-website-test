import { currentViewer } from '@/lib/auth/viewer';
import { payloadClient } from '@/lib/payload/client';
import { relationId } from '@/lib/payload/ids';
import { examFor } from '@/lib/academy/exam/attempt';
import { sebPlist } from '@/lib/academy/proctor/seb';
import { sebConfigFor } from '../../_seb';

/**
 * The `.seb` file for one test.
 *
 * Clicking it starts Safe Exam Browser, which reads the start URL out of it
 * and opens the exam inside the locked browser. The file is generated from
 * the test rather than uploaded, so the Config Key the server checks against
 * and the configuration the client runs can never drift apart.
 *
 * It is given only to somebody who is signed in and enrolled: the file
 * carries the exam's address and, where one is set, the hash of the quit
 * password.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ test: string }> },
): Promise<Response> {
  const viewer = await currentViewer();
  if (!viewer) return new Response('Not found', { status: 404 });

  const { test: testParam } = await params;
  const testId = Number(testParam);
  if (!Number.isInteger(testId)) return new Response('Not found', { status: 404 });

  const payload = await payloadClient();
  const test = (await payload
    .findByID({ collection: 'tests', id: testId, depth: 0, overrideAccess: true })
    .catch(() => null)) as {
    proctoring?: string | null;
    course?: unknown;
    quitPassword?: string | null;
    _status?: string;
  } | null;

  if (!test || test._status === 'draft' || String(test.proctoring ?? '0') !== '2') {
    return new Response('Not found', { status: 404 });
  }

  const courseId = relationId(test.course);
  if (courseId === null) return new Response('Not found', { status: 404 });

  const enrolled = await payload.find({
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
  if (!enrolled.docs.length || examFor(test, enrolled.docs[0]).proctoring === '0')
    return new Response('Not found', { status: 404 });

  const course = (await payload
    .findByID({ collection: 'courses', id: courseId, depth: 0, overrideAccess: true })
    .catch(() => null)) as { slug?: unknown } | null;
  const slug = typeof course?.slug === 'string' ? course.slug : null;
  if (!slug) return new Response('Not found', { status: 404 });

  const xml = sebPlist(sebConfigFor(test as never, slug));

  return new Response(xml, {
    headers: {
      'content-type': 'application/seb',
      'content-disposition': `attachment; filename="ispit-${slug}.seb"`,
      'cache-control': 'private, no-store',
    },
  });
}
