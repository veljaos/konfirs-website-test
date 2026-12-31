'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { currentViewer } from '@/lib/auth/viewer';
import { payloadClient } from '@/lib/payload/client';
import { relationId } from '@/lib/payload/ids';
import { recount } from '../enrol';
import { mayReview } from './access';
import { deleteRecordingsOf } from './retention';

/**
 * Deciding a watched attempt.
 *
 * The software never decides. It collects what happened and waits. A person
 * says there was no abuse, and the recording is gone that moment; or that
 * something is suspicious, and it stays until they decide. The reason is
 * stored with the decision, because an annulled exam is the kind of thing
 * somebody will ask about months later.
 *
 * Accepting re-runs the learner's progress, because a passed test can be what
 * finishes a training and hand out a document.
 */

const schema = z.object({
  attempt: z.coerce.number().int().positive(),
  decision: z.enum(['accepted', 'annulled', 'suspicion']),
  reason: z.string().max(2000).optional(),
});

export type ReviewDecision = z.infer<typeof schema>['decision'];
export type ReviewResult = { ok: true; decision: ReviewDecision } | { ok: false; reason: string };

export async function decideAttempt(formData: FormData): Promise<ReviewResult> {
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, reason: 'Obrazac nije ispravno popunjen.' };
  const { attempt: id, decision, reason } = parsed.data;

  const viewer = await currentViewer();
  const payload = await payloadClient();
  const row = (await payload
    .findByID({ collection: 'testAttempts', id, depth: 0, overrideAccess: true })
    .catch(() => null)) as {
    status?: string;
    test?: unknown;
    enrolment?: unknown;
    review?: Record<string, unknown> | null;
  } | null;

  if (!row) return { ok: false, reason: 'Tog pokušaja više nema.' };
  if (!viewer || !(await mayReview(payload, viewer, row.test))) {
    return { ok: false, reason: 'Odlučuje predavač te obuke ili administrator.' };
  }
  const open = decision === 'suspicion' ? ['submitted'] : ['review', 'submitted'];
  if (!open.includes(row.status ?? '')) {
    return { ok: false, reason: 'O ovom pokušaju je već odlučeno.' };
  }

  await payload.update({
    collection: 'testAttempts',
    id,
    data:
      decision === 'suspicion'
        ? { status: 'review', review: { ...row.review, reason: reason ?? null } }
        : {
            status: decision,
            review: {
              ...row.review,
              decidedBy: viewer.id,
              decidedAt: new Date().toISOString(),
              reason: reason ?? (row.review?.reason as string | null | undefined) ?? null,
            },
          },
    overrideAccess: true,
  });
  // Decided either way, the recording has done what it was for.
  if (decision !== 'suspicion') await deleteRecordingsOf(payload, id);

  const enrolmentId = relationId(row.enrolment);
  if (enrolmentId !== null) await recount(enrolmentId);

  revalidatePath('/admin/pregled');
  return { ok: true, decision };
}
