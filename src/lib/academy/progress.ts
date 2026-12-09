import { payloadClient } from '@/lib/payload/client';
import { VIDEO_DONE_RATIO } from './completion';
import { recount } from './enrol';

/**
 * Writing down how far a learner got.
 *
 * One function, called by the player every few quarters of a video and by the
 * "Označi kao završeno" button. It is idempotent: the row for a lesson is
 * found or made, and the figures only ever go up, so a tab that reports an
 * old position cannot undo a newer one.
 */
export interface ProgressWrite {
  enrolmentId: string | number;
  lessonId: string | number;
  /** Where the player is, for resuming. */
  seconds?: number;
  /** Seconds actually played, which is what the 90 % rule reads. */
  watched?: number;
  ratio?: number;
  /** The reader pressed the button, or the video passed ninety per cent. */
  done?: boolean;
}

export async function writeProgress(write: ProgressWrite): Promise<{
  status: 'started' | 'completed';
  percent: number;
  justFinished: boolean;
}> {
  const payload = await payloadClient();

  const found = await payload.find({
    collection: 'lessonProgress',
    where: {
      and: [{ enrolment: { equals: write.enrolmentId } }, { lesson: { equals: write.lessonId } }],
    },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  const existing = found.docs[0] as unknown as Record<string, unknown> | undefined;

  const ratio = Math.max(Number(existing?.watchedRatio ?? 0), write.ratio ?? 0);
  const watched = Math.max(Number(existing?.watchedSeconds ?? 0), write.watched ?? 0);
  const seconds = write.seconds ?? Number(existing?.videoSeconds ?? 0);
  const done = write.done === true || existing?.status === 'completed' || ratio >= VIDEO_DONE_RATIO;

  const data = {
    enrolment: write.enrolmentId,
    lesson: write.lessonId,
    status: done ? 'completed' : 'started',
    videoSeconds: Math.max(0, Math.round(seconds)),
    watchedSeconds: Math.round(watched),
    watchedRatio: Number(ratio.toFixed(4)),
    startedAt: (existing?.startedAt as string | undefined) ?? new Date().toISOString(),
    completedAt: done
      ? ((existing?.completedAt as string | null | undefined) ?? new Date().toISOString())
      : null,
  };

  if (existing) {
    await payload.update({
      collection: 'lessonProgress',
      id: existing.id as number,
      data: data as never,
      overrideAccess: true,
    });
  } else {
    await payload.create({
      collection: 'lessonProgress',
      data: data as never,
      overrideAccess: true,
    });
  }

  await payload.update({
    collection: 'enrolments',
    id: write.enrolmentId,
    data: { lastLesson: write.lessonId } as never,
    overrideAccess: true,
  });

  const counted = await recount(write.enrolmentId);
  return {
    status: done ? 'completed' : 'started',
    percent: counted.percent,
    justFinished: counted.justFinished,
  };
}
