'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { currentViewer } from '@/lib/auth/viewer';
import { payloadClient } from '@/lib/payload/client';
import { relationId } from '@/lib/payload/ids';
import { recount } from '../enrol';

/**
 * Deciding a flagged attempt.
 *
 * The software never decides. It collects what happened, puts the attempt in
 * a queue, and waits. Here a person says accept or annul, and the reason is
 * stored with the decision, because an annulled exam is the kind of thing
 * somebody will ask about months later.
 *
 * Accepting re-runs the learner's progress, because a passed test can be what
 * finishes a training and hand out a document.
 */

const schema = z.object({
  attempt: z.coerce.number().int().positive(),
  decision: z.enum(['accepted', 'annulled']),
  reason: z.string().max(2000).optional(),
});

export type ReviewResult =
  { ok: true; decision: 'accepted' | 'annulled' } | { ok: false; reason: string };

export async function decideAttempt(formData: FormData): Promise<ReviewResult> {
  const viewer = await currentViewer();
  if (!viewer?.roles.includes('admin'))
    return { ok: false, reason: 'Only an administrator decides.' };

  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, reason: 'The form was not understood.' };

  const payload = await payloadClient();
  const row = (await payload
    .findByID({
      collection: 'testAttempts',
      id: parsed.data.attempt,
      depth: 0,
      overrideAccess: true,
    })
    .catch(() => null)) as { status?: string; enrolment?: unknown; passed?: boolean } | null;

  if (!row) return { ok: false, reason: 'That attempt is gone.' };
  if (row.status !== 'review')
    return { ok: false, reason: 'That attempt has already been decided.' };

  await payload.update({
    collection: 'testAttempts',
    id: parsed.data.attempt,
    data: {
      status: parsed.data.decision,
      review: {
        decidedBy: viewer.id,
        decidedAt: new Date().toISOString(),
        reason: parsed.data.reason ?? null,
      },
    },
    overrideAccess: true,
  });

  const enrolmentId = relationId(row.enrolment);
  if (enrolmentId !== null) await recount(enrolmentId);

  revalidatePath('/admin/pregled');
  return { ok: true, decision: parsed.data.decision };
}
