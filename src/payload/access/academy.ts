import type { Access, FieldAccess, PayloadRequest, Where } from 'payload';
import { isEditor, type Role } from '@/lib/access';
import { offeredOnly } from '@/lib/academy/samples';

type Viewer = { id: string | number; roles?: Role[] | null } | null;

const viewerOf = (req: { user?: unknown }): Viewer => (req.user as Viewer) ?? null;

/** How long before a live session its link becomes visible. */
export const JOIN_LINK_WINDOW_MINUTES = 30;

/**
 * The trainings this person is enrolled in, active or finished.
 *
 * Cancelled enrolments grant nothing. The query runs with overrideAccess
 * because it is the access check itself: a learner may read their own
 * enrolments, but an access rule must not depend on that rule holding.
 */
export async function enrolledCourseIds(req: PayloadRequest): Promise<(string | number)[]> {
  const viewer = viewerOf(req);
  if (!viewer) return [];
  const rows = await req.payload.find({
    collection: 'enrolments',
    where: {
      and: [{ user: { equals: viewer.id } }, { status: { in: ['active', 'completed'] } }],
    },
    limit: 500,
    depth: 0,
    pagination: false,
    overrideAccess: true,
  });
  const ids = new Set<string | number>();
  for (const row of rows.docs as unknown as { course?: unknown }[]) {
    const course = row.course;
    if (course === null || course === undefined) continue;
    ids.add(
      typeof course === 'object'
        ? ((course as { id: string | number }).id ?? '')
        : (course as string | number),
    );
  }
  ids.delete('');
  return [...ids];
}

/** A training anybody may read: published, and not one of the samples. */
export const offeredOrStaff: Access = ({ req }) => {
  if (isEditor(viewerOf(req))) return true;
  return { and: [{ _status: { equals: 'published' } }, ...offeredOnly()] } satisfies Where;
};

/**
 * A lesson is readable by staff, by anyone if it is a published preview, and
 * by a learner enrolled in its training.
 *
 * It is a `Where` rather than a boolean so that one rule covers a list and a
 * single read alike: `GET /api/lessons` returns exactly what the reader may
 * open, which is what the pages already show them. Without this the body of
 * a paid lesson came back to anybody who asked for it by URL.
 */
export const lessonRead: Access = async ({ req }) => {
  if (isEditor(viewerOf(req))) return true;
  const published: Where = { _status: { equals: 'published' } };
  const open: Where = { and: [published, { preview: { equals: true } }] };
  const courses = await enrolledCourseIds(req);
  if (!courses.length) return open;
  return { or: [open, { and: [published, { course: { in: courses } }] }] } satisfies Where;
};

/**
 * A live session is for the people who are in its training. Nobody else needs
 * to know it exists, and the link is narrower still (see `joinLinkRead`).
 */
export const liveSessionRead: Access = async ({ req }) => {
  if (isEditor(viewerOf(req))) return true;
  const courses = await enrolledCourseIds(req);
  if (!courses.length) return false;
  return { course: { in: courses } } satisfies Where;
};

/** A module's title is part of the public programme, so it stays open. */
export const courseModuleRead: Access = () => true;

/**
 * The join link: staff always, an enrolled learner from half an hour before
 * the start until the session has had a day to finish.
 *
 * Enrolment is not re-checked here because a document only reaches this
 * field after `liveSessionRead` has already narrowed the read to the
 * learner's own trainings. What is left to decide is the clock.
 */
export const joinLinkRead: FieldAccess = ({ req, doc }) => {
  if (isEditor(viewerOf(req))) return true;
  if (!viewerOf(req) || !doc) return false;
  const startsAt = Date.parse(String((doc as { startsAt?: unknown }).startsAt ?? ''));
  if (!Number.isFinite(startsAt)) return false;
  const now = Date.now();
  const opens = startsAt - JOIN_LINK_WINDOW_MINUTES * 60_000;
  const closes = startsAt + 24 * 60 * 60_000;
  return now >= opens && now <= closes;
};

/** Who else was in the room is nobody's business but staff's. */
export const staffFieldOnly: FieldAccess = ({ req }) => isEditor(viewerOf(req));
