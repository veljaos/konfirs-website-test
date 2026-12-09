import type { CollectionAfterChangeHook } from 'payload';

/**
 * Marking who was there can finish a training, so it has to be counted.
 *
 * A seminar whose rule is attendance is finished by a tick in this list and
 * by nothing else. The three other things that push a learner over the line
 * (a lesson, a test, a review decision) already call `recount`; without this
 * hook attendance was the one that did not, and the Sertifikat it earns would
 * never have been drawn.
 *
 * It recounts every enrolment of the course rather than only the rows that
 * changed, because a CSV import rewrites the whole list and a diff of it
 * would be more code for the same answer.
 */
export const attendanceRecount: CollectionAfterChangeHook = async ({ doc, req }) => {
  const courseId =
    typeof doc.course === 'object' && doc.course !== null
      ? (doc.course as { id?: number | string }).id
      : doc.course;
  if (!courseId) return doc;

  const { recount } = await import('@/lib/academy/enrol');

  const enrolments = await req.payload.find({
    collection: 'enrolments',
    where: { course: { equals: courseId } },
    limit: 500,
    depth: 0,
    overrideAccess: true,
    req,
  });

  for (const enrolment of enrolments.docs) {
    // One learner's count must not stop the rest of the list. The request is
    // passed on so the counting sees the attendance that was just saved.
    await recount(enrolment.id, { req }).catch((error: unknown) => {
      console.error('An enrolment could not be recounted after attendance', {
        enrolment: enrolment.id,
        error,
      });
    });
  }

  return doc;
};
