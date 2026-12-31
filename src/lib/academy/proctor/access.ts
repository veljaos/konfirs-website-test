import type { BasePayload, Where } from 'payload';
import type { Role } from '@/lib/access';
import { relationId } from '@/lib/payload/ids';

/** Never longer than this, whatever the settings say. */
export const LONGEST_RETENTION_DAYS = 45;

export interface Reviewer {
  id: number | string;
  roles?: Role[] | null;
}

/**
 * Who may watch a recording of an exam: an administrator, and the instructor
 * of that very training. Nobody else, an editor included.
 */
export async function reviewableTests(
  payload: BasePayload,
  viewer: Reviewer | null,
): Promise<'all' | number[]> {
  if (!viewer) return [];
  if (viewer.roles?.includes('admin')) return 'all';
  const courses = await payload.find({
    collection: 'courses',
    where: { 'instructor.user': { equals: viewer.id } },
    limit: 500,
    depth: 0,
    overrideAccess: true,
  });
  if (!courses.docs.length) return [];
  const finals = courses.docs.map((one) => relationId(one.finalTest));
  const tests = await payload.find({
    collection: 'tests',
    where: { course: { in: courses.docs.map((one) => one.id) } },
    limit: 500,
    depth: 0,
    overrideAccess: true,
  });
  return [
    ...new Set([
      ...finals.filter((id): id is number => id !== null),
      ...tests.docs.map((one) => one.id),
    ]),
  ];
}

/** The same rule as a condition on attempts; null when there is nothing to see. */
export async function reviewableAttempts(
  payload: BasePayload,
  viewer: Reviewer | null,
): Promise<Where | null> {
  const tests = await reviewableTests(payload, viewer);
  if (tests === 'all') return {};
  return tests.length ? { test: { in: tests } } : null;
}

export async function mayReview(
  payload: BasePayload,
  viewer: Reviewer | null,
  test: unknown,
): Promise<boolean> {
  const tests = await reviewableTests(payload, viewer);
  return tests === 'all' || tests.includes(relationId(test) ?? -1);
}
