'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { currentViewer } from '@/lib/auth/viewer';
import { payloadClient } from '@/lib/payload/client';
import { relationId } from '@/lib/payload/ids';
import { examResultEmail } from '@/lib/email/templates';
import { deliver } from '@/lib/email/transport';
import { siteOrigin } from '@/lib/site';
import { askedOf, givenOf, gradeOf, type AttemptRow } from '../exam/attempt';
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
    waitsForReading?: boolean | null;
    test?: unknown;
    enrolment?: unknown;
    review?: Record<string, unknown> | null;
  } | null;

  if (!row) return { ok: false, reason: 'Tog pokušaja više nema.' };
  if (!viewer || !(await mayReview(payload, viewer, row.test))) {
    return { ok: false, reason: 'Odlučuje predavač te obuke ili administrator.' };
  }
  if (decision === 'accepted' && row.waitsForReading) {
    return { ok: false, reason: 'Prvo dajte poene za odgovore koji čekaju da ih pročitate.' };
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

  if (decision !== 'suspicion' && row.status === 'review') await tellResult(payload, id);

  revalidatePath('/admin/pregled');
  return { ok: true, decision };
}

const pointsSchema = z.record(z.string().regex(/^\d{1,3}$/), z.number().min(0).max(1000));

export type ReadingResult = { ok: true; percent: number } | { ok: false; reason: string };

/**
 * Points for the answers a person has to read.
 *
 * With the last of them given, an attempt that was waiting only for that is a
 * result: it is counted and the learner is written to. One that the watching
 * also flagged keeps waiting for that decision.
 */
export async function givePoints(id: number, points: unknown): Promise<ReadingResult> {
  const parsed = pointsSchema.safeParse(points);
  if (!Number.isInteger(id) || !parsed.success) {
    return { ok: false, reason: 'Poeni nisu ispravno upisani.' };
  }
  const viewer = await currentViewer();
  const payload = await payloadClient();
  const row = (await payload
    .findByID({ collection: 'testAttempts', id, depth: 0, overrideAccess: true })
    .catch(() => null)) as unknown as AttemptRow | null;
  if (!row) return { ok: false, reason: 'Tog pokušaja više nema.' };
  if (!viewer || !(await mayReview(payload, viewer, row.test))) {
    return { ok: false, reason: 'Odlučuje predavač te obuke ili administrator.' };
  }
  if (row.status !== 'review') return { ok: false, reason: 'O ovom pokušaju je već odlučeno.' };

  const asked = askedOf(row);
  const given = { ...givenOf(row) };
  for (const [position, value] of Object.entries(parsed.data)) {
    const question = asked[Number(position)];
    if (question?.type !== 'free') continue;
    if (value > question.points) {
      return { ok: false, reason: `Najviše poena za taj odgovor je ${String(question.points)}.` };
    }
    given[position] = value;
  }
  const result = gradeOf({ ...row, given });
  if (result.waiting) return { ok: false, reason: 'Upišite poene za svaki odgovor.' };

  const flagged = (row.events ?? []).some((event) => event.flag && event.flag !== 'ok');
  await payload.update({
    collection: 'testAttempts',
    id,
    data: {
      given,
      score: result.percent,
      passed: result.passed,
      byObjective: result.byObjective as never,
      waitsForReading: false,
      ...(flagged ? {} : { status: 'submitted' as const }),
    },
    overrideAccess: true,
  });
  if (!flagged) {
    const enrolmentId = relationId(row.enrolment);
    if (enrolmentId !== null) await recount(enrolmentId);
    await tellResult(payload, id);
  }
  revalidatePath('/admin/pregled');
  return { ok: true, percent: result.percent };
}

/** The learner was told the result comes in writing, so it does. */
async function tellResult(
  payload: Awaited<ReturnType<typeof payloadClient>>,
  id: number,
): Promise<void> {
  const row = await payload
    .findByID({ collection: 'testAttempts', id, depth: 1, overrideAccess: true })
    .catch(() => null);
  const email = (row?.user as { email?: string } | null)?.email;
  const course = row?.course as { title?: string; slug?: string } | null;
  if (!row || !email) return;
  await deliver({
    to: email,
    ...examResultEmail({
      title: course?.title ?? (row.test as { title?: string } | null)?.title ?? '',
      outcome: row.status === 'annulled' ? 'annulled' : row.passed ? 'passed' : 'failed',
      percent: Number(row.score ?? 0),
      url: `${siteOrigin('akademija')}${course?.slug ? `/ispit/${course.slug}` : '/nalog/obuke'}`,
    }),
    tag: 'exam-result',
  });
}
