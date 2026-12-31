import { subscriptionIsCurrent } from '@/lib/access';
import type { Viewer } from '@/lib/auth/viewer';

/** Whether a yearly package this person is in opens a training. */
export function trainingOpenFor(
  viewer: Pick<Viewer, 'subscriptions'> | null,
  courseId: number,
  now: Date = new Date(),
): boolean {
  return (viewer?.subscriptions ?? []).some(
    (one) =>
      subscriptionIsCurrent(one, now) &&
      one.opens?.includes('trainings') === true &&
      (!one.trainings?.length || one.trainings.includes(courseId)),
  );
}
